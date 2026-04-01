import hashlib
import random
import asyncio
from fastapi import FastAPI, Depends, HTTPException, status, Query, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import numpy as np
from datetime import datetime

from app.utils.config import settings
from app.storage.database import engine, Base, get_db
from app.storage import repositories
from app.schemas.request_models import EnrollRequest, VerifyRequest, CancelRequest
from app.schemas.response_models import *
from app.biohash.hasher import BioHasher
from app.biohash.key_manager import KeyManager
from app.biohash.matcher import TemplateMatcher
from app.security.integrity import IntegrityChecker
from app.security.enrollment_security import EnrollmentSecurity
from app.security.rate_limiter import rate_limiter
from app.security.anomaly_detector import AnomalyDetector
from app.utils.crypto import VaultCrypto

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="BioShield IoT API",
    description="Cancellable fingerprint template system with enhanced security",
    version="1.0.0"
)

# WebSockets Manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        # We need asyncio.gather so we do not block on dead connections
        # but in a sync endpoint we have to use asyncio.run to launch a task in the background
        # Actually since the endpoints are standard `def`, doing `asyncio.run` can cause issues.
        # It's better to make the endpoints `async def` or just pass the event sync.
        # Given FastAPI, we'll try to push to all active connections
        for connection in list(self.active_connections):
            try:
                await connection.send_json(message)
            except Exception:
                self.disconnect(connection)

manager = ConnectionManager()

# Allow CORS for dashboard UI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-RateLimit-Limit", "X-RateLimit-Remaining"],
)

# Core Instances
hasher = BioHasher(settings.feature_dim, settings.template_dim)
matcher = TemplateMatcher(threshold=0.35)

@app.websocket("/ws/feed")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep alive
            _ = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

def trigger_event(event_type: str, severity: str, user_id: str):
    # Quick helper for synchronous endpoints to dispatch async broadcasts
    try:
        loop = asyncio.get_event_loop()
        message = {
            "id": f"evt-{int(datetime.now().timestamp()*1000)}",
            "type": event_type,
            "severity": severity,
            "userId": user_id,
            "timestamp": datetime.now().isoformat()
        }
        if loop.is_running():
            loop.create_task(manager.broadcast(message))
    except Exception:
        pass
        
def seed_database(db: Session):
    # If the database is completely empty, insert 4 dummy users
    if not repositories.get_all_active_templates(db):
        mock_users = [
            ("ALICE-01", "Alice Smith"),
            ("BOB-02", "Bob Johnson"),
            ("CAROL-03", "Carol Williams"),
            ("DAVE-04", "Dave Brown")
        ]
        
        for uid, name in mock_users:
            user_key = KeyManager.generate_user_key()
            user = repositories.create_user(db, uid, user_key)
            
            # Generate deterministic but different templates for each mock user
            rng_seed = int(hashlib.md5(uid.encode()).hexdigest(), 16) % (2**32)
            dummy_features = np.random.RandomState(rng_seed).randn(settings.feature_dim)
            
            binary_template = hasher.generate_template(dummy_features, user_key)
            packed_bits = np.packbits(binary_template)
            template_hex = packed_bits.tobytes().hex()
            
            signature = IntegrityChecker.generate_signature(template_hex, uid)
            checksum = IntegrityChecker.calculate_checksum(template_hex)
            
            repositories.create_template(db, uid, template_hex, signature, checksum, 0.95)
            
            # Add some initial history for metrics visibility
            repositories.log_audit(db, uid, "ENROLL", "SUCCESS", f"Seeded entry for {name}")
            repositories.log_audit(db, uid, "VERIFY", "SUCCESS", "Initial system check")
            
        # Add a few mock incidents for dashboard visualization
        repositories.log_incident(db, "CAROL-03", "SPOOFING", "HIGH", "Detected synthetic pattern during test")
        repositories.log_incident(db, "UNKNOWN", "BRUTE_FORCE", "CRITICAL", "Multiple failed RFID scans detected")

