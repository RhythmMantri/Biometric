import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Database, Filter, Download, TerminalSquare } from 'lucide-react';
import clsx from 'clsx';

export default function AuditLogsViewer() {
  const { auditLogs } = useStore();
  const [filterAction, setFilterAction] = useState('ALL');
  const [filterUser, setFilterUser] = useState('');
  const [expandedLog, setExpandedLog] = useState(null);

  const filteredLogs = auditLogs.filter(log => {
    if (filterAction !== 'ALL' && log.action !== filterAction) return false;
    if (filterUser && !log.userId.toLowerCase().includes(filterUser.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-[calc(100vh-140px)] flex flex-col">
      
      <div className="glass-panel p-6 pb-0 mb-2 flex-shrink-0">
        <div className="flex justify-between items-center border-b border-dash-border pb-4 mb-4">
          <h2 className="text-xl font-bold text-slate-100 uppercase tracking-widest flex items-center gap-3">
            <Database className="text-neon-cyan" size={24} />
            System Audit Ledger
          </h2>
          <div className="text-xs text-slate-500 font-mono">
            Total Records: {auditLogs.length}
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-4">
          <div className="flex-1 bg-dash-bg border border-dash-border rounded-lg flex items-center px-4 focus-within:border-neon-cyan/50 focus-within:ring-1 focus-within:ring-neon-cyan/50">
            <Filter size={16} className="text-slate-500 mr-2" />
            <input 
              type="text" 
              placeholder="Search User ID..."
              value={filterUser}
              onChange={(e) => setFilterUser(e.target.value)}
              className="bg-transparent border-none focus:outline-none text-sm text-slate-200 w-full py-2 placeholder-slate-600"
            />
          </div>
          <select 
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="bg-dash-bg border border-dash-border rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-neon-cyan/50"
          >
            <option value="ALL">All Actions</option>
            <option value="Enroll">Enroll</option>
            <option value="Verify">Verify</option>
            <option value="Cancel">Cancel</option>
            <option value="IntegrityCheck">IntegrityCheck</option>
          </select>
          <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg border border-dash-border text-sm font-bold uppercase tracking-widest text-slate-300 transition-colors">
             <Download size={16} /> Export
          </button>
        </div>
      </div>

      <div className="glass-panel flex-1 overflow-hidden flex flex-col">
        <div className="overflow-auto custom-scrollbar flex-1 relative">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-dash-surface text-slate-400 sticky top-0 z-10 border-b border-dash-border shadow-md">
              <tr>
                <th className="px-6 py-4 font-mono tracking-widest">Timestamp</th>
                <th className="px-6 py-4 font-mono tracking-widest">User ID</th>
                <th className="px-6 py-4 font-mono tracking-widest">Action</th>
                <th className="px-6 py-4 font-mono tracking-widest">Status</th>
                <th className="px-6 py-4 font-mono tracking-widest text-center">Score</th>
                <th className="px-6 py-4 font-mono tracking-widest">Source IP</th>
                <th className="px-6 py-4 font-mono tracking-widest w-10">Data</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map(log => (
                <React.Fragment key={log.id}>
                  <tr className="border-b border-dash-border hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-3 font-mono text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleString()}</td>
                    <td className="px-6 py-3 font-mono text-neon-cyan">{log.userId}</td>
                    <td className="px-6 py-3 uppercase tracking-wider text-xs">{log.action}</td>
                    <td className="px-6 py-3">
                      <span className={clsx(
                        "px-2 py-1 rounded text-[10px] uppercase tracking-widest font-bold",
                        log.success 
                          ? "bg-neon-green/10 text-neon-green border border-neon-green/20" 
                          : "bg-neon-magenta/10 text-neon-magenta border border-neon-magenta/20"
                      )}>
                        {log.success ? 'Success' : 'Failed'}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-center font-mono text-xs opacity-70">
                      {log.score && log.score !== "NaN" ? log.score : '-'}
                    </td>
                    <td className="px-6 py-3 font-mono text-xs opacity-50">{log.ip}</td>
                    <td className="px-6 py-3 text-center">
                      <button 
                        onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                        className="text-slate-500 hover:text-white"
                      >
                        <TerminalSquare size={16} />
                      </button>
                    </td>
                  </tr>
                  
                  {/* Expanded JSON view */}
                  {expandedLog === log.id && (
                    <tr className="bg-slate-900 border-b border-dash-border">
                      <td colSpan={7} className="px-6 py-4">
                        <div className="bg-dash-bg border border-dash-border rounded p-4 relative overflow-hidden">
                           <div className="absolute top-0 left-0 w-1 h-full bg-neon-cyan"></div>
                           <span className="text-xs uppercase tracking-widest text-slate-500 block mb-2 font-mono">Raw Payload Log</span>
                           <pre className="text-[10px] text-neon-cyan/80 font-mono whitespace-pre-wrap">
                             {JSON.stringify(log.metadata, null, 2)}
                           </pre>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500 font-mono">
                    No records found matching current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
