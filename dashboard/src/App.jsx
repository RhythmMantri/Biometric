import React, { useEffect } from 'react';
import { useStore } from './store/useStore';
import { wsService } from './services/websocket';
import { api } from './services/api';

// Icons
import { 
  Activity, Users, Shield, ShieldAlert, Cpu, 
  RotateCcw, Database, Settings, Sun, Moon, Link
} from 'lucide-react';

import MetricsDashboard from './components/MetricsDashboard';
import EnrollmentPanel from './components/EnrollmentPanel';
import VerificationPanel from './components/VerificationPanel';
import SecurityMonitoringPanel from './components/SecurityMonitoringPanel';
import AttackSimulation from './components/AttackSimulation';
import CancelPanel from './components/CancelPanel';
import AuditLogsViewer from './components/AuditLogsViewer';

const Sidebar = () => {
  const { activeTab, setActiveTab } = useStore();
  const tabs = [
    { id: 'overview', label: 'Dashboard Overview', icon: <Activity size={20} /> },
    { id: 'enrollment', label: 'Enrollment', icon: <Users size={20} /> },
    { id: 'verification', label: 'Verification Monitor', icon: <Shield size={20} /> },
    { id: 'security', label: 'Security & Integrity', icon: <ShieldAlert size={20} /> },
    { id: 'attack', label: 'Attack Simulation', icon: <Cpu size={20} /> },
    { id: 'cancel', label: 'Cancel & Revoke', icon: <RotateCcw size={20} /> },
    { id: 'audit', label: 'Audit Logs', icon: <Database size={20} /> },
  ];

  return (
    <div className="w-64 border-r border-dash-border bg-dash-surface flex flex-col pt-4 shadow-xl z-20">
      <div className="px-6 mb-8 flex items-center gap-3">
        <Activity className="text-neon-cyan drop-shadow-[0_0_8px_rgba(0,240,255,0.8)]" size={28} />
        <div>
          <h1 className="text-xl font-bold tracking-wider text-slate-100">BioShield<span className="text-neon-cyan">IoT</span></h1>
          <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase mt-1">Cancellable Bio-Core</p>
        </div>
      </div>
      <nav className="flex-1 px-4 space-y-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-300
                ${isActive 
                  ? 'bg-neon-cyan/10 text-neon-cyan border border-neon-cyan/30 shadow-[0_0_10px_rgba(0,240,255,0.05)]' 
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          )
        })}
      </nav>
      <div className="p-4 border-t border-dash-border/50 text-xs text-slate-500 font-mono text-center">
        SYSTEM ENGAGED
      </div>
    </div>
  );
};

const Header = () => {
  const { isConnected, theme, toggleTheme } = useStore();
  
  return (
    <header className="h-16 border-b border-dash-border bg-dash-surface/80 backdrop-blur-md flex items-center justify-between px-6 z-10 sticky top-0">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-full border border-dash-border">
          <div className="relative flex h-3 w-3">
            {isConnected && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-cyan opacity-75"></span>}
            <span className={`relative inline-flex rounded-full h-3 w-3 ${isConnected ? 'bg-neon-cyan' : 'bg-red-500'}`}></span>
          </div>
          <span className="text-xs font-mono font-semibold tracking-wider text-slate-300">
            {isConnected ? 'NODE CONNECTED' : 'DISCONNECTED'}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button className="text-slate-400 hover:text-neon-cyan transition-colors" title="Settings">
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
};

export default function App() {
  const { 
    activeTab, 
    theme, 
    setMetrics,
    setUsers,
    setAuditLogs
  } = useStore();

  useEffect(() => {
    // Initial data hydration
    wsService.connect();
    
    const loadData = async () => {
      const resM = await api.getMetrics();
      if(resM.data) setMetrics(resM.data);
      
      const resU = await api.getUsers();
      if(resU.data) setUsers(resU.data);
      
      const resA = await api.getAuditLogs();
      if(resA.data) setAuditLogs(resA.data);
    };
    loadData();

    return () => wsService.disconnect();
  }, [setMetrics, setUsers, setAuditLogs]);

  return (
    <div className={`flex h-screen w-screen overflow-hidden ${theme === 'dark' ? 'dark' : ''}`}>
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Background glow effects */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-neon-cyan/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-neon-magenta/5 rounded-full blur-[120px] pointer-events-none" />
        
        <Header />
        
        <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 relative z-10">
          <div className="max-w-7xl mx-auto flex flex-col gap-6">
            {activeTab === 'overview' && <MetricsDashboard />}
            {activeTab === 'enrollment' && <EnrollmentPanel />}
            {activeTab === 'verification' && <VerificationPanel />}
            {activeTab === 'security' && <SecurityMonitoringPanel />}
            {activeTab === 'attack' && <AttackSimulation />}
            {activeTab === 'cancel' && <CancelPanel />}
            {activeTab === 'audit' && <AuditLogsViewer />}
          </div>
        </main>
      </div>
    </div>
  );
}