# Seed the database at startup
db_gen = get_db()
db_session = next(db_gen)
seed_database(db_session)
db_session.close()

@app.post("/api/enroll", response_model=EnrollResponse)
def enroll_user(request: EnrollRequest, db: Session = Depends(get_db)):
    user_id = request.user_id
    raw_samples = [np.array(s) for s in request.samples]
    
    # 1. Validation & Quality Checks
    if repositories.get_user(db, user_id):
        raise HTTPException(status_code=400, detail="User already enrolled")
        
    if request.type == "BIOMETRIC":
        if not request.samples or len(request.samples) < 2:
             raise HTTPException(status_code=400, detail="Biometric samples missing")
             
        if not EnrollmentSecurity.validate_quality(raw_samples):
            repositories.log_incident(db, user_id, "QUALITY_FAILURE", "LOW")
            repositories.log_audit(db, user_id, "ENROLL", "FAILED", "Low quality samples")
            raise HTTPException(status_code=400, detail="Samples failed quality checks")
            
        if not EnrollmentSecurity.validate_consistency(raw_samples):
            repositories.log_incident(db, user_id, "CONSISTENCY_FAILURE", "MEDIUM")
            repositories.log_audit(db, user_id, "ENROLL", "FAILED", "Inconsistent samples")
            raise HTTPException(status_code=400, detail="High variance between provided multi-shot samples")
            
        if AnomalyDetector.is_synthetic(raw_samples[0]):
            repositories.log_incident(db, user_id, "SYNTHETIC_DATA", "HIGH", "Detected synthetic pattern during enrollment")
            repositories.log_audit(db, user_id, "ENROLL", "FAILED", "Synthetic data detected")
            trigger_event("Synthetic Enrollment", "Critical", user_id)
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Synthetic data detected")

    # 2. Key Generation
    user_key = KeyManager.generate_user_key()
    
    # 3. Create User in Vault
    user = repositories.create_user(db, user_id, user_key)
    
    # 4. Process Features / Generate Template
    if request.type == "RFID":
        # Pure Cryptographic Mapping - Treat RFID string as a raw Biometric
        # Create a deterministic feature vector from the raw RFID string
        rfid_seed = int(hashlib.sha256(user_id.encode()).hexdigest(), 16) % (2**32)
        rng = np.random.RandomState(rfid_seed)
        avg_features = rng.randn(settings.feature_dim)
        
        # Override the User ID with an arbitrary 4-digit code so the raw RFID is NEVER saved
        user_id = str(random.randint(1000, 9999))
        
        binary_template = hasher.generate_template(avg_features, user_key)
        packed_bits = np.packbits(binary_template)
        template_hex = packed_bits.tobytes().hex()
        signature = IntegrityChecker.generate_signature(template_hex, user_id)
        checksum = IntegrityChecker.calculate_checksum(template_hex)
        quality_sc = 1.0
        
        # We need to recreate the Vault Record under the new 4-digit ID
        # because the code above created it under the raw user_id
        db.delete(user)
        user = repositories.create_user(db, user_id, user_key)
    else:
        avg_features = np.mean(raw_samples, axis=0)
        binary_template = hasher.generate_template(avg_features, user_key)
        packed_bits = np.packbits(binary_template)
        template_hex = packed_bits.tobytes().hex()
        signature = IntegrityChecker.generate_signature(template_hex, user_id)
        checksum = IntegrityChecker.calculate_checksum(template_hex)
        quality_sc = 1.0
    
    # 7. Store Template
    # We assign an arbitrary score, max 1.0 (ideal) based on consistency
    quality_sc = 1.0
    repositories.create_template(db, user_id, template_hex, signature, checksum, quality_sc)
    
    # 8. Audit Log
    repositories.log_audit(db, user_id, "ENROLL", "SUCCESS")
    
    # 9. Result
    return EnrollResponse(
        status="SUCCESS",
        template_hash=checksum,
        key_version=user.key_version,
        quality_score=quality_sc,
        signature=signature
    )

