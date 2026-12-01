import React from 'react';
import { 
  Activity, 
  Server, 
  Cpu, 
  Bot, 
  Workflow, 
  PieChart, 
  TrendingUp, 
  Zap, 
  Database, 
  ShieldCheck 
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: '1. MAIN DASHBOARD', icon: Activity },
  { id: 'monitoring', label: '2. LIVE INFRASTRUCTURE', icon: Server },
  { id: 'ml', label: '3. MACHINE LEARNING ENGINE', icon: Cpu },
  { id: 'copilot', label: '4. AI INCIDENT COPILOT', icon: Bot, highlight: true },
  { id: 'twin', label: '5. DIGITAL TWIN SIMULATION', icon: Workflow },
  { id: 'impact', label: '6. BUSINESS IMPACT ANALYSIS', icon: PieChart },
  { id: 'forecasting', label: '7. CAPACITY FORECASTING', icon: TrendingUp },
  { id: 'auto-heal', label: '8. AUTONOMOUS AUTO-HEALING', icon: Zap },
  { id: 'memory', label: '9. AI MEMORY SYSTEM', icon: Database },
  { id: 'security', label: '10. SECURITY & LOG ANALYSIS', icon: ShieldCheck },
];

export default function Sidebar({ activeTab, setActiveTab }) {
  return (
    <aside className="w-64 bg-[#0A0F0A] border-r border-[#2A3A2A] flex flex-col justify-between shrink-0 min-h-[calc(100vh-61px)]">
      <div className="p-3 space-y-1">
        <div className="px-3 py-2 text-[10px] font-mono text-[#8A9A8A] tracking-wider uppercase border-b border-[#2A3A2A]/50 mb-2">
          OPERATIONS MODULES
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded text-xs font-mono flex items-center space-x-3 transition-colors ${
                isActive
                  ? item.highlight
                    ? 'bg-[#131A13] text-[#7C4DFF] border border-[#7C4DFF] font-bold'
                    : 'bg-[#131A13] text-[#00E676] border border-[#00E676] font-bold'
                  : 'text-[#A0B0A0] hover:bg-[#131A13] hover:text-[#E0E6E0] border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 ${
                isActive 
                  ? (item.highlight ? 'text-[#7C4DFF]' : 'text-[#00E676]') 
                  : 'text-[#8A9A8A]'
              }`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-4 border-t border-[#2A3A2A] bg-[#0E140E] text-[11px] font-mono text-[#8A9A8A]">
        <div className="flex items-center justify-between mb-1">
          <span>HOST ENV:</span>
          <span className="text-[#00E676]">PRODUCTION</span>
        </div>
        <div className="flex items-center justify-between mb-1">
          <span>PROMETHEUS:</span>
          <span className="text-[#00E676]">SCRAPING (1s)</span>
        </div>
        <div className="flex items-center justify-between">
          <span>AI AGENT:</span>
          <span className="text-[#7C4DFF]">AUTONOMOUS</span>
        </div>
      </div>
    </aside>
  );
}
