import React, { useState, useEffect } from 'react';
import { TrendingUp, HardDrive, Cpu, AlertTriangle, CheckCircle2, Sliders, RefreshCw, Activity, Layers, Wifi } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine, Legend } from 'recharts';
import { api } from '../services/api';

export default function CapacityForecastingPage() {
  const [forecast, setForecast] = useState(null);
  const [activeMetric, setActiveMetric] = useState('storage'); // storage, ram, bandwidth, cpu
  const [workloadMultiplier, setWorkloadMultiplier] = useState(1.0);
  const [loading, setLoading] = useState(false);

  const fetchForecast = async (mult = workloadMultiplier) => {
    try {
      setLoading(true);
      const res = await api.get(`/ml/capacity-forecast?workload_multiplier=${mult}`);
      setForecast(res.data);
    } catch (e) {
      console.error('Forecast error', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecast(workloadMultiplier);
  }, [workloadMultiplier]);

  const handleMultiplierChange = (e) => {
    const val = parseFloat(e.target.value);
    setWorkloadMultiplier(val);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="terminal-panel p-4 flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-[#FFD54F]">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#E0E6E0] uppercase tracking-wide flex items-center gap-2">
            CAPACITY FORECASTING <span className="text-[#FFD54F] text-xs px-2 py-0.5 border border-[#FFD54F] rounded font-mono">SCIKIT-LEARN LINEAR REGRESSION ENGINE</span>
          </h2>
          <p className="text-xs font-mono text-[#8A9A8A]">
            Multi-resource predictive forecasting for storage expansion, RAM degradation, bandwidth trends, and CPU load trajectory over a 30-day window
          </p>
        </div>

        <div className="flex items-center space-x-3 font-mono text-xs">
          <button
            onClick={() => fetchForecast(workloadMultiplier)}
            className="px-3 py-1.5 rounded font-bold bg-[#131A13] text-[#E0E6E0] border border-[#2A3A2A] hover:border-[#00E676] transition flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>RE-RUN REGRESSION</span>
          </button>
        </div>
      </div>

      {/* Exhaustion Timeline KPI Banner */}
      {forecast && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 font-mono">
          <div className={`terminal-panel p-4 space-y-1 border-l-2 ${
            forecast.exhaustion_timeline.storage_days < 14 ? 'border-l-[#FF5252]' : 'border-l-[#FFD54F]'
          }`}>
            <div className="flex items-center justify-between text-xs text-[#8A9A8A]">
              <span className="flex items-center gap-1.5"><HardDrive className="w-3.5 h-3.5 text-[#FFD54F]" /> STORAGE EXHAUSTION</span>
              <span className="text-[10px] text-[#00E676]">+{forecast.predicted_daily_growth_gb} GB/d</span>
            </div>
            <div className="font-brand text-2xl font-bold text-[#E0E6E0]">
              {forecast.exhaustion_timeline.storage_days} Days
            </div>
            <div className="text-[10px] text-[#8A9A8A]">Used: {forecast.current_storage}</div>
          </div>

          <div className={`terminal-panel p-4 space-y-1 border-l-2 ${
            forecast.exhaustion_timeline.ram_days < 14 ? 'border-l-[#FF5252]' : 'border-l-[#00E676]'
          }`}>
            <div className="flex items-center justify-between text-xs text-[#8A9A8A]">
              <span className="flex items-center gap-1.5"><Layers className="w-3.5 h-3.5 text-[#00E676]" /> RAM DEGRADATION</span>
              <span className="text-[10px] text-[#00E676]">+{forecast.predicted_daily_ram_growth_pct}%/d</span>
            </div>
            <div className="font-brand text-2xl font-bold text-[#00E676]">
              {forecast.exhaustion_timeline.ram_days} Days
            </div>
            <div className="text-[10px] text-[#8A9A8A]">Current: {forecast.current_ram_pct}% ({forecast.current_ram_gb}GB / {forecast.max_ram_gb}GB)</div>
          </div>

          <div className={`terminal-panel p-4 space-y-1 border-l-2 ${
            forecast.exhaustion_timeline.bandwidth_days < 20 ? 'border-l-[#FFD54F]' : 'border-l-[#7C4DFF]'
          }`}>
            <div className="flex items-center justify-between text-xs text-[#8A9A8A]">
              <span className="flex items-center gap-1.5"><Wifi className="w-3.5 h-3.5 text-[#7C4DFF]" /> BANDWIDTH TREND</span>
              <span className="text-[10px] text-[#7C4DFF]">+{forecast.predicted_daily_bw_growth_mbps} MB/s/d</span>
            </div>
            <div className="font-brand text-2xl font-bold text-[#7C4DFF]">
              {forecast.exhaustion_timeline.bandwidth_days} Days
            </div>
            <div className="text-[10px] text-[#8A9A8A]">Current: {forecast.current_bandwidth_mbps} MB/s (1 Gbps limit)</div>
          </div>

          <div className={`terminal-panel p-4 space-y-1 border-l-2 ${
            forecast.exhaustion_timeline.cpu_days < 14 ? 'border-l-[#FF5252]' : 'border-l-[#40C4FF]'
          }`}>
            <div className="flex items-center justify-between text-xs text-[#8A9A8A]">
              <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-[#40C4FF]" /> CPU SATURATION</span>
              <span className="text-[10px] text-[#40C4FF]">+{forecast.predicted_daily_cpu_growth_pct}%/d</span>
            </div>
            <div className="font-brand text-2xl font-bold text-[#40C4FF]">
              {forecast.exhaustion_timeline.cpu_days} Days
            </div>
            <div className="text-[10px] text-[#8A9A8A]">Current: {forecast.current_cpu_pct}% Load</div>
          </div>
        </div>
      )}

      {/* Interactive What-If Workload Growth Simulator */}
      <div className="terminal-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs border border-[#2A3A2A]">
        <div className="flex items-center space-x-3">
          <Sliders className="w-4 h-4 text-[#FFD54F]" />
          <div>
            <span className="text-[#E0E6E0] font-bold">WHAT-IF WORKLOAD GROWTH SIMULATOR:</span>
            <p className="text-[10px] text-[#8A9A8A]">Simulate custom traffic/data growth scaling multipliers to update linear regression projections in real time</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-[#FFD54F] font-bold text-sm bg-[#131A13] px-2 py-1 rounded border border-[#2A3A2A]">
            {workloadMultiplier}x Traffic Growth
          </span>
          <input
            type="range"
            min="0.5"
            max="3.0"
            step="0.1"
            value={workloadMultiplier}
            onChange={handleMultiplierChange}
            className="w-48 accent-[#FFD54F] cursor-pointer"
          />
        </div>
      </div>

      {/* Resource Projection Chart Selector & View */}
      {forecast && (
        <div className="terminal-panel p-5 space-y-4">
          <div className="terminal-header -mx-5 -mt-5 mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#FFD54F]" />
              30-DAY PREDICTIVE RESOURCE TRAJECTORY CHART (LINEAR REGRESSION)
            </span>
            
            {/* Metric Mode Selector Tabs */}
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                onClick={() => setActiveMetric('storage')}
                className={`px-3 py-1 rounded font-bold border transition ${
                  activeMetric === 'storage' ? 'bg-[#FFD54F] text-black border-[#FFD54F]' : 'bg-[#131A13] text-[#8A9A8A] border-[#2A3A2A]'
                }`}
              >
                💾 STORAGE (GB)
              </button>
              <button
                onClick={() => setActiveMetric('ram')}
                className={`px-3 py-1 rounded font-bold border transition ${
                  activeMetric === 'ram' ? 'bg-[#00E676] text-black border-[#00E676]' : 'bg-[#131A13] text-[#8A9A8A] border-[#2A3A2A]'
                }`}
              >
                🧠 RAM DEGRADATION (%)
              </button>
              <button
                onClick={() => setActiveMetric('bandwidth')}
                className={`px-3 py-1 rounded font-bold border transition ${
                  activeMetric === 'bandwidth' ? 'bg-[#7C4DFF] text-white border-[#7C4DFF]' : 'bg-[#131A13] text-[#8A9A8A] border-[#2A3A2A]'
                }`}
              >
                🌐 BANDWIDTH (MB/s)
              </button>
              <button
                onClick={() => setActiveMetric('cpu')}
                className={`px-3 py-1 rounded font-bold border transition ${
                  activeMetric === 'cpu' ? 'bg-[#40C4FF] text-black border-[#40C4FF]' : 'bg-[#131A13] text-[#8A9A8A] border-[#2A3A2A]'
                }`}
              >
                ⚡ CPU LOAD (%)
              </button>
            </div>
          </div>

          <div className="h-80 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecast.chart_data}>
                <XAxis dataKey="day" stroke="#2A3A2A" tick={{ fill: '#8A9A8A', fontSize: 11, fontFamily: 'Overpass Mono' }} />
                
                {activeMetric === 'storage' && (
                  <>
                    <YAxis stroke="#2A3A2A" tick={{ fill: '#8A9A8A', fontSize: 11, fontFamily: 'Overpass Mono' }} domain={[0, 'dataMax + 100']} />
                    <Tooltip contentStyle={{ backgroundColor: '#131A13', borderColor: '#2A3A2A', fontFamily: 'Overpass Mono', fontSize: '12px' }} />
                    <ReferenceLine y={forecast.max_storage_gb} label={{ value: `LIMIT: ${forecast.max_storage_gb} GB`, fill: '#FF5252', fontSize: 11, fontFamily: 'Overpass Mono' }} stroke="#FF5252" strokeDasharray="3 3" />
                    <Line type="monotone" dataKey="storage_gb" name="Projected Storage (GB)" stroke="#FFD54F" strokeWidth={3} dot={false} />
                  </>
                )}

                {activeMetric === 'ram' && (
                  <>
                    <YAxis stroke="#2A3A2A" tick={{ fill: '#8A9A8A', fontSize: 11, fontFamily: 'Overpass Mono' }} domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: '#131A13', borderColor: '#2A3A2A', fontFamily: 'Overpass Mono', fontSize: '12px' }} />
                    <ReferenceLine y={95} label={{ value: 'RAM DEGRADATION THRESHOLD (95%)', fill: '#FF5252', fontSize: 11, fontFamily: 'Overpass Mono' }} stroke="#FF5252" strokeDasharray="3 3" />
                    <Line type="monotone" dataKey="ram_usage_pct" name="RAM Usage (%)" stroke="#00E676" strokeWidth={3} dot={false} />
                  </>
                )}

                {activeMetric === 'bandwidth' && (
                  <>
                    <YAxis stroke="#2A3A2A" tick={{ fill: '#8A9A8A', fontSize: 11, fontFamily: 'Overpass Mono' }} domain={[0, 'dataMax + 50']} />
                    <Tooltip contentStyle={{ backgroundColor: '#131A13', borderColor: '#2A3A2A', fontFamily: 'Overpass Mono', fontSize: '12px' }} />
                    <ReferenceLine y={1000} label={{ value: 'NIC THROUGHPUT LIMIT (1,000 MB/s)', fill: '#FF5252', fontSize: 11, fontFamily: 'Overpass Mono' }} stroke="#FF5252" strokeDasharray="3 3" />
                    <Line type="monotone" dataKey="bandwidth_mbps" name="Bandwidth (MB/s)" stroke="#7C4DFF" strokeWidth={3} dot={false} />
                  </>
                )}

                {activeMetric === 'cpu' && (
                  <>
                    <YAxis stroke="#2A3A2A" tick={{ fill: '#8A9A8A', fontSize: 11, fontFamily: 'Overpass Mono' }} domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: '#131A13', borderColor: '#2A3A2A', fontFamily: 'Overpass Mono', fontSize: '12px' }} />
                    <ReferenceLine y={90} label={{ value: 'CPU SATURATION LIMIT (90%)', fill: '#FF5252', fontSize: 11, fontFamily: 'Overpass Mono' }} stroke="#FF5252" strokeDasharray="3 3" />
                    <Line type="monotone" dataKey="cpu_pct" name="CPU Load (%)" stroke="#40C4FF" strokeWidth={3} dot={false} />
                  </>
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* AI Preemptive Capacity Recommendations */}
      {forecast && (
        <div className="terminal-panel p-5 space-y-3 border-l-4 border-l-[#00E676]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#00E676] font-bold uppercase flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#00E676]" />
              PREEMPTIVE CAPACITY ACTION PLAN & SCALING OPERATIONS
            </span>
            <span className="text-[10px] font-mono text-[#8A9A8A]">
              WISE USAGE RULE: Check Exhaustion Timeline weekly to plan infrastructure upgrades weeks before capacity depletion.
            </span>
          </div>
          <div className="space-y-2 font-mono text-xs text-[#E0E6E0]">
            {(forecast.recommendations || []).map((rec, i) => (
              <div key={i} className="flex items-center space-x-2 p-2.5 bg-[#0A0F0A] border border-[#2A3A2A] rounded">
                <CheckCircle2 className="w-4 h-4 text-[#00E676] shrink-0" />
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
