import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Shield,
  AlertTriangle,
  Droplets,
  MessageCircle,
  Satellite,
  Radio,
  Menu,
  X,
  Zap,
  Bell,
  User,
  Settings,
  Activity,
  QrCode,
} from 'lucide-react';


// Import components
import Dashboard from './components/Dashboard';
import EarthquakeModule from './components/EarthquakeModule';
import FloodModule from './components/FloodModule';

import AssistantModule from './components/AssistantModule';
import ThreatDashboard from './components/qrcode';


// Import types
import { Incident, AlertData, DashboardStats } from './types';

function App() {
  const [activeModule, setActiveModule] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [realTimeAlerts, setRealTimeAlerts] = useState<AlertData[]>([]);
  const [currentUser] = useState({
    name: 'Operations Commander',
    role: 'admin',
    department: 'Emergency Response'
  });


  // Mock data
  const incidents: Incident[] = [
    {
      id: '1',
      type: 'intrusion',
      location: 'Sector 7, Northern Border',
      survivors: 245,
      casualties: 3,
      date: '2024-01-15',
      time: '14:23',
      description: 'Unauthorized border crossing detected by thermal imaging systems',
      status: 'monitoring',
      severity: 'high'
    },
    {
      id: '2',
      type: 'earthquake',
      location: 'Central Region District 4',
      survivors: 1842,
      casualties: 12,
      date: '2024-01-14',
      time: '09:45',
      description: '6.2 magnitude earthquake with ongoing rescue operations',
      status: 'active',
      severity: 'critical'
    },
    {
      id: '3',
      type: 'flood',
      location: 'Riverside County Zone A-7',
      survivors: 567,
      casualties: 7,
      date: '2024-01-13',
      time: '16:12',
      description: 'Flash flooding due to heavy monsoon rainfall, evacuation completed',
      status: 'resolved',
      severity: 'medium'
    },
    {
      id: '4',
      type: 'attack',
      location: 'Eastern Border Checkpoint',
      survivors: 89,
      casualties: 5,
      date: '2024-01-12',
      time: '22:34',
      description: 'Security incident neutralized, area secured',
      status: 'resolved',
      severity: 'high'
    }
  ];

  const dashboardStats: DashboardStats = {
    totalSurvivors: 2743,
    survivorsChange: 12,
    activeIncidents: 7,
    incidentsChange: 2,
    responseTeams: 42,
    teamsAvailable: 35,
    reliefOperations: 156,
    kitsDeployed: 89
  };

  useEffect(() => {
    // Simulate real-time alerts
    const alertTimer = setInterval(() => {
      const alertTypes: AlertData['type'][] = ['earthquake', 'flood', 'weather', 'sos', 'security'];
      const locations = ['Sector 7', 'District 4', 'Zone A-12', 'Central Region', 'Border Area'];
      const messages = [
        'Emergency situation detected - immediate response required',
        'Weather alert issued - monitoring conditions',
        'Security perimeter breach - investigating',
        'Rescue operation in progress - coordinating resources',
        'All systems operational - routine monitoring'
      ];

      const newAlert: AlertData = {
        id: Date.now().toString(),
        type: alertTypes[Math.floor(Math.random() * alertTypes.length)],
        message: messages[Math.floor(Math.random() * messages.length)],
        location: locations[Math.floor(Math.random() * locations.length)],
        timestamp: new Date().toLocaleTimeString(),
        severity: ['low', 'medium', 'high', 'critical'][Math.floor(Math.random() * 4)] as any
      };

      setRealTimeAlerts(prev => [newAlert, ...prev.slice(0, 4)]);
    }, 10000);

    return () => clearInterval(alertTimer);
  }, []);

  const modules = [
    { id: 'dashboard', name: 'Main Dashboard', icon: Shield, color: 'text-blue-600' },
    { id: 'earthquake', name: 'Earthquake SOS', icon: AlertTriangle, color: 'text-orange-600' },
    { id: 'flood', name: 'Flood Prediction', icon: Droplets, color: 'text-blue-500' },
    { id: 'threat', name: 'Threat Detection', icon: Radio, color: 'text-red-600' },

    { id: 'assistant', name: 'AI Assistant', icon: MessageCircle, color: 'text-green-600' },


  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-green-500';
    }
  };

  // const renderActiveModule = () => {
  //   switch (activeModule) {
  //     case 'dashboard':
  //       return <Dashboard incidents={incidents} stats={dashboardStats} />;
  //     case 'earthquake':
  //       return <EarthquakeModule />;
  //     case 'flood':
  //       return <FloodModule />;
  //     case 'threat':
  //       return <ThreatModule />;
  //     case 'intelligence':
  //       return <IntelligenceModule />;
  //     case 'assistant':
  //       return <AssistantModule />;
  //     default:
  //       return <Dashboard incidents={incidents} stats={dashboardStats} />;
  //   }
  // };

  const renderActiveModule = () => {
  switch (activeModule) {
    case 'dashboard':
      return <Dashboard incidents={incidents} stats={dashboardStats} />;
    case 'earthquake':
      return <EarthquakeModule />;
    case 'flood':
      return <FloodModule />;
    case 'threat':
      return <ThreatDashboard />;

    case 'assistant':
      return <AssistantModule />;

    default:
      return <Dashboard incidents={incidents} stats={dashboardStats} />;
  }
};


  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <nav className="bg-white shadow-md border-b border-gray-200 fixed top-0 left-0 right-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left section */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-600 rounded-lg">
                  <Shield className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Strategic Rescue & Response Command</h1>
                  <p className="text-xs text-gray-500">Emergency Management Platform</p>
                </div>
              </div>
            </div>

            {/* Center - System Status */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>All Systems Operational</span>
              </div>

              {realTimeAlerts.length > 0 && (
                <div className="flex items-center gap-2 bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">
                  <Bell className="w-4 h-4 animate-bounce" />
                  <span>{realTimeAlerts.length} Live Alerts</span>
                </div>
              )}
            </div>

            {/* Right section */}
            <div className="flex items-center gap-4">
              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg relative">
                <Bell className="h-5 w-5" />
                {realTimeAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                    {realTimeAlerts.length}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
                <div className="p-1 bg-blue-600 rounded-full">
                  <User className="h-4 w-4 text-white" />
                </div>
                <div className="text-sm">
                  <p className="font-medium text-gray-900">{currentUser.name}</p>
                  <p className="text-xs text-gray-500">{currentUser.department}</p>
                </div>
              </div>



              <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                <Settings className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar - Now Always Floating */}
      <div className={`fixed inset-y-0 left-0 z-40 w-64 bg-white shadow-lg pt-16 transform transition-transform duration-300 ease-in-out ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-4 border-b border-gray-200 lg:hidden">
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">
            Emergency Modules
          </h2>

          <nav className="space-y-2">
            {modules.map(module => (
              <button
                key={module.id}
                onClick={() => {
                  setActiveModule(module.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                  activeModule === module.id
                    ? 'bg-red-100 text-red-700 border border-red-200'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <module.icon className={`h-5 w-5 ${activeModule === module.id ? 'text-red-600' : module.color}`} />
                <span className="font-medium">{module.name}</span>
                {activeModule === module.id && (
                  <Activity className="h-4 w-4 ml-auto text-red-600 animate-pulse" />
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Emergency QR Code Section - Positioned under AI Assistant */}
        <div className="mx-4 mb-4">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1 bg-blue-600 rounded-full">
                <QrCode className="h-4 w-4 text-white" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900">
                System Access QR
              </h3>
            </div>

            <div className="text-center">
              <div className="inline-block p-3 bg-white rounded-lg mb-3 shadow-sm border border-gray-200">
                <QRCodeSVG
                  value={JSON.stringify({
                    platform: "Strategic Rescue & Response Command",
                    status: "All Systems Operational",
                    activeIncidents: dashboardStats.activeIncidents,
                    commander: currentUser.name,
                    timestamp: new Date().toISOString()
                  })}
                  size={96}
                  level="M"
                />
              </div>

              <p className="text-xs text-gray-600 mb-3 font-medium">
                Scan for mobile commander access
              </p>

              <button
                onClick={() => {
                  const statusPayload = JSON.stringify({
                    platform: "Strategic Rescue & Response Command",
                    status: "All Systems Operational",
                    activeIncidents: dashboardStats.activeIncidents,
                    commander: currentUser.name,
                    timestamp: new Date().toISOString()
                  }, null, 2);
                  navigator.clipboard.writeText(statusPayload);
                  alert('System access payload copied to clipboard!');
                }}
                className="w-full px-3 py-2 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
              >
                📋 Copy System Info
              </button>
            </div>
          </div>
        </div>

        {/* Live Alerts in Sidebar */}
        {realTimeAlerts.length > 0 && (
          <div className="p-4 border-t border-gray-200 mt-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-500" />
              Live Alerts
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {realTimeAlerts.slice(0, 3).map(alert => (
                <div key={alert.id} className="p-2 bg-gray-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <div className={`w-2 h-2 ${getSeverityColor(alert.severity)} rounded-full mt-1.5 flex-shrink-0`}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-900 truncate">{alert.location}</p>
                      <p className="text-xs text-gray-600 line-clamp-2">{alert.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{alert.timestamp}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="pt-16 lg:pl-64 flex flex-col">
        <div className="p-4 sm:p-6 lg:p-8 w-full">
          {renderActiveModule()}
        </div>
      </main>
    </div>
  );
}

export default App;
