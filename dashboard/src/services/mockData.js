export const mockMetrics = {
  totalUsers: 1024,
  activeTemplates: 3072,
  successRate: 98.5,
  incidents: 12,
  integrityScore: 99.1,
  
  farFrrData: [
    { threshold: 0.1, far: 8.5, frr: 0.1 },
    { threshold: 0.2, far: 4.2, frr: 0.3 },
    { threshold: 0.3, far: 1.1, frr: 1.2 }, // EER
    { threshold: 0.4, far: 0.3, frr: 3.8 },
    { threshold: 0.5, far: 0.05, frr: 8.2 },
  ],
  dailyVerifications: [
    { date: 'Mon', passes: 120, fails: 5 },
    { date: 'Tue', passes: 145, fails: 8 },
    { date: 'Wed', passes: 130, fails: 3 },
    { date: 'Thu', passes: 160, fails: 12 },
    { date: 'Fri', passes: 140, fails: 4 },
    { date: 'Sat', passes: 80, fails: 2 },
    { date: 'Sun', passes: 95, fails: 1 },
  ],
  incidentTypes: [
    { name: 'Spoofing', value: 4, color: '#ffaa00' },
    { name: 'Brute Force', value: 3, color: '#ff003c' },
    { name: 'Tampering', value: 2, color: '#00f0ff' },
    { name: 'Replay', value: 3, color: '#39ff14' },
  ]
};

export const generateMockUsers = () => {
  return Array.from({ length: 15 }, (_, i) => ({
    id: `usr-${1000 + i}`,
    name: `Subject ${1000 + i}`,
    riskScore: Math.floor(Math.random() * 40) + (Math.random() > 0.8 ? 50 : 0),
    integrityState: Math.random() > 0.9 ? 'TAMPERED' : 'INTACT',
    lastVerify: new Date(Date.now() - Math.random() * 10000000).toISOString()
  }));
};

export const generateBiometricTemplate = () => {
  // Generate fake minutiae points for canvas
  const minutiae = Array.from({ length: 35 }, () => ({
    x: Math.floor(Math.random() * 200),
    y: Math.floor(Math.random() * 200),
    angle: Math.floor(Math.random() * 360),
    type: Math.random() > 0.5 ? 'ending' : 'bifurcation',
    quality: Math.floor(Math.random() * 100)
  }));
  
  // Generate 256 boolean bitstring for template 16x16 grid
  const binary = Array.from({ length: 256 }, () => Math.random() > 0.5 ? 1 : 0);
  
  return {
    templateId: `tpl-${Math.random().toString(36).substr(2, 9)}`,
    minutiae,
    binary,
    signature: '7d3a21b...8f4e2c1', // Mock hash
    qualityScore: 88
  };
};

export const generateLogs = () => {
  return Array.from({ length: 50 }, (_, i) => ({
    id: `log-${i}`,
    timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
    userId: `usr-${1000 + Math.floor(Math.random() * 15)}`,
    action: ['Enroll', 'Verify', 'Cancel', 'IntegrityCheck'][Math.floor(Math.random() * 4)],
    success: Math.random() > 0.1,
    score: (Math.random() * 1).toFixed(3),
    ip: `192.168.1.${Math.floor(Math.random() * 255)}`,
    metadata: { browser: 'Chrome', os: 'Windows 11' }
  }));
};
