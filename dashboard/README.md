# BioShield IoT Dashboard

BioShield is a next-generation security monitoring and control panel explicitly designed for administrating cancellable biometric systems, providing real-time visualization of integrity sweeps, biometric verifications, and cryptographic template manipulation.

This frontend dashboard is now **fully integrated** with the FastAPI backend, supporting real-time hardware telemetry and persistent database storage. If the backend is unreachable, the dashboard automatically falls back to a simulated mock mode for portability.

## 🚀 Dashboard Functionality Overview

The BioShield Dashboard is a comprehensive oversight interface divided into distinct functional areas. It serves as the visual command center for the security, administration, and auditing of the cancellable biometric network.

### 1. Dashboard Overview
**File:** `MetricsDashboard.jsx`  
*What it does:* The central landing page providing an immediate, high-level summary of the system's operational and security status.
* **Key Metrics:** Displays total enrolled users, active biometric templates, aggregate verification success rates, and active security incidents.
* **Threat Vectors Pie Chart:** Visualizes active incidents (Spoofing, Tampering, Brute Force, Replay).
* **System Error Rates Chart:** A line chart overlaying False Acceptance Rate (FAR) and False Rejection Rate (FRR) curves to visualize the optimal Equal Error Rate (EER) threshold.
* **Integrity Timeline:** A plotted area chart measuring the global cryptographic integrity score over the last 24 hours.

### 2. Enrollment Interface
**File:** `EnrollmentPanel.jsx` & `TemplateVisualization.jsx`  
*What it does:* Simulates the process of capturing raw biometric data and transforming it into mathematical, irreversible templates.
* **Multi-Shot Capture**: Simulates taking three consecutive fingerprint scans, aggregating a real-time "Quality" diagnostic score.
* **Minutiae Canvas Simulator**: Renders a scatter plot using the HTML5 Canvas API to visualize raw biometric features (ridge endings, bifurcations) and directional angles.
* **Binary Matrix Visualizer**: Once "enrolled", it shows how the raw physical data is hashed into an irreversible 16x16 / 256-bit encrypted template block (BioHashing).
* **Cryptographic Signatures**: Displays the generated HMAC-SHA256 signature associated with the new template.

### 3. Verification Monitor
**File:** `VerificationPanel.jsx`  
*What it does:* The live authentication simulation area. It validates raw incoming biometric probes or RFID UIDs against the stored database templates.
* **Threshold Tuner:** An interactive slider that adjusts the acceptable similarity matching threshold (0.10 to 0.50).
* **Match Score Gauge:** A highly animated, semi-circular dial that swings to display the calculated similarity score between the incoming probe and the existing template.
* **Pass/Fail Sub-checks:** Shows green/red indicators for Liveness Detection and cryptographic Integrity Checks prior to accepting a match.

### 4. Security & Integrity Control
**File:** `SecurityMonitoringPanel.jsx`  
*What it does:* The administration panel for active threat monitoring and system-wide diagnostic sweeps.
* **Integrity Sweep Engine:** Features a "Full Diagnostic Sweep" button that commands the backend to recalculate the SHA-256 and HMACs of all templates to check for unauthorized database tampering.
* **Live Incident Feed:** A scrolling, real-time alert feed (powered by WebSockets) warning of detected Brute Force, Replay, or Spoofing attacks across connected IoT devices. Includes "Acknowledge" and "Isolate Node" action buttons.
* **Risk Profile Matrix:** A tabular view listing all users along with their dynamically calculated Risk Score and Integrity State.

### 5. Attack Simulation (Sandbox)
**File:** `AttackSimulation.jsx`  
*What it does:* An educational and diagnostic area designed to demonstrate the robustness of the BioShield architecture against various threat models.
* **Database Breach Simulation:** Triggers a mock data exfiltration event, demonstrating that stolen templates remain mathematically non-invertible and cannot be reversed into physical fingerprints.
* **Template Tampering Simulation:** Injects a modified bit stream into a user's template to test the backend's HMAC rejection logic.

### 6. Cancel & Revoke (Unlinkability)
**File:** `CancelPanel.jsx`  
*What it does:* Demonstrates the foundational principle of "Cancellable Biometrics"—the ability to revoke and reissue a biometric credential if it is compromised.
* **User Revocation:** Automatically invalidates a user's active template and regenerates a completely new one using a newly seeded projection key.
* **Hamming Distance Calculator:** Computes and displays the distance between the compromised template and the new template, proving they are statistically uncorrelated (mathematically unlinkable).

### 7. Audit Logs
**File:** `AuditLogsViewer.jsx`  
*What it does:* A read-only, chronological ledger of all network events for compliance and forensics.
* **Filterable Table:** A responsive data grid allowing administrators to filter by Action Type (Enroll, Verify, Revoke) or search by specific User IDs.
* **Expandable Payloads:** Provides expandable rows containing raw JSON representations of the telemetry payload associated with a specific event.

## 🛠️ Technology Stack

* **Core Options**: React 18 / Vite 
* **State Management**: Zustand
* **Styling**: Tailwind CSS v4 (Leveraging `@utility` definitions and custom `glass-panel` themes)
* **Visualizations**: Recharts / HTML5 Canvas API
* **Network Client**: Axios (Mocked for standalone portability)
* **Icons**: Lucide React

## 📂 Project Structure

```
dashboard/
├── src/
│   ├── components/
│   │   ├── common/             # Reusable shell (Navbar, Sidebar)
│   │   ├── MetricsDashboard.jsx    # System overarching analytics
│   │   ├── EnrollmentPanel.jsx     # Multi-shot biometrics intake
│   │   ├── VerificationPanel.jsx   # Match scoring simulation
│   │   ├── SecurityMonitoringPanel.jsx # Full diagnostic integrity sweeps
│   │   ├── AttackSimulation.jsx    # Sandbox for threat injection
│   │   ├── CancelPanel.jsx         # Revocation controls (Unlinkability)
│   │   ├── AuditLogsViewer.jsx     # Complete filterable API payload tables
│   │   └── TemplateVisualization.jsx # Scatter plots and grid displays
│   │
│   ├── services/
│   │   ├── api.js              # Base API configurations interacting w/ mocks
│   │   ├── mockData.js         # Core data generator for logs and users 
│   │   └── websocket.js        # Polling threat events for live simulation
│   │
│   ├── store/
│   │   └── useStore.js         # Global Zustand state orchestrator
│   │
│   ├── App.jsx                 # Routing tree and persistent shell
│   └── index.css               # Tailwind directives and aesthetic variables
├── package.json
└── vite.config.js
```

## ⚙️ Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. Navigate to the project directory:
   ```bash
   cd dashboard
   ```
2. Install the standard dependencies:
   ```bash
   npm install
   ```

### Running Locally

To start the Vite development server:

```bash
npm run dev
```

The application will be accessible at [http://localhost:5173/](http://localhost:5173/). 

> [!TIP]
> **Live Integration**: For real-time data, ensure the Python backend is running at `http://localhost:8000`. The dashboard will automatically detect the backend and switch from "Mock Mode" to "Live Mode".

## 🔌 API & Backend Integration

The dashboard is wired to the backend via:
1. **REST API**: Located in `src/services/api.js`, using Axios to communicate with the FastAPI endpoints.
2. **WebSockets**: Located in `src/services/websocket.js`, connecting to `ws://localhost:8000/ws/feed` for real-time security alerts and hardware scan notifications.
3. **State Management**: Zustand handles the global sync between the API responses and the UI components.
