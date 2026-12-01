import React, { useState, useEffect } from 'react';
import { PieChart, AlertOctagon, Users, DollarSign, ShieldAlert, RefreshCw, Activity, CheckCircle2, ArrowRight } from 'lucide-react';
import { api } from '../services/api';

export default function ImpactAnalysisPage() {
  const [impactData, setImpactData] = useState(null);
  const [selectedNode, setSelectedNode] = useState('ALL');
  const [isAutoRefresh, setIsAutoRefresh] = useState(true);
  const [loading, setLoading] = useState(false);

  const fetchImpact = async (node) => {
    try {
      setLoading(true);
      const res = await api.get(`/impact/analyze?failed_node=${node}`);
      setImpactData(res.data);
    } catch (e) {
      console.error('Impact fetch error', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImpact(selectedNode);
  }, [selectedNode]);

  useEffect(() => {
    if (!isAutoRefresh) return;
    const interval = setInterval(() => {
      fetchImpact(selectedNode);
    }, 3000);
    return () => clearInterval(interval);
  }, [selectedNode, isAutoRefresh]);

  const clusterNodes = ['ALL', 'DATABASE', 'SERVER-01', 'SERVER-02', 'REDIS-CACHE', 'API-GATEWAY'];

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="terminal-panel p-4 flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#FF5252]">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#E0E6E0] uppercase tracking-wide flex items-center gap-2">
            BUSINESS IMPACT ANALYSIS <span className="text-[#FF5252] text-xs px-2 py-0.5 border border-[#FF5252] rounded font-mono">REAL-TIME SERVICE DEPENDENCY ENGINE</span>
          </h2>
          <p className="text-xs font-mono text-[#8A9A8A]">
            Translates technical telemetry metrics & anomalies into live business metrics: financial exposure risk ($/hr revenue loss), active affected users, impacted microservices, and SLA priority flags (P1/P2/P3).
          </p>
        </div>

        <div className="flex items-center space-x-3 font-mono text-xs">
          <button
            onClick={() => setIsAutoRefresh(!isAutoRefresh)}
            className={`px-3 py-1.5 rounded font-bold border transition flex items-center gap-1.5 ${
              isAutoRefresh 
                ? 'bg-[#00E676]/10 text-[#00E676] border-[#00E676]' 
                : 'bg-[#131A13] text-[#8A9A8A] border-[#2A3A2A]'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isAutoRefresh ? 'animate-spin' : ''}`} />
            <span>{isAutoRefresh ? 'LIVE AUTO-SYNC (3s)' : 'PAUSED'}</span>
          </button>

          <button
            onClick={() => fetchImpact(selectedNode)}
            className="px-3 py-1.5 rounded font-bold bg-[#131A13] text-[#E0E6E0] border border-[#2A3A2A] hover:border-[#00E676] transition"
          >
            REFRESH NOW
          </button>
        </div>
      </div>

      {/* Target Component Selector */}
      <div className="terminal-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
        <span className="text-[#8A9A8A] flex items-center gap-2 font-bold">
          <Activity className="w-4 h-4 text-[#00E676]" />
          SELECT TARGET NODE / OVERVIEW TO EVALUATE REAL-TIME DEPENDENCY IMPACT:
        </span>
        <div className="flex flex-wrap gap-2">
          {clusterNodes.map((node) => (
            <button
              key={node}
              onClick={() => setSelectedNode(node)}
              className={`px-3 py-1.5 rounded font-bold transition border ${
                selectedNode === node 
                  ? 'bg-[#FF5252] text-white border-[#FF5252] shadow-lg shadow-[#FF5252]/20' 
                  : 'bg-[#131A13] text-[#8A9A8A] border-[#2A3A2A] hover:text-[#E0E6E0]'
              }`}
            >
              {node === 'ALL' ? '🌐 OVERVIEW (ALL CLUSTER)' : node}
            </button>
          ))}
        </div>
      </div>

      {/* Live Node Telemetry Banner */}
      {impactData?.node_telemetry && (
        <div className="terminal-panel p-3 bg-[#0A0F0A] border border-[#2A3A2A] font-mono text-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <span className="text-[#8A9A8A]">TARGET SCOPE [{impactData.root_component}]:</span>
            <span className={`px-2 py-0.5 rounded font-bold uppercase ${
              impactData.node_telemetry.status === 'healthy' ? 'bg-[#00E676]/20 text-[#00E676] border border-[#00E676]' :
              impactData.node_telemetry.status === 'warning' ? 'bg-[#FFD54F]/20 text-[#FFD54F] border border-[#FFD54F]' :
              'bg-[#FF5252]/20 text-[#FF5252] border border-[#FF5252]'
            }`}>
              {impactData.node_telemetry.status}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div><span className="text-[#8A9A8A]">AVG CPU:</span> <span className="text-[#E0E6E0] font-bold">{impactData.node_telemetry.cpu}%</span></div>
            <div><span className="text-[#8A9A8A]">LATENCY:</span> <span className="text-[#E0E6E0] font-bold">{impactData.node_telemetry.latency}ms</span></div>
            <div><span className="text-[#8A9A8A]">ERROR RATE:</span> <span className="text-[#FF5252] font-bold">{impactData.node_telemetry.error_rate}%</span></div>
            <div><span className="text-[#8A9A8A]">DEGRADATION:</span> <span className="text-[#FFD54F] font-bold">{impactData.node_telemetry.degradation_pct}%</span></div>
          </div>
        </div>
      )}

      {/* Summary KPI Cards */}
      {impactData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="terminal-panel p-4 space-y-1 border-l-2 border-l-[#FF5252]">
            <span className="text-xs font-mono text-[#8A9A8A]">SLA PRIORITY LEVEL</span>
            <div className="font-brand text-lg font-bold text-[#FF5252]">
              {impactData.priority_level}
            </div>
            <div className="text-[10px] font-mono text-[#8A9A8A]">SLA TARGET: {impactData.sla_target}</div>
          </div>

          <div className="terminal-panel p-4 space-y-1 border-l-2 border-l-[#FFD54F]">
            <span className="text-xs font-mono text-[#8A9A8A]">IMPACTED MICROSERVICES</span>
            <div className="font-brand text-2xl font-bold text-[#FFD54F]">
              {impactData.total_affected_services} Services
            </div>
            <div className="text-[10px] font-mono text-[#8A9A8A]">Direct & Transitive Dependents</div>
          </div>

          <div className="terminal-panel p-4 space-y-1 border-l-2 border-l-[#00E676]">
            <span className="text-xs font-mono text-[#8A9A8A]">ACTIVE AFFECTED USERS</span>
            <div className="font-brand text-2xl font-bold text-[#00E676]">
              {impactData.total_affected_users_formatted}
            </div>
            <div className="text-[10px] font-mono text-[#8A9A8A]">Live Concurrent Sessions</div>
          </div>

          <div className="terminal-panel p-4 space-y-1 border-l-2 border-l-[#FF5252]">
            <span className="text-xs font-mono text-[#8A9A8A]">FINANCIAL EXPOSURE RISK</span>
            <div className="font-brand text-2xl font-bold text-[#FF5252]">
              {impactData.estimated_financial_impact}
            </div>
            <div className="text-[10px] font-mono text-[#8A9A8A]">Hourly Revenue Loss Rate</div>
          </div>
        </div>
      )}

      {/* Wise Incident Triage Priority Box */}
      {impactData?.triage_recommendations && (
        <div className="terminal-panel p-4 space-y-3 border-l-4 border-l-[#FF5252] bg-[#0F0808]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#FF5252] font-bold uppercase flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#FF5252]" />
              INCIDENT TRIAGE PRIORITY PLAN (RANKED BY BUSINESS IMPACT)
            </span>
            <span className="text-[10px] font-mono text-[#8A9A8A] bg-[#1A0D0D] px-2 py-1 rounded border border-[#FF5252]/30">
              Rule: Resolve P1 incidents causing revenue loss first before addressing lower-tier warnings.
            </span>
          </div>

          <div className="space-y-2">
            {impactData.triage_recommendations.map((item, idx) => (
              <div key={idx} className="p-3 bg-[#131A13] border border-[#2A3A2A] rounded flex flex-col md:flex-row md:items-center justify-between gap-3 font-mono text-xs">
                <div className="flex items-center space-x-3">
                  <span className={`px-2.5 py-1 rounded font-bold border text-xs shrink-0 ${
                    item.priority.startsWith('P1') ? 'bg-[#FF5252]/20 text-[#FF5252] border-[#FF5252]' :
                    item.priority.startsWith('P2') ? 'bg-[#FFD54F]/20 text-[#FFD54F] border-[#FFD54F]' :
                    'bg-[#00E676]/20 text-[#00E676] border-[#00E676]'
                  }`}>
                    {item.priority}
                  </span>
                  <div>
                    <div className="font-bold text-[#E0E6E0] flex items-center gap-2">
                      <span>NODE: {item.node}</span>
                      {item.rev_loss > 0 && (
                        <span className="text-[#FF5252] font-bold">(${item.rev_loss.toLocaleString()}/hr Loss)</span>
                      )}
                    </div>
                    <div className="text-[#8A9A8A] text-[11px] mt-0.5">{item.reason}</div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-[#00E676] font-bold flex items-center gap-1">
                    <ArrowRight className="w-3.5 h-3.5" /> {item.action}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Impacted Services Inventory Table */}
      {impactData && (
        <div className="terminal-panel p-4 space-y-4">
          <div className="terminal-header -mx-4 -mt-4 mb-2 flex justify-between items-center">
            <span>DOWNSTREAM DEPENDENCY & LIVE AFFECTED APPLICATION LIST</span>
            <PieChart className="w-4 h-4 text-[#FF5252]" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#2A3A2A] text-[#8A9A8A] bg-[#0A0F0A]">
                  <th className="py-2.5 px-3">ROOT NODE</th>
                  <th className="py-2.5 px-3">MICROSERVICE / APP NAME</th>
                  <th className="py-2.5 px-3">CRITICALITY LEVEL</th>
                  <th className="py-2.5 px-3">SLA REQUIREMENT</th>
                  <th className="py-2.5 px-3">ACTIVE AFFECTED USERS</th>
                  <th className="py-2.5 px-3">REAL-TIME REVENUE RISK / HR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A3A2A]/50">
                {(impactData.impacted_services || []).map((srv, idx) => (
                  <tr key={idx} className="hover:bg-[#0A0F0A]/50 transition">
                    <td className="py-2.5 px-3 text-[#8A9A8A] font-bold">{srv.root_node || impactData.root_component}</td>
                    <td className="py-2.5 px-3 text-[#E0E6E0] font-bold">{srv.name}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                        srv.criticality.startsWith('P1') ? 'border-[#FF5252] text-[#FF5252] bg-[#FF5252]/10' :
                        srv.criticality.startsWith('P2') ? 'border-[#FFD54F] text-[#FFD54F] bg-[#FFD54F]/10' :
                        'border-[#00E676] text-[#00E676] bg-[#00E676]/10'
                      }`}>
                        {srv.criticality}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#8A9A8A]">{srv.sla}</td>
                    <td className="py-2.5 px-3 text-[#00E676]">{srv.users_affected.toLocaleString()} users</td>
                    <td className="py-2.5 px-3 text-[#FF5252] font-bold">{srv.revenue_risk_hr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
