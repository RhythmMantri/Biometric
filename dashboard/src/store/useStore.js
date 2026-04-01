import { create } from 'zustand';

export const useStore = create((set) => ({
  // UI State
  activeTab: 'overview',
  setActiveTab: (tab) => set({ activeTab: tab }),
  theme: 'dark',
  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  
  // Connection State
  isConnected: false,
  setConnectionStatus: (status) => set({ isConnected: status }),
  
  // System Metrics
  metrics: {
    totalUsers: 0,
    activeTemplates: 0,
    successRate: 0,
    incidents: 0,
    integrityScore: 100
  },
  setMetrics: (metrics) => set({ metrics }),
  
  // Security Alerts (Websocket feed)
  alerts: [],
  addAlert: (alert) => set((state) => ({ 
    alerts: [alert, ...state.alerts].slice(0, 50),
    metrics: { ...state.metrics, incidents: state.metrics.incidents + 1 }
  })),
  acknowledgeAlert: (id) => set((state) => ({
    alerts: state.alerts.map(a => a.id === id ? { ...a, acknowledged: true } : a)
  })),
  
  // Logs
  auditLogs: [],
  setAuditLogs: (logs) => set({ auditLogs: logs }),
  addAuditLog: (log) => set((state) => ({
    auditLogs: [log, ...state.auditLogs].slice(0, 500)
  })),

  // Users Cache
  users: [],
  setUsers: (users) => set({ users })
}));
