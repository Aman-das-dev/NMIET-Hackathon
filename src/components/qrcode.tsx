import React, { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import L from 'leaflet';
import { 
    Shield, 
    AlertTriangle, 
    Radio, 
    Radar, 
    Eye, 
    Target, 
    Navigation, 
    Users, 
    Clock, 
    MapPin, 
    Zap, 
    Camera, 
    Satellite, 
    Activity,
    Home,
    QrCode,
    X
} from 'lucide-react';

// Import Leaflet CSS
import 'leaflet/dist/leaflet.css';

// --- Type Definitions ---
interface ThreatDetection {
    id: string;
    type: 'intrusion' | 'suspicious_activity' | 'vehicle' | 'drone' | 'cyber';
    location: string;
    coordinates: { lat: number; lng: number };
    severity: 'low' | 'medium' | 'high' | 'critical';
    status: 'detected' | 'investigating' | 'neutralized' | 'escalated';
    timestamp: string;
    description: string;
    confidence: number;
    source: 'camera' | 'sensor' | 'satellite' | 'intelligence' | 'radar';
    responseTeam?: string;
}

interface SmartReliefKit {
    id: string;
    type: 'medical' | 'food' | 'shelter' | 'communication';
    status: 'ready' | 'deployed' | 'in_use' | 'returned';
    location: string;
    coordinates: { lat: number; lng: number };
    deployedAt?: string;
    contents: string[];
    batteryLevel?: number;
    gpsTracking: boolean;
}

interface SecurityMetrics {
    totalThreats: number;
    activeThreats: number;
    neutralizedThreats: number;
    averageResponseTime: number;
    kitsDeployed: number;
    kitsActive: number;
    borderSecurity: string;
    cyberSecurity: string;
}

// --- Map View Component ---
interface MapViewProps {
    threats: ThreatDetection[];
    reliefKits: SmartReliefKit[];
}

const MapView: React.FC<MapViewProps> = ({ threats, reliefKits }) => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markersRef = useRef<L.LayerGroup | null>(null);

    useEffect(() => {
        if (mapContainerRef.current && !mapRef.current) {
            const map = L.map(mapContainerRef.current).setView([28.6139, 77.2090], 10);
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

    // Update markers when threats or reliefKits change
    useEffect(() => {
        const markers = markersRef.current;
        if (!markers) return;
        
        markers.clearLayers();
        
        threats.forEach(threat => {
            if (threat.coordinates.lat === 0 && threat.coordinates.lng === 0) return;
            const severityColor = {
                critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e'
            }[threat.severity];
            
            const threatIcon = L.divIcon({
                html: `<div style="background-color: ${severityColor}; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 2px solid white; box-shadow: 0 0 10px ${severityColor};">!</div>`,
                className: '',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            });
            
            const marker = L.marker([threat.coordinates.lat, threat.coordinates.lng], { icon: threatIcon });
            marker.bindPopup(`<b>Threat: ${threat.type.replace('_', ' ')}</b><br>${threat.description}<br>Severity: ${threat.severity}`);
            markers.addLayer(marker);
        });

        reliefKits.forEach(kit => {
            const reliefIcon = L.divIcon({
                html: `<div style="background-color: #8b5cf6; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 2px solid white; box-shadow: 0 0 10px #8b5cf6;">R</div>`,
                className: '',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            });
            
            const marker = L.marker([kit.coordinates.lat, kit.coordinates.lng], { icon: reliefIcon });
            marker.bindPopup(`<b>Relief Kit: ${kit.type}</b><br>Status: ${kit.status}<br>Location: ${kit.location}`);
            markers.addLayer(marker);
        });
    }, [threats, reliefKits]);

    return (
        <div className="relative">
            <div ref={mapContainerRef} style={{ height: '600px', width: '100%', borderRadius: '0.5rem' }} className="bg-gray-900 shadow-md"></div>
        </div>
    );
};

// --- Main App Component ---
const ThreatDashboard: React.FC = () => {
    const [threats, setThreats] = useState<ThreatDetection[]>([]);
    const [reliefKits, setReliefKits] = useState<SmartReliefKit[]>([]);
    const [metrics, setMetrics] = useState<SecurityMetrics | null>(null);
    const [activeView, setActiveView] = useState<'threats' | 'relief' | 'map'>('threats');
    const [realTimeAlerts, setRealTimeAlerts] = useState<string[]>([]);
    const [selectedKitForQR, setSelectedKitForQR] = useState<SmartReliefKit | null>(null);

    useEffect(() => {
        const mockThreats: ThreatDetection[] = [
            { id: 'THR001', type: 'intrusion', location: 'Sector 7, Northern Border', coordinates: { lat: 29.0588, lng: 76.0856 }, severity: 'high', status: 'investigating', timestamp: '14:23:15', description: 'Unauthorized border crossing detected by thermal imaging', confidence: 92, source: 'camera', responseTeam: 'Alpha-7' },
            { id: 'THR002', type: 'drone', location: 'Eastern Sector, Zone 12', coordinates: { lat: 28.7041, lng: 77.1025 }, severity: 'critical', status: 'escalated', timestamp: '13:45:32', description: 'Unidentified drone swarm approaching restricted airspace', confidence: 97, source: 'radar', responseTeam: 'Air Defense Unit' },
            { id: 'THR003', type: 'suspicious_activity', location: 'Central Command Perimeter', coordinates: { lat: 28.6139, lng: 77.2090 }, severity: 'medium', status: 'detected', timestamp: '12:18:47', description: 'Unusual vehicle movement pattern near sensitive facility', confidence: 78, source: 'satellite' },
            { id: 'THR004', type: 'cyber', location: 'Digital Infrastructure', coordinates: { lat: 0, lng: 0 }, severity: 'high', status: 'neutralized', timestamp: '11:52:09', description: 'Attempted cyber attack on communication networks blocked', confidence: 89, source: 'intelligence' }
        ];
        const mockReliefKits: SmartReliefKit[] = [
            { id: 'SRK001', type: 'medical', status: 'deployed', location: 'District 4 Rescue Station', coordinates: { lat: 28.5355, lng: 77.3910 }, deployedAt: '09:45:00', contents: ['First Aid Kit', 'Emergency Medications', 'Trauma Supplies', 'Blood Clotting Agent'], batteryLevel: 87, gpsTracking: true },
            { id: 'SRK002', type: 'food', status: 'in_use', location: 'Riverside County Shelter', coordinates: { lat: 28.4595, lng: 77.0266 }, deployedAt: '08:30:00', contents: ['Emergency Rations', 'Water Purification Tablets', 'High-Energy Bars', 'Baby Formula'], batteryLevel: 65, gpsTracking: true },
            { id: 'SRK003', type: 'communication', status: 'ready', location: 'Central Command', coordinates: { lat: 28.6139, lng: 77.2090 }, contents: ['Satellite Radio', 'Emergency Beacon', 'Power Bank', 'Solar Charger'], batteryLevel: 100, gpsTracking: true }
        ];
        const mockMetrics: SecurityMetrics = { totalThreats: 247, activeThreats: 3, neutralizedThreats: 244, averageResponseTime: 8.5, kitsDeployed: 156, kitsActive: 89, borderSecurity: 'HIGH ALERT', cyberSecurity: 'SECURED' };
        setThreats(mockThreats);
        setReliefKits(mockReliefKits);
        setMetrics(mockMetrics);

        const alertTimer = setInterval(() => {
            const alerts = ['New thermal signature detected at Sector 9 - Investigating', 'Drone neutralized in Eastern airspace - All clear', 'Medi-kit auto-deployed to emergency zone 7 - GPS tracking active', 'Cyber defense systems activated - Network secured', 'Border patrol reports all quiet - Routine monitoring continues'];
            setRealTimeAlerts(prev => [alerts[Math.floor(Math.random() * alerts.length)], ...prev.slice(0, 3)]);
        }, 6000);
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
            case 'escalated': return 'text-red-600 bg-red-50';
            case 'investigating': return 'text-yellow-600 bg-yellow-50';
            case 'neutralized': return 'text-green-600 bg-green-50';
            case 'deployed': return 'text-blue-600 bg-blue-50';
            case 'in_use': return 'text-purple-600 bg-purple-50';
            case 'ready': return 'text-green-600 bg-green-50';
            default: return 'text-gray-600 bg-gray-50';
        }
    };

    const getThreatIcon = (type: string) => {
        const iconProps = { className: "h-4 w-4" };
        switch (type) {
            case 'intrusion': return <Shield {...iconProps} />;
            case 'drone': return <Radio {...iconProps} />;
            case 'vehicle': return <Navigation {...iconProps} />;
            case 'cyber': return <Zap {...iconProps} />;
            default: return <Eye {...iconProps} />;
        }
    };

    const getSourceIcon = (source: string) => {
        const iconProps = { className: "h-4 w-4" };
        switch (source) {
            case 'camera': return <Camera {...iconProps} />;
            case 'radar': return <Radar {...iconProps} />;
            case 'satellite': return <Satellite {...iconProps} />;
            default: return <Radio {...iconProps} />;
        }
    };

    const getKitIcon = (type: string) => {
         const iconProps = { className: "h-4 w-4" };
        switch (type) {
            case 'medical': return <Activity {...iconProps} />;
            case 'food': return <Users {...iconProps} />;
            case 'communication': return <Radio {...iconProps} />;
            default: return <Shield {...iconProps} />;
        }
    };

    if (!metrics) return <div className="text-center p-10">Loading Security Dashboard...</div>;

    return (
        <div className="space-y-6 p-4 sm:p-6 lg:p-8 bg-gray-50">
            <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white p-6 rounded-lg shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                    <Shield className="h-6 w-6" />
                    <h2 className="text-xl font-bold">Advanced Threat Detection & Smart Relief Support</h2>
                </div>
                <p className="opacity-90">AI-powered threat detection with automated relief deployment systems</p>
            </div>

            <div className="bg-red-600 text-white p-4 rounded-lg shadow-md">
                <div className="flex items-center gap-3 mb-3">
                    <Zap className="h-5 w-5 animate-pulse" />
                    <h3 className="font-semibold">Live Security Feed</h3>
                </div>
                <div className="space-y-2 max-h-28 overflow-y-auto">
                    {realTimeAlerts.length > 0 ? (
                        realTimeAlerts.map((alert, index) => (
                            <div key={index} className="flex items-start gap-2 bg-red-700 p-2 rounded text-sm">
                                <Clock className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                <span>{alert}</span>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm opacity-90">All systems operational.</p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Active Threats</p>
                            <p className="text-2xl font-bold text-red-600">{metrics.activeThreats}</p>
                            <p className="text-xs text-gray-500">of {metrics.totalThreats} total</p>
                        </div>
                        <AlertTriangle className="h-8 w-8 text-red-500" />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Neutralized</p>
                            <p className="text-2xl font-bold text-green-600">{metrics.neutralizedThreats}</p>
                            <p className="text-xs text-gray-500">threats eliminated</p>
                        </div>
                        <Shield className="h-8 w-8 text-green-500" />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Response Time</p>
                            <p className="text-2xl font-bold text-blue-600">{metrics.averageResponseTime}min</p>
                            <p className="text-xs text-gray-500">average response</p>
                        </div>
                        <Clock className="h-8 w-8 text-blue-500" />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Relief Kits</p>
                            <p className="text-2xl font-bold text-purple-600">{metrics.kitsActive}</p>
                            <p className="text-xs text-gray-500">currently deployed</p>
                        </div>
                        <Navigation className="h-8 w-8 text-purple-500" />
                    </div>
                </div>
            </div>

            <div className="bg-white p-1 rounded-lg shadow-md flex space-x-1">
                <button 
                    onClick={() => setActiveView('threats')} 
                    className={`w-full flex justify-center items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${activeView === 'threats' ? 'bg-red-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                    <Target className="h-4 w-4" /> Threat Detection
                </button>
                <button 
                    onClick={() => setActiveView('relief')} 
                    className={`w-full flex justify-center items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${activeView === 'relief' ? 'bg-purple-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                    <Home className="h-4 w-4" /> Smart Relief Support
                </button>
                <button 
                    onClick={() => setActiveView('map')} 
                    className={`w-full flex justify-center items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${activeView === 'map' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                    <MapPin className="h-4 w-4" /> Map View
                </button>
            </div>

            <div>
                {activeView === 'threats' && (
                    <div className="bg-white rounded-lg shadow-md">
                        <div className="p-6 border-b">
                            <h3 className="text-lg font-semibold text-gray-900">Active Threat Detection</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            {threats.map(threat => (
                                <div key={threat.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                                    <div className="flex flex-wrap items-start justify-between mb-3 gap-2">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className={`flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getSeverityColor(threat.severity)}`}>
                                                {getThreatIcon(threat.type)}
                                                <span className="ml-1">{threat.type.replace('_', ' ').toUpperCase()}</span>
                                            </span>
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(threat.status)}`}>
                                                {threat.status.replace('_', ' ').toUpperCase()}
                                            </span>
                                            <div className="flex items-center gap-1 text-xs text-gray-500">
                                                {getSourceIcon(threat.source)}
                                                <span>{threat.source}</span>
                                            </div>
                                        </div>
                                        <span className="text-xs text-gray-500 flex-shrink-0">ID: {threat.id}</span>
                                    </div>
                                    <div className="flex items-center gap-2 mb-2">
                                        <MapPin className="h-4 w-4 text-gray-500" />
                                        <span className="font-medium text-gray-900">{threat.location}</span>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-3">{threat.description}</p>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                                        <div>
                                            <span className="text-gray-500">Confidence</span>
                                            <p className="font-bold text-blue-600">{threat.confidence}%</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Time</span>
                                            <p className="font-bold text-gray-900">{threat.timestamp}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Severity</span>
                                            <p className={`font-bold ${getSeverityColor(threat.severity)}`}>{threat.severity.toUpperCase()}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Response Team</span>
                                            <p className="font-bold text-green-600">{threat.responseTeam || 'Unassigned'}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {activeView === 'relief' && (
                    <div className="bg-white rounded-lg shadow-md">
                        <div className="p-6 border-b">
                            <h3 className="text-lg font-semibold text-gray-900">Smart Relief Kit Management</h3>
                        </div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                           {reliefKits.map(kit => (
                                <div key={kit.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className="p-2 bg-gray-100 rounded-lg text-purple-600">
                                                    {getKitIcon(kit.type)}
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-900">{kit.type.toUpperCase()} KIT</span>
                                                    <p className="text-xs text-gray-500">ID: {kit.id}</p>
                                                </div>
                                            </div>
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(kit.status)}`}>
                                                {kit.status.replace('_', ' ').toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 mb-3">
                                            <MapPin className="h-4 w-4 text-gray-500" />
                                            <span className="text-sm text-gray-600">{kit.location}</span>
                                        </div>
                                        <div className="space-y-2 mb-3">
                                            {kit.batteryLevel && (
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-gray-500">Battery</span>
                                                    <span className={`font-bold ${kit.batteryLevel > 50 ? 'text-green-600' : kit.batteryLevel > 20 ? 'text-yellow-600' : 'text-red-600'}`}>
                                                        {kit.batteryLevel}%
                                                    </span>
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-gray-500">GPS Tracking</span>
                                                <span className={`font-bold ${kit.gpsTracking ? 'text-green-600' : 'text-red-600'}`}>
                                                    {kit.gpsTracking ? 'ACTIVE' : 'INACTIVE'}
                                                </span>
                                            </div>
                                            {kit.deployedAt && (
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="text-gray-500">Deployed</span>
                                                    <span className="font-bold text-blue-600">{kit.deployedAt}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                                        <button
                                            onClick={() => setSelectedKitForQR(kit)}
                                            className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-purple-600 text-white text-xs rounded-lg hover:bg-purple-700 transition-colors font-medium shadow-sm"
                                        >
                                            <QrCode className="h-3.5 w-3.5" /> Kit QR Info
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {activeView === 'map' && (
                    <div className="bg-white rounded-lg shadow-md p-4">
                        <MapView threats={threats} reliefKits={reliefKits} />
                    </div>
                )}
            </div>

            {/* QR Code Details Modal */}
            {selectedKitForQR && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100 animate-in fade-in zoom-in-95 duration-150">
                        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-4 text-white flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <QrCode className="h-5 w-5" />
                                <h3 className="font-bold text-lg">Smart Relief Kit QR Scan</h3>
                            </div>
                            <button 
                                onClick={() => setSelectedKitForQR(null)}
                                className="p-1 hover:bg-white hover:bg-opacity-25 rounded-lg transition-colors text-white"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="p-6 flex flex-col items-center">
                            <div className="p-4 bg-white border border-gray-200 rounded-2xl shadow-sm mb-6">
                                <QRCodeSVG
                                    value={JSON.stringify({
                                        kitId: selectedKitForQR.id,
                                        type: selectedKitForQR.type,
                                        status: selectedKitForQR.status,
                                        location: selectedKitForQR.location,
                                        coordinates: selectedKitForQR.coordinates,
                                        contents: selectedKitForQR.contents,
                                        batteryLevel: selectedKitForQR.batteryLevel,
                                        gpsTracking: selectedKitForQR.gpsTracking ? "ACTIVE" : "INACTIVE"
                                    })}
                                    size={180}
                                    level="Q"
                                    includeMargin={true}
                                />
                            </div>
                            <h4 className="font-bold text-xl text-gray-900 mb-1">{selectedKitForQR.type.toUpperCase()} RELIEF KIT</h4>
                            <p className="text-xs text-gray-500 font-mono mb-4">ID: {selectedKitForQR.id}</p>
                            
                            <div className="w-full space-y-3 bg-gray-50 p-4 rounded-xl text-sm border border-gray-100">
                                <div className="flex justify-between border-b border-gray-200 pb-2">
                                    <span className="text-gray-500 font-medium">Status</span>
                                    <span className="font-bold text-purple-600">{selectedKitForQR.status.replace('_', ' ').toUpperCase()}</span>
                                </div>
                                <div className="flex justify-between border-b border-gray-200 pb-2">
                                    <span className="text-gray-500 font-medium">Battery Level</span>
                                    <span className="font-bold text-green-600">{selectedKitForQR.batteryLevel}%</span>
                                </div>
                                <div className="text-left">
                                    <span className="text-gray-500 font-medium block mb-1">Kit Contents:</span>
                                    <div className="flex flex-wrap gap-1.5 mt-1">
                                        {selectedKitForQR.contents.map((item, idx) => (
                                            <span key={idx} className="bg-white border border-gray-200 text-gray-700 text-xs px-2 py-1 rounded-md shadow-sm">
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ThreatDashboard;