# BioShield Dashboard: Manual Testing Guide

Follow this step-by-step guide to manually verify all the core functionalities of the BioShield IoT Dashboard.

## Prerequisites
* Ensure the frontend development server is running (`npm run dev` in `dashboard/`).
* Open the application in your browser at `http://localhost:5173/`.

---

## 1. Dashboard Overview Module

**Goal:** Verify real-time metrics and dynamic data visualization.

**Steps:**
1. Navigate to the **Dashboard Overview** tab.
2. Observe the "Key Metrics" cards (Total Users, Active Templates, Success Rate, Incidents). *Expected: Numbers should populate based on mock or backend data.*
3. Review the "System Error Rates (FAR VS FRR)" line chart. *Expected: The chart should render curves intersecting at the an Equal Error Rate (EER) point.*
4. Check the "Threat Vectors" pie chart. *Expected: It should display varying segments such as 'Spoofing' and 'Brute Force' depending on active issues.*

---

## 2. Enrollment Simulator

**Goal:** Test the capture process of biomathematical data and the hashing visualization.

**Steps:**
1. Navigate to the **Enrollment** tab.
2. Enter a test "User ID" (e.g., `user-test-777`).
3. Click the **Start Enrollment** button.
4. *Expected Process:*
   * Phase 1: "Scanning Fingerprint..." (progress bar).
   * Phase 2: "Extracting Minutiae Points...".
   * Phase 3: "Generating BioHash Template...".
5. Wait for the "Quality Score" to compile. *Expected: A score above 0.8 / 80% should be considered a PASS.*
6. Observe the "Template Visualization" canvas. *Expected: You should see a random dispersion of highlighted dots (minutiae) and a 16x16 grid showing the encrypted binary format.*

---

## 3. Verification Monitor

**Goal:** Test the authentication mechanism and match score calculation.

**Steps:**
1. Navigate to the **Verification Monitor** tab.
2. Adjust the **Match Threshold** slider (e.g., set to `0.35`).
3. Click the **Simulate Verification** or equivalent check button.
4. Observe the animated dial/gauge. *Expected: The dial swings to a certain percentage.*
5. Note the final state: 
   * If the score is **higher** than the threshold, the indicator should turn green (**Access Granted**).
   * If the score is **lower** than the threshold, the indicator should turn red (**Access Denied**).
6. Verify the sub-checks (Integrity and Liveness) turned green during the processing phase.

---

## 4. Security & Integrity Control

**Goal:** Verify that the system correctly identifies and reports database tampering.

**Steps:**
1. Navigate to the **Security & Integrity** tab.
2. Locate the "Integrity Sweeps" section.
3. Click the **Run Full Diagnostic Sweep** button.
4. *Expected:* A spinning loader should appear indicating the process is running. Upon completion, it should report the total scanned templates and flag any tampered nodes.
5. In the "Live Incident Feed", watch for scrolling websocket events reporting attacks. Make sure you can interact with the **Action** or **Acknowledge** buttons if any incidents exist.

---

## 5. Attack Simulation (Sandbox)

**Goal:** Demonstrate system resilience to attacks by forcing synthetic errors.

**Steps:**
1. Navigate to the **Attack Simulation** tab.
2. **Database Breach Simulation:**
   * Click **Execute Breach**.
   * *Expected:* The system extracts a template but reports "Invertibility Failed" or shows that reversing the hash to a raw fingerprint is impossible mathematically.
3. **Template Tampering Simulation:**
   * Click **Inject Payload** under the "Template Tampering" container.
   * *Expected:* The system alters the binary string. Switch back to the **Verification Monitor** or **Security & Integrity** tab, and re-run an Integrity Sweep or Verification for that user. It should fail due to a mismatched HMAC or checksum.

---

## 6. Cancel & Revoke (Unlinkability)

**Goal:** Verify that a compromised biometric template can be destroyed and regenerated seamlessly, and that the original template bears no relation to the reissued template.

**Steps:**
1. Navigate to the **Cancel & Revoke** tab.
2. Select an active "Enrolled User" from the dropdown or list.
3. Check the "I understand data will be permanently revoked" confirmation checkbox.
4. Click **Revoke & Reissue Credentials**.
5. *Expected:* 
   * A "Revocation Certificate" ID is issued.
   * The system presents a **Hamming Distance** calculation (e.g., ~128 out of 256 bits). It should highlight that the old and new templates are statistically independent (roughly 50% different) despite using the same initial physical finger.

---

## 7. Audit Logs Review

**Goal:** Ensure all actions performed in previous steps are written sequentially into the log ledger.

**Steps:**
1. Navigate to the **Audit Logs** tab.
2. Review the upper log entries. *Expected: There should be rows corresponding to the Enrollment, Verification, Integrity Sweep, and Revocation tasks you just performed.*
3. Use the Filter dropdown to isolate only "VERIFY" actions. *Expected: Only verification attempts should show up.*
4. Click on the down arrow or "Expand" button on a specific log row. *Expected: A raw JSON telemetry payload drops down displaying specific time stamps, success booleans, and context strings.*