@app.post("/api/verify", response_model=VerifyResponse)
def verify_user(request: VerifyRequest, http_req: Request, db: Session = Depends(get_db)):
    user_id = request.user_id
    
    # For BIOMETRICS, we know the exact user_id to look up
    if request.type == "BIOMETRIC":
        # Rate Limiting
        rate_limiter.check_rate_limit(user_id)
        
        user = repositories.get_user(db, user_id)
        if not user:
            repositories.log_audit(db, user_id, "VERIFY", "FAILED", "User not found")
            raise HTTPException(status_code=404, detail="User not found")
            
        try:
            user_key = VaultCrypto.decrypt(user.encrypted_key)
        except Exception as e:
            repositories.log_incident(db, user_id, "VAULT_ERROR", "CRITICAL", str(e))
            raise HTTPException(status_code=500, detail="Key retrieval failed")
            
        template_record = repositories.get_active_template(db, user_id)
        if not template_record:
            repositories.log_audit(db, user_id, "VERIFY", "FAILED", "No active template")
            raise HTTPException(status_code=404, detail="No active template found")
            
        sig_valid = IntegrityChecker.verify_signature(template_record.template_data, user_id, template_record.hmac_signature)
        chk_valid = IntegrityChecker.verify_checksum(template_record.template_data, template_record.sha256_checksum)
        
        if not sig_valid or not chk_valid:
            repositories.log_incident(db, user_id, "TAMPERING", "CRITICAL", "Signature or checksum failed prior to auth")
            repositories.log_audit(db, user_id, "VERIFY", "FAILED", "Integrity failure")
            repositories.invalidate_template(db, template_record.id)
            trigger_event("Tampering Database Integrity Failed", "Critical", user_id)
            return VerifyResponse(accepted=False, score=1.0, threshold=matcher.threshold, integrity_passed=False, incident_logged=True)

    # Verify Match
    if request.type == "RFID":
        # 1:N Identification! We don't know the user, so we loop through all of them.
        rfid_seed = int(hashlib.sha256(user_id.encode()).hexdigest(), 16) % (2**32)
        rng = np.random.RandomState(rfid_seed)
        raw_sample = rng.randn(settings.feature_dim)
        
        all_templates = repositories.get_all_active_templates(db)
        accepted = False
        score = 1.0
        matched_user = None
        
        for t_record in all_templates:
            # Reconstruct the user's specific BioHashes
            db_user = repositories.get_user(db, t_record.user_id)
            if not db_user: continue
            try:
                ukey = VaultCrypto.decrypt(db_user.encrypted_key)
            except: continue
                
            candidate_template = hasher.generate_template(raw_sample, ukey)
            stored_bytes = bytes.fromhex(t_record.template_data)
            stored_packed = np.frombuffer(stored_bytes, dtype=np.uint8)
            stored_template = np.unpackbits(stored_packed)[:settings.template_dim]
            
            distance = hasher.hamming_distance(stored_template, candidate_template)
            is_match, p_score = matcher.is_match(distance)
            
            if is_match:
                accepted = True
                score = p_score
                matched_user = db_user.id
                break
                
        if accepted:
            repositories.log_audit(db, matched_user, "VERIFY", "SUCCESS", "RFID 1:N Match")
            trigger_event("Successful Access", "Low", matched_user)
            return VerifyResponse(accepted=True, score=float(score), threshold=matcher.threshold, integrity_passed=True)
        else:
            repositories.log_incident(db, "UNKNOWN", "UNAUTHORIZED", "CRITICAL", "Unregistered RFID card scanned")
            trigger_event("RFID Brute Force Attempt", "High", "UNKNOWN-RFID")
            return VerifyResponse(accepted=False, score=1.0, threshold=matcher.threshold, integrity_passed=True)
            
    else:
        if not request.minutiae:
             raise HTTPException(status_code=400, detail="Biometric minutiae missing")
             
        raw_sample = np.array(request.minutiae)
        if AnomalyDetector.is_synthetic(raw_sample):
            repositories.log_incident(db, user_id, "SPOOFING", "HIGH")
            trigger_event("Spoofing Liveness Failed", "High", user_id)
            return VerifyResponse(accepted=False, score=1.0, threshold=matcher.threshold, integrity_passed=True, incident_logged=True)
            
        candidate_template = hasher.generate_template(raw_sample, user_key)
        stored_bytes = bytes.fromhex(template_record.template_data)
        stored_packed = np.frombuffer(stored_bytes, dtype=np.uint8)
        stored_template = np.unpackbits(stored_packed)[:settings.template_dim]
        
        distance = hasher.hamming_distance(stored_template, candidate_template)
        accepted, score = matcher.is_match(distance)
        
    if accepted:
        repositories.log_audit(db, user_id, "VERIFY", "SUCCESS")
        trigger_event("Successful Access", "Low", user_id)
    else:
        repositories.log_audit(db, user_id, "VERIFY", "FAILED")
        trigger_event("Failed Authentication", "Medium", user_id)
        
    return VerifyResponse(
        accepted=bool(accepted), 
        score=float(score), 
        threshold=matcher.threshold,
        integrity_passed=True
    )

