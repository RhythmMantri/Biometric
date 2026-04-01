from pydantic import BaseModel, Field
from typing import List, Optional

class EnrollRequest(BaseModel):
    user_id: str = Field(..., description="Unique user identifier")
    # Biometric samples represented as flat lists of floats (size 256)
    samples: Optional[List[List[float]]] = Field(None, description="Multi-shot minutiae lists, min 2")
    type: str = Field("BIOMETRIC", description="BIOMETRIC or RFID")

class VerifyRequest(BaseModel):
    user_id: str = Field(..., description="Unique user identifier")
    minutiae: Optional[List[float]] = Field(None, description="Biometric sample to verify")
    type: str = Field("BIOMETRIC", description="BIOMETRIC or RFID")

class CancelRequest(BaseModel):
    user_id: str = Field(..., description="Unique user identifier to revoke")
