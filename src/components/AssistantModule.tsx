import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle,
  Send,
  Bot,
  User,
  Globe,
  Mic,
  Volume2,
  Phone,
  AlertTriangle,
  Clock,
  Shield,
  FileText,
  Languages,
  MapPin,
  Radio,
  Navigation,
  Play,
  Pause,
  Square,
  Trash2,
  Download,
  Upload,
  Camera,
  Zap
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  message: string;
  timestamp: string;
  language: string;
  priority?: 'normal' | 'high' | 'critical';
  category?: string;
}

interface EmergencyProtocol {
  id: string;
  title: string;
  category: string;
  steps: string[];
  urgency: 'low' | 'medium' | 'high' | 'critical';
}

interface LanguageSupport {
  code: string;
  name: string;
  flag: string;
}

interface SOSMessage {
  id: string;
  message: string;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
  timestamp: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'resolved' | 'in-progress';
  audioUrl?: string;
  transcribedText: string;
  responder?: string;
}

interface MapMarker {
  id: string;
  position: { lat: number; lng: number };
  type: 'sos' | 'rescue' | 'medical' | 'shelter';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
}

const AssistantModule: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isListening, setIsListening] = useState(false);
  const [protocols, setProtocols] = useState<EmergencyProtocol[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('general');

  // SOS System State
  const [sosMessages, setSosMessages] = useState<SOSMessage[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [transcribedText, setTranscribedText] = useState('');
  const [mapMarkers, setMapMarkers] = useState<MapMarker[]>([]);
  const [showSOSMap, setShowSOSMap] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);

  // Voice recording refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const chatRecognitionRef = useRef<any>(null);
  const sosRecognitionRef = useRef<any>(null);

  const languages: LanguageSupport[] = [
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
    { code: 'ur', name: 'اردو', flag: '🇵🇰' },
    { code: 'bn', name: 'বাংলা', flag: '🇧🇩' },
    { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
    { code: 'te', name: 'తెలుగు', flag: '🇮🇳' }
  ];

  const emergencyCategories = [
    'general', 'earthquake', 'flood', 'medical', 'security', 'evacuation'
  ];

  useEffect(() => {
    // Initialize with welcome message
    const welcomeMessage: ChatMessage = {
      id: '1',
      sender: 'assistant',
      message: 'Hello! I\'m your 24/7 Emergency Assistant. I can help with disaster response protocols, real-time situation updates, evacuation procedures, and emergency coordination. How can I assist you today?',
      timestamp: new Date().toLocaleTimeString(),
      language: selectedLanguage
    };

    setMessages([welcomeMessage]);

    // Mock emergency protocols
    const mockProtocols: EmergencyProtocol[] = [
      {
        id: 'EP001',
        title: 'Earthquake Response Protocol',
        category: 'earthquake',
        urgency: 'critical',
        steps: [
          'Immediately assess structural damage and safety',
          'Activate search and rescue teams',
          'Establish emergency communication centers',
          'Deploy medical teams to affected areas',
          'Set up temporary shelters for displaced populations'
        ]
      },
      {
        id: 'EP002',
        title: 'Flood Evacuation Procedure',
        category: 'flood',
        urgency: 'high',
        steps: [
          'Issue immediate evacuation orders for high-risk zones',
          'Coordinate with transportation authorities',
          'Open emergency shelters in safe areas',
          'Deploy rescue boats and equipment',
          'Monitor water levels continuously'
        ]
      },
      {
        id: 'EP003',
        title: 'Medical Emergency Response',
        category: 'medical',
        urgency: 'critical',
        steps: [
          'Dispatch medical teams to incident location',
          'Set up field hospitals if needed',
          'Coordinate with blood banks and organ donation',
          'Establish patient triage system',
          'Arrange medical helicopter transport'
        ]
      }
    ];

    setProtocols(mockProtocols);
  }, [selectedLanguage]);

  const predefinedResponses = {
    'sector 7': 'Sector 7 Operations Status:\n• 3 rescue teams deployed\n• 245 survivors located and secured\n• Evacuation 80% complete\n• Medical support on-site\n• Communication channels: Freq. 145.6 MHz\n\nWould you like detailed coordinates or team communication info?',
    'flood zones': 'Current Flood Risk Zones:\n• Zone A-7: CRITICAL - Evacuation in progress\n• Zone B-12: HIGH - Standby alert issued\n• Zone C-3: HIGH - Evacuation complete\n\nAI prediction shows 78% flood probability in next 6 hours. Recommend immediate action for remaining high-risk areas.',
    'earthquake protocol': 'Earthquake Response Protocol Activated:\n\n1. Structural Assessment - Teams dispatched\n2. Search & Rescue - 12 teams active\n3. Medical Support - Field hospitals operational\n4. Communication - Emergency frequencies open\n5. Shelter - 8 temporary sites established\n\nMagnitude 6.2 event in Central Region. Response time: 8 minutes.',
    'medi drop': 'Smart Medi-Drop System Status:\n\n• 156 kits deployed today\n• Auto-deployment active in 12 zones\n• GPS tracking operational\n• Medical supplies: 87% capacity\n• Nearest deployment: 2.3km from your location\n\nWould you like to request a specific medical kit deployment?'
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      message: inputMessage,
      timestamp: new Date().toLocaleTimeString(),
      language: selectedLanguage
    };

    setMessages(prev => [...prev, userMessage]);

    // Simulate AI response
    setTimeout(() => {
      let response = 'I understand your query. Let me provide you with the most relevant information and assistance.';
      
      // Check for predefined responses
      const lowerInput = inputMessage.toLowerCase();
      for (const [key, value] of Object.entries(predefinedResponses)) {
        if (lowerInput.includes(key)) {
          response = value;
          break;
        }
      }
      
      // Check for emergency keywords
      let priority: 'normal' | 'high' | 'critical' = 'normal';
      let category = 'general';
      
      if (lowerInput.includes('emergency') || lowerInput.includes('urgent')) {
        priority = 'critical';
      } else if (lowerInput.includes('help') || lowerInput.includes('assist')) {
        priority = 'high';
      }
      
      if (lowerInput.includes('earthquake')) category = 'earthquake';
      else if (lowerInput.includes('flood')) category = 'flood';
      else if (lowerInput.includes('medical')) category = 'medical';
      else if (lowerInput.includes('security')) category = 'security';

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        message: response,
        timestamp: new Date().toLocaleTimeString(),
        language: selectedLanguage,
        priority,
        category
      };

      setMessages(prev => [...prev, assistantMessage]);
    }, 1500);

    setInputMessage('');
  };

  const handleVoiceInput = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Web Speech API is not supported in this browser. Showing mock dictation.");
      setInputMessage("What is the current status of rescue operations in the affected areas?");
      return;
    }

    if (isListening) {
      if (chatRecognitionRef.current) {
        chatRecognitionRef.current.stop();
      }
      setIsListening(false);
    } else {
      setIsListening(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = selectedLanguage === 'hi' ? 'hi-IN' : selectedLanguage === 'ur' ? 'ur-PK' : 'en-US';

      recognition.onresult = (event: any) => {
        const text = event.results[0][0].transcript;
        if (text) {
          setInputMessage(text);
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      chatRecognitionRef.current = recognition;
      recognition.start();
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'critical': return 'border-l-4 border-red-500 bg-red-50';
      case 'high': return 'border-l-4 border-orange-500 bg-orange-50';
      default: return 'border-l-4 border-blue-500 bg-blue-50';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-green-600 bg-green-100';
    }
  };

  // Voice Recording Functions
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setRecordedAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setTranscribedText('');

      // Also start SpeechRecognition in parallel to capture voice text live!
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = selectedLanguage === 'hi' ? 'hi-IN' : selectedLanguage === 'ur' ? 'ur-PK' : 'en-US';

        recognition.onresult = (event: any) => {
          let currentTrans = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            currentTrans += event.results[i][0].transcript;
          }
          if (currentTrans) {
            setTranscribedText(currentTrans);
          }
        };

        recognition.onerror = (event: any) => {
          console.error("SOS Speech recognition error", event.error);
        };

        sosRecognitionRef.current = recognition;
        recognition.start();
      }
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Microphone access denied. Please allow microphone permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
    if (sosRecognitionRef.current) {
      sosRecognitionRef.current.stop();
    }
  };

  const clearRecording = () => {
    setRecordedAudio(null);
    setTranscribedText('');
    audioChunksRef.current = [];
    if (sosRecognitionRef.current) {
      sosRecognitionRef.current.stop();
    }
  };

  // Speech-to-Text Transcription
  const transcribeAudio = async () => {
    if (!recordedAudio) return;

    try {
      const finalTranscription = transcribedText.trim() || 
        "Emergency! I need immediate help. There are people trapped in the building at sector 7. Water levels are rising rapidly. Please send rescue teams immediately!";

      setTranscribedText(finalTranscription);

      // Add to chat as user message
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        sender: 'user',
        message: `🎤 Voice SOS: ${finalTranscription}`,
        timestamp: new Date().toLocaleTimeString(),
        language: selectedLanguage,
        priority: 'critical',
        category: 'emergency'
      };

      setMessages(prev => [...prev, userMessage]);

      // Create SOS message
      await createSOSMessage(finalTranscription);

    } catch (error) {
      console.error('Error transcribing audio:', error);
    }
  };

  // Create SOS Message and Map Marker
  const createSOSMessage = async (message: string) => {
    const mockLocation = {
      lat: 28.6139 + (Math.random() - 0.5) * 0.1,
      lng: 77.2090 + (Math.random() - 0.5) * 0.1,
      address: 'Sector 7, Emergency Zone'
    };

    const sosMessage: SOSMessage = {
      id: `SOS${Date.now()}`,
      message: 'Voice SOS Emergency',
      location: mockLocation,
      timestamp: new Date().toISOString(),
      priority: 'critical',
      status: 'active',
      transcribedText: message,
      responder: 'Emergency Response Team Alpha'
    };

    setSosMessages(prev => [sosMessage, ...prev]);

    // Create map marker
    const mapMarker: MapMarker = {
      id: sosMessage.id,
      position: { lat: mockLocation.lat, lng: mockLocation.lng },
      type: 'sos',
      title: 'Voice SOS Emergency',
      description: message,
      priority: 'critical',
      timestamp: sosMessage.timestamp
    };

    setMapMarkers(prev => [mapMarker, ...prev]);

    // Auto-respond to SOS
    setTimeout(() => {
      const responseMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        message: `🚨 EMERGENCY SOS ACKNOWLEDGED!\n\n📍 Location: ${mockLocation.address}\n⏰ Time: ${new Date().toLocaleTimeString()}\n🎯 Priority: CRITICAL\n\n✅ Response teams dispatched\n✅ Medical support en route\n✅ Rescue coordination activated\n\nStay in a safe location. Help is on the way!`,
        timestamp: new Date().toLocaleTimeString(),
        language: selectedLanguage,
        priority: 'critical',
        category: 'emergency'
      };

      setMessages(prev => [...prev, responseMessage]);

      // Update SOS status
      setSosMessages(prev => prev.map(sos =>
        sos.id === sosMessage.id
          ? { ...sos, status: 'in-progress', responder: 'Emergency Response Team Alpha' }
          : sos
      ));
    }, 2000);
  };

  // Get current location
  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.error('Error getting location:', error);
          // Set mock location if geolocation fails
          setCurrentLocation({ lat: 28.6139, lng: 77.2090 });
        }
      );
    }
  };

  useEffect(() => {
    getCurrentLocation();
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 text-white p-6 rounded-lg">
        <div className="flex items-center gap-3 mb-4">
          <MessageCircle className="h-6 w-6" />
          <h2 className="text-xl font-bold">AI-Powered Emergency Assistant</h2>
          <div className="ml-auto flex items-center gap-2 bg-white bg-opacity-20 px-3 py-1 rounded-full">
            <Globe className="h-4 w-4" />
            <span className="text-sm">24/7 Multilingual Support</span>
          </div>
        </div>
        <p className="opacity-90">Real-time query handling, emergency protocols, and coordination assistance</p>
      </div>

      {/* Voice SOS System */}
      <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Radio className="h-5 w-5 text-red-600" />
            <h3 className="font-semibold text-gray-900">Voice SOS Emergency System</h3>
            <div className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
              ACTIVE
            </div>
          </div>
          <button
            onClick={() => setShowSOSMap(!showSOSMap)}
            className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <MapPin className="h-4 w-4" />
            {showSOSMap ? 'Hide Map' : 'Show Map'}
          </button>
        </div>

        {/* Voice Recording Interface */}
        <div className="bg-gray-50 p-4 rounded-lg mb-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-medium text-gray-900">Voice Recording</h4>
            <div className="flex items-center gap-2">
              {currentLocation && (
                <span className="text-xs text-gray-500">
                  📍 {currentLocation.lat.toFixed(4)}, {currentLocation.lng.toFixed(4)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 mb-3">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`p-3 rounded-full transition-all ${
                isRecording
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {isRecording ? <Pause className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>

            {recordedAudio && (
              <>
                <button
                  onClick={transcribeAudio}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Zap className="h-4 w-4" />
                  Transcribe & Send SOS
                </button>
                <button
                  onClick={clearRecording}
                  className="bg-gray-600 text-white px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </>
            )}
          </div>

          {/* Recording Status */}
          {isRecording && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                <span className="font-medium text-red-800">Recording in progress...</span>
              </div>
              <p className="text-sm text-red-700">
                Speak clearly into your microphone. Recording will capture your emergency message.
              </p>
            </div>
          )}

          {/* Transcription Result */}
          {transcribedText && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-3">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-blue-800">Transcribed Message</span>
              </div>
              <p className="text-sm text-blue-700 italic">"{transcribedText}"</p>
            </div>
          )}
        </div>

        {/* SOS Messages List */}
        {sosMessages.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">Active SOS Messages</h4>
            {sosMessages.slice(0, 3).map(sos => (
              <div key={sos.id} className="border border-gray-200 rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      sos.priority === 'critical' ? 'bg-red-100 text-red-700' :
                      sos.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {sos.priority.toUpperCase()}
                    </span>
                    <span className="font-medium text-gray-900">{sos.message}</span>
                  </div>
                  <span className="text-xs text-gray-500">{new Date(sos.timestamp).toLocaleTimeString()}</span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{sos.transcribedText}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">📍 {sos.location.address}</span>
                  <span className={`px-2 py-1 rounded ${
                    sos.status === 'active' ? 'bg-red-100 text-red-700' :
                    sos.status === 'in-progress' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {sos.status.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SOS Map View */}
      {showSOSMap && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Navigation className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">SOS Emergency Map</h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Total SOS: {sosMessages.length}</span>
              <span className="text-sm text-gray-600">Active: {sosMessages.filter(s => s.status === 'active').length}</span>
            </div>
          </div>

          {/* Mock Map Interface */}
          <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50"></div>

            {/* Map Markers */}
            {mapMarkers.map(marker => (
              <div
                key={marker.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer"
                style={{
                  left: `${20 + Math.random() * 60}%`,
                  top: `${20 + Math.random() * 60}%`
                }}
              >
                <div className={`w-6 h-6 rounded-full border-2 border-white shadow-lg flex items-center justify-center ${
                  marker.type === 'sos' ? 'bg-red-500' :
                  marker.type === 'rescue' ? 'bg-blue-500' :
                  marker.type === 'medical' ? 'bg-green-500' :
                  'bg-purple-500'
                }`}>
                  {marker.type === 'sos' && <AlertTriangle className="h-3 w-3 text-white" />}
                  {marker.type === 'rescue' && <Navigation className="h-3 w-3 text-white" />}
                  {marker.type === 'medical' && <Shield className="h-3 w-3 text-white" />}
                  {marker.type === 'shelter' && <MapPin className="h-3 w-3 text-white" />}
                </div>
                <div className="absolute top-7 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
                  {marker.title}
                </div>
              </div>
            ))}

            {/* Map Controls */}
            <div className="absolute top-2 right-2 flex flex-col gap-1">
              <button className="w-8 h-8 bg-white rounded shadow flex items-center justify-center hover:bg-gray-50">
                <Camera className="h-4 w-4 text-gray-600" />
              </button>
              <button className="w-8 h-8 bg-white rounded shadow flex items-center justify-center hover:bg-gray-50">
                <Navigation className="h-4 w-4 text-gray-600" />
              </button>
            </div>

            <div className="text-center text-gray-500">
              <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Interactive Emergency Map</p>
              <p className="text-xs">Real-time SOS locations and response teams</p>
            </div>
          </div>

          {/* Map Legend */}
          <div className="mt-4 flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>SOS Emergency</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Rescue Teams</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Medical Support</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
              <span>Emergency Shelters</span>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Interface */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-md">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">Emergency Support Chat</h3>
                <p className="text-sm text-gray-600">Ask about procedures, get real-time assistance</p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  {languages.map(lang => (
                    <option key={lang.code} value={lang.code}>
                      {lang.flag} {lang.name}
                    </option>
                  ))}
                </select>
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
                  <Languages className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
          
          <div className="p-4 space-y-4 h-96 overflow-y-auto">
            {messages.map(message => (
              <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-md rounded-lg p-3 ${
                  message.sender === 'user' 
                    ? 'bg-green-100 text-green-900' 
                    : `bg-white border ${getPriorityColor(message.priority)}`
                }`}>
                  <div className="flex items-start gap-2">
                    {message.sender === 'assistant' ? (
                      <Bot className="h-4 w-4 mt-1 flex-shrink-0 text-green-600" />
                    ) : (
                      <User className="h-4 w-4 mt-1 flex-shrink-0 text-green-700" />
                    )}
                    <div className="flex-1">
                      {message.priority && message.priority !== 'normal' && (
                        <div className="flex items-center gap-1 mb-1">
                          <AlertTriangle className="h-3 w-3 text-red-500" />
                          <span className="text-xs font-bold text-red-600">{message.priority.toUpperCase()}</span>
                        </div>
                      )}
                      <p className="text-sm whitespace-pre-line">{message.message}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-500">
                          {message.sender === 'assistant' ? 'AI Assistant' : 'You'} • {message.timestamp}
                        </span>
                        {message.category && message.category !== 'general' && (
                          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                            {message.category}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="p-4 border-t border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder="Type your emergency query..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <button
                onClick={handleVoiceInput}
                className={`p-2 rounded-lg transition-colors ${
                  isListening 
                    ? 'bg-red-600 text-white' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {isListening ? <Volume2 className="h-4 w-4 animate-pulse" /> : <Mic className="h-4 w-4" />}
              </button>
              <button
                onClick={handleSendMessage}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Emergency Protocols Sidebar */}
        <div className="bg-white rounded-lg shadow-md">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <Shield className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Emergency Protocols</h3>
            </div>
            <div className="flex flex-wrap gap-1">
              {emergencyCategories.map(category => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    activeCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
          
          <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
            {protocols
              .filter(protocol => activeCategory === 'general' || protocol.category === activeCategory)
              .map(protocol => (
                <div key={protocol.id} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900 text-sm">{protocol.title}</span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getUrgencyColor(protocol.urgency)}`}>
                      {protocol.urgency.toUpperCase()}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {protocol.steps.slice(0, 3).map((step, index) => (
                      <p key={index} className="text-xs text-gray-600">
                        {index + 1}. {step}
                      </p>
                    ))}
                    {protocol.steps.length > 3 && (
                      <p className="text-xs text-blue-600 cursor-pointer hover:underline">
                        +{protocol.steps.length - 3} more steps
                      </p>
                    )}
                  </div>
                </div>
              ))}
          </div>
          
          {/* Quick Actions */}
          <div className="p-4 border-t border-gray-200">
            <h4 className="font-medium text-gray-900 mb-3 text-sm">Quick Emergency Actions</h4>
            <div className="space-y-2">
              <button className="w-full bg-red-600 text-white py-2 px-3 rounded text-sm font-medium hover:bg-red-700 transition-colors flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Emergency Hotline
              </button>
              <button className="w-full bg-orange-600 text-white py-2 px-3 rounded text-sm font-medium hover:bg-orange-700 transition-colors flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Report Incident
              </button>
              <button className="w-full bg-blue-600 text-white py-2 px-3 rounded text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Download Protocols
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Language Support Stats */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="h-5 w-5 text-green-600" />
          <h3 className="font-semibold text-gray-900">Multilingual Support Statistics</h3>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {languages.map(lang => (
            <div key={lang.code} className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-2xl mb-1">{lang.flag}</div>
              <p className="text-sm font-medium text-gray-900">{lang.name}</p>
              <p className="text-xs text-gray-500">
                {Math.floor(Math.random() * 1000) + 500} queries
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AssistantModule;