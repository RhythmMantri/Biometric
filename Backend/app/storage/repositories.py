from sqlalchemy.orm import Session
from sqlalchemy import func
from app.storage import models
from app.utils.crypto import VaultCrypto
from datetime import datetime

def create_user(db: Session, user_id: str, plain_key: str):
    encrypted_key = VaultCrypto.encrypt(plain_key)
    db_user = models.User(id=user_id, encrypted_key=encrypted_key)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_user(db: Session, user_id: str):
    return db.query(models.User).filter(models.User.id == user_id, models.User.active == True).first()

def update_user_key(db: Session, user_id: str, new_plain_key: str):
    user = get_user(db, user_id)
    if user:
        user.encrypted_key = VaultCrypto.encrypt(new_plain_key)
        user.key_version += 1
        db.commit()
        db.refresh(user)
    return user

def create_template(db: Session, user_id: str, template_data: str, signature: str, checksum: str, quality: float):
    # Deactivate existing
    db.query(models.Template).filter(models.Template.user_id == user_id, models.Template.active == True).update({"active": False})
    
    db_template = models.Template(
        user_id=user_id,
        template_data=template_data,
        hmac_signature=signature,
        sha256_checksum=checksum,
        quality_score=quality,
        active=True
    )
    db.add(db_template)
    db.commit()
    db.refresh(db_template)
    return db_template

def get_active_template(db: Session, user_id: str):
    return db.query(models.Template).filter(models.Template.user_id == user_id, models.Template.active == True).first()

def invalidate_template(db: Session, template_id: int):
    template = db.query(models.Template).filter(models.Template.id == template_id).first()
    if template:
        template.active = False
        db.commit()
        
def log_audit(db: Session, user_id: str, action: str, status: str, details: str = None):
    log = models.AuditLog(
        user_id=user_id,
        action=action,
        status=status,
        details=details
    )
    db.add(log)
    db.commit()

def log_incident(db: Session, user_id: str, incident_type: str, severity: str, details: str = None):
    inc = models.SecurityIncident(
        user_id=user_id,
        incident_type=incident_type,
        severity=severity,
        details=details
    )
    db.add(inc)
    db.commit()
    
def get_metrics(db: Session):
    total_enrollments = db.query(models.AuditLog).filter(models.AuditLog.action == "ENROLL").count()
    total_verifications = db.query(models.AuditLog).filter(models.AuditLog.action == "VERIFY").count()
    integrity_failures = db.query(models.SecurityIncident).filter(models.SecurityIncident.incident_type == "TAMPERING").count()
    incidents_count = db.query(models.SecurityIncident).count()
    
    # Estimate FAR / FRR based on dummy data or calculate
    # For prototype, we mock these if not enough data
    false_accepts = db.query(models.SecurityIncident).filter(models.SecurityIncident.incident_type == "FALSE_ACCEPT").count()
    false_rejects = db.query(models.SecurityIncident).filter(models.SecurityIncident.incident_type == "FALSE_REJECT").count()
    
    far = (false_accepts / total_verifications * 100) if total_verifications > 0 else 0.0
    frr = (false_rejects / total_verifications * 100) if total_verifications > 0 else 0.0
    
    return {
        "total_enrollments": total_enrollments,
        "total_verifications": total_verifications,
        "integrity_failures": integrity_failures,
        "security_incidents_count": incidents_count,
        "far_estimate": far,
        "frr_estimate": frr
    }

def get_all_active_templates(db: Session):
    return db.query(models.Template).filter(models.Template.active == True).all()

def get_incidents(db: Session, severity: str = None, user_id: str = None, from_date: datetime = None, to_date: datetime = None):
    query = db.query(models.SecurityIncident)
    if severity: query = query.filter(models.SecurityIncident.severity == severity)
    if user_id: query = query.filter(models.SecurityIncident.user_id == user_id)
    if from_date: query = query.filter(models.SecurityIncident.timestamp >= from_date)
    if to_date: query = query.filter(models.SecurityIncident.timestamp <= to_date)
    return query.all()

def get_audit_logs(db: Session, user_id: str = None, action: str = None, limit: int = 100):
    query = db.query(models.AuditLog)
    if user_id: query = query.filter(models.AuditLog.user_id == user_id)
    if action: query = query.filter(models.AuditLog.action == action)
    return query.order_by(models.AuditLog.timestamp.desc()).limit(limit).all()
