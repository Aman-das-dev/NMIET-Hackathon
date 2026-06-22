import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Droplets,
  Satellite,
  Wind,
  Cloud,
  MapPin,
  AlertTriangle,
  TrendingUp,
  Activity,
  Upload,
  Brain,
  Clock,
  Navigation,
  Play,
  Pause,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Layers,
  Eye,
  Thermometer,
  Waves,
  Gauge,
  Camera,
  RefreshCw
} from 'lucide-react';

const ZONE_COORDINATES: Record<string, [number, number]> = {
  'FZ001': [28.6139, 77.2090], // Riverside County Zone A-7
  'FZ002': [28.4595, 77.0266], // Central Valley Zone B-12
  'FZ003': [28.8, 77.4],      // Northern Plains Zone C-3
  'UP001': [28.62, 77.22],     // Uploaded Region Zone A
  'UP002': [28.60, 77.25]      // Adjacent Lowland Area
};

interface FloodMapProps {
  zones: Array<{
    id: string;
    name: string;
    riskLevel: string;
    population: number;
    evacuationStatus: string;
  }>;
}

const FloodMap: React.FC<FloodMapProps> = ({ zones }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const circlesRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      const map = L.map(mapContainerRef.current).setView([28.6139, 77.2090], 9);
      mapRef.current = map;

      const tileProvider = import.meta.env.VITE_MAP_TILE_PROVIDER || 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
      const attribution = import.meta.env.VITE_MAP_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

      L.tileLayer(tileProvider, {
        maxZoom: 19,
        attribution: attribution
      }).addTo(map);

      circlesRef.current = L.layerGroup().addTo(map);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        circlesRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const circles = circlesRef.current;
    if (!circles || !mapRef.current) return;

    circles.clearLayers();

    zones.forEach(zone => {
      const coords = ZONE_COORDINATES[zone.id] || [28.6139 + (Math.random() - 0.5) * 0.1, 77.2090 + (Math.random() - 0.5) * 0.1];
      
      const riskColor = {
        critical: '#ef4444',
        high: '#f97316',
        medium: '#eab308',
        low: '#22c55e'
      }[zone.riskLevel.toLowerCase()] || '#3b82f6';

      const circle = L.circle(coords, {
        color: riskColor,
        fillColor: riskColor,
        fillOpacity: 0.35,
        radius: 3500
      });

      circle.bindPopup(`
        <b>${zone.name}</b><br/>
        Risk Level: <span style="color: ${riskColor}; font-weight: bold;">${zone.riskLevel.toUpperCase()}</span><br/>
        Population: ${zone.population.toLocaleString()}<br/>
        Evacuation: ${zone.evacuationStatus}
      `);

      circles.addLayer(circle);
    });

    const validCoords = zones
      .map(z => ZONE_COORDINATES[z.id])
      .filter((c): c is [number, number] => !!c);
    
    if (validCoords.length > 0 && mapRef.current) {
      const bounds = L.latLngBounds(validCoords);
      mapRef.current.fitBounds(bounds, { padding: [30, 30] });
    }
  }, [zones]);

  return (
    <div 
      ref={mapContainerRef} 
      style={{ height: '300px', width: '100%', borderRadius: '0.5rem' }} 
      className="bg-gray-900 shadow-inner mb-4 border border-gray-800"
    />
  );
};

interface FloodPrediction {
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  confidence: number;
  windSpeed: string;
  rainfall: string;
  floodRiskZones: Array<{
    id: string;
    name: string;
    riskLevel: string;
    population: number;
    evacuationStatus: string;
  }>;
  prediction: string;
  timeframe: string;
  affectedAreas: number;
}

interface SatelliteAnalysis {
  id: string;
  timestamp: string;
  location: string;
  coordinates: { lat: number; lng: number };
  waterLevel: number;
  soilMoisture: number;
  vegetation: number;
  prediction: string;
  accuracy: number;
  imageUrl?: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
}

