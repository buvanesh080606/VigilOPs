import React, { useState, useEffect } from 'react';
import { Database, Search, Plus, Sparkles, CheckCircle2, History } from 'lucide-react';
import { api } from '../services/api';

export default function AIMemoryPage() {
  const [query, setQuery] = useState('database connection latency');
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMemoryIncidents = async (searchQuery = '') => {
    setLoading(true);
    try {
      const res = await api.get(`/memory/incidents?query=${encodeURIComponent(searchQuery)}`);
      setIncidents(res.data);
    } catch (e) {
      console.error('Memory search error', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemoryIncidents(query);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchMemoryIncidents(query);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="terminal-panel p-4 flex items-center justify-between border-l-4 border-l-[#7C4DFF]">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#E0E6E0] uppercase tracking-wide flex items-center gap-2">
            AI MEMORY SYSTEM <span className="text-[#7C4DFF] text-xs px-2 py-0.5 border border-[#7C4DFF] rounded font-mono">INCIDENT KNOWLEDGE BASE & RETRIEVAL</span>
          </h2>
          <p className="text-xs font-mono text-[#8A9A8A]">
            Indexed database of historical incident root causes, resolution steps & auto-recovery outcomes
          </p>
        </div>
      </div>

      {/* Search Input Bar */}
      <form onSubmit={handleSearch} className="terminal-panel p-3 flex space-x-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AI memory for similar incident patterns (e.g. database latency, memory leak)..."
            className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded pl-10 pr-4 py-2.5 text-xs font-mono text-[#E0E6E0] focus:border-[#7C4DFF] outline-none"
          />
          <Search className="w-4 h-4 text-[#8A9A8A] absolute left-3 top-3" />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-[#7C4DFF] hover:bg-[#6C3DFF] text-white px-5 py-2.5 rounded font-mono text-xs font-bold transition flex items-center space-x-2 shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>{loading ? 'RETRIEVING...' : 'SEARCH MEMORY'}</span>
        </button>
      </form>

      {/* Incident History Cards */}
      <div className="space-y-4">
        {(incidents || []).map((item) => (
          <div key={item.id} className="terminal-panel p-5 space-y-3 border-l-4 border-l-[#7C4DFF]">
            <div className="flex items-center justify-between border-b border-[#2A3A2A] pb-2">
              <div className="flex items-center space-x-3">
                <span className="font-mono text-xs font-bold text-[#7C4DFF]">#{item.id}</span>
                <h3 className="font-brand font-bold text-sm text-[#E0E6E0]">{item.incident_title}</h3>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-xs font-mono text-[#00E676] bg-[#00E676]/10 border border-[#00E676] px-2 py-0.5 rounded font-bold">
                  SIMILARITY MATCH: {item.match_percent}
                </span>
                <span className="text-xs font-mono text-[#FF5252] border border-[#FF5252] px-2 py-0.5 rounded uppercase font-bold">
                  {item.severity}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
              <div className="p-3 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-1">
                <span className="text-[#7C4DFF] font-bold block">HISTORICAL ROOT CAUSE:</span>
                <p className="text-[#E0E6E0]">{item.root_cause}</p>
              </div>

              <div className="p-3 bg-[#0A0F0A] border border-[#00E676]/40 rounded space-y-1">
                <span className="text-[#00E676] font-bold block">PROVEN PROD RESOLUTION & ACTION:</span>
                <p className="text-[#E0E6E0]">{item.resolution}</p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-[#8A9A8A] pt-1">
              <span>SERVICE NODE: <strong className="text-[#E0E6E0]">{item.service_name}</strong></span>
              <span>RECOVERY STATUS: <strong className="text-[#00E676]">{item.recovery_status}</strong></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
