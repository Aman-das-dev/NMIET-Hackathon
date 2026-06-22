import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import { 
  AlertTriangle, 
  Activity, 
  Phone, 
  Radio, 
  Navigation, 
  MapPin, 
  Clock,
  Volume2,
  Satellite,
  Users,
  Zap,
  Eye
} from 'lucide-react';

// Import Leaflet CSS
import 'leaflet/dist/leaflet.css';

interface SeismicActivity {
  id: string;
  location: string;
  magnitude: number;
  depth: number;
  time: string;
  status: 'active' | 'monitoring' | 'resolved';
  severity: 'low' | 'medium' | 'high' | 'critical';
  coordinates: { lat: number; lng: number };
}

interface EmergencyResponse {
  id: string;
  type: 'hotline' | 'rescue' | 'medical' | 'voice_alert';
  status: 'active' | 'standby' | 'deployed';
  count?: number;
  location?: string;
  coordinates?: { lat: number; lng: number };
}

// Map Component
interface EarthquakeMapProps {
  seismicData: SeismicActivity[];
  emergencyResponses: EmergencyResponse[];
}

const EarthquakeMap: React.FC<EarthquakeMapProps> = ({ seismicData, emergencyResponses }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      const map = L.map(mapContainerRef.current).setView([28.6139, 77.2090], 5);
      mapRef.current = map;
      
      const tileProvider = import.meta.env.VITE_MAP_TILE_PROVIDER || 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
      const attribution = import.meta.env.VITE_MAP_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

      L.tileLayer(tileProvider, {
        maxZoom: 19,
        attribution: attribution
      }).addTo(map);
      
      markersRef.current = L.layerGroup().addTo(map);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markersRef.current = null;
      }
    };
  }, []);

  // Update markers when data changes
  useEffect(() => {
    const markers = markersRef.current;
    if (!markers) return;
    
    markers.clearLayers();
    
    // Add seismic activity markers
    seismicData.forEach(activity => {
      const severityColor = {
        critical: '#ef4444', 
        high: '#f97316', 
        medium: '#eab308', 
        low: '#22c55e'
      }[activity.severity];
      
      const isCritical = activity.severity === 'critical';
      const shadowStyle = isCritical ? `box-shadow: 0 0 12px 4px #ef4444; animation: pulse 2s infinite;` : '';
      
      const earthquakeIcon = L.divIcon({
        html: `<div style="background-color: ${severityColor}; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 2px solid white; ${shadowStyle}">${activity.magnitude.toFixed(1)}</div>`,
        className: '',
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });
      
      const marker = L.marker(
        [activity.coordinates.lat, activity.coordinates.lng], 
        { icon: earthquakeIcon }
      );
      
      marker.bindPopup(`
        <b>Earthquake: M${activity.magnitude}</b><br>
        Location: ${activity.location}<br>
        Depth: ${activity.depth} km<br>
        Time: ${activity.time}<br>
        Status: ${activity.status}
      `);
      
      markers.addLayer(marker);
    });
    
    // Add emergency response markers
    emergencyResponses.forEach(response => {
      if (!response.coordinates) return;
      
      const responseColor = {
        active: '#ef4444', 
        deployed: '#3b82f6', 
        standby: '#22c55e'
      }[response.status];
      
      const responseIcon = L.divIcon({
        html: `
          <div style="background-color: ${responseColor}; width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 2px solid white; box-shadow: 0 0 8px ${responseColor};">
            ${response.type === 'rescue' ? 'R' : response.type === 'medical' ? 'M' : 'A'}
          </div>
        `,
        className: '',
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });
      
      const marker = L.marker(
        [response.coordinates.lat, response.coordinates.lng], 
        { icon: responseIcon }
      );
      
      marker.bindPopup(`
        <b>${response.type.toUpperCase()} Response</b><br>
        Status: ${response.status}<br>
        ${response.count ? `Units: ${response.count}` : ''}
      `);
      
      markers.addLayer(marker);
    });
  }, [seismicData, emergencyResponses]);

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="h-5 w-5 text-red-600" />
        <h3 className="font-semibold text-gray-900">Real-time Earthquake & Response Map</h3>
      </div>
      <div 
        ref={mapContainerRef} 
        style={{ height: '400px', width: '100%', borderRadius: '0.5rem' }} 
        className="bg-gray-200"
      />
      <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-red-600 mr-2"></div>
          <span>Critical Earthquake</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-blue-500 mr-2"></div>
          <span>Deployed Response</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-orange-500 mr-2"></div>
          <span>High Magnitude</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-green-500 mr-2"></div>
          <span>Standby Response</span>
        </div>
      </div>
    </div>
  );
};

