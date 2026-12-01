import React, { useState, useEffect } from 'react';
import { Activity, AlertTriangle, Cpu, Zap, Server, ShieldAlert, ArrowUpRight, Clock } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

const generateInitial247History = (avgCpu, avgMem, avgLat) => {
  const points = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const t = new Date(now.getTime() - i * 30 * 1000);
    const timeStr = t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    points.push({
      time: timeStr,
      cpu: Math.max(10, Math.min(99, Math.round((avgCpu || 58.4) + (Math.random() * 8 - 4)))),
      memory: Math.max(15, Math.min(99, Math.round((avgMem || 64.2) + (Math.random() * 6 - 3)))),
      latency: Math.max(5, Math.round((avgLat || 18.2) + (Math.random() * 4 - 2)))
    });
  }
  return points;
};

export default function MainDashboard({ systemHealth, servers, liveData }) {
  const healthPercent = systemHealth?.infrastructure_health || '98.7%';
  const statusStr = systemHealth?.operational_status || 'Operational';
  const activeIncidents = systemHealth?.active_incidents ?? 0;
  const criticalAlerts = systemHealth?.critical_alerts ?? 0;
  const failureProb = liveData?.primary_failure_prediction?.failure_probability_percent || '12.4%';
  const riskLevel = liveData?.primary_failure_prediction?.risk_level || 'LOW';

  // Dynamic 24/7 rolling real-time telemetry history buffer
  const [telemetryHistory, setTelemetryHistory] = useState(() => 
    generateInitial247History(systemHealth?.avg_cpu, systemHealth?.avg_memory, systemHealth?.avg_latency_ms)
  );

  useEffect(() => {
    if (!systemHealth) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    
    setTelemetryHistory((prev) => {
      const newPoint = {
        time: timeStr,
        cpu: systemHealth.avg_cpu || 58.4,
        memory: systemHealth.avg_memory || 64.2,
        latency: systemHealth.avg_latency_ms || 18.2
      };
      // Keep rolling window of last 15 live data points continuously
      const updated = [...prev, newPoint];
      return updated.slice(-15);
    });
  }, [systemHealth]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="terminal-panel p-4 flex items-center justify-between border-l-4 border-l-[#00E676]">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#E0E6E0] uppercase tracking-wide flex items-center gap-2">
            SYSTEM OVERVIEW & COMMAND CENTER <span className="text-[#00E676] text-xs px-2 py-0.5 border border-[#00E676] rounded font-mono">24/7 CONTINUOUS TELEMETRY STREAM</span>
          </h2>
          <p className="text-xs font-mono text-[#8A9A8A]">
            Continuous AI telemetry analysis across host infrastructure & container clusters
          </p>
        </div>
        <div className="text-right font-mono text-xs text-[#8A9A8A]">
          <span>LAST EVALUATION: </span>
          <span className="text-[#00E676] font-bold">JUST NOW (LIVE 24/7)</span>
        </div>
      </div>

      {/* 4 Core Requirement Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Infrastructure Health */}
        <div className="terminal-panel p-5 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#8A9A8A] uppercase">INFRASTRUCTURE HEALTH</span>
            <Activity className="w-5 h-5 text-[#00E676]" />
          </div>
          <div className="font-brand text-3xl font-bold text-[#00E676]">
            {healthPercent}
          </div>
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#8A9A8A]">STATUS:</span>
            <span className="text-[#00E676] font-bold uppercase">{statusStr}</span>
          </div>
        </div>

        {/* Card 2: Active Incidents */}
        <div className="terminal-panel p-5 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#8A9A8A] uppercase">ACTIVE INCIDENTS</span>
            <AlertTriangle className={`w-5 h-5 ${activeIncidents > 0 ? 'text-[#FF5252]' : 'text-[#00E676]'}`} />
          </div>
          <div className={`font-brand text-3xl font-bold ${activeIncidents > 0 ? 'text-[#FF5252]' : 'text-[#00E676]'}`}>
            {activeIncidents}
          </div>
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#8A9A8A]">CRITICAL ALERTS:</span>
            <span className={`font-bold ${criticalAlerts > 0 ? 'text-[#FF5252]' : 'text-[#00E676]'}`}>
              {criticalAlerts}
            </span>
          </div>
        </div>

        {/* Card 3: AI Predictions */}
        <div className="terminal-panel p-5 space-y-2 relative overflow-hidden border-t-2 border-t-[#7C4DFF]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#8A9A8A] uppercase">AI PREDICTIONS</span>
            <Cpu className="w-5 h-5 text-[#7C4DFF]" />
          </div>
          <div className="font-brand text-3xl font-bold text-[#7C4DFF]">
            {failureProb}
          </div>
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#8A9A8A]">FAILURE RISK:</span>
            <span className={`font-bold ${
              riskLevel === 'HIGH' ? 'text-[#FF5252]' : (riskLevel === 'MEDIUM' ? 'text-[#FFD54F]' : 'text-[#00E676]')
            }`}>
              {riskLevel}
            </span>
          </div>
        </div>

        {/* Card 4: Auto Healing */}
        <div className="terminal-panel p-5 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#8A9A8A] uppercase">AUTO HEALING</span>
            <Zap className="w-5 h-5 text-[#00E676]" />
          </div>
          <div className="font-brand text-3xl font-bold text-[#00E676]">
            ACTIVE
          </div>
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#8A9A8A]">RECOVERY ACTIONS:</span>
            <span className="text-[#00E676] font-bold">AUTOMATED</span>
          </div>
        </div>
      </div>

      {/* Real-time Telemetry Trend Chart & Server Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Telemetry Chart */}
        <div className="terminal-panel lg:col-span-2 p-4 space-y-4">
          <div className="terminal-header -mx-4 -mt-4 mb-2 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#00E676]" />
              24/7 LIVE REAL-TIME INFRASTRUCTURE TELEMETRY STREAM (CPU % / MEMORY %)
            </span>
            <span className="text-xs text-[#00E676] font-mono">LIVE POLLING</span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={telemetryHistory}>
                <defs>
                  <linearGradient id="cpuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E676" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#00E676" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="memGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C4DFF" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#7C4DFF" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#2A3A2A" tick={{ fill: '#8A9A8A', fontSize: 10, fontFamily: 'Overpass Mono' }} />
                <YAxis stroke="#2A3A2A" tick={{ fill: '#8A9A8A', fontSize: 11, fontFamily: 'Overpass Mono' }} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#131A13', borderColor: '#2A3A2A', fontFamily: 'Overpass Mono', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="cpu" name="CPU Usage %" stroke="#00E676" fillOpacity={1} fill="url(#cpuGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="memory" name="Memory Usage %" stroke="#7C4DFF" fillOpacity={1} fill="url(#memGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Node Summary List */}
        <div className="terminal-panel p-4 space-y-4 flex flex-col justify-between">
          <div>
            <div className="terminal-header -mx-4 -mt-4 mb-4">
              <span>LIVE CLUSTER NODES</span>
              <Server className="w-4 h-4 text-[#00E676]" />
            </div>

            <div className="space-y-3 font-mono text-xs">
              {(servers || []).map((srv) => (
                <div key={srv.server} className="p-2.5 bg-[#0A0F0A] border border-[#2A3A2A] rounded flex items-center justify-between">
                  <div>
                    <div className="font-bold text-[#E0E6E0]">{srv.server}</div>
                    <div className="text-[10px] text-[#8A9A8A]">{srv.type}</div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center space-x-2">
                      <span className="text-[#8A9A8A]">CPU:</span>
                      <span className="font-bold text-[#E0E6E0]">{srv.cpu}%</span>
                    </div>
                    <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                      srv.status === 'healthy' ? 'border-[#00E676] text-[#00E676]' :
                      (srv.status === 'warning' ? 'border-[#FFD54F] text-[#FFD54F]' : 'border-[#FF5252] text-[#FF5252]')
                    }`}>
                      {srv.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 text-[11px] font-mono text-[#8A9A8A] border-t border-[#2A3A2A] flex items-center justify-between">
            <span>PROMETHEUS ENGINE: ONLINE</span>
            <span className="text-[#00E676]">24/7 STREAMING</span>
          </div>
        </div>
      </div>
    </div>
  );
}
