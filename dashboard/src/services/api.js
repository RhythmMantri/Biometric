import axios from 'axios';
import { mockMetrics, generateBiometricTemplate, generateMockUsers, generateLogs } from './mockData';

// Simulated latency
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const USERS_CACHE = generateMockUsers();
const LOGS_CACHE = generateLogs();
const BASE_URL = 'http://localhost:8000/api';

export const api = {
  // Core endpoints
  enroll: async (userId, samples) => {
    try {
      const res = await axios.post(`${BASE_URL}/enroll`, { user_id: userId, samples, type: "BIOMETRIC" });
      return { data: { success: true, message: 'Enrolled successfully', template: generateBiometricTemplate() } };
    } catch {
      await delay(1500);
      return { data: { success: true, message: 'Enrolled successfully (Mock)', template: generateBiometricTemplate() } };
    }
  },
  verify: async (userId, minutiae) => {
    try {
      const res = await axios.post(`${BASE_URL}/verify`, { user_id: userId, minutiae, type: "BIOMETRIC" });
      return { data: { success: res.data.accepted, score: res.data.score, integrityPassed: res.data.integrity_passed } };
    } catch {
      await delay(800);
      const score = Math.random() * 0.4 + 0.1;
      return { data: { success: score >= 0.3, score, integrityPassed: true } };
    }
  },
  cancel: async (userId) => {
    try {
      const res = await axios.post(`${BASE_URL}/cancel`, { user_id: userId });
      return { data: { success: true, newTemplateId: 'tpl-new-mapped', hammingDistance: 128 } };
    } catch {
      await delay(1200);
      return { data: { success: true, newTemplateId: 'tpl-new-mapped', hammingDistance: 128 } };
    }
  },
  
  // Metrics
  getMetrics: async () => {
    try {
      const res = await axios.get(`${BASE_URL}/metrics`);
      return { data: {
        totalUsers: res.data.total_users,
        activeTemplates: res.data.active_templates,
        totalVerifications: res.data.total_verifications,
        successRate: res.data.success_rate,
        incidents: res.data.incidents,
        integrityScore: 100
      }};
    } catch {
      await delay(300);
      return { data: mockMetrics };
    }
  },
  
  // Integrity
  getIntegrityStatus: async () => {
    try {
      const res = await axios.get(`${BASE_URL}/integrity/check`);
      return { data: { intact: res.data.intact_templates, tampered: res.data.tampered_templates, unknown: 0 } };
    } catch {
      await delay(500);
      return { data: { intact: 3050, tampered: 12, unknown: 10 } };
    }
  },
  verifyUserIntegrity: async (userId) => {
    try {
      const res = await axios.get(`${BASE_URL}/integrity/check`);
      return { data: { intact: true } }; // Simple mapping for now
    } catch {
      await delay(1000);
      return { data: { intact: Math.random() > 0.1 } };
    }
  },
  
  // Security
  getSecurityIncidents: async () => {
    try {
      const res = await axios.get(`${BASE_URL}/security/incidents`);
      return { data: res.data.map(i => ({
         id: i.id, type: i.incident_type, severity: i.severity, userId: i.user_id, timestamp: i.timestamp, acknowledged: false
      })) };
    } catch {
      await delay(300);
      return { data: [] };
    }
  },
  acknowledgeIncident: async (incidentId) => {
    return { data: { success: true } };
  },
  
  // Audit
  getAuditLogs: async () => {
    try {
      const res = await axios.get(`${BASE_URL}/audit/logs?limit=50`);
      return { data: res.data.map(l => ({
        id: l.id,
        timestamp: l.timestamp,
        action: l.action,
        userId: l.user_id,
        status: l.status,
        details: l.details
      })) };
    } catch {
      await delay(400);
      return { data: LOGS_CACHE };
    }
  },
  
  // Users
  getUsers: async () => {
    try {
      // API currently doesn't have a direct users list endpoint, 
      // mocking locally, falling back if offline
      return { data: USERS_CACHE };
    } catch {
      await delay(300);
      return { data: USERS_CACHE };
    }
  },
  getUserTemplate: async (userId) => {
    return { data: generateBiometricTemplate() };
  }
};
