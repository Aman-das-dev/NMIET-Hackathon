import React, { useState, useEffect } from 'react';
import {
  Shield,
  AlertTriangle,
  MapPin,
  Users,
  Clock,
  TrendingUp,
  Activity,
  Calendar,
  Filter
} from 'lucide-react';
import { Incident, DashboardStats } from '../types';

interface DashboardProps {
  incidents: Incident[];
  stats: DashboardStats;
}

const Dashboard: React.FC<DashboardProps> = ({ incidents, stats }) => {
  const [filteredIncidents, setFilteredIncidents] = useState<Incident[]>(incidents);
  const [dateFilter, setDateFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    let filtered = incidents;

    if (dateFilter) {
      filtered = filtered.filter(incident => incident.date >= dateFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(incident => incident.type === typeFilter);
    }

    setFilteredIncidents(filtered);
  }, [incidents, dateFilter, typeFilter]);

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
      case 'monitoring': return 'text-yellow-600 bg-yellow-50';
      default: return 'text-green-600 bg-green-50';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'intrusion': return <Shield className="h-4 w-4" />;
      case 'attack': return <AlertTriangle className="h-4 w-4" />;
      case 'earthquake': return <Activity className="h-4 w-4" />;
      default: return <MapPin className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6 mt-0">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-0">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Survivors</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalSurvivors.toLocaleString()}</p>
              <p className="text-xs text-green-600 mt-1">↑ {stats.survivorsChange}% from last month</p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Incidents</p>
              <p className="text-2xl font-bold text-gray-900">{stats.activeIncidents}</p>
              <p className="text-xs text-red-600 mt-1">↑ {stats.incidentsChange} new today</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Response Teams</p>
              <p className="text-2xl font-bold text-gray-900">{stats.responseTeams}</p>
              <p className="text-xs text-green-600 mt-1">{stats.teamsAvailable} available</p>
            </div>
            <Shield className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-purple-500 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Relief Operations</p>
              <p className="text-2xl font-bold text-gray-900">{stats.reliefOperations}</p>
              <p className="text-xs text-purple-600 mt-1">{stats.kitsDeployed} kits deployed</p>
            </div>
            <TrendingUp className="h-8 w-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="font-medium text-gray-700">Filters:</span>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            <div>
              <label htmlFor="date-filter" className="block text-xs text-gray-600 mb-1">From Date</label>
              <input
                id="date-filter"
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="type-filter" className="block text-xs text-gray-600 mb-1">Incident Type</label>
              <select
                id="type-filter"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Types</option>
                <option value="intrusion">Border Intrusions</option>
                <option value="attack">Terrorist Attacks</option>
                <option value="earthquake">Earthquakes</option>
                <option value="flood">Floods</option>
                <option value="disaster">Natural Disasters</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Incident History */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b">
          <h3 className="text-lg font-semibold text-gray-900">Incident History & Response Records</h3>
          <p className="text-sm text-gray-600 mt-1">Comprehensive log of border intrusions, attacks, and disasters</p>
        </div>

        <div className="p-6">
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {filteredIncidents.map(incident => (
              <div key={incident.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getSeverityColor(incident.severity)}`}>
                        {getTypeIcon(incident.type)}
                        <span className="ml-1">{incident.type.toUpperCase()}</span>
                      </span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(incident.status)}`}>
                        {incident.status.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        ID: {incident.id}
                      </span>
                    </div>

                    <h4 className="font-semibold text-gray-900 mb-1">{incident.location}</h4>
                    <p className="text-sm text-gray-600 mb-3">{incident.description}</p>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-1 text-green-600">
                        <Users className="h-4 w-4" />
                        <span className="font-medium">{incident.survivors}</span>
                        <span className="text-gray-500">survivors</span>
                      </div>
                      <div className="flex items-center gap-1 text-red-600">
                        <AlertTriangle className="h-4 w-4" />
                        <span className="font-medium">{incident.casualties}</span>
                        <span className="text-gray-500">casualties</span>
                      </div>
                      <div className="flex items-center gap-1 text-blue-600">
                        <Calendar className="h-4 w-4" />
                        <span className="font-medium">{new Date(incident.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-1 text-purple-600">
                        <Clock className="h-4 w-4" />
                        <span className="font-medium">{incident.time}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {filteredIncidents.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <AlertTriangle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No incidents found matching your filters</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
