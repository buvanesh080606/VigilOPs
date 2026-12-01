import React, { useState } from 'react';
import { Workflow, Play, RefreshCw, ArrowRight, Server, Database, Users, Cpu, ShieldAlert } from 'lucide-react';
import { api } from '../services/api';

export default function DigitalTwinPage({ servers }) {
  const [simulationResult, setSimulationResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async (scenario) => {
    setLoading(true);
    try {
      const res = await api.post('/twin/simulate', { scenario });
      setSimulationResult(res.data);
    } catch (e) {
      console.error('Simulation error', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="terminal-panel p-4 flex items-center justify-between border-l-4 border-l-[#00E676]">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#E0E6E0] uppercase tracking-wide flex items-center gap-2">
            DIGITAL TWIN SIMULATION <span className="text-[#00E676] text-xs px-2 py-0.5 border border-[#00E676] rounded font-mono">REAL-TIME INFRASTRUCTURE REPLICA</span>
          </h2>
          <p className="text-xs font-mono text-[#8A9A8A]">
            Simulate failure modes, traffic surges, and component breakdown before production impact
          </p>
        </div>
      </div>

      {/* Simulation Action Controls */}
      <div className="terminal-panel p-4 space-y-3">
        <div className="text-xs font-mono text-[#8A9A8A] uppercase font-bold">EXECUTE SIMULATION SCENARIO:</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            onClick={() => runSimulation('SIMULATE_SERVER_FAILURE')}
            disabled={loading}
            className="bg-[#131A13] border border-[#FF5252] text-[#FF5252] hover:bg-[#FF5252] hover:text-white p-3 rounded font-mono text-xs font-bold transition flex items-center justify-center space-x-2"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>SIMULATE SERVER FAILURE</span>
          </button>

          <button
            onClick={() => runSimulation('SIMULATE_TRAFFIC_SPIKE')}
            disabled={loading}
            className="bg-[#131A13] border border-[#FFD54F] text-[#FFD54F] hover:bg-[#FFD54F] hover:text-black p-3 rounded font-mono text-xs font-bold transition flex items-center justify-center space-x-2"
          >
            <Play className="w-4 h-4" />
            <span>SIMULATE TRAFFIC SPIKE</span>
          </button>

          <button
            onClick={() => runSimulation('SIMULATE_DATABASE_FAILURE')}
            disabled={loading}
            className="bg-[#131A13] border border-[#FF5252] text-[#FF5252] hover:bg-[#FF5252] hover:text-white p-3 rounded font-mono text-xs font-bold transition flex items-center justify-center space-x-2"
          >
            <Database className="w-4 h-4" />
            <span>SIMULATE DATABASE FAILURE</span>
          </button>

          <button
            onClick={() => runSimulation('RESET')}
            disabled={loading}
            className="bg-[#131A13] border border-[#00E676] text-[#00E676] hover:bg-[#00E676] hover:text-black p-3 rounded font-mono text-xs font-bold transition flex items-center justify-center space-x-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>RESET TO BASELINE</span>
          </button>
        </div>
      </div>

      {/* Visual Architecture Flow: USER -> LOAD BALANCER -> SERVER CLUSTER -> DATABASE */}
      <div className="terminal-panel p-6 space-y-6">
        <div className="terminal-header -mx-6 -mt-6 mb-4">
          <span>TOPOLOGY GRAPH (LIVE STATE)</span>
          <Workflow className="w-4 h-4 text-[#00E676]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center font-mono">
          {/* Node 1: USER */}
          <div className="p-4 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-2 text-center relative">
            <Users className="w-6 h-6 text-[#00E676] mx-auto" />
            <div className="font-brand font-bold text-sm text-[#E0E6E0]">USER LAYER</div>
            <div className="text-[10px] text-[#8A9A8A]">Status: HEALTHY</div>
            <div className="text-xs text-[#00E676] font-bold">Load: 1,250 rps</div>
          </div>

          {/* Node 2: LOAD BALANCER */}
          <div className="p-4 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-2 text-center relative">
            <Workflow className="w-6 h-6 text-[#00E676] mx-auto" />
            <div className="font-brand font-bold text-sm text-[#E0E6E0]">LOAD BALANCER</div>
            <div className="text-[10px] text-[#8A9A8A]">Nginx Ingress</div>
            <div className="text-xs text-[#00E676] font-bold">CPU: 28% | Mem: 35%</div>
          </div>

          {/* Node 3: SERVER CLUSTER */}
          <div className="p-4 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-2 text-center relative">
            <Server className="w-6 h-6 text-[#00E676] mx-auto" />
            <div className="font-brand font-bold text-sm text-[#E0E6E0]">SERVER CLUSTER</div>
            <div className="text-[10px] text-[#8A9A8A]">SERVER-01 & SERVER-02</div>
            <div className="text-xs text-[#00E676] font-bold">Avg CPU: 58%</div>
          </div>

          {/* Node 4: DATABASE */}
          <div className="p-4 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-2 text-center relative">
            <Database className="w-6 h-6 text-[#00E676] mx-auto" />
            <div className="font-brand font-bold text-sm text-[#E0E6E0]">DATABASE</div>
            <div className="text-[10px] text-[#8A9A8A]">PostgreSQL 15</div>
            <div className="text-xs text-[#00E676] font-bold">Latency: 18.5ms</div>
          </div>
        </div>
      </div>

      {/* Simulation AI Prediction Output */}
      {simulationResult && (
        <div className="terminal-panel p-5 border-2 border-[#7C4DFF] space-y-4 bg-[#131A13]/90">
          <div className="flex items-center justify-between border-b border-[#2A3A2A] pb-3">
            <h3 className="font-brand font-bold text-base text-[#7C4DFF] flex items-center gap-2">
              <Cpu className="w-5 h-5" /> DIGITAL TWIN AI PREDICTION — {simulationResult.scenario}
            </h3>
            <span className={`text-xs font-mono font-bold px-3 py-1 border rounded uppercase ${
              simulationResult.failure_risk === 'HIGH' || simulationResult.failure_risk === 'CRITICAL' 
                ? 'border-[#FF5252] text-[#FF5252] bg-[#FF5252]/10' 
                : 'border-[#00E676] text-[#00E676] bg-[#00E676]/10'
            }`}>
              FAILURE RISK: {simulationResult.failure_risk} ({simulationResult.failure_probability_percent})
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
            <div className="p-3 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-1">
              <span className="text-[#7C4DFF] font-bold block">TRAFFIC REDISTRIBUTION:</span>
              <p className="text-[#E0E6E0]">{simulationResult.traffic_redistribution}</p>
            </div>

            <div className="p-3 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-1">
              <span className="text-[#7C4DFF] font-bold block">NEW RESOURCE USAGE:</span>
              <p className="text-[#E0E6E0]">{simulationResult.new_resource_usage}</p>
            </div>

            <div className="p-3 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-1">
              <span className="text-[#7C4DFF] font-bold block">AUTONOMOUS MITIGATION:</span>
              <p className="text-[#E0E6E0]">{simulationResult.ai_mitigation_plan}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
