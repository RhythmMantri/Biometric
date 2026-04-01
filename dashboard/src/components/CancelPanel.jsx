import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { api } from '../services/api';
import { RotateCcw, Link, FileJson } from 'lucide-react';
import clsx from 'clsx';

export default function CancelPanel() {
  const { users } = useStore();
  const [selectedUser, setSelectedUser] = useState('');
  const [canceling, setCanceling] = useState(false);
  const [result, setResult] = useState(null);

  const handleCancel = async () => {
    if (!selectedUser) return;
    setCanceling(true);
    try {
      const res = await api.cancel(selectedUser);
      setResult({ ...res.data, timestamp: new Date().toISOString() });
    } catch(err) {
      console.error(err);
    } finally {
      setCanceling(false);
    }
  };

  const user = users.find(u => u.id === selectedUser);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      <div className="glass-panel p-6 max-w-3xl mx-auto">
        <h2 className="text-xl font-bold text-slate-100 uppercase tracking-widest mb-6 flex items-center gap-3">
          <RotateCcw className="text-neon-cyan" size={24} />
          Revocation & Unlinkability
        </h2>

        <div className="space-y-6">
          <div>
            <label className="block text-xs uppercase tracking-widest text-slate-400 mb-2">Compromised Subject ID</label>
            <select 
              value={selectedUser}
              onChange={(e) => { setSelectedUser(e.target.value); setResult(null); }}
              className="w-full bg-dash-bg border border-dash-border rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan transition-colors"
            >
              <option value="">-- Select Identity to Revoke --</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.id} - Risk Score: {u.riskScore}</option>
              ))}
            </select>
          </div>

          {user && !result && (
            <div className="bg-neon-magenta/10 border border-neon-magenta/20 rounded p-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-neon-magenta font-bold uppercase tracking-widest">Warning: Irreversible Action</p>
                <p className="text-xs text-slate-400 mt-1 font-mono">The current transformation matrix for {user.id} will be destroyed and functionally unlinked.</p>
              </div>
            </div>
          )}

          <button 
            onClick={handleCancel}
            disabled={!selectedUser || canceling || result}
            className={clsx(
              "w-full py-4 rounded-lg font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-3",
              !selectedUser || canceling || result
                ? "bg-dash-border text-slate-500 cursor-not-allowed" 
                : "bg-neon-magenta/20 hover:bg-neon-magenta/30 text-neon-magenta border border-neon-magenta/50 shadow-[0_0_15px_rgba(255,0,60,0.2)]"
            )}
          >
            {canceling ? <><RotateCcw className="animate-spin" size={20} /> Re-Rolling Matrix...</> : 'Cancel & Generate New Template'}
          </button>
        </div>
      </div>

      {result && (
        <div className="glass-panel p-6 max-w-4xl mx-auto flex flex-col items-center">
           <h3 className="text-xl font-bold tracking-wider text-neon-green uppercase mb-8 flex items-center gap-2">
             <Link className="text-neon-green" size={24} /> Template Successfully Unlinked
           </h3>
           
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full text-center">
             <div className="bg-dash-bg p-4 rounded border border-dash-border">
               <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Old Template ID</span>
               <div className="text-slate-300 font-mono mt-2 break-all line-through opacity-50">tpl-compromised-{selectedUser}</div>
             </div>
             
             <div className="flex flex-col items-center justify-center">
               <span className="text-neon-cyan text-sm uppercase font-mono tracking-widest mb-1">Hamming Distance</span>
               <div className="text-3xl font-bold font-mono text-neon-cyan bg-neon-cyan/10 px-4 py-2 rounded-lg border border-neon-cyan/30">
                 {result.hammingDistance} <span className="text-xs">bits</span>
               </div>
               <span className="text-[10px] text-slate-400 uppercase mt-2 w-32 border-t border-dash-border pt-1">Mathematically Unrelated</span>
             </div>

             <div className="bg-dash-bg p-4 rounded border border-dash-border">
               <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">New Template ID</span>
               <div className="text-neon-green font-mono mt-2 break-all">{result.newTemplateId}</div>
             </div>
           </div>

           <div className="w-full mt-8 pt-6 border-t border-dash-border/50 flex items-center justify-between">
             <div className="text-xs text-slate-500 font-mono">
               Revocation Certificate Block: #{Math.floor(Math.random() * 90000) + 10000} <br />
               Timestamp: {result.timestamp}
             </div>
             <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded border border-slate-600 text-slate-300 text-xs tracking-widest uppercase transition-colors">
               <FileJson size={16} /> Download Cert
             </button>
           </div>
        </div>
      )}
    </div>
  );
}
