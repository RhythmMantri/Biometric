from pydantic import BaseModel
from typing import Optional, List, Any
from datetime import datetime

class EnrollResponse(BaseModel):
    status: str
    template_hash: str
    key_version: int
    quality_score: float
    signature: str

class VerifyResponse(BaseModel):
    accepted: bool
    score: float
    threshold: float
    integrity_passed: bool
    incident_logged: Optional[bool] = False

class CancelResponse(BaseModel):
    status: str
    new_key_version: int
    revocation_certificate: str
    timestamp: datetime

class MetricsResponse(BaseModel):
    total_enrollments: int
    total_verifications: int
    integrity_failures: int
    security_incidents_count: int
    far_estimate: float
    frr_estimate: float

class IntegrityIncident(BaseModel):
    user_id: str
    template_id: int

class IntegrityReportResponse(BaseModel):
    total_templates: int
    intact_templates: int
    tampered_templates: int
    tampered_users: List[IntegrityIncident]

class IncidentResponse(BaseModel):
    id: int
    user_id: str
    incident_type: str
    severity: str
    details: str
    timestamp: datetime
    
class AuditLogResponse(BaseModel):
    id: int
    user_id: str
    action: str
    status: str
    details: str
    timestamp: datetime
