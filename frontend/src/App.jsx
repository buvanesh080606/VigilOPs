import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { useWebSocket } from './services/api';

import MainDashboard from './pages/MainDashboard';
import LiveMonitoring from './pages/LiveMonitoring';
import MLEnginePage from './pages/MLEnginePage';
import IncidentCopilotPage from './pages/IncidentCopilotPage';
import DigitalTwinPage from './pages/DigitalTwinPage';
import ImpactAnalysisPage from './pages/ImpactAnalysisPage';
import CapacityForecastingPage from './pages/CapacityForecastingPage';
import AutoHealingPage from './pages/AutoHealingPage';
import AIMemoryPage from './pages/AIMemoryPage';
import SecurityLogsPage from './pages/SecurityLogsPage';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { liveData, isConnected } = useWebSocket();

  // Fallback initial metrics if WS is establishing
  const systemHealth = liveData?.system_health || {
    infrastructure_health: '98.7%',
    operational_status: 'Operational',
    active_incidents: 0,
    critical_alerts: 0,
    warning_alerts: 0,
    avg_cpu: 58.4,
    avg_memory: 64.2,
    avg_latency_ms: 18.2
  };

  const servers = liveData?.servers || [
    { server: 'SERVER-01', type: 'Application Node', cpu: 65, memory: 72, network: 45, latency: 12.4, error_rate: 0.02, status: 'healthy' },
    { server: 'SERVER-02', type: 'Application Node', cpu: 48, memory: 58, network: 38, latency: 15.1, error_rate: 0.05, status: 'healthy' },
    { server: 'DATABASE', type: 'PostgreSQL Primary', cpu: 32, memory: 64, network: 62, latency: 18.5, error_rate: 0.01, status: 'healthy' },
    { server: 'REDIS-CACHE', type: 'In-Memory Store', cpu: 18, memory: 41, network: 78, latency: 1.8, error_rate: 0.0, status: 'healthy' },
    { server: 'API-GATEWAY', type: 'Ingress Controller', cpu: 35, memory: 45, network: 120, latency: 8.2, error_rate: 0.03, status: 'healthy' },
  ];

  const containers = liveData?.containers || [
    { id: 'c101a9f', name: 'vigil-fastapi-backend', image: 'vigilops/backend:v1.4', status: 'healthy', state: 'running' },
    { id: 'c102b8e', name: 'vigil-postgres-db', image: 'postgres:15-alpine', status: 'healthy', state: 'running' },
    { id: 'c103c7d', name: 'vigil-prometheus-monitor', image: 'prom/prometheus:latest', status: 'healthy', state: 'running' },
    { id: 'c104d6c', name: 'vigil-redis-cache', image: 'redis:7-alpine', status: 'healthy', state: 'running' },
    { id: 'c105e5b', name: 'vigil-cadvisor', image: 'gcr.io/cadvisor/cadvisor:latest', status: 'healthy', state: 'running' },
  ];

  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <MainDashboard systemHealth={systemHealth} servers={servers} liveData={liveData} />;
      case 'monitoring':
        return <LiveMonitoring servers={servers} containers={containers} isConnected={isConnected} />;
      case 'ml':
        return <MLEnginePage servers={servers} />;
      case 'copilot':
        return <IncidentCopilotPage servers={servers} />;
      case 'twin':
        return <DigitalTwinPage servers={servers} />;
      case 'impact':
        return <ImpactAnalysisPage />;
      case 'forecasting':
        return <CapacityForecastingPage />;
      case 'auto-heal':
        return <AutoHealingPage />;
      case 'memory':
        return <AIMemoryPage />;
      case 'security':
        return <SecurityLogsPage />;
      default:
        return <MainDashboard systemHealth={systemHealth} servers={servers} liveData={liveData} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0F0A] text-[#E0E6E0] flex flex-col font-ui">
      {/* Top Brand Header */}
      <Navbar systemHealth={systemHealth} isConnected={isConnected} />

      <div className="flex flex-1 overflow-hidden">
        {/* Navigation Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main Content Area */}
        <main className="flex-1 p-6 overflow-y-auto max-h-[calc(100vh-61px)]">
          {renderActivePage()}
        </main>
      </div>
    </div>
  );
}