interface RealTimeSatelliteData {
  id: string;
  timestamp: string;
  satellite: string;
  coverage: string;
  resolution: string;
  cloudCover: number;
  imageUrl: string;
  metadata: {
    waterBodies: number;
    floodRiskAreas: number;
    vegetationIndex: number;
    soilMoisture: number;
  };
}

interface FloodPredictionModel {
  id: string;
  name: string;
  accuracy: number;
  lastUpdated: string;
  parameters: {
    rainfall: number;
    windSpeed: number;
    temperature: number;
    humidity: number;
  };
}

const FloodModule: React.FC = () => {
  const [floodPrediction, setFloodPrediction] = useState<FloodPrediction | null>(null);
  const [satelliteData, setSatelliteData] = useState<SatelliteAnalysis[]>([]);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [predictionHistory, setPredictionHistory] = useState<any[]>([]);
  const [realTimeData, setRealTimeData] = useState<RealTimeSatelliteData[]>([]);
  const [predictionModels, setPredictionModels] = useState<FloodPredictionModel[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>('');

  useEffect(() => {
    // Mock flood prediction data
    const mockPrediction: FloodPrediction = {
      riskLevel: 'High',
      confidence: 87,
      windSpeed: '45 km/h SW',
      rainfall: '120mm in next 6h',
      floodRiskZones: [
        {
          id: 'FZ001',
          name: 'Riverside County Zone A-7',
          riskLevel: 'Critical',
          population: 12500,
          evacuationStatus: 'In Progress'
        },
        {
          id: 'FZ002',
          name: 'Central Valley Zone B-12',
          riskLevel: 'High',
          population: 8900,
          evacuationStatus: 'Standby'
        },
        {
          id: 'FZ003',
          name: 'Northern Plains Zone C-3',
          riskLevel: 'High',
          population: 15200,
          evacuationStatus: 'Complete'
        }
      ],
      prediction: 'AI analysis indicates 78% probability of severe flooding in next 6 hours based on satellite imagery and meteorological data',
      timeframe: '6-12 hours',
      affectedAreas: 3
    };

    const mockSatelliteData: SatelliteAnalysis[] = [
      {
        id: 'SAT001',
        timestamp: '2024-01-15 14:30:00',
        location: 'Riverside County',
        coordinates: { lat: 28.6139, lng: 77.2090 },
        waterLevel: 78.5,
        soilMoisture: 92.3,
        vegetation: 45.7,
        prediction: 'High flood risk - immediate evacuation recommended',
        accuracy: 94.2,
        temperature: 28.5,
        humidity: 85.2,
        windSpeed: 15.3,
        precipitation: 12.5
      },
      {
        id: 'SAT002',
        timestamp: '2024-01-15 14:15:00',
        location: 'Central Valley',
        coordinates: { lat: 28.4595, lng: 77.0266 },
        waterLevel: 65.2,
        soilMoisture: 87.1,
        vegetation: 52.3,
        prediction: 'Moderate flood risk - monitoring required',
        accuracy: 89.7,
        temperature: 26.8,
        humidity: 78.9,
        windSpeed: 12.1,
        precipitation: 8.7
      }
    ];

    setFloodPrediction(mockPrediction);
    setSatelliteData(mockSatelliteData);

    // Mock real-time satellite data
    const mockRealTimeData: RealTimeSatelliteData[] = [
      {
        id: 'RT001',
        timestamp: '2024-01-15 14:35:00',
        satellite: 'Sentinel-2A',
        coverage: 'Riverside County Region',
        resolution: '10m',
        cloudCover: 15,
        imageUrl: 'https://images.unsplash.com/photo-1614728263952-84ea256f9679?w=400&h=300&fit=crop',
        metadata: {
          waterBodies: 45,
          floodRiskAreas: 12,
          vegetationIndex: 0.78,
          soilMoisture: 0.85
        }
      },
      {
        id: 'RT002',
        timestamp: '2024-01-15 14:32:00',
        satellite: 'Landsat-8',
        coverage: 'Central Valley Region',
        resolution: '30m',
        cloudCover: 8,
        imageUrl: 'https://images.unsplash.com/photo-1502134249126-9f3755a50d78?w=400&h=300&fit=crop',
        metadata: {
          waterBodies: 32,
          floodRiskAreas: 8,
          vegetationIndex: 0.65,
          soilMoisture: 0.72
        }
      }
    ];

    // Mock prediction models
    const mockModels: FloodPredictionModel[] = [
      {
        id: 'ML001',
        name: 'Deep Learning Flood Predictor',
        accuracy: 94.2,
        lastUpdated: '2024-01-15 14:00:00',
        parameters: {
          rainfall: 12.5,
          windSpeed: 15.3,
          temperature: 28.5,
          humidity: 85.2
        }
      },
      {
        id: 'ML002',
        name: 'Satellite Image Analysis Model',
        accuracy: 89.7,
        lastUpdated: '2024-01-15 13:45:00',
        parameters: {
          rainfall: 8.7,
          windSpeed: 12.1,
          temperature: 26.8,
          humidity: 78.9
        }
      }
    ];

    setRealTimeData(mockRealTimeData);
    setPredictionModels(mockModels);

    // Simulate prediction history
    const history = Array.from({ length: 7 }, (_, i) => ({
      date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toLocaleDateString(),
      riskLevel: ['Low', 'Medium', 'High', 'Critical'][Math.floor(Math.random() * 4)],
      accuracy: 85 + Math.random() * 10
    }));
    setPredictionHistory(history);
  }, []);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      setAnalyzing(true);

      // Simulate comprehensive AI flood analysis
      setTimeout(() => {
        setAnalyzing(false);

        // Generate comprehensive flood prediction data
        const riskLevel = ['Low', 'Medium', 'High', 'Critical'][Math.floor(Math.random() * 4)] as 'Low' | 'Medium' | 'High' | 'Critical';
        const confidence = 85 + Math.random() * 15;

        // Add new analysis result with comprehensive data
        const newAnalysis: SatelliteAnalysis = {
          id: `SAT${Date.now()}`,
          timestamp: new Date().toISOString(),
          location: 'User Uploaded Region',
          coordinates: { lat: 28.6139 + Math.random() * 0.1, lng: 77.2090 + Math.random() * 0.1 },
          waterLevel: 60 + Math.random() * 30,
          soilMoisture: 70 + Math.random() * 25,
          vegetation: 40 + Math.random() * 30,
          prediction: `AI analysis indicates ${confidence.toFixed(1)}% probability of ${riskLevel.toLowerCase()} flooding risk in the analyzed region. Water levels are elevated with significant soil saturation detected.`,
          accuracy: confidence,
          temperature: 25 + Math.random() * 10,
          humidity: 70 + Math.random() * 20,
          windSpeed: 10 + Math.random() * 15,
          precipitation: 5 + Math.random() * 15
        };

        setSatelliteData(prev => [newAnalysis, ...prev]);

        // Update main flood prediction with uploaded image analysis
        const updatedPrediction: FloodPrediction = {
          riskLevel: riskLevel,
          confidence: confidence,
          windSpeed: `${(10 + Math.random() * 15).toFixed(1)} km/h SW`,
          rainfall: `${(5 + Math.random() * 15).toFixed(1)}mm in next 6h`,
          floodRiskZones: [
            {
              id: 'UP001',
              name: 'Uploaded Region Zone A',
              riskLevel: riskLevel,
              population: 8000 + Math.floor(Math.random() * 5000),
              evacuationStatus: riskLevel === 'Critical' ? 'In Progress' : 'Standby'
            },
            {
              id: 'UP002',
              name: 'Adjacent Lowland Area',
              riskLevel: riskLevel === 'Critical' ? 'High' : 'Medium',
              population: 5000 + Math.floor(Math.random() * 3000),
              evacuationStatus: 'Monitoring'
            }
          ],
          prediction: `Satellite image analysis reveals ${riskLevel.toLowerCase()} flood risk with ${confidence.toFixed(1)}% confidence. Water accumulation detected in low-lying areas with saturated soil conditions.`,
          timeframe: '6-12 hours',
          affectedAreas: 2 + Math.floor(Math.random() * 3)
        };

        setFloodPrediction(updatedPrediction);
      }, 3000);
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel.toLowerCase()) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      default: return 'text-green-600 bg-green-100 border-green-200';
    }
  };

  const getEvacuationColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'complete': return 'text-green-600 bg-green-50';
      case 'in progress': return 'text-yellow-600 bg-yellow-50';
      case 'standby': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  if (!floodPrediction) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading flood prediction data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6 rounded-lg">
        <div className="flex items-center gap-3 mb-4">
          <Droplets className="h-6 w-6" />
          <h2 className="text-xl font-bold">AI-Powered Flood Prediction & Analysis</h2>
          <div className="ml-auto flex items-center gap-2 bg-white bg-opacity-20 px-3 py-1 rounded-full">
            <Brain className="h-4 w-4" />
            <span className="text-sm">ML Model Active</span>
          </div>
        </div>
        <p className="opacity-90">Satellite imagery analysis with advanced machine learning predictions</p>
      </div>

      {/* Current Risk Assessment */}
      <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Current Risk Assessment</h3>
          <div className="flex items-center gap-2">
            <div className={`px-3 py-1 rounded-full text-sm font-bold border ${getRiskColor(floodPrediction.riskLevel)}`}>
              {floodPrediction.riskLevel.toUpperCase()} RISK
            </div>
            <span className="text-sm text-gray-600">Confidence: {floodPrediction.confidence}%</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Wind className="h-4 w-4 text-blue-600" />
              <span className="font-medium text-blue-900">Wind Speed</span>
            </div>
            <p className="text-xl font-bold text-blue-600">{floodPrediction.windSpeed}</p>
          </div>
          <div className="bg-cyan-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Cloud className="h-4 w-4 text-cyan-600" />
              <span className="font-medium text-cyan-900">Expected Rainfall</span>
            </div>
            <p className="text-xl font-bold text-cyan-600">{floodPrediction.rainfall}</p>
          </div>
          <div className="bg-indigo-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-indigo-600" />
              <span className="font-medium text-indigo-900">Time Frame</span>
            </div>
            <p className="text-xl font-bold text-indigo-600">{floodPrediction.timeframe}</p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="h-5 w-5 text-blue-600" />
            <span className="font-medium text-blue-900">AI Prediction Analysis</span>
          </div>
          <p className="text-sm text-gray-700">{floodPrediction.prediction}</p>
        </div>
      </div>

      {/* Real-Time Satellite Streaming */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Satellite className="h-5 w-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900">Real-Time Satellite Streaming</h3>
            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
              isStreaming ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
            }`}>
              {isStreaming ? 'LIVE' : 'OFFLINE'}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsStreaming(!isStreaming)}
              className={`p-2 rounded-lg transition-colors ${
                isStreaming ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
              }`}
            >
              {isStreaming ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
            <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {realTimeData.map(data => (
            <div key={data.id} className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="relative">
                <img
                  src={data.imageUrl}
                  alt={`Satellite ${data.satellite}`}
                  className="w-full h-48 object-cover"
                />
                <div className="absolute top-2 left-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                  {data.satellite}
                </div>
                <div className="absolute top-2 right-2 bg-blue-600 text-white px-2 py-1 rounded text-xs">
                  {data.cloudCover}% clouds
                </div>
                <div className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                  {data.resolution} resolution
                </div>
              </div>
              <div className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">{data.coverage}</span>
                  <span className="text-xs text-gray-500">{new Date(data.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="flex items-center gap-1">
                    <Waves className="h-3 w-3 text-blue-600" />
                    <span className="text-gray-600">Water Bodies:</span>
                    <span className="font-bold text-blue-600">{data.metadata.waterBodies}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3 text-red-600" />
                    <span className="text-gray-600">Risk Areas:</span>
                    <span className="font-bold text-red-600">{data.metadata.floodRiskAreas}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Activity className="h-3 w-3 text-green-600" />
                    <span className="text-gray-600">Vegetation:</span>
                    <span className="font-bold text-green-600">{data.metadata.vegetationIndex}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Gauge className="h-3 w-3 text-purple-600" />
                    <span className="text-gray-600">Soil Moisture:</span>
                    <span className="font-bold text-purple-600">{data.metadata.soilMoisture}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Streaming Controls */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-gray-900">Stream Controls</h4>
            <div className="flex items-center gap-2">
              <button className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg">
                <ZoomIn className="h-4 w-4" />
              </button>
              <button className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg">
                <ZoomOut className="h-4 w-4" />
              </button>
              <button className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg">
                <Layers className="h-4 w-4" />
              </button>
              <button className="p-2 text-gray-600 hover:bg-gray-200 rounded-lg">
                <Eye className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Thermometer className="h-4 w-4 text-red-600" />
                <span className="text-gray-600">Temperature</span>
              </div>
              <p className="font-bold text-red-600">28.5°C</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Waves className="h-4 w-4 text-blue-600" />
                <span className="text-gray-600">Humidity</span>
              </div>
              <p className="font-bold text-blue-600">85.2%</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Wind className="h-4 w-4 text-green-600" />
                <span className="text-gray-600">Wind Speed</span>
              </div>
              <p className="font-bold text-green-600">15.3 km/h</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Cloud className="h-4 w-4 text-purple-600" />
                <span className="text-gray-600">Precipitation</span>
              </div>
              <p className="font-bold text-purple-600">12.5mm</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Satellite Image Upload & Analysis */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center gap-2 mb-4">
            <Satellite className="h-5 w-5 text-purple-600" />
            <h3 className="font-semibold text-gray-900">Satellite Image Analysis</h3>
          </div>
          
          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
              <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2">Upload satellite images for AI flood prediction</p>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="satellite-upload"
              />
              <label 
                htmlFor="satellite-upload"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-700 transition-colors inline-block"
              >
                {analyzing ? 'Analyzing...' : 'Select Image'}
              </label>
              {selectedImage && (
                <p className="text-xs text-gray-500 mt-2">Selected: {selectedImage.name}</p>
              )}
            </div>

            {analyzing && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="animate-spin h-4 w-4 border-2 border-yellow-600 border-t-transparent rounded-full"></div>
                  <span className="font-medium text-yellow-800">AI Analysis in Progress</span>
                </div>
                <p className="text-sm text-yellow-700">Processing satellite imagery with machine learning models...</p>
              </div>
            )}

            {/* Recent Analysis Results */}
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900">Recent Analysis Results</h4>
              {satelliteData.slice(0, 3).map(analysis => (
                <div key={analysis.id} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">{analysis.location}</span>
                    <span className="text-xs text-gray-500">{new Date(analysis.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                    <div>
                      <span className="text-gray-500">Water Level</span>
                      <p className="font-bold text-blue-600">{analysis.waterLevel.toFixed(1)}%</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Soil Moisture</span>
                      <p className="font-bold text-green-600">{analysis.soilMoisture.toFixed(1)}%</p>
                    </div>
                    <div>
                      <span className="text-gray-500">Accuracy</span>
                      <p className="font-bold text-purple-600">{analysis.accuracy.toFixed(1)}%</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600">{analysis.prediction}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Flood Prediction Results */}
        {selectedImage && !analyzing && (
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex items-center gap-2 mb-4">
              <Brain className="h-5 w-5 text-green-600" />
              <h3 className="font-semibold text-gray-900">Flood Prediction Results</h3>
              <div className="ml-auto px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                Analysis Complete
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-50 to-blue-50 p-4 rounded-lg mb-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-blue-600" />
                <span className="font-medium text-blue-900">Comprehensive Flood Risk Assessment</span>
              </div>
              <p className="text-sm text-gray-700 mb-3">
                AI analysis of uploaded satellite imagery has been completed. Below are the detailed flood prediction results and recommendations.
              </p>

              {/* Environmental Parameters */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center p-3 bg-white rounded-lg">
                  <Thermometer className="h-5 w-5 text-red-600 mx-auto mb-1" />
                  <div className="text-xs text-red-600 font-medium">Temperature</div>
                  <div className="font-bold text-red-700">{satelliteData[0]?.temperature.toFixed(1)}°C</div>
                </div>
                <div className="text-center p-3 bg-white rounded-lg">
                  <Waves className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                  <div className="text-xs text-blue-600 font-medium">Humidity</div>
                  <div className="font-bold text-blue-700">{satelliteData[0]?.humidity.toFixed(1)}%</div>
                </div>
                <div className="text-center p-3 bg-white rounded-lg">
                  <Wind className="h-5 w-5 text-green-600 mx-auto mb-1" />
                  <div className="text-xs text-green-600 font-medium">Wind Speed</div>
                  <div className="font-bold text-green-700">{satelliteData[0]?.windSpeed.toFixed(1)} km/h</div>
                </div>
                <div className="text-center p-3 bg-white rounded-lg">
                  <Cloud className="h-5 w-5 text-purple-600 mx-auto mb-1" />
                  <div className="text-xs text-purple-600 font-medium">Precipitation</div>
                  <div className="font-bold text-purple-700">{satelliteData[0]?.precipitation.toFixed(1)}mm</div>
                </div>
              </div>

              {/* Detailed Analysis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <Activity className="h-4 w-4 text-blue-600" />
                    Environmental Analysis
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Water Level:</span>
                      <span className="font-bold text-blue-600">{satelliteData[0]?.waterLevel.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Soil Moisture:</span>
                      <span className="font-bold text-green-600">{satelliteData[0]?.soilMoisture.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Vegetation Index:</span>
                      <span className="font-bold text-green-600">{satelliteData[0]?.vegetation.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Prediction Accuracy:</span>
                      <span className="font-bold text-purple-600">{satelliteData[0]?.accuracy.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-lg border border-gray-200">
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-red-600" />
                    Risk Assessment
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Risk Level:</span>
                      <span className={`font-bold px-2 py-1 rounded text-xs ${getRiskColor(floodPrediction.riskLevel)}`}>
                        {floodPrediction.riskLevel.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Confidence:</span>
                      <span className="font-bold text-indigo-600">{floodPrediction.confidence}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Affected Areas:</span>
                      <span className="font-bold text-orange-600">{floodPrediction.affectedAreas}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Time Frame:</span>
                      <span className="font-bold text-blue-600">{floodPrediction.timeframe}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-medium text-yellow-800 mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  AI Recommendations
                </h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Monitor water levels closely in low-lying areas</li>
                  <li>• Prepare evacuation plans for {floodPrediction.floodRiskZones[0]?.population.toLocaleString()} residents</li>
                  <li>• Deploy emergency response teams to high-risk zones</li>
                  <li>• Set up flood barriers in critical infrastructure areas</li>
                  <li>• Continuous monitoring recommended for next 12 hours</li>
                </ul>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                <Upload className="h-4 w-4" />
                Analyze Another Image
              </button>
              <button className="bg-green-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-green-700 transition-colors flex items-center justify-center gap-2">
                <Brain className="h-4 w-4" />
                Generate Report
              </button>
              <button className="bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors flex items-center justify-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Send Alert
              </button>
            </div>
          </div>
        )}

        {/* Flood Risk Zones */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="h-5 w-5 text-red-600" />
            <h3 className="font-semibold text-gray-900">High-Risk Flood Zones</h3>
          </div>
          
          <FloodMap zones={floodPrediction.floodRiskZones} />
          
          <div className="space-y-3">
            {floodPrediction.floodRiskZones.map(zone => (
              <div key={zone.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium border ${getRiskColor(zone.riskLevel)}`}>
                      {zone.riskLevel.toUpperCase()}
                    </span>
                    <span className="font-medium text-gray-900">{zone.name}</span>
                  </div>
                  <span className="text-xs text-gray-500">ID: {zone.id}</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                  <div>
                    <span className="text-gray-500">Population</span>
                    <p className="font-bold text-gray-900">{zone.population.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Evacuation</span>
                    <p className={`font-bold px-2 py-1 rounded text-xs ${getEvacuationColor(zone.evacuationStatus)}`}>
                      {zone.evacuationStatus.toUpperCase()}
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button className="bg-blue-600 text-white px-3 py-1 rounded text-xs hover:bg-blue-700 transition-colors">
                    View Details
                  </button>
                  <button className="bg-orange-600 text-white px-3 py-1 rounded text-xs hover:bg-orange-700 transition-colors">
                    Send Alert
                  </button>
                  {zone.evacuationStatus !== 'Complete' && (
                    <button className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700 transition-colors">
                      Initiate Evacuation
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <h4 className="font-medium text-gray-900 mb-3">Flood Response Actions</h4>
            <div className="grid grid-cols-2 gap-2">
              <button className="bg-red-600 text-white px-3 py-2 rounded text-sm font-medium hover:bg-red-700 transition-colors flex items-center gap-1">
                <AlertTriangle className="h-4 w-4" />
                Mass Evacuation
              </button>
              <button className="bg-blue-600 text-white px-3 py-2 rounded text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-1">
                <Navigation className="h-4 w-4" />
                Deploy Relief
              </button>
            </div>
          </div>
        </div>

        {/* AI Prediction Models */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="h-5 w-5 text-indigo-600" />
            <h3 className="font-semibold text-gray-900">AI Prediction Models</h3>
          </div>

          <div className="space-y-4">
            {predictionModels.map(model => (
              <div key={model.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                      <Brain className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{model.name}</h4>
                      <p className="text-sm text-gray-500">Last updated: {new Date(model.lastUpdated).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-indigo-600">{model.accuracy}%</div>
                    <div className="text-xs text-gray-500">Accuracy</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
                  <div className="text-center p-2 bg-blue-50 rounded-lg">
                    <Cloud className="h-4 w-4 text-blue-600 mx-auto mb-1" />
                    <div className="text-xs text-blue-600 font-medium">Rainfall</div>
                    <div className="font-bold text-blue-700">{model.parameters.rainfall}mm</div>
                  </div>
                  <div className="text-center p-2 bg-green-50 rounded-lg">
                    <Wind className="h-4 w-4 text-green-600 mx-auto mb-1" />
                    <div className="text-xs text-green-600 font-medium">Wind Speed</div>
                    <div className="font-bold text-green-700">{model.parameters.windSpeed} km/h</div>
                  </div>
                  <div className="text-center p-2 bg-red-50 rounded-lg">
                    <Thermometer className="h-4 w-4 text-red-600 mx-auto mb-1" />
                    <div className="text-xs text-red-600 font-medium">Temperature</div>
                    <div className="font-bold text-red-700">{model.parameters.temperature}°C</div>
                  </div>
                  <div className="text-center p-2 bg-purple-50 rounded-lg">
                    <Waves className="h-4 w-4 text-purple-600 mx-auto mb-1" />
                    <div className="text-xs text-purple-600 font-medium">Humidity</div>
                    <div className="font-bold text-purple-700">{model.parameters.humidity}%</div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button className="flex-1 bg-indigo-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
                    Run Prediction
                  </button>
                  <button className="bg-gray-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition-colors">
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Model Performance Comparison */}
          <div className="mt-6 pt-4 border-t border-gray-200">
            <h4 className="font-medium text-gray-900 mb-3">Model Performance Comparison</h4>
            <div className="space-y-2">
              {predictionModels.map(model => (
                <div key={model.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm font-medium text-gray-900">{model.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-600 h-2 rounded-full"
                        style={{ width: `${model.accuracy}%` }}
                      ></div>
                    </div>
                    <span className="text-xs font-bold text-indigo-600 w-10">{model.accuracy}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Prediction History */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-5 w-5 text-indigo-600" />
          <h3 className="font-semibold text-gray-900">7-Day Prediction History</h3>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-7 gap-2">
          {predictionHistory.map((day, index) => (
            <div key={index} className="text-center p-3 bg-gray-50 rounded-lg">
              <p className="text-xs text-gray-500">{day.date}</p>
              <div className={`px-2 py-1 rounded text-xs font-medium mt-1 ${getRiskColor(day.riskLevel)}`}>
                {day.riskLevel}
              </div>
              <p className="text-xs text-gray-600 mt-1">{day.accuracy.toFixed(0)}% acc</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FloodModule;