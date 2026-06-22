export interface Incident {
  id: string;
  type: 'intrusion' | 'attack' | 'disaster' | 'earthquake' | 'flood';
  location: string;
  survivors: number;
  casualties: number;
  date: string;
  time: string;
  description: string;
  status: 'active' | 'resolved' | 'monitoring';
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface AlertData {
  id: string;
  type: 'earthquake' | 'flood' | 'weather' | 'sos' | 'security';
  message: string;
  location: string;
  timestamp: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface DashboardStats {
  totalSurvivors: number;
  survivorsChange: number;
  activeIncidents: number;
  incidentsChange: number;
  responseTeams: number;
  teamsAvailable: number;
  reliefOperations: number;
  kitsDeployed: number;
}

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'operator' | 'analyst' | 'responder';
  department: string;
  avatar?: string;
}