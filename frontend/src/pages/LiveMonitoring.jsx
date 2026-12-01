import React from 'react';
import { Server, Database, Container, Activity, Cpu, HardDrive, Wifi, Clock, AlertCircle } from 'lucide-react';

export default function LiveMonitoring({ servers, containers, isConnected }) {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="terminal-panel p-4 flex items-center justify-between border-l-4 border-l-[#00E676]">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#E0E6E0] uppercase tracking-wide">
            LIVE INFRASTRUCTURE MONITORING
          </h2>
          <p className="text-xs font-mono text-[#8A9A8A]">
            Real-time metric telemetry scraped from Docker Daemon, cAdvisor & Node Exporters
          </p>
        </div>
        <div className="flex items-center space-x-2 font-mono text-xs text-[#00E676] bg-[#0A0F0A] border border-[#2A3A2A] px-3 py-1.5 rounded">
          <Activity className="w-4 h-4 animate-pulse" />
          <span>SOCKET STREAM ACTIVE</span>
        </div>
      </div>

      {/* Server & Database Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {(servers || []).map((srv) => {
          const isWarning = srv.status === 'warning';
          const isCritical = srv.status === 'critical';
          const borderClass = isCritical ? 'border-[#FF5252]' : (isWarning ? 'border-[#FFD54F]' : 'border-[#2A3A2A]');
          const badgeClass = isCritical ? 'bg-[#FF5252]/10 text-[#FF5252] border-[#FF5252]' : 
                            (isWarning ? 'bg-[#FFD54F]/10 text-[#FFD54F] border-[#FFD54F]' : 'bg-[#00E676]/10 text-[#00E676] border-[#00E676]');
          const Icon = srv.server === 'DATABASE' ? Database : Server;

          return (
            <div key={srv.server} className={`terminal-panel p-5 space-y-4 border ${borderClass} relative`}>
              <div className="flex items-center justify-between border-b border-[#2A3A2A] pb-3">
                <div className="flex items-center space-x-3">
                  <Icon className={`w-5 h-5 ${isCritical ? 'text-[#FF5252]' : (isWarning ? 'text-[#FFD54F]' : 'text-[#00E676]')}`} />
                  <div>
                    <h3 className="font-brand font-bold text-base text-[#E0E6E0]">{srv.server}</h3>
                    <p className="text-[10px] font-mono text-[#8A9A8A]">{srv.type}</p>
                  </div>
                </div>
                <span className={`text-xs font-mono font-bold uppercase px-2 py-1 border rounded ${badgeClass}`}>
                  {srv.status === 'healthy' ? (srv.server === 'DATABASE' ? 'ONLINE' : 'HEALTHY') : srv.status}
                </span>
              </div>

              {/* Server Stats Grid */}
              <div className="space-y-3 font-mono text-xs">
                {/* CPU */}
                <div>
                  <div className="flex justify-between text-[#8A9A8A] mb-1">
                    <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5" /> CPU Usage:</span>
                    <span className={`font-bold ${srv.cpu > 85 ? 'text-[#FF5252]' : 'text-[#E0E6E0]'}`}>{srv.cpu}%</span>
                  </div>
                  <div className="w-full bg-[#0A0F0A] h-2 rounded overflow-hidden border border-[#2A3A2A]">
                    <div 
                      className={`h-full transition-all duration-500 ${srv.cpu > 85 ? 'bg-[#FF5252]' : (srv.cpu > 75 ? 'bg-[#FFD54F]' : 'bg-[#00E676]')}`}
                      style={{ width: `${srv.cpu}%` }}
                    />
                  </div>
                </div>

                {/* Memory */}
                <div>
                  <div className="flex justify-between text-[#8A9A8A] mb-1">
                    <span className="flex items-center gap-1"><HardDrive className="w-3.5 h-3.5" /> Memory:</span>
                    <span className={`font-bold ${srv.memory > 85 ? 'text-[#FF5252]' : 'text-[#E0E6E0]'}`}>{srv.memory}%</span>
                  </div>
                  <div className="w-full bg-[#0A0F0A] h-2 rounded overflow-hidden border border-[#2A3A2A]">
                    <div 
                      className={`h-full transition-all duration-500 ${srv.memory > 85 ? 'bg-[#FF5252]' : (srv.memory > 75 ? 'bg-[#FFD54F]' : 'bg-[#00E676]')}`}
                      style={{ width: `${srv.memory}%` }}
                    />
                  </div>
                </div>

                {/* Network or Latency */}
                {srv.server === 'DATABASE' ? (
                  <div className="flex justify-between items-center p-2 bg-[#0A0F0A] border border-[#2A3A2A] rounded">
                    <span className="flex items-center gap-1 text-[#8A9A8A]"><Clock className="w-3.5 h-3.5" /> Query Latency:</span>
                    <span className={`font-bold ${srv.latency > 100 ? 'text-[#FF5252]' : 'text-[#00E676]'}`}>{srv.latency}ms</span>
                  </div>
                ) : (
                  <div className="flex justify-between items-center p-2 bg-[#0A0F0A] border border-[#2A3A2A] rounded">
                    <span className="flex items-center gap-1 text-[#8A9A8A]"><Wifi className="w-3.5 h-3.5" /> Network Traffic:</span>
                    <span className="font-bold text-[#E0E6E0]">{srv.network}%</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Docker Containers Inventory Table */}
      <div className="terminal-panel p-4 space-y-4">
        <div className="terminal-header -mx-4 -mt-4 mb-2">
          <span>DOCKER CONTAINER HEALTH & METRIC AGENT INVENTORY</span>
          <Container className="w-4 h-4 text-[#00E676]" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#2A3A2A] text-[#8A9A8A] bg-[#0A0F0A]">
                <th className="py-2.5 px-3">CONTAINER ID</th>
                <th className="py-2.5 px-3">NAME</th>
                <th className="py-2.5 px-3">IMAGE TAG</th>
                <th className="py-2.5 px-3">STATE</th>
                <th className="py-2.5 px-3">HEALTH STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A3A2A]/50">
              {(containers || []).map((c) => (
                <tr key={c.id} className="hover:bg-[#0A0F0A]/50">
                  <td className="py-2.5 px-3 text-[#7C4DFF] font-bold">{c.id}</td>
                  <td className="py-2.5 px-3 text-[#E0E6E0] font-bold">{c.name}</td>
                  <td className="py-2.5 px-3 text-[#8A9A8A]">{c.image}</td>
                  <td className="py-2.5 px-3 uppercase text-[#8A9A8A]">{c.state}</td>
                  <td className="py-2.5 px-3">
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${
                      c.status === 'healthy' ? 'border-[#00E676] text-[#00E676] bg-[#00E676]/10' : 'border-[#FF5252] text-[#FF5252] bg-[#FF5252]/10'
                    }`}>
                      {c.status}
                    </span>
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
