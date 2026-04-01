from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from app.storage.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, index=True)
    active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    # The secure key is stored encrypted conceptually, but for prototype we can store securely or in memory
    # We will simulate vault storage by keeping it here but encrypted using VAULT_KEY
    encrypted_key = Column(String, nullable=False)
    key_version = Column(Integer, default=1)

class Template(Base):
    __tablename__ = "templates"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"))
    template_data = Column(String, nullable=False) # Hex or b64 representation of binary array
    hmac_signature = Column(String, nullable=False) # Signed with INTEGRITY_KEY
    sha256_checksum = Column(String, nullable=False) # Hash of the template
    active = Column(Boolean, default=True)
    quality_score = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class AuditLog(Base):
    __tablename__ = "audit_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, nullable=True)
    action = Column(String, nullable=False) # ENROLL, VERIFY, CANCEL
    status = Column(String, nullable=False) # SUCCESS, FAILED
    details = Column(Text, nullable=True)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())

class SecurityIncident(Base):
    __tablename__ = "security_incidents"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, nullable=True)
    incident_type = Column(String, nullable=False) # TAMPERING, BRUTE_FORCE, SYNTHETIC_DATA
    severity = Column(String, nullable=False) # LOW, MEDIUM, HIGH, CRITICAL
    details = Column(Text, nullable=True)
    resolved = Column(Boolean, default=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
