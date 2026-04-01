import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Cpu, ServerCrash, Bug, ShieldAlert } from 'lucide-react';
import clsx from 'clsx';

export default function AttackSimulation() {
  const { users, addAlert } = useStore();
  const [activeSimulation, setActiveSimulation] = useState(null);
  const [simState, setSimState] = useState(0); // 0: clear, 1: running, 2: success (attack failed)
  const [selectedTarget, setSelectedTarget] = useState('');

  const simulateBreach = async () => {
    setActiveSimulation('breach');
    setSimState(1);
    await new Promise(r => setTimeout(r, 1500));
    setSimState(2);
    addAlert({
      id: `sim-${Date.now()}`,
      type: 'Database Breach',
      severity: 'High',
      timestamp: new Date().toISOString(),
      userId: 'DB-MAIN-01',
      acknowledged: false
    });
  };

  const simulateTamper = async () => {
    const targetId = selectedTarget || (users.length > 0 ? users[0].id : 'usr-target');
    setActiveSimulation('tamper');
    setSimState(1);
    await new Promise(r => setTimeout(r, 1500));
    setSimState(2);
    addAlert({
      id: `sim-${Date.now()}`,
      type: 'Tampering',
      severity: 'Critical',
      timestamp: new Date().toISOString(),
      userId: targetId,
      acknowledged: false
    });
  };

  const reset = () => {
    setActiveSimulation(null);
    setSimState(0);
    setSelectedTarget('');
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-8 border-b border-dash-border pb-4">
        <Cpu className="text-neon-magenta" size={32} />
        <div>
          <h2 className="text-2xl font-bold text-slate-100 uppercase tracking-widest">Penetration Engine</h2>
          <p className="text-sm text-slate-400 font-mono mt-1">Simulate adversarial scenarios against the biometric backend</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Scenario: Database Breach */}
        <div className="glass-panel p-6 border-t-2 border-t-orange-500 flex flex-col">
          <h3 className="text-lg font-bold tracking-wider text-slate-100 uppercase mb-4 flex items-center gap-2">
            <ServerCrash className="text-orange-500" size={20} /> Data Exfiltration
          </h3>
          <p className="text-sm text-slate-400 mb-6 flex-1">
            Simulates a total compromise of the template database. Demonstrates non-invertibility by proving the attacker cannot reverse the cryptographic template to raw minutiae.
          </p>
          
          {activeSimulation === 'breach' ? (
            <div className="bg-dash-bg p-4 rounded border border-dash-border mb-4 font-mono text-xs text-slate-300">
              {simState === 1 ? (
                <div className="text-orange-500 animate-pulse">DUMPING TABLES [██████░░░░] 60%</div>
              ) : (
                <div className="space-y-2">
                  <div className="text-neon-cyan">DUMP COMPLETE - 10,240 RECS</div>
                  <div className="text-slate-500">Attempting reverse transform mapping...</div>
                  <div className="text-neon-green bg-neon-green/10 border border-neon-green/30 p-2 rounded">
                    FAILURE: Irreversible Transformation Hash (Non-invertibility property holds)
                  </div>
                </div>
              )}
            </div>
          ) : null}

          <button 
            onClick={simulateBreach}
            disabled={simState === 1}
            className="w-full py-3 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 border border-orange-500/30 rounded uppercase tracking-widest text-sm font-bold transition-all"
          >
            Launch Breach Protocol
          </button>
        </div>

        {/* Scenario: Template Tampering */}
        <div className="glass-panel p-6 border-t-2 border-t-neon-magenta flex flex-col">
          <h3 className="text-lg font-bold tracking-wider text-slate-100 uppercase mb-4 flex items-center gap-2">
            <Bug className="text-neon-magenta" size={20} /> Template Tampering
          </h3>
          <p className="text-sm text-slate-400 mb-6 flex-1">
            Attempts to modify bits within an enrolled template to force a false accept. Demonstrates integrity protection via strict HMAC validation.
          </p>

          <div className="mb-4">
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-2">Target User</label>
            <select
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className="w-full bg-dash-bg border border-dash-border text-slate-200 rounded p-2 text-sm focus:outline-none focus:border-neon-magenta"
              disabled={simState === 1}
            >
              <option value="">-- Select Target (Defaults to First) --</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.id}</option>
              ))}
            </select>
          </div>

          {activeSimulation === 'tamper' ? (
            <div className="bg-dash-bg p-4 rounded border border-dash-border mb-4 font-mono text-xs text-slate-300">
              {simState === 1 ? (
                 <div className="text-neon-magenta animate-pulse">MUTATING BIT-STREAM [►]</div>
              ) : (
                <div className="space-y-2">
                  <div className="text-slate-500">Injecting modified template into auth pipeline...</div>
                  <div className="text-neon-magenta border border-neon-magenta/30 bg-neon-magenta/10 p-2 rounded flex items-center gap-2 mt-2">
                     <ShieldAlert size={16} /> INTEGRITY CHECK FAILED: HMAC MISMATCH
                  </div>
                </div>
              )}
            </div>
          ) : null}

          <button 
             onClick={simulateTamper}
             disabled={simState === 1}
             className="w-full py-3 bg-neon-magenta/10 hover:bg-neon-magenta/20 text-neon-magenta border border-neon-magenta/30 rounded uppercase tracking-widest text-sm font-bold transition-all"
          >
            Inject Payload
          </button>
        </div>

      </div>
      
      {simState === 2 && (
        <div className="flex justify-end pt-4">
          <button onClick={reset} className="text-sm text-slate-400 hover:text-white uppercase tracking-widest font-mono">
            [ Reset Simulation State ]
          </button>
        </div>
      )}
    </div>
  );
}
