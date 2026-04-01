import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { api } from '../services/api';
import { Shield, Target, AlertTriangle, Fingerprint } from 'lucide-react';
import clsx from 'clsx';

const MatchGauge = ({ score, threshold }) => {
  const isMatch = score >= threshold;
  
  let color = '#ff003c'; // red
  if (score >= 0.3 && score < threshold) color = '#ffaa00'; // orange
  if (isMatch) color = '#39ff14'; // green

  // Rotation logic: -90deg is 0, +90deg is 1.0 score
  const rotation = -90 + (score * 180);

  return (
    <div className="relative w-48 h-24 mb-4 flex justify-center overflow-hidden">
      {/* Semi-Circle Background */}
      <div className="absolute top-0 w-48 h-48 rounded-full border-[16px] border-dash-border border-b-transparent border-l-transparent transform -rotate-45" />
      
      {/* Active Arc (simulated using rotation mask for simplicity without complex SVG math, but let's just use CSS for needle) */}
      <div 
        className="absolute bottom-0 w-2 h-24 origin-bottom rounded-full transition-transform duration-1000 ease-out z-10"
        style={{ transform: `rotate(${rotation}deg)`, backgroundColor: color }}
      />
      
      {/* Center Pivot */}
      <div className="absolute bottom-[-10px] w-6 h-6 rounded-full bg-slate-800 border-4 border-slate-600 z-20" />
      
      <div className="absolute top-10 flex flex-col items-center">
        <span className="text-3xl font-bold font-mono tracking-tighter" style={{ color }}>{score.toFixed(3)}</span>
        <span className="text-[10px] uppercase tracking-widest text-slate-400">{isMatch ? 'Match' : 'No Match'}</span>
      </div>
    </div>
  );
};

export default function VerificationPanel() {
  const { users } = useStore();
  const [selectedUser, setSelectedUser] = useState('');
  const [threshold, setThreshold] = useState(0.3);
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState(null);

  const handleVerify = async () => {
    if (!selectedUser) return;
    setVerifying(true);
    setResult(null);

    try {
      // Simulate reading sensor and getting minutiae
      await new Promise(r => setTimeout(r, 1000));
      
      // Mock API verify call
      const res = await api.verify(selectedUser, []);
      setResult(res.data);
    } catch(err) {
      console.error(err);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Authentication Controls */}
      <div className="glass-panel p-6 lg:col-span-1">
        <h2 className="text-xl font-bold text-slate-100 uppercase tracking-widest mb-6 flex items-center gap-3">
          <Shield className="text-neon-cyan" size={24} />
          Authentication
        </h2>

        <div className="space-y-6">
          <div>
            <label className="block text-xs uppercase tracking-widest text-slate-400 mb-2">Subject Identity</label>
            <select 
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full bg-dash-bg border border-dash-border rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan transition-colors"
            >
              <option value="">-- Select Identity --</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.id} - {u.name}</option>
              ))}
            </select>
          </div>

          <div>
             <label className="flex justify-between text-xs uppercase tracking-widest text-slate-400 mb-2">
               <span>Tolerance Threshold</span>
               <span className="font-mono text-neon-cyan">{threshold.toFixed(2)}</span>
             </label>
             <input 
               type="range"
               min="0.1" max="0.5" step="0.05"
               value={threshold}
               onChange={(e) => setThreshold(parseFloat(e.target.value))}
               className="w-full h-2 bg-dash-border rounded-lg appearance-none cursor-pointer accent-neon-cyan"
             />
          </div>

          <button 
             onClick={handleVerify}
             disabled={!selectedUser || verifying}
             className={clsx(
               "w-full py-4 rounded-lg font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-3",
               !selectedUser || verifying 
                 ? "bg-dash-border text-slate-500 cursor-not-allowed" 
                 : "bg-neon-cyan/20 hover:bg-neon-cyan/30 text-neon-cyan border border-neon-cyan/50 shadow-[0_0_15px_rgba(0,240,255,0.2)]"
             )}
          >
             {verifying ? (
               <><Target className="animate-spin" size={20} /> Analyzing Minutiae...</>
             ) : (
               <><Fingerprint size={20} /> Request Verification</>
             )}
          </button>
        </div>
      </div>

      {/* Verification Result Board */}
      <div className="glass-panel p-6 lg:col-span-2 flex flex-col items-center justify-center min-h-[400px]">
        {verifying ? (
          <div className="flex flex-col items-center">
            <div className="w-32 h-32 relative flex items-center justify-center">
              <div className="absolute inset-0 border-[4px] border-t-neon-cyan border-r-neon-cyan border-b-transparent border-l-transparent rounded-full animate-spin"></div>
              <Shield className="text-neon-cyan animate-pulse" size={40} />
            </div>
            <p className="mt-8 text-slate-400 uppercase tracking-widest font-mono text-sm">
              Applying Cryptographic Transforms...
            </p>
          </div>
        ) : result ? (
          <div className="flex flex-col items-center w-full animate-in zoom-in-95 duration-500">
            <MatchGauge score={result.score} threshold={threshold} />
            
            <div className={clsx(
              "mt-8 p-6 rounded-xl w-full max-w-sm border backdrop-blur-sm text-center",
              result.score >= threshold
                ? "bg-neon-green/10 border-neon-green/30 shadow-[0_0_30px_rgba(57,255,20,0.1)]"
                : "bg-neon-magenta/10 border-neon-magenta/30 shadow-[0_0_30px_rgba(255,0,60,0.1)]"
            )}>
              <h3 className={clsx(
                "text-2xl font-bold tracking-widest uppercase mb-2",
                result.score >= threshold ? "text-neon-green" : "text-neon-magenta"
              )}>
                {result.score >= threshold ? "ACCESS GRANTED" : "ACCESS DENIED"}
              </h3>
              <p className="text-sm text-slate-400 font-mono">
                Similarity Score: {result.score.toFixed(4)}
              </p>
            </div>

            {/* Subsystem checks */}
            <div className="flex gap-6 mt-8">
              <div className="flex items-center gap-2">
                <div className={clsx("w-3 h-3 rounded-full", result.integrityPassed ? "bg-neon-green" : "bg-neon-magenta")} />
                <span className="text-xs uppercase tracking-widest text-slate-500">Integrity Check</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-neon-green" />
                <span className="text-xs uppercase tracking-widest text-slate-500">Liveness Detect</span>
              </div>
            </div>

          </div>
        ) : (
          <div className="text-center opacity-50 flex flex-col items-center">
            <Target size={64} className="text-slate-600 mb-4" />
            <p className="text-slate-400 uppercase tracking-widest font-mono">Awaiting Input Stream</p>
          </div>
        )}
      </div>

    </div>
  );
}
