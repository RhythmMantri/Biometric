import React from 'react';
import { useStore } from '../store/useStore';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, ReferenceLine } from 'recharts';
import { ShieldCheck, Users, Fingerprint, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';

const StatCard = ({ title, value, icon: Icon, trend, trendUp, colorClass }) => (
  <div className={clsx("glass-panel p-6 flex items-center justify-between relative overflow-hidden group", colorClass)}>
    <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
    <div>
      <p className="text-slate-400 text-sm font-medium mb-1 tracking-wider">{title}</p>
      <h3 className="text-3xl font-bold text-white tracking-tight">{value}</h3>
      {trend && (
        <p className={clsx("text-xs font-mono mt-2", trendUp ? "text-neon-green" : "text-neon-magenta")}>
          {trendUp ? '▲' : '▼'} {trend}
        </p>
      )}
    </div>
    <div className={clsx("p-3 rounded-xl bg-opacity-10", "bg-white")}>
      <Icon size={28} className="opacity-80" />
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel p-4 !bg-dash-bg/95 border border-dash-border">
        <p className="text-neon-cyan text-sm mb-2 pb-2 border-b border-dash-border/50 font-mono">
          {label}
        </p>
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center gap-3 space-y-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-slate-300 text-xs uppercase tracking-wider">{entry.name}:</span>
            <span className="text-white font-mono font-bold text-sm">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function MetricsDashboard() {
  const { metrics } = useStore();

  const mockTimeData = Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    integrity: 95 + Math.random() * 5 - (i === 14 ? 12 : 0) // Dip at 14:00
  }));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-500">
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="TOTAL USERS" value={metrics.totalUsers} icon={Users} trend="4.2%" trendUp colorClass="hover:border-neon-cyan/50" />
        <StatCard title="ACTIVE TEMPLATES" value={metrics.activeTemplates} icon={Fingerprint} trend="12.5%" trendUp colorClass="hover:border-neon-cyan/50" />
        <StatCard title="SUCCESS RATE" value={`${metrics.successRate}%`} icon={ShieldCheck} trend="0.1%" trendUp colorClass="hover:border-neon-green/50" />
        <StatCard title="INCIDENTS" value={metrics.incidents} icon={AlertTriangle} trend="2 detected" trendUp={false} colorClass="hover:border-neon-magenta/50 text-neon-magenta" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* FAR/FRR Chart */}
        <div className="glass-panel p-6 lg:col-span-2 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold tracking-wider text-slate-100 uppercase">System Error Rates (FAR vs FRR)</h3>
            <span className="px-3 py-1 bg-neon-cyan/10 border border-neon-cyan/20 text-neon-cyan text-xs font-mono rounded-full">
              EER: 1.15% @ Thresh: 0.3
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.farFrrData} margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="threshold" stroke="#64748b" tickFormatter={(val) => `Th: ${val}`} />
                <YAxis stroke="#64748b" unit="%" />
                <RTooltip content={<CustomTooltip />} />
                <ReferenceLine x={0.3} stroke="#ffaa00" strokeDasharray="3 3" label={{ position: 'top', value: 'Optimal Threshold', fill: '#ffaa00', fontSize: 12 }} />
                <Line type="monotone" dataKey="far" name="False Accept Rate" stroke="#ff003c" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="frr" name="False Reject Rate" stroke="#00f0ff" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Incidents Pie Chart */}
        <div className="glass-panel p-6 flex flex-col">
          <h3 className="text-lg font-bold tracking-wider text-slate-100 uppercase mb-4">Threat Vectors</h3>
          <div className="h-64 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={metrics.incidentTypes}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {metrics.incidentTypes?.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RTooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {metrics.incidentTypes?.map(inc => (
              <div key={inc.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: inc.color }} />
                <span className="text-xs text-slate-300 uppercase tracking-widest">{inc.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Integrity Trend and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6">
          <h3 className="text-lg font-bold tracking-wider text-slate-100 uppercase mb-6 flex items-center gap-2">
            <ShieldCheck size={20} className="text-neon-green" />
            Global Integrity Score
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIntegrity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#39ff14" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#39ff14" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis stroke="#64748b" domain={['dataMin - 5', 100]} tick={{ fontSize: 12 }} />
                <RTooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="integrity" name="Integrity Score" stroke="#39ff14" strokeWidth={3} fillOpacity={1} fill="url(#colorIntegrity)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel p-6 flex flex-col">
          <h3 className="text-lg font-bold tracking-wider text-slate-100 uppercase mb-4">Daily Verifications</h3>
          <div className="h-64 w-full flex-1">
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.dailyVerifications} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" tick={{ fontSize: 12 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                <RTooltip content={<CustomTooltip />} />
                <Bar dataKey="passes" name="Successful" stackId="a" fill="#00f0ff" radius={[0, 0, 4, 4]} />
                <Bar dataKey="fails" name="Rejected" stackId="a" fill="#ff003c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
    </div>
  );
}
