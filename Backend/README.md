# BioShield IoT Backend 🛡️

A highly secure, cancellable biometric template system built for the Smart Cities Mission. This backend provides a robust and privacy-preserving way to handle fingerprint authentication using **BioHashing**, cryptographic vaults, and immutable data integrity checks.

---

## 🚀 Features

- **Pure Cryptographic RFID Hashing**: RFID UIDs are treated as raw biometrics. They are never stored; instead, they are projected into a 256-bit biometric vector and hashed.
- **1:N Identification**: Supports identification of users based on raw RFID scans without requiring a pre-known User ID (Scanning the card identifies the person).
- **Live WebSocket Feed**: Real-time broadcast engine that pushes security incidents and verification events directly to the dashboard.
- **Cancellable Biometrics**: Fingerprint minutiae (or hashed RFID) are transformed into non-invertible binary templates using BioHashing. If a template is compromised, it can be mathematically revoked and re-issued without changing the user's actual physical fingerprint.
- **Cryptographic Vault**: User keys responsible for the deterministic biometric projections are secured using AES-256-CBC encryption.
- **Integrity Protection**: All biometric templates are signed using HMAC-SHA256 and checked using simple SHA-256 checksums to detect database tampering.
- **Advanced Security Heuristics**: 
  - Anomaly detection prevents synthetic (AI-generated or spoofed) fingerprint vectors.
  - Multi-shot enrollment ensures biometric consistency (inter-sample distance < 0.3).
  - Rate-limiting prevents brute-force verification attacks.
- **Immutable Audit Logs**: Comprehensive logging of all verifications, enrollments, cancellations, and security incidents.

---

## 🛠️ Technology Stack

- **Framework**: FastAPI (Python 3.11+)
- **Cryptography**: PyCryptodome (AES-256), built-in `hashlib` & `hmac`
- **Mathematics**: NumPy (Matrix projection & Hamming Distance normalization)
- **Database**: SQLite with SQLAlchemy ORM
- **Server**: Uvicorn

---

## 📁 System Architecture

```text
backend/
├── app/
│   ├── main.py                     # Central FastAPI application & routing
│   ├── biohash/
│   │   ├── hasher.py               # BioHashing projection & Hamming Engine
│   │   ├── key_manager.py          # Secure key generation
│   │   └── matcher.py              # Auth threshold checks (EER bounds)
│   ├── security/                   
│   │   ├── integrity.py            # HMAC-SHA256 & system checksums
│   │   ├── enrollment_security.py  # Quality & consistency controls
│   │   ├── rate_limiter.py         # Rolling window anti-brute-force
│   │   └── anomaly_detector.py     # Synthetic AI data spoof protection
│   ├── storage/
│   │   ├── database.py             # SQLAlchemy sync engine
│   │   ├── models.py               # Database schemas (Users, Templates, Logs)
│   │   └── repositories.py         # DB CRUD Operations
│   ├── utils/
│   │   ├── config.py               # Parameter controls (Pydantic Settings)
│   │   └── crypto.py               # AES-256 Vault Crypto 
│   └── schemas/
│       ├── request_models.py       # Pydantic input APIs
│       └── response_models.py      # Pydantic output APIs
├── tests/
│   └── test_api.py                 # Core business logic tests
├── requirements.txt
├── .env.example
└── run.py                          # Server launcher
```

---

## ⚙️ Setup & Installation

**1. Create virtual environment**
```bash
python -m venv venv
# Windows
.\venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

**2. Install Dependencies**
```bash
pip install -r requirements.txt
```

**3. Configure Environment Variables**
Copy `.env.example` to `.env` and override the dummy security keys for a production build.
```bash
# Security Keys
INTEGRITY_KEY=your_secure_hmac_secret
VAULT_KEY=your_secure_aes256_secret
```

**4. Run the Server**
```bash
python run.py
```
*The server boots at `http://localhost:8000` and automatically builds local SQLite storage inside `./data`. On the first run, the system automatically seeds **4 dummy users** (Alice, Bob, Carol, Dave) for testing purposes.*

---

## 🔌 Core API Endpoints

Once running, access the interactive Swagger Documentation at: **`http://localhost:8000/docs`**

### Biometric Operations
* `POST /api/enroll`: Takes multiple structural samples, verifies quality, detects spoofing, generates a persistent pseudo-random key, and projects the data into a hashed cancellable template.
* `POST /api/verify`: Authenticates a user probe via normalized Hamming distance limits. Validates database integrity bounds implicitly before attempting comparison.
* `POST /api/cancel`: Revokes a compromised template, rotates the internal AES-encrypted user vault key, and issues a generic revocation certificate.

### Monitoring & Dashboard Sensors
* `WS /ws/feed`: Real-time WebSocket feed for live security alerts and verification events.
* `GET /api/metrics`: Calculates FAR/FRR metrics, total network verifications, and integrity failure counts.
* `GET /api/integrity/check`: Forces an immediate cold cryptographic verify sweep across all active stored user biometric templates.
* `GET /api/security/incidents`: Pulls specific network incidents (e.g. `SYNTHETIC_DATA`, `TAMPERING`).
* `GET /api/audit/logs`: Read-only chronological history of system enrollment/authentication tasks.
