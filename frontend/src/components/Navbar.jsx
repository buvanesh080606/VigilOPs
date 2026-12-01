import React from 'react';
import { Activity, Radio, Cpu, ShieldCheck, Database, CheckCircle2, AlertTriangle } from 'lucide-react';

export default function Navbar({ systemHealth, isConnected }) {
  const healthPercent = systemHealth?.infrastructure_health || '98.7%';
  const status = systemHealth?.operational_status || 'Operational';
  const activeIncidents = systemHealth?.active_incidents ?? 0;

  return (
    <header className="bg-[#0E140E] border-b border-[#2A3A2A] px-6 py-3 flex items-center justify-between sticky top-0 z-50">
      {/* Brand & Platform Identifier */}
      <div className="flex items-center space-x-4">
        <div className="w-9 h-9 bg-[#131A13] border border-[#00E676] rounded flex items-center justify-center text-[#00E676] font-brand text-lg font-bold shadow-[0_0_10px_rgba(0,230,118,0.2)]">
          V
        </div>
        <div>
          <h1 className="font-brand text-xl font-bold tracking-wider text-[#E0E6E0] flex items-center gap-2">
            VIGILOPS <span className="text-[#00E676] text-sm px-2 py-0.5 border border-[#00E676] rounded font-mono">AI / SRE</span>
          </h1>
          <p className="text-xs font-mono text-[#8A9A8A]">
            Autonomous IT Operations & Infrastructure Intelligence
          </p>
        </div>
      </div>

      {/* Real-time Status Badges */}
      <div className="flex items-center space-x-6 text-sm font-mono">
        {/* Health */}
        <div className="flex items-center space-x-2 bg-[#131A13] border border-[#2A3A2A] px-3 py-1.5 rounded">
          <CheckCircle2 className="w-4 h-4 text-[#00E676]" />
          <span className="text-xs text-[#8A9A8A]">HEALTH:</span>
          <span className="font-bold text-[#00E676]">{healthPercent}</span>
          <span className="text-xs text-[#00E676] uppercase">({status})</span>
        </div>

        {/* Active Incidents */}
        <div className={`flex items-center space-x-2 bg-[#131A13] border px-3 py-1.5 rounded ${
          activeIncidents > 0 ? 'border-[#FF5252] text-[#FF5252]' : 'border-[#2A3A2A] text-[#00E676]'
        }`}>
          <AlertTriangle className="w-4 h-4" />
          <span className="text-xs text-[#8A9A8A]">INCIDENTS:</span>
          <span className="font-bold">{activeIncidents}</span>
        </div>

        {/* Live WS Connection Indicator */}
        <div className="flex items-center space-x-2 bg-[#131A13] border border-[#2A3A2A] px-3 py-1.5 rounded">
          <Radio className={`w-3.5 h-3.5 ${isConnected ? 'text-[#00E676] animate-pulse' : 'text-[#FFD54F]'}`} />
          <span className="text-xs text-[#8A9A8A]">STREAM:</span>
          <span className={`text-xs font-bold ${isConnected ? 'text-[#00E676]' : 'text-[#FFD54F]'}`}>
            {isConnected ? 'LIVE WS' : 'POLLING'}
          </span>
        </div>
      </div>
    </header>
  );
}
