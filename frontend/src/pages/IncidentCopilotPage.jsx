import React, { useState, useEffect } from 'react';
import { Bot, Send, Sparkles, Terminal, CheckCircle2, AlertOctagon } from 'lucide-react';
import { api } from '../services/api';

export default function IncidentCopilotPage({ servers }) {
  const [query, setQuery] = useState('Database latency increased and payment checkout failing');
  const [copilotData, setCopilotData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCopilotAnalysis = async (userQuery) => {
    setLoading(true);
    try {
      const res = await api.post('/copilot/analyze', { query: userQuery });
      setCopilotData(res.data);
    } catch (e) {
      console.error('Copilot error', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCopilotAnalysis(query);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      fetchCopilotAnalysis(query);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="terminal-panel p-4 flex items-center justify-between border-l-4 border-l-[#7C4DFF]">
        <div>
          <h2 className="font-brand text-lg font-bold text-[#E0E6E0] uppercase tracking-wide flex items-center gap-2">
            AI INCIDENT COPILOT <span className="text-[#7C4DFF] text-xs px-2 py-0.5 border border-[#7C4DFF] rounded font-mono">AUTONOMOUS SRE AGENT</span>
          </h2>
          <p className="text-xs font-mono text-[#8A9A8A]">
            Contextual reasoning engine analyzing real-time metric graphs, error traces & machine learning predictions
          </p>
        </div>
      </div>

      {/* Query Bar */}
      <form onSubmit={handleSubmit} className="terminal-panel p-3 flex space-x-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask AI Copilot to diagnose incident or analyze telemetry..."
            className="w-full bg-[#0A0F0A] border border-[#2A3A2A] rounded px-4 py-2.5 text-xs font-mono text-[#E0E6E0] focus:border-[#7C4DFF] outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-[#7C4DFF] hover:bg-[#6C3DFF] text-white px-5 py-2.5 rounded font-mono text-xs font-bold transition flex items-center space-x-2 shrink-0"
        >
          <Bot className="w-4 h-4" />
          <span>{loading ? 'ANALYZING...' : 'ANALYZE INCIDENT'}</span>
        </button>
      </form>

      {/* Copilot Output View - All AI Responses Styled with #7C4DFF */}
      {copilotData && (
        <div className="terminal-panel p-6 border-2 border-[#7C4DFF] space-y-6 bg-[#131A13]/90 relative">
          <div className="flex items-center justify-between border-b border-[#2A3A2A] pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded bg-[#7C4DFF]/20 border border-[#7C4DFF] flex items-center justify-center text-[#7C4DFF]">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-[#7C4DFF] uppercase tracking-widest font-bold">AI SRE REASONING RESULT</span>
                <h3 className="font-brand text-base font-bold text-[#7C4DFF]">
                  {copilotData.title}
                </h3>
              </div>
            </div>
            <span className="text-xs font-mono text-[#7C4DFF] bg-[#7C4DFF]/10 border border-[#7C4DFF] px-3 py-1 rounded font-bold">
              CONFIDENCE: {copilotData.confidence_score}
            </span>
          </div>

          <div className="space-y-4 font-mono text-xs">
            {/* INCIDENT */}
            <div className="p-3 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-1">
              <span className="text-xs font-bold text-[#7C4DFF] uppercase tracking-wider block">INCIDENT:</span>
              <p className="text-[#E0E6E0] font-semibold">{copilotData.incident}</p>
            </div>

            {/* ROOT CAUSE */}
            <div className="p-3 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-1">
              <span className="text-xs font-bold text-[#7C4DFF] uppercase tracking-wider block">ROOT CAUSE:</span>
              <p className="text-[#E0E6E0]">{copilotData.root_cause}</p>
            </div>

            {/* IMPACT ANALYSIS */}
            <div className="p-3 bg-[#0A0F0A] border border-[#2A3A2A] rounded space-y-1">
              <span className="text-xs font-bold text-[#7C4DFF] uppercase tracking-wider block">IMPACT ANALYSIS:</span>
              <p className="text-[#E0E6E0]">{copilotData.impact}</p>
            </div>

            {/* RECOMMENDED ACTIONS */}
            <div className="p-4 bg-[#0A0F0A] border border-[#7C4DFF]/40 rounded space-y-2">
              <span className="text-xs font-bold text-[#7C4DFF] uppercase tracking-wider block">RECOMMENDED ACTIONS:</span>
              <div className="space-y-2">
                {(copilotData.recommended_actions || []).map((action, idx) => (
                  <div key={idx} className="flex items-start space-x-2 text-[#E0E6E0]">
                    <span className="text-[#7C4DFF] font-bold">▶</span>
                    <span>{action}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
