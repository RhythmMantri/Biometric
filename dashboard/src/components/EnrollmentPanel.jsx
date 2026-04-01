import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { Fingerprint, CheckCircle, ShieldAlert, Cpu } from 'lucide-react';
import clsx from 'clsx';
import TemplateVisualization from './TemplateVisualization';

const QualityGauge = ({ score }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  
  let color = '#00f0ff'; // cyan
  if (score < 50) color = '#ff003c'; // red
  else if (score < 75) color = '#ffaa00'; // orange
  else if (score >= 90) color = '#39ff14'; // green

  return (
    <div className="relative w-32 h-32 flex items-center justify-center">
      <svg className="absolute inset-0 w-full h-full transform -rotate-90">
        <circle cx="64" cy="64" r={radius} stroke="#1e293b" strokeWidth="8" fill="none" />
        <circle 
          cx="64" cy="64" r={radius} 
          stroke={color} strokeWidth="8" fill="none" 
          strokeDasharray={circumference} 
          strokeDashoffset={strokeDashoffset} 
          className="transition-all duration-700 ease-out"
          style={{ filter: `drop-shadow(0 0 4px ${color})` }}
        />
      </svg>
      <div className="flex flex-col items-center">
        <span className="text-2xl font-bold font-mono" style={{ color }}>{score}</span>
        <span className="text-[10px] text-slate-400 uppercase tracking-widest">Quality</span>
      </div>
    </div>
  );
};

export default function EnrollmentPanel() {
  const [userId, setUserId] = useState('');
  const [step, setStep] = useState(0); // 0: input, 1: scanning, 2: processing, 3: completed
  const [scanProgress, setScanProgress] = useState(0); // 0 to 3 samples
  const [qualityScore, setQualityScore] = useState(0);
  const [template, setTemplate] = useState(null);
  const [error, setError] = useState('');

  const handleEnroll = async () => {
    if (!userId.trim()) {
      setError('User ID is required');
      return;
    }
    setError('');
    setStep(1);
    
    // Simulate multi-shot enrollment
    for(let i = 1; i <= 3; i++) {
      await new Promise(r => setTimeout(r, 1000));
      setScanProgress(i);
      setQualityScore(prev => Math.min(100, prev + 25 + Math.floor(Math.random() * 20)));
    }
    
    setStep(2);
    
    try {
      const res = await api.enroll(userId, 3);
      if(res.data.success) {
        setTemplate(res.data.template);
        setStep(3);
      }
    } catch(err) {
      setError('Enrollment failed. Connection error.');
      setStep(0);
      setScanProgress(0);
    }
  };

  const reset = () => {
    setStep(0);
    setScanProgress(0);
    setQualityScore(0);
    setTemplate(null);
    setUserId('');
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-500">
      
      <div className="glass-panel p-6 max-w-2xl mx-auto">
        <h2 className="text-xl font-bold text-slate-100 uppercase tracking-widest mb-6 flex items-center gap-3">
          <Fingerprint className="text-neon-cyan" size={24} />
          Biometric Enrollment
        </h2>

        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-widest text-slate-400 mb-2">Target User ID</label>
              <input 
                type="text" 
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="e.g. usr-1025"
                className="w-full bg-dash-bg border border-dash-border rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan transition-colors"
              />
              {error && <p className="text-neon-magenta text-xs mt-2">{error}</p>}
            </div>
            <button 
              onClick={handleEnroll}
              className="w-full bg-neon-cyan/20 hover:bg-neon-cyan/30 text-neon-cyan border border-neon-cyan/50 py-3 rounded-lg font-bold tracking-widest uppercase transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] hover:shadow-[0_0_20px_rgba(0,240,255,0.4)]"
            >
              Begin Capture Sequence
            </button>
          </div>
        )}

        {(step === 1 || step === 2) && (
          <div className="flex flex-col items-center py-8">
            <QualityGauge score={qualityScore} />
            <div className="mt-8 flex items-center gap-4 w-full">
              {[1, 2, 3].map((shot) => (
                <div key={shot} className="flex-1">
                  <div className={clsx(
                    "h-2 w-full rounded-full transition-all duration-500",
                    scanProgress >= shot ? "bg-neon-cyan shadow-[0_0_8px_rgba(0,240,255,0.8)]" : "bg-dash-border"
                  )} />
                  <p className="text-[10px] text-center mt-2 text-slate-500 uppercase tracking-widest">Pass {shot}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm text-neon-cyan animate-pulse tracking-widest uppercase font-mono">
              {step === 1 ? 'Scanning Minutiae...' : 'Deriving Cancellable Template...'}
            </p>
          </div>
        )}

        {step === 3 && template && (
          <div className="space-y-6">
            <div className="bg-neon-green/10 border border-neon-green/30 rounded-xl p-4 flex items-center gap-4">
              <CheckCircle className="text-neon-green" size={28} />
              <div>
                <h4 className="text-neon-green font-bold tracking-wider">ENROLLMENT SUCCESSFUL</h4>
                <p className="text-xs text-slate-400">Template secured with bio-cryptographic transformation.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm bg-dash-bg rounded-lg border border-dash-border p-4">
              <div>
                <span className="text-slate-500 block uppercase text-[10px] tracking-widest">User ID</span>
                <span className="text-slate-200 font-mono">{userId}</span>
              </div>
              <div>
                <span className="text-slate-500 block uppercase text-[10px] tracking-widest">Template ID</span>
                <span className="text-slate-200 font-mono">{template.templateId}</span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500 block uppercase text-[10px] tracking-widest mt-2">HMAC-SHA256 Signature</span>
                <div className="flex items-center gap-2">
                  <span className="text-neon-cyan font-mono text-xs">{template.signature}</span>
                  <button onClick={() => navigator.clipboard.writeText(template.signature)} className="text-slate-500 hover:text-white transition-colors">Copy</button>
                </div>
              </div>
            </div>

            <button 
              onClick={reset}
              className="w-full bg-dash-border hover:bg-slate-700 text-slate-300 py-3 rounded-lg font-bold tracking-widest uppercase transition-all"
            >
              New Enrollment
            </button>
          </div>
        )}
      </div>

      {step === 3 && template && (
        <TemplateVisualization template={template} />
      )}
    </div>
  );
}
