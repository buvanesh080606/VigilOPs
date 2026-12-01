import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, Terminal, AlertTriangle, Lock, Eye } from 'lucide-react';
import { api } from '../services/api';

export default function SecurityLogsPage() {
  const [securityData, setSecurityData] = useState(null);

  useEffect(() => {
    const fetchSecurity = async () => {
      try {
        const res = await api.get('/security/logs');
        setSecurityData(res.data);
      } catch (e) {
        console.error('Security fetch error', e);
      }
    };
    fetchSecurity();
  }, []);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="terminal-panel p-4 flex items-center justify-between border-l-4 border-l-[#00E676]">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#E0E6E0] uppercase tracking-wide flex items-center gap-2">
            SECURITY & LOG ANALYSIS <span className="text-[#00E676] text-xs px-2 py-0.5 border border-[#00E676] rounded font-mono">REAL-TIME SIEM THREAT DETECTOR</span>
          </h2>
          <p className="text-xs font-mono text-[#8A9A8A]">
            Continuous log stream auditing, suspicious authentication pattern recognition & anomaly threat intelligence
          </p>
        </div>
      </div>

      {/* Security KPI Summary Banner */}
      {securityData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="terminal-panel p-4 space-y-1 border-l-2 border-l-[#00E676]">
            <span className="text-xs font-mono text-[#8A9A8A]">SECURITY COMPLIANCE SCORE</span>
            <div className="font-brand text-2xl font-bold text-[#00E676]">
              {securityData.security_score}
            </div>
            <div className="text-[10px] font-mono text-[#8A9A8A]">SOC2 Baseline Active</div>
          </div>

          <div className="terminal-panel p-4 space-y-1 border-l-2 border-l-[#00E676]">
            <span className="text-xs font-mono text-[#8A9A8A]">THREAT STATE</span>
            <div className="font-brand text-xl font-bold text-[#00E676] uppercase">
              {securityData.threat_status}
            </div>
            <div className="text-[10px] font-mono text-[#8A9A8A]">Zero Active Breaches</div>
          </div>

          <div className="terminal-panel p-4 space-y-1 border-l-2 border-l-[#FF5252]">
            <span className="text-xs font-mono text-[#8A9A8A]">ACTIVE HIGH RISKS</span>
            <div className="font-brand text-2xl font-bold text-[#FF5252]">
              {securityData.active_threats} Blocked Events
            </div>
            <div className="text-[10px] font-mono text-[#8A9A8A]">Brute force & scanners</div>
          </div>

          <div className="terminal-panel p-4 space-y-1 border-l-2 border-l-[#FFD54F]">
            <span className="text-xs font-mono text-[#8A9A8A]">MEDIUM WARNINGS</span>
            <div className="font-brand text-2xl font-bold text-[#FFD54F]">
              {securityData.warnings} Warnings
            </div>
            <div className="text-[10px] font-mono text-[#8A9A8A]">Log volume variance</div>
          </div>
        </div>
      )}

      {/* Security Threat Event Table */}
      {securityData && (
        <div className="terminal-panel p-4 space-y-4">
          <div className="terminal-header -mx-4 -mt-4 mb-2">
            <span>DETECTED SECURITY EVENTS & SUSPICIOUS BEHAVIOR LOGS</span>
            <ShieldAlert className="w-4 h-4 text-[#FF5252]" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#2A3A2A] text-[#8A9A8A] bg-[#0A0F0A]">
                  <th className="py-2.5 px-3">TIMESTAMP</th>
                  <th className="py-2.5 px-3">EVENT TYPE</th>
                  <th className="py-2.5 px-3">SOURCE IP</th>
                  <th className="py-2.5 px-3">DESCRIPTION</th>
                  <th className="py-2.5 px-3">RISK LEVEL</th>
                  <th className="py-2.5 px-3">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A3A2A]/50">
                {(securityData.security_events || []).map((sec) => (
                  <tr key={sec.id} className="hover:bg-[#0A0F0A]/50">
                    <td className="py-2.5 px-3 text-[#8A9A8A]">{sec.timestamp}</td>
                    <td className="py-2.5 px-3 text-[#E0E6E0] font-bold">{sec.event_type}</td>
                    <td className="py-2.5 px-3 text-[#7C4DFF]">{sec.source_ip}</td>
                    <td className="py-2.5 px-3 text-[#8A9A8A] max-w-md">{sec.description}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                        sec.risk_level === 'HIGH' ? 'border-[#FF5252] text-[#FF5252] bg-[#FF5252]/10' : 'border-[#FFD54F] text-[#FFD54F]'
                      }`}>
                        {sec.risk_level}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded border border-[#00E676] text-[#00E676] bg-[#00E676]/10 text-[10px] font-bold">
                        {sec.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Terminal Live Log Stream View (Overpass Mono) */}
      {securityData && (
        <div className="terminal-panel p-4 space-y-3 font-mono">
          <div className="terminal-header -mx-4 -mt-4 mb-2">
            <span>REAL-TIME APPLICATION & SYSTEM LOG STREAM</span>
            <Terminal className="w-4 h-4 text-[#00E676]" />
          </div>

          <div className="bg-[#0A0F0A] border border-[#2A3A2A] rounded p-4 h-48 overflow-y-auto space-y-1.5 text-xs text-[#00E676]">
            {(securityData.live_log_stream || []).map((logLine, idx) => (
              <div key={idx} className="hover:bg-[#131A13] px-1 py-0.5 rounded flex items-center space-x-2">
                <span className="text-[#8A9A8A]">❯</span>
                <span>{logLine}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
