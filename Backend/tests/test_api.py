import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_enroll_and_verify():
    # Mock data
    user_id = "test_user_001"
    # Make a dummy 256-dim feature vector
    sample1 = [0.1] * 256
    sample2 = [0.11] * 256
    
    # Needs some variance to pass anomaly detection
    sample1[0] = 0.5
    sample2[0] = 0.52
    
    # ENROLL
    enroll_resp = client.post("/api/enroll", json={
        "user_id": user_id,
        "samples": [sample1, sample2]
    })
    
    assert enroll_resp.status_code == 200, enroll_resp.text
    data = enroll_resp.json()
    assert data["status"] == "SUCCESS"
    assert "template_hash" in data
    
    # VERIFY (Valid)
    # Using sample1 again (ideally a third sample)
    verify_resp = client.post("/api/verify", json={
        "user_id": user_id,
        "minutiae": sample1
    })
    
    assert verify_resp.status_code == 200, verify_resp.text
    v_data = verify_resp.json()
    assert v_data["accepted"] == True
    assert v_data["integrity_passed"] == True

    # CANCEL
    cancel_resp = client.post("/api/cancel", json={
        "user_id": user_id
    })
    assert cancel_resp.status_code == 200
    
    # VERIFY AGAIN (Should fail because no active template)
    verify2_resp = client.post("/api/verify", json={
        "user_id": user_id,
        "minutiae": sample1
    })
    assert verify2_resp.status_code == 404
