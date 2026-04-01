import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { api } from '../services/api';
import { ShieldCheck, ShieldAlert, Cpu, AlertTriangle, Search, CheckCircle, XCircle } from 'lucide-react';
import clsx from 'clsx';

export default function SecurityMonitoringPanel() {
  const { alerts, users, acknowledgeAlert } = useStore();
  const [integrityStats, setIntegrityStats] = useState({ intact: 0, tampered: 0, unknown: 0 });
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);

  useEffect(() => {
    // Initial fetch
    api.getIntegrityStatus().then(res => {
      setIntegrityStats(res.data);
    });
  }, []);

  const handleFullScan = async () => {
    setScanning(true);
    setScanProgress(0);
    
    // Simulate real-time progress via WebSocket feel
    for (let i = 1; i <= 100; i += 5) {
      await new Promise(r => setTimeout(r, 100));
      setScanProgress(i);
    }
    
    // Simulate an updated state post-scan
    setIntegrityStats({
      intact: stats.intact + stats.unknown,
      tampered: stats.tampered + 2,
      unknown: 0
    });
    setScanning(false);
  };

  const getSeverityColor = (severity) => {
    switch(severity) {
      case 'Critical': return 'text-neon-magenta border-neon-magenta/50 bg-neon-magenta/10';
      case 'High': return 'text-orange-500 border-orange-500/50 bg-orange-500/10';
      case 'Medium': return 'text-yellow-400 border-yellow-400/50 bg-yellow-400/10';
      case 'Low': return 'text-neon-cyan border-neon-cyan/50 bg-neon-cyan/10';
      default: return 'text-slate-400 border-slate-400/50 bg-slate-400/10';
    }
  };

  const stats = integrityStats;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Top Level Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 flex items-center justify-between border-neon-cyan/30 text-neon-cyan">
          <div>
             <p className="text-xs tracking-widest uppercase mb-1 opacity-70">Total Monitored</p>
             <h3 className="text-3xl font-bold font-mono">{stats.intact + stats.tampered + stats.unknown}</h3>
          </div>
          <Cpu size={32} className="opacity-80" />
        </div>
        <div className="glass-panel p-6 flex items-center justify-between border-neon-green/30 text-neon-green">
          <div>
             <p className="text-xs tracking-widest uppercase mb-1 opacity-70">Integrity Verified</p>
             <h3 className="text-3xl font-bold font-mono">{stats.intact}</h3>
          </div>
          <CheckCircle size={32} className="opacity-80" />
        </div>
        <div className="glass-panel p-6 flex items-center justify-between border-neon-magenta/30 text-neon-magenta animate-pulse">
          <div>
             <p className="text-xs tracking-widest uppercase mb-1 opacity-70">Tampered Blocks</p>
             <h3 className="text-3xl font-bold font-mono">{stats.tampered}</h3>
          </div>
          <ShieldAlert size={32} className="opacity-80" />
        </div>
        <div className="glass-panel p-6 flex items-center justify-between border-slate-500/30 text-slate-400">
          <div>
             <p className="text-xs tracking-widest uppercase mb-1 opacity-70">Unknown State</p>
             <h3 className="text-3xl font-bold font-mono">{stats.unknown}</h3>
          </div>
          <Search size={32} className="opacity-80" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Integrity Scanner View */}
        <div className="glass-panel p-6 lg:col-span-1 border-t-4 border-t-neon-cyan flex flex-col justify-between">
           <div>
             <h3 className="text-lg font-bold tracking-wider text-slate-100 uppercase mb-4 flex items-center gap-2">
               <ShieldCheck className="text-neon-cyan" size={20} /> Letcrypt Engine
             </h3>
             <p className="text-sm text-slate-400 mb-6">
               Verifies cryptographic non-invertibility and validates embedded HMAC signatures against remote ledger.
             </p>
             
             {scanning && (
               <div className="mb-6 space-y-2">
                 <div className="flex justify-between text-xs text-neon-cyan font-mono">
                   <span>Scanning distributed nodes...</span>
                   <span>{scanProgress}%</span>
                 </div>
                 <div className="h-2 w-full bg-dash-border rounded-full overflow-hidden">
                   <div className="h-full bg-neon-cyan transition-all duration-300 shadow-[0_0_10px_rgba(0,240,255,0.8)]" style={{ width: `${scanProgress}%` }} />
                 </div>
               </div>
             )}
           </div>

           <button 
             onClick={handleFullScan}
             disabled={scanning}
             className={clsx(
               "w-full py-4 rounded-lg font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-3",
               scanning 
                 ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700" 
                 : "bg-neon-cyan/10 hover:bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50 hover:shadow-[0_0_15px_rgba(0,240,255,0.2)]"
             )}
           >
             {scanning ? 'SCAN IN PROGRESS...' : 'RUN FULL DIAGNOSTIC SWEEP'}
           </button>
        </div>

        {/* Real-Time Security Alerts (Websocket Feed) */}
        <div className="glass-panel p-6 lg:col-span-2 border-t-4 border-t-neon-magenta flex flex-col h-[600px]">
           <h3 className="text-lg font-bold tracking-wider text-slate-100 uppercase mb-4 flex items-center gap-2">
             <AlertTriangle className="text-neon-magenta" size={20} /> Active Security Feed
           </h3>
           
           <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
             {alerts.length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-slate-500 font-mono">
                 <ShieldCheck size={48} className="mb-4 text-neon-green/30" />
                 No active threats detected.
               </div>
             ) : (
               alerts.map(alert => (
                 <div 
                   key={alert.id} 
                   className={clsx(
                     "relative p-4 rounded-lg border bg-dash-bg flex items-start gap-4 transition-all",
                     alert.acknowledged ? "opacity-50 border-dash-border" : getSeverityColor(alert.severity)
                   )}
                 >
                   {!alert.acknowledged && (
                     <div className="absolute top-0 right-0 w-2 h-2 rounded-full bg-neon-magenta animate-ping m-2" />
                   )}
                   <ShieldAlert size={24} className="mt-1" />
                   <div className="flex-1">
                     <div className="flex items-center justify-between mb-1">
                       <h4 className="font-bold uppercase tracking-wider">{alert.type} ATTEMPT</h4>
                       <span className="text-[10px] uppercase font-mono tracking-widest opacity-70">
                         {new Date(alert.timestamp).toLocaleTimeString()}
                       </span>
                     </div>
                     <p className="text-sm font-mono opacity-80 mb-3">
                       Target Node: <span className="text-white bg-slate-800 px-1 rounded">{alert.userId}</span> • Event ID: #{alert.id.slice(-6)}
                     </p>
                     
                     {!alert.acknowledged && (
                       <div className="flex gap-2">
                         <button 
                           onClick={() => acknowledgeAlert(alert.id)}
                           className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded border border-white/20 text-xs font-bold tracking-widest uppercase transition-colors"
                         >
                           Acknowledge
                         </button>
                         <button className="px-3 py-1 bg-neon-magenta/20 hover:bg-neon-magenta/30 rounded border border-neon-magenta/30 text-neon-magenta text-xs font-bold tracking-widest uppercase transition-colors">
                           Isolate Node
                         </button>
                       </div>
                     )}
                   </div>
                 </div>
               ))
             )}
           </div>
        </div>

      </div>

      {/* User Risk Overview Table */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-bold tracking-wider text-slate-100 uppercase mb-4">Risk Profile Matrix</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-dash-bg text-slate-400 border-b border-dash-border">
              <tr>
                <th className="px-6 py-4 rounded-tl-lg font-mono tracking-widest">User ID</th>
                <th className="px-6 py-4 font-mono tracking-widest">Risk Score</th>
                <th className="px-6 py-4 font-mono tracking-widest">Integrity State</th>
                <th className="px-6 py-4 font-mono tracking-widest">Last Auth</th>
                <th className="px-6 py-4 rounded-tr-lg font-mono tracking-widest">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.slice(0, 5).map((user) => (
                <tr key={user.id} className="border-b border-dash-border hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-mono text-neon-cyan">{user.id}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-full bg-dash-bg rounded-full h-1.5 max-w-[100px]">
                        <div 
                          className={clsx("h-1.5 rounded-full", user.riskScore > 60 ? "bg-neon-magenta shadow-[0_0_5px_rgba(255,0,60,0.8)]" : "bg-neon-green")} 
                          style={{ width: `${user.riskScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono w-6">{user.riskScore}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={clsx(
                      "px-2 py-1 rounded text-[10px] font-bold tracking-widest uppercase border",
                      user.integrityState === 'INTACT' 
                        ? "bg-neon-green/10 text-neon-green border-neon-green/30" 
                        : "bg-neon-magenta/10 text-neon-magenta border-neon-magenta/30 animate-pulse"
                    )}>
                      {user.integrityState}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-400 font-mono text-xs text-opacity-80">
                    {new Date(user.lastVerify).toLocaleTimeString()}
                  </td>
                  <td className="px-6 py-4 space-x-2">
                    <button className="text-slate-400 hover:text-neon-cyan uppercase text-[10px] font-bold tracking-widest">Examine</button>
                    {user.integrityState !== 'INTACT' && (
                      <button className="text-neon-magenta hover:text-white uppercase text-[10px] font-bold tracking-widest">Revoke</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
