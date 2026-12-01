import React, { useState, useEffect } from 'react';
import { Zap, Play, RotateCcw, CheckCircle2, Clock, Terminal, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';

export default function AutoHealingPage() {
  const [logs, setLogs] = useState([]);
  const [executing, setExecuting] = useState(false);
  const [lastAction, setLastAction] = useState(null);
  const [selectedService, setSelectedService] = useState('DATABASE');

  const fetchLogs = async () => {
    try {
      const res = await api.get('/auto-heal/logs');
      setLogs(res.data);
    } catch (e) {
      console.error('Fetch auto-heal logs error', e);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const triggerAutoHeal = async (serviceName) => {
    setExecuting(true);
    setLastAction({
      service: serviceName,
      before_state: 'OFFLINE / DEGRADED',
      after_state: 'RESTARTING ENGINE...',
      status: 'EXECUTING'
    });

    try {
      const res = await api.post('/auto-heal/execute', { service_name: serviceName });
      setLastAction(res.data);
      await fetchLogs();
    } catch (e) {
      console.error('Auto-heal execute error', e);
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="terminal-panel p-4 flex items-center justify-between border-l-4 border-l-[#00E676]">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#E0E6E0] uppercase tracking-wide flex items-center gap-2">
            AUTONOMOUS AUTO-HEALING ENGINE <span className="text-[#00E676] text-xs px-2 py-0.5 border border-[#00E676] rounded font-mono">DOCKER AUTOMATION CONTROL</span>
          </h2>
          <p className="text-xs font-mono text-[#8A9A8A]">
            Self-healing infrastructure automation executing automated container restarts & dynamic resource recovery
          </p>
        </div>
      </div>

      {/* Manual Test Action Panel */}
      <div className="terminal-panel p-5 space-y-4 border border-[#2A3A2A]">
        <div className="terminal-header -mx-5 -mt-5 mb-2">
          <span>TRIGGER AUTONOMOUS SERVICE RECOVERY ACTION</span>
          <Zap className="w-4 h-4 text-[#00E676]" />
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs">
          <div className="flex items-center space-x-3 w-full md:w-auto">
            <span className="text-[#8A9A8A]">TARGET SERVICE:</span>
            <select
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              className="bg-[#0A0F0A] border border-[#2A3A2A] rounded p-2 text-[#00E676] outline-none font-bold"
            >
              <option value="DATABASE">Postgres Database Cluster</option>
              <option value="SERVER-01">SERVER-01 Application Node</option>
              <option value="SERVER-02">SERVER-02 Application Node</option>
              <option value="REDIS-CACHE">Redis Cache Cluster</option>
            </select>
          </div>

          <button
            onClick={() => triggerAutoHeal(selectedService)}
            disabled={executing}
            className="w-full md:w-auto bg-[#00E676] hover:bg-[#00C865] text-[#0A0F0A] px-6 py-2.5 rounded font-mono text-xs font-bold transition flex items-center justify-center space-x-2 shrink-0"
          >
            <RotateCcw className={`w-4 h-4 ${executing ? 'animate-spin' : ''}`} />
            <span>{executing ? 'EXECUTING DOCKER RESTART...' : `RECOVER ${selectedService} SERVICE`}</span>
          </button>
        </div>

        {/* Action Result Visual State Transition: Before (OFFLINE) -> After (RUNNING) */}
        {lastAction && (
          <div className="p-4 bg-[#0A0F0A] border border-[#00E676] rounded space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-[#2A3A2A] pb-2">
              <span className="font-bold text-[#E0E6E0]">SERVICE RECOVERY EXECUTION SNAPSHOT</span>
              <span className="text-[#00E676] font-bold">STATUS: {lastAction.status}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 bg-[#131A13] border border-[#FF5252] rounded space-y-1">
                <span className="text-[#FF5252] font-bold block">BEFORE RECOVERY STATE:</span>
                <span className="font-bold text-sm text-[#FF5252]">{lastAction.before_state}</span>
              </div>

              <div className="p-3 bg-[#131A13] border border-[#00E676] rounded space-y-1">
                <span className="text-[#00E676] font-bold block">AFTER RECOVERY STATE:</span>
                <span className="font-bold text-sm text-[#00E676]">{lastAction.after_state}</span>
              </div>
            </div>

            <div className="text-[11px] text-[#8A9A8A]">
              Action: <span className="text-[#E0E6E0]">{lastAction.action_taken}</span> | Execution Time: <span className="text-[#00E676] font-bold">{lastAction.execution_time_ms}ms</span>
            </div>
          </div>
        )}
      </div>

      {/* Auto-Healing Audit History Log Table */}
      <div className="terminal-panel p-4 space-y-4">
        <div className="terminal-header -mx-4 -mt-4 mb-2">
          <span>AUTONOMOUS RECOVERY AUDIT LOG HISTORY</span>
          <Clock className="w-4 h-4 text-[#00E676]" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#2A3A2A] text-[#8A9A8A] bg-[#0A0F0A]">
                <th className="py-2.5 px-3">TIME</th>
                <th className="py-2.5 px-3">SERVICE</th>
                <th className="py-2.5 px-3">TRIGGER EVENT</th>
                <th className="py-2.5 px-3">ACTION EXECUTED</th>
                <th className="py-2.5 px-3">BEFORE / AFTER</th>
                <th className="py-2.5 px-3">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A3A2A]/50">
              {(logs || []).map((l) => (
                <tr key={l.id} className="hover:bg-[#0A0F0A]/50">
                  <td className="py-2.5 px-3 text-[#8A9A8A]">{l.timestamp}</td>
                  <td className="py-2.5 px-3 text-[#00E676] font-bold">{l.service}</td>
                  <td className="py-2.5 px-3 text-[#E0E6E0]">{l.trigger_event}</td>
                  <td className="py-2.5 px-3 text-[#8A9A8A]">{l.action_taken}</td>
                  <td className="py-2.5 px-3">
                    <span className="text-[#FF5252]">{l.before_state}</span> → <span className="text-[#00E676]">{l.after_state}</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded border border-[#00E676] text-[#00E676] bg-[#00E676]/10 text-[10px] font-bold">
                      {l.status}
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