const EarthquakeModule: React.FC = () => {
  const [seismicData, setSeismicData] = useState<SeismicActivity[]>([]);
  const [emergencyResponses, setEmergencyResponses] = useState<EmergencyResponse[]>([]);
  const [liveAlerts, setLiveAlerts] = useState<string[]>([]);
  const [activeView, setActiveView] = useState<'activity' | 'response' | 'map'>('activity');

  useEffect(() => {
    // Simulate real-time seismic data
    const mockSeismicData: SeismicActivity[] = [
      {
        id: 'EQ001',
        location: 'Central Region District 4',
        magnitude: 6.2,
        depth: 15.3,
        time: '09:45:32',
        status: 'active',
        severity: 'critical',
        coordinates: { lat: 28.7041, lng: 77.1025 }
      },
      {
        id: 'EQ002',
        location: 'Northern Hills Sector 7',
        magnitude: 4.1,
        depth: 8.7,
        time: '11:32:15',
        status: 'monitoring',
        severity: 'medium',
        coordinates: { lat: 29.9457, lng: 78.1642 }
      },
      {
        id: 'EQ003',
        location: 'Eastern Border Zone 12',
        magnitude: 3.8,
        depth: 12.1,
        time: '14:28:47',
        status: 'resolved',
        severity: 'low',
        coordinates: { lat: 27.1767, lng: 78.0081 }
      }
    ];

    const mockEmergencyResponses: EmergencyResponse[] = [
      { 
        id: 'ER001', 
        type: 'hotline', 
        status: 'active',
        coordinates: { lat: 28.6139, lng: 77.2090 }
      },
      { 
        id: 'ER002', 
        type: 'rescue', 
        status: 'deployed', 
        count: 12, 
        location: 'Central Region',
        coordinates: { lat: 28.7041, lng: 77.1025 }
      },
      { 
        id: 'ER003', 
        type: 'medical', 
        status: 'deployed', 
        count: 8, 
        location: 'District 4',
        coordinates: { lat: 28.5355, lng: 77.3910 }
      },
      { 
        id: 'ER004', 
        type: 'voice_alert', 
        status: 'active',
        coordinates: { lat: 28.4595, lng: 77.0266 }
      }
    ];

    setSeismicData(mockSeismicData);
    setEmergencyResponses(mockEmergencyResponses);

    // Simulate live alerts
    const alertTimer = setInterval(() => {
      const alerts = [
        'Magnitude 4.3 earthquake detected in Sector 9 - Response teams dispatched',
        'Aftershock sequence ongoing in Central Region - Continue monitoring',
        'Emergency shelters activated in affected areas',
        'Medical teams report 95% evacuation success in high-risk zones'
      ];
      
      setLiveAlerts(prev => {
        const newAlert = alerts[Math.floor(Math.random() * alerts.length)];
        return [newAlert, ...prev.slice(0, 4)];
      });
    }, 7000);

    return () => clearInterval(alertTimer);
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      default: return 'text-green-600 bg-green-100 border-green-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-red-600 bg-red-50';
      case 'deployed': return 'text-blue-600 bg-blue-50';
      case 'monitoring': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-green-600 bg-green-50';
    }
  };

  const getMagnitudeLevel = (magnitude: number) => {
    if (magnitude >= 6.0) return { level: 'Major', color: 'text-red-600' };
    if (magnitude >= 5.0) return { level: 'Moderate', color: 'text-orange-600' };
    if (magnitude >= 4.0) return { level: 'Light', color: 'text-yellow-600' };
    return { level: 'Minor', color: 'text-green-600' };
  };

  const getResponseIcon = (type: string) => {
    switch (type) {
      case 'hotline': return <Phone className="h-4 w-4" />;
      case 'rescue': return <Navigation className="h-4 w-4" />;
      case 'medical': return <Users className="h-4 w-4" />;
      case 'voice_alert': return <Volume2 className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white p-6 rounded-lg">
        <div className="flex items-center gap-3 mb-4">
          <AlertTriangle className="h-6 w-6" />
          <h2 className="text-xl font-bold">Earthquake SOS & Alert System</h2>
          <div className="ml-auto flex items-center gap-2 bg-white bg-opacity-20 px-3 py-1 rounded-full">
            <Satellite className="h-4 w-4" />
            <span className="text-sm">Meteorological Dept. Connected</span>
          </div>
        </div>
        <p className="opacity-90">Real-time seismic monitoring with integrated SOS response coordination</p>
      </div>

      {/* Live Alerts Stream */}
      <div className="bg-red-600 text-white p-4 rounded-lg">
        <div className="flex items-center gap-3 mb-3">
          <Zap className="h-5 w-5 animate-pulse" />
          <h3 className="font-semibold">Live Emergency Alerts</h3>
        </div>
        <div className="space-y-2 max-h-32 overflow-y-auto">
          {liveAlerts.length > 0 ? (
            liveAlerts.map((alert, index) => (
              <div key={index} className="flex items-start gap-2 bg-red-700 p-2 rounded text-sm">
                <Clock className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>{alert}</span>
              </div>
            ))
          ) : (
            <p className="text-sm opacity-90">System monitoring - No active alerts</p>
          )}
        </div>
      </div>

      {/* View Toggle */}
      <div className="bg-white p-1 rounded-lg shadow-md flex space-x-1">
        <button 
          onClick={() => setActiveView('activity')} 
          className={`w-full flex justify-center items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${activeView === 'activity' ? 'bg-orange-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          <Activity className="h-4 w-4" /> Seismic Activity
        </button>
        <button 
          onClick={() => setActiveView('response')} 
          className={`w-full flex justify-center items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${activeView === 'response' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          <Radio className="h-4 w-4" /> Response Coordination
        </button>
        <button 
          onClick={() => setActiveView('map')} 
          className={`w-full flex justify-center items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${activeView === 'map' ? 'bg-red-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          <MapPin className="h-4 w-4" /> Map View
        </button>
      </div>

      {activeView === 'map' ? (
        <EarthquakeMap seismicData={seismicData} emergencyResponses={emergencyResponses} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Live Seismic Activity */}
          {activeView === 'activity' && (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="h-5 w-5 text-orange-600" />
                <h3 className="font-semibold text-gray-900">Live Seismic Activity</h3>
                <div className="ml-auto bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                  Real-time
                </div>
              </div>
              
              <div className="space-y-4">
                {seismicData.map(activity => {
                  const magnitudeInfo = getMagnitudeLevel(activity.magnitude);
                  return (
                    <div key={activity.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(activity.severity)}`}>
                            {activity.severity.toUpperCase()}
                          </span>
                          <span className={`text-sm font-bold ${magnitudeInfo.color}`}>
                            M{activity.magnitude} - {magnitudeInfo.level}
                          </span>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(activity.status)}`}>
                          {activity.status.toUpperCase()}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span className="font-medium text-gray-900">{activity.location}</span>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="text-xs text-gray-500">Depth</span>
                          <p className="font-semibold">{activity.depth} km</p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500">Time</span>
                          <p className="font-semibold">{activity.time}</p>
                        </div>
                        <div>
                          <span className="text-xs text-gray-500">ID</span>
                          <p className="font-semibold">{activity.id}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Emergency Response Status */}
          {activeView === 'response' && (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <div className="flex items-center gap-2 mb-4">
                <Radio className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Emergency Response Coordination</h3>
              </div>
              
              <div className="space-y-4">
                {emergencyResponses.map(response => (
                  <div key={response.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        {getResponseIcon(response.type)}
                      </div>
                      <div>
                        <span className="font-medium text-gray-900">
                          {response.type === 'hotline' && 'SOS Emergency Hotline'}
                          {response.type === 'rescue' && 'Rescue Teams'}
                          {response.type === 'medical' && 'Medical Support'}
                          {response.type === 'voice_alert' && 'Voice Alert System'}
                        </span>
                        {response.location && (
                          <p className="text-xs text-gray-500">{response.location}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(response.status)}`}>
                        {response.status.toUpperCase()}
                      </span>
                      {response.count && (
                        <p className="text-sm font-bold text-blue-600 mt-1">{response.count} Units</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <h4 className="font-medium text-gray-900 mb-3">Quick Response Actions</h4>
                <div className="grid grid-cols-2 gap-2">
                  <button className="bg-red-600 text-white px-3 py-2 rounded text-sm font-medium hover:bg-red-700 transition-colors">
                    Activate All Units
                  </button>
                  <button className="bg-orange-600 text-white px-3 py-2 rounded text-sm font-medium hover:bg-orange-700 transition-colors">
                    Send Mass Alert
                  </button>
                  <button className="bg-blue-600 text-white px-3 py-2 rounded text-sm font-medium hover:bg-blue-700 transition-colors">
                    Weather Update
                  </button>
                  <button className="bg-green-600 text-white px-3 py-2 rounded text-sm font-medium hover:bg-green-700 transition-colors">
                    Status Report
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Weather Integration */}
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center gap-2 mb-4">
              <Satellite className="h-5 w-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">Meteorological Department Integration</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Weather Conditions</h4>
                <p className="text-sm text-blue-700">Partly cloudy, Wind: 15 km/h</p>
                <p className="text-sm text-blue-700">Pressure: 1013 hPa</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-medium text-green-900 mb-2">Seismic Forecast</h4>
                <p className="text-sm text-green-700">Low probability next 24h</p>
                <p className="text-sm text-green-700">Tectonic stability: Normal</p>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg">
                <h4 className="font-medium text-yellow-900 mb-2">Risk Assessment</h4>
                <p className="text-sm text-yellow-700">Current risk level: Medium</p>
                <p className="text-sm text-yellow-700">Aftershock probability: 35%</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EarthquakeModule;