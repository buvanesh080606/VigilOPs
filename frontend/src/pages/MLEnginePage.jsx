import React, { useState } from 'react';
import { Cpu, AlertTriangle, ShieldCheck, Play, Sparkles } from 'lucide-react';
import { api } from '../services/api';

export default function MLEnginePage({ servers }) {
  // Anomaly Detection State
  const [anomalyInputs, setAnomalyInputs] = useState({
    cpu: 95,
    memory: 78,
    network: 120,
    latency: 185,
    error_rate: 4.5
  });
  const [anomalyResult, setAnomalyResult] = useState(null);
  const [loadingAnomaly, setLoadingAnomaly] = useState(false);

  // Failure Prediction State
  const [failureInputs, setFailureInputs] = useState({
    cpu: 88,
    memory: 85,
    disk: 76,
    latency: 140,
    errors: 3.2
  });
  const [failureResult, setFailureResult] = useState(null);
  const [loadingFailure, setLoadingFailure] = useState(false);

  const handleRunAnomaly = async () => {
    setLoadingAnomaly(true);
    try {
      const res = await api.post('/ml/anomaly-detect', anomalyInputs);
      setAnomalyResult(res.data);
    } catch (e) {
      console.error('Anomaly error', e);
    } finally {
      setLoadingAnomaly(false);
    }
  };

  const handleRunFailure = async () => {
    setLoadingFailure(true);
    try {
      const res = await api.post('/ml/failure-predict', failureInputs);
      setFailureResult(res.data);
    } catch (e) {
      console.error('Failure prediction error', e);
    } finally {
      setLoadingFailure(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="terminal-panel p-4 flex items-center justify-between border-l-4 border-l-[#7C4DFF]">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#E0E6E0] uppercase tracking-wide flex items-center gap-2">
            MACHINE LEARNING ENGINE <span className="text-[#7C4DFF] text-xs px-2 py-0.5 border border-[#7C4DFF] rounded font-mono">ISOLATION FOREST & RANDOM FOREST</span>
          </h2>
          <p className="text-xs font-mono text-[#8A9A8A]">
            Real-time inference models trained on historical infrastructure telemetry
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section A: Anomaly Detection */}
        <div className="terminal-panel p-5 space-y-4 border border-[#2A3A2A]">
          <div className="terminal-header -mx-5 -mt-5 mb-2">
            <span className="flex items-center gap-2"><Cpu className="w-4 h-4 text-[#7C4DFF]" /> A. ANOMALY DETECTION (ISOLATION FOREST)</span>
            <span className="text-xs text-[#8A9A8A]">MODEL: ISO_FOREST_V2</span>
          </div>

          <p className="text-xs font-mono text-[#8A9A8A]">
            Evaluates multi-dimensional telemetry vector against normal baseline cluster.
          </p>

          {/* Form Inputs */}
          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <div>
              <label className="text-[#8A9A8A] block mb-1">CPU Usage (%):</label>
              <input 
                type="number" 
                value={anomalyInputs.cpu}
                onChange={(e) => setAnomalyInputs({...anomalyInputs, cpu: parseFloat(e.target.value) || 0})}
                className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded p-2 text-[#00E676] focus:border-[#00E676] outline-none"
              />
            </div>
            <div>
              <label className="text-[#8A9A8A] block mb-1">Memory Usage (%):</label>
              <input 
                type="number" 
                value={anomalyInputs.memory}
                onChange={(e) => setAnomalyInputs({...anomalyInputs, memory: parseFloat(e.target.value) || 0})}
                className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded p-2 text-[#00E676] focus:border-[#00E676] outline-none"
              />
            </div>
            <div>
              <label className="text-[#8A9A8A] block mb-1">Network Traffic (MB/s):</label>
              <input 
                type="number" 
                value={anomalyInputs.network}
                onChange={(e) => setAnomalyInputs({...anomalyInputs, network: parseFloat(e.target.value) || 0})}
                className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded p-2 text-[#00E676] focus:border-[#00E676] outline-none"
              />
            </div>
            <div>
              <label className="text-[#8A9A8A] block mb-1">Latency (ms):</label>
              <input 
                type="number" 
                value={anomalyInputs.latency}
                onChange={(e) => setAnomalyInputs({...anomalyInputs, latency: parseFloat(e.target.value) || 0})}
                className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded p-2 text-[#00E676] focus:border-[#00E676] outline-none"
              />
            </div>
            <div className="col-span-2">
              <label className="text-[#8A9A8A] block mb-1">Error Rate (%):</label>
              <input 
                type="number" 
                value={anomalyInputs.error_rate}
                onChange={(e) => setAnomalyInputs({...anomalyInputs, error_rate: parseFloat(e.target.value) || 0})}
                className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded p-2 text-[#00E676] focus:border-[#00E676] outline-none"
              />
            </div>
          </div>

          <button
            onClick={handleRunAnomaly}
            disabled={loadingAnomaly}
            className="w-full bg-[#131A13] border border-[#7C4DFF] text-[#7C4DFF] hover:bg-[#7C4DFF] hover:text-white py-2 rounded font-mono text-xs font-bold transition flex items-center justify-center space-x-2"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{loadingAnomaly ? 'EVALUATING MODEL...' : 'EXECUTE ANOMALY INFERENCE'}</span>
          </button>

          {/* Result View */}
          {anomalyResult && (
            <div className={`p-4 border rounded space-y-2 font-mono text-xs ${
              anomalyResult.is_anomaly ? 'bg-[#FF5252]/10 border-[#FF5252] text-[#FF5252]' : 'bg-[#00E676]/10 border-[#00E676] text-[#00E676]'
            }`}>
              <div className="flex items-center justify-between font-bold text-sm">
                <span>INFERENCE OUTPUT:</span>
                <span className="uppercase">{anomalyResult.status}</span>
              </div>
              <p className={`text-xs font-semibold ${
                anomalyResult.is_anomaly ? 'text-[#FF5252]' : 'text-[#00E676]'
              }`}>
                {anomalyResult.explanation}
              </p>
              <div className="text-[10px] opacity-80">
                Isolation Score: {anomalyResult.anomaly_score}
              </div>
            </div>
          )}
        </div>

        {/* Section B: Failure Prediction */}
        <div className="terminal-panel p-5 space-y-4 border border-[#2A3A2A]">
          <div className="terminal-header -mx-5 -mt-5 mb-2">
            <span className="flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-[#FFD54F]" /> B. FAILURE PREDICTION (RANDOM FOREST / XGBOOST)</span>
            <span className="text-xs text-[#8A9A8A]">MODEL: RF_FAILURE_PROB</span>
          </div>

          <p className="text-xs font-mono text-[#8A9A8A]">
            Predicts probability percentage of imminent system failure within next 60 minutes.
          </p>

          {/* Form Inputs */}
          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <div>
              <label className="text-[#8A9A8A] block mb-1">CPU (%):</label>
              <input 
                type="number" 
                value={failureInputs.cpu}
                onChange={(e) => setFailureInputs({...failureInputs, cpu: parseFloat(e.target.value) || 0})}
                className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded p-2 text-[#00E676] focus:border-[#00E676] outline-none"
              />
            </div>
            <div>
              <label className="text-[#8A9A8A] block mb-1">Memory (%):</label>
              <input 
                type="number" 
                value={failureInputs.memory}
                onChange={(e) => setFailureInputs({...failureInputs, memory: parseFloat(e.target.value) || 0})}
                className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded p-2 text-[#00E676] focus:border-[#00E676] outline-none"
              />
            </div>
            <div>
              <label className="text-[#8A9A8A] block mb-1">Disk Volume (%):</label>
              <input 
                type="number" 
                value={failureInputs.disk}
                onChange={(e) => setFailureInputs({...failureInputs, disk: parseFloat(e.target.value) || 0})}
                className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded p-2 text-[#00E676] focus:border-[#00E676] outline-none"
              />
            </div>
            <div>
              <label className="text-[#8A9A8A] block mb-1">Latency (ms):</label>
              <input 
                type="number" 
                value={failureInputs.latency}
                onChange={(e) => setFailureInputs({...failureInputs, latency: parseFloat(e.target.value) || 0})}
                className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded p-2 text-[#00E676] focus:border-[#00E676] outline-none"
              />
            </div>
            <div className="col-span-2">
              <label className="text-[#8A9A8A] block mb-1">Errors/sec:</label>
              <input 
                type="number" 
                value={failureInputs.errors}
                onChange={(e) => setFailureInputs({...failureInputs, errors: parseFloat(e.target.value) || 0})}
                className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded p-2 text-[#00E676] focus:border-[#00E676] outline-none"
              />
            </div>
          </div>

          <button
            onClick={handleRunFailure}
            disabled={loadingFailure}
            className="w-full bg-[#131A13] border border-[#FFD54F] text-[#FFD54F] hover:bg-[#FFD54F] hover:text-black py-2 rounded font-mono text-xs font-bold transition flex items-center justify-center space-x-2"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{loadingFailure ? 'CALCULATING PROBABILITY...' : 'COMPUTE FAILURE PROBABILITY'}</span>
          </button>

          {/* Result View */}
          {failureResult && (
            <div className="p-4 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-[#2A3A2A] pb-2">
                <span className="text-[#8A9A8A]">FAILURE PROBABILITY:</span>
                <span className="font-brand text-xl font-bold text-[#FF5252]">
                  {failureResult.failure_probability_percent}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#8A9A8A]">RISK LEVEL:</span>
                <span className={`font-bold px-2 py-0.5 border rounded uppercase ${
                  failureResult.risk_level === 'HIGH' ? 'border-[#FF5252] text-[#FF5252]' : 'border-[#00E676] text-[#00E676]'
                }`}>
                  {failureResult.risk_level}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