@app.post("/api/cancel", response_model=CancelResponse)
def cancel_template(request: CancelRequest, db: Session = Depends(get_db)):
    user_id = request.user_id
    user = repositories.get_user(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Rotate Key
    new_key = KeyManager.generate_user_key()
    user = repositories.update_user_key(db, user_id, new_key)
    
    # Invalidate Old Templates
    temp = repositories.get_active_template(db, user_id)
    if temp:
        repositories.invalidate_template(db, temp.id)
        
    rev_cert = KeyManager.generate_revocation_certificate(user_id)
    repositories.log_audit(db, user_id, "CANCEL", "SUCCESS", f"Certificate: {rev_cert}")
    
    return CancelResponse(
        status="REVOKED",
        new_key_version=user.key_version,
        revocation_certificate=rev_cert,
        timestamp=datetime.now()
    )

@app.get("/api/metrics", response_model=MetricsResponse)
def system_metrics(db: Session = Depends(get_db)):
    metrics = repositories.get_metrics(db)
    return MetricsResponse(**metrics)

@app.get("/api/integrity/check", response_model=IntegrityReportResponse)
def integrity_check(db: Session = Depends(get_db)):
    templates = repositories.get_all_active_templates(db)
    intact = 0
    tampered_users = []
    
    for t in templates:
        sig_valid = IntegrityChecker.verify_signature(t.template_data, t.user_id, t.hmac_signature)
        chk_valid = IntegrityChecker.verify_checksum(t.template_data, t.sha256_checksum)
        if sig_valid and chk_valid:
            intact += 1
        else:
            tampered_users.append(IntegrityIncident(user_id=t.user_id, template_id=t.id))
            
    return IntegrityReportResponse(
        total_templates=len(templates),
        intact_templates=intact,
        tampered_templates=len(templates) - intact,
        tampered_users=tampered_users
    )

@app.get("/api/security/incidents", response_model=List[IncidentResponse])
def get_security_incidents(
    severity: str = None, 
    user_id: str = None, 
    db: Session = Depends(get_db)
):
    incidents = repositories.get_incidents(db, severity=severity, user_id=user_id)
    return [IncidentResponse(
        id=i.id,
        user_id=i.user_id,
        incident_type=i.incident_type,
        severity=i.severity,
        details=str(i.details),
        timestamp=i.timestamp
    ) for i in incidents]

@app.get("/api/audit/logs", response_model=List[AuditLogResponse])
def get_audit_logs(
    user_id: str = None,
    action: str = None,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    logs = repositories.get_audit_logs(db, user_id=user_id, action=action, limit=limit)
    return [AuditLogResponse(
        id=i.id,
        user_id=str(i.user_id),
        action=i.action,
        status=i.status,
        details=str(i.details),
        timestamp=i.timestamp
    ) for i in logs]
