import React, { useEffect, useRef } from 'react';
import { Cpu, Maximize2 } from 'lucide-react';
import clsx from 'clsx';

export default function TemplateVisualization({ template }) {
  const canvasRef = useRef(null);
  
  // Render Minutiae Canvas
  useEffect(() => {
    if (!canvasRef.current || !template.minutiae) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Clear
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw grid background
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for(let i=0; i<300; i+=20) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 300); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(300, i); ctx.stroke();
    }

    // Draw Minutiae
    template.minutiae.forEach(m => {
      // Scale coordinates from 0..200 (mock data) to 0..300 (canvas)
      const x = (m.x / 200) * 300;
      const y = (m.y / 200) * 300;
      
      const isEnding = m.type === 'ending';
      const color = isEnding ? '#ff003c' : '#00f0ff'; // red for ending, cyan for bifurcation
      
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
      
      // Draw direction vector
      ctx.beginPath();
      ctx.moveTo(x, y);
      const angleRad = (m.angle * Math.PI) / 180;
      ctx.lineTo(x + Math.cos(angleRad) * 15, y + Math.sin(angleRad) * 15);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    
  }, [template]);

  if (!template) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4">
      {/* Minutiae Scatter View */}
      <div className="glass-panel p-6 flex flex-col">
        <h3 className="text-lg font-bold tracking-wider text-slate-100 uppercase mb-4 flex justify-between items-center">
          <span>Raw Minutiae Space</span>
          <span className="text-xs text-slate-400 font-mono lowercase">pts: {template.minutiae?.length}</span>
        </h3>
        <div className="bg-dash-bg rounded-lg border border-dash-border p-2 flex items-center justify-center relative overflow-hidden group">
          <canvas 
            ref={canvasRef} 
            width={300} 
            height={300} 
            className="rounded"
            style={{ width: '100%', maxWidth: '300px', height: 'auto' }}
          />
          <div className="absolute top-2 right-2 flex flex-col gap-2 bg-dash-surface/80 p-2 rounded border border-dash-border text-[10px] font-mono tracking-widest">
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-neon-cyan border border-black"></span> Bifurcation</div>
            <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-neon-magenta border border-black"></span> Ridge Ending</div>
          </div>
        </div>
      </div>

      {/* Binary Template View */}
      <div className="glass-panel p-6 flex flex-col">
        <h3 className="text-lg font-bold tracking-wider text-slate-100 uppercase mb-4 flex justify-between items-center">
          <span>Encrypted Template</span>
          <Cpu className="text-neon-magenta animate-pulse" size={18} />
        </h3>
        <div className="bg-dash-bg rounded-lg border border-dash-border p-4 flex-1 flex flex-col justify-center items-center">
          
          <div className="grid grid-cols-16 gap-[2px] mb-4">
            {template.binary?.map((bit, idx) => (
              <div 
                key={idx}
                className={clsx(
                  "w-3 h-3 sm:w-4 sm:h-4 lg:w-3 lg:h-3 xl:w-5 xl:h-5 rounded-sm transition-all duration-300",
                  bit === 1 
                    ? "bg-neon-cyan shadow-[0_0_5px_rgba(0,240,255,0.6)]" 
                    : "bg-dash-surface border border-dash-border"
                )}
                title={`Bit ${idx}: ${bit}`}
              />
            ))}
          </div>

          <div className="w-full text-center mt-auto">
             <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-1">256-Bit Block</div>
             <p className="text-xs font-mono text-neon-cyan break-all px-4">
               {template.binary?.slice(0, 32).join('')}...
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
