import React, { useState, useEffect } from 'react';
import { TrafficAnalytics, TrafficRisk, AIInsight } from '../types';
import { getAnalytics, getViolations, getRisks, getInsights } from '../services/api';
import { indiaTrafficRisks, indiaTrafficIncidents, indiaTrafficAnalytics } from '../data/indiaTrafficData';
import LeafletMap from './LeafletMap';
import IntegratedSearchMap from './IntegratedSearchMap';
import { 
  Activity, 
  AlertTriangle, 
  TrendingUp, 
  MapPin,
  Clock,
  Brain,
  BarChart3,
  Shield,
  LogOut,
  Map,
  Users,
  Eye,
  Search,
  Bell,
  Settings,
  Menu,
  X,
  Navigation,
  Zap,
  Radio,
  Wifi,
  Battery,
  ChevronDown,
  Maximize2,
  Layers,
  Filter,
  RefreshCw,
  Download
} from 'lucide-react';

interface DarkThemeDashboardProps {
  user: {
    email: string;
    role: string;
  };
  onLogout: () => void;
  liveData?: any[];
  onRefreshData?: () => Promise<void>;
  mapCenter?: [number, number];
  mapZoom?: number;
  onMapCenterChange?: (center: [number, number]) => void;
  onMapZoomChange?: (zoom: number) => void;
}

const DarkThemeDashboard: React.FC<DarkThemeDashboardProps> = ({ user, onLogout, liveData, onRefreshData, mapCenter, mapZoom, onMapCenterChange, onMapZoomChange }) => {
  const [analytics, setAnalytics] = useState<TrafficAnalytics | null>(null);
  const [risks, setRisks] = useState<TrafficRisk[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedView, setSelectedView] = useState('map');
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: '1',
      type: 'alert',
      title: 'Critical Risk Alert',
      message: 'Main Street & 5th Avenue - 94% risk score',
      time: '2 minutes ago',
      read: false
    },
    {
      id: '2',
      type: 'info',
      title: 'System Update',
      message: 'AI models updated successfully',
      time: '1 hour ago',
      read: false
    },
    {
      id: '3',
      type: 'warning',
      title: 'High Traffic Volume',
      message: 'Unusual congestion detected on Highway 101',
      time: '30 minutes ago',
      read: true
    }
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsData, risksData, insightsData] = await Promise.all([
          Promise.resolve({
            totalViolations: indiaTrafficAnalytics.totalIncidents,
            highRiskAreas: indiaTrafficAnalytics.riskDistribution.critical + indiaTrafficAnalytics.riskDistribution.high,
            averageRiskScore: 78,
            violationsByType: indiaTrafficAnalytics.incidentsByType,
            violationsByHour: [
              { hour: 8, count: 45 },
              { hour: 9, count: 78 },
              { hour: 10, count: 65 },
              { hour: 11, count: 52 },
              { hour: 12, count: 48 },
              { hour: 13, count: 55 },
              { hour: 14, count: 62 },
              { hour: 15, count: 58 },
              { hour: 16, count: 71 },
              { hour: 17, count: 89 },
              { hour: 18, count: 95 },
              { hour: 19, count: 82 },
              { hour: 20, count: 61 }
            ],
            violationsByDay: [
              { day: '2024-01-24', count: 145 },
              { day: '2024-01-25', count: 189 },
              { day: '2024-01-26', count: 167 },
              { day: '2024-01-27', count: 234 },
              { day: '2024-01-28', count: 198 },
              { day: '2024-01-29', count: 214 }
            ],
            highRiskAreas: [
              { location: 'Sion Circle, Mumbai', riskScore: 92, violationCount: 28 },
              { location: 'ITO Crossing, Delhi', riskScore: 88, violationCount: 25 },
              { location: 'Silk Board Junction, Bangalore', riskScore: 90, violationCount: 30 },
              { location: 'T Nagar, Chennai', riskScore: 86, violationCount: 22 },
              { location: 'Esplanade, Kolkata', riskScore: 84, violationCount: 19 }
            ],
            revenueGenerated: 246800,
            averageFine: 1499.50
          }),
          Promise.resolve(indiaTrafficRisks.map(risk => ({
            id: risk.id,
            location: risk.location,
            riskLevel: risk.riskLevel,
            riskScore: risk.riskScore,
            factors: risk.factors,
            timeWindow: { 
              start: new Date().toISOString(), 
              end: new Date().toISOString() 
            },
            recommendations: risk.recommendations
          }))),
          Promise.resolve([
            {
              id: '1',
              type: 'pattern' as const,
              title: 'Mumbai Peak Hour Congestion',
              description: 'Severe congestion detected during peak hours on Western Express Highway. Alternative routes recommended.',
              confidence: 0.94,
              actionable: true,
              createdAt: new Date().toISOString()
            },
            {
              id: '2',
              type: 'recommendation' as const,
              title: 'Delhi Traffic Signal Optimization',
              description: 'AI analysis suggests traffic signal synchronization could reduce congestion by 35% during peak hours.',
              confidence: 0.87,
              actionable: true,
              createdAt: new Date().toISOString()
            },
            {
              id: '3',
              type: 'recommendation' as const,
              title: 'Bangalore IT Corridor Alert',
              description: 'Recurring traffic patterns identified in Electronic City and Whitefield areas. Staggered office hours recommended.',
              confidence: 0.79,
              actionable: true,
              createdAt: new Date().toISOString()
            },
            {
              id: '4',
              type: 'pattern' as const,
              title: 'Monsoon Preparedness Alert',
              description: 'Waterlogging risk identified in low-lying areas of Mumbai and Chennai. Precautionary measures advised.',
              confidence: 0.85,
              actionable: true,
              createdAt: new Date().toISOString()
            }
          ])
        ]);
        
        setAnalytics(analyticsData);
        setRisks(risksData);
        setInsights(insightsData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Functional handlers
  const handleLogout = () => {
    onLogout();
  };

  const handleSearch = (query: string, filters: any) => {
    console.log('Searching for:', query, 'with filters:', filters);
    setSearchQuery(query);
    setIsSearchActive(true);
    
    // Simulate search functionality
    const results = [];
    
    // Search in risks
    const filteredRisks = risks.filter(risk => 
      risk.location.address.toLowerCase().includes(query.toLowerCase())
    );
    
    // Search in insights
    const filteredInsights = insights.filter(insight =>
      insight.title.toLowerCase().includes(query.toLowerCase()) ||
      insight.description.toLowerCase().includes(query.toLowerCase())
    );
    
    results.push(...filteredRisks.map(risk => ({
      type: 'risk',
      data: risk,
      relevance: risk.location.address.toLowerCase().includes(query.toLowerCase()) ? 100 : 80
    })));
    
    results.push(...filteredInsights.map(insight => ({
      type: 'insight',
      data: insight,
      relevance: insight.title.toLowerCase().includes(query.toLowerCase()) ? 90 : 70
    })));
    
    // Sort by relevance
    results.sort((a, b) => b.relevance - a.relevance);
    setSearchResults(results);
    
    // Add search notification
    const searchNotification = {
      id: Date.now().toString(),
      type: 'info' as const,
      title: 'Search Completed',
      message: `Found ${results.length} results for "${query}"`,
      time: 'Just now',
      read: false
    };
    setNotifications(prev => [searchNotification, ...prev]);
  };

  const handleLocationSelect = (location: any) => {
    console.log('Location selected:', location);
    const newCenter: [number, number] = [location.lat, location.lng];
    
    // Call parent callbacks to update map center and zoom
    if (onMapCenterChange) {
      onMapCenterChange(newCenter);
    }
    if (onMapZoomChange) {
      onMapZoomChange(15);
    }
    
    // Add location notification
    const locationNotification = {
      id: Date.now().toString(),
      type: 'info' as const,
      title: 'Location Selected',
      message: `Navigated to ${location.name}`,
      time: 'Just now',
      read: false
    };
    setNotifications(prev => [locationNotification, ...prev]);
  };

  const handleNotificationClick = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
    );
  };

  const handleSettingsToggle = () => {
    setShowSettings(!showSettings);
  };

  const handleViewChange = (view: string) => {
    setSelectedView(view);
    console.log('Switching to view:', view);
  };

  const handleMaximize = () => {
    const mapElement = document.querySelector('.robust-google-maps');
    if (mapElement) {
      if (mapElement.requestFullscreen) {
        mapElement.requestFullscreen();
      }
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    // Refetch data
    setTimeout(() => {
      setLoading(false);
      console.log('Data refreshed');
    }, 1000);
  };

  const handleDownload = () => {
    // Implement download functionality
    const data = {
      analytics,
      risks,
      insights,
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `traffic-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFilter = () => {
    console.log('Opening filter options');
    // Implement filter modal
  };

  const handleLayers = () => {
    console.log('Opening layer options');
    // Implement layer controls
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-300 font-medium">Loading Traffic System...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-900 text-white">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-gray-800 border-r border-gray-700 transition-all duration-300 flex flex-col`}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className={`flex items-center space-x-3 ${!sidebarOpen && 'justify-center'}`}>
              <div className="bg-blue-600 p-2 rounded-lg">
                <Shield className="w-5 h-5 text-white" />
              </div>
              {sidebarOpen && (
                <div>
                  <h1 className="text-lg font-bold text-white">Traffic Control</h1>
                  <p className="text-xs text-gray-400">Management System</p>
                </div>
              )}
            </div>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-400 hover:text-white hover:brightness-110 active:scale-95 transition transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <div className="space-y-2">
            <button
              onClick={() => handleViewChange('map')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors hover:brightness-110 active:scale-95 transition ${
                selectedView === 'map' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <Map className="w-5 h-5" />
              {sidebarOpen && <span>Map View</span>}
            </button>
            <button
              onClick={() => handleViewChange('analytics')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors hover:brightness-110 active:scale-95 transition ${
                selectedView === 'analytics' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              {sidebarOpen && <span>Analytics</span>}
            </button>
            <button
              onClick={() => handleViewChange('risks')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors hover:brightness-110 active:scale-95 transition ${
                selectedView === 'risks' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
              {sidebarOpen && <span>Risk Zones</span>}
            </button>
            <button
              onClick={() => handleViewChange('insights')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors hover:brightness-110 active:scale-95 transition ${
                selectedView === 'insights' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'
              }`}
            >
              <Brain className="w-5 h-5" />
              {sidebarOpen && <span>AI Insights</span>}
            </button>
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">A</span>
            </div>
            {sidebarOpen && (
              <div className="flex-1">
                <p className="text-sm text-white">{user.email}</p>
                <p className="text-xs text-gray-400">Administrator</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col animate__animated animate__fadeIn">
        {/* Top Bar */}
        <div className="bg-gray-800 border-b border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h2 className="text-xl font-semibold text-white">Traffic Management Dashboard</h2>
              <div className="relative">
                <span className="absolute inset-0 bg-green-500 blur-xl opacity-20"></span>
                <div className="relative flex items-center space-x-2 text-sm text-green-400">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span>Live</span>
                  <span className="text-xs text-gray-400">({liveData?.length || 0} violations)</span>
                </div>
              </div>
              <button 
                onClick={() => onRefreshData?.()}
                className="p-2 text-gray-400 hover:text-white hover:brightness-110 active:scale-95 transition transition-colors"
                title="Refresh Data"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button 
                onClick={handleDownload}
                className="p-2 text-gray-400 hover:text-white hover:brightness-110 active:scale-95 transition transition-colors"
                title="Download Data"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Integrated Search Bar with Map Navigation */}
              <IntegratedSearchMap 
                onSearch={handleSearch}
                onLocationSelect={handleLocationSelect}
                liveData={liveData}
              />

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 text-gray-400 hover:text-white hover:brightness-110 active:scale-95 transition transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                  )}
                </button>
                
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-gray-800 rounded-lg shadow-lg border border-gray-700 z-50">
                    <div className="p-4 border-b border-gray-700">
                      <div className="flex justify-between items-center">
                        <h3 className="font-semibold text-white">Notifications</h3>
                        <button
                          onClick={clearNotifications}
                          className="text-xs text-gray-400 hover:text-white hover:brightness-110 active:scale-95 transition"
                        >
                          Clear All
                        </button>
                      </div>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {notifications.map((notification) => (
                        <div 
                          key={notification.id} 
                          className={`p-4 hover:bg-gray-700 cursor-pointer border-b border-gray-700 ${
                            !notification.read ? 'bg-gray-750' : ''
                          }`}
                          onClick={() => handleNotificationClick(notification.id)}
                        >
                          <div className="flex items-start space-x-3">
                            <div className={`w-2 h-2 rounded-full mt-2 ${
                              notification.type === 'alert' ? 'bg-red-500' :
                              notification.type === 'warning' ? 'bg-yellow-500' :
                              notification.type === 'info' ? 'bg-blue-500' : 'bg-gray-500'
                            }`}></div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-white">{notification.title}</p>
                              <p className="text-xs text-gray-400 mt-1">{notification.message}</p>
                              <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 border-t border-gray-700">
                      <button
                        onClick={markAllNotificationsAsRead}
                        className="w-full text-xs text-blue-400 hover:text-white py-1"
                      >
                        Mark All as Read
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Settings */}
              <button 
                onClick={handleSettingsToggle}
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <Settings className="w-5 h-5" />
              </button>

              {/* System Status */}
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <Wifi className="w-4 h-4" />
                <Battery className="w-4 h-4" />
                <Zap className="w-4 h-4" />
              </div>

              {/* User Menu */}
              <div className="flex items-center space-x-3">
                <div className="hidden md:block text-right">
                  <p className="text-sm text-white">{user.email}</p>
                  <p className="text-xs text-gray-400">Administrator</p>
                </div>
                <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">A</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Dashboard */}
        <div className="flex-1 p-6 overflow-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-blue-600 bg-opacity-20 p-3 rounded-lg">
                  <Activity className="w-6 h-6 text-blue-400" />
                </div>
                <span className="text-green-400 text-sm">+12%</span>
              </div>
              <p className="text-2xl font-bold text-white mb-1">{analytics?.totalViolations.toLocaleString() || 0}</p>
              <p className="text-gray-400 text-sm">Total Violations</p>
            </div>

            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-red-600 bg-opacity-20 p-3 rounded-lg">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
                <span className="text-red-400 text-sm">High</span>
              </div>
              <p className="text-2xl font-bold text-white mb-1">{risks.filter(r => r.riskLevel === 'high').length}</p>
              <p className="text-gray-400 text-sm">Risk Zones</p>
            </div>

            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-yellow-600 bg-opacity-20 p-3 rounded-lg">
                  <Clock className="w-6 h-6 text-yellow-400" />
                </div>
                <span className="text-yellow-400 text-sm">Today</span>
              </div>
              <p className="text-2xl font-bold text-white mb-1">89</p>
              <p className="text-gray-400 text-sm">Active Now</p>
            </div>

            <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div className="bg-purple-600 bg-opacity-20 p-3 rounded-lg">
                  <Brain className="w-6 h-6 text-purple-400" />
                </div>
                <span className="text-purple-400 text-sm">94%</span>
              </div>
              <p className="text-2xl font-bold text-white mb-1">{insights.length}</p>
              <p className="text-gray-400 text-sm">AI Insights</p>
            </div>
          </div>

          {/* Main Content Area */}
          {selectedView === 'map' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Map View - Takes most space */}
              <div className="lg:col-span-2">
                <div className="bg-gray-800 rounded-lg border border-gray-700 h-full">
                  <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white flex items-center">
                      <Navigation className="w-5 h-5 mr-2 text-blue-400" />
                      Live Traffic Map
                    </h3>
                    <div className="flex space-x-2">
                      <button 
                        onClick={handleLayers}
                        className="p-2 text-gray-400 hover:text-white transition-colors"
                        title="Toggle Layers"
                      >
                        <Layers className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={handleFilter}
                        className="p-2 text-gray-400 hover:text-white transition-colors"
                        title="Filter Options"
                      >
                        <Filter className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={handleMaximize}
                        className="p-2 text-gray-400 hover:text-white transition-colors"
                        title="Fullscreen"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="p-0">
                    <LeafletMap 
                      risks={risks} 
                      center={mapCenter || [20.5937, 78.9629]}
                      zoom={mapZoom || 5}
                      className="h-96 lg:h-[500px]" 
                    />
                  </div>
                </div>
              </div>

              {/* Side Panel */}
              <div className="space-y-6">
/* ... */
                {/* Risk Analysis */}
                <div className="bg-gray-800 rounded-lg border border-gray-700">
                  <div className="p-4 border-b border-gray-700">
                    <h3 className="text-lg font-semibold text-white flex items-center">
                      <AlertTriangle className="w-5 h-5 mr-2 text-red-400" />
                      Risk Analysis
                    </h3>
                  </div>
                  <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                    {risks.map((risk, index) => (
                      <div key={index} className="bg-gray-700 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-white">{risk.location.address}</span>
                          <span className={`text-xs px-2 py-1 rounded ${
                            risk.riskScore >= 80 ? 'bg-red-600' : 
                            risk.riskScore >= 60 ? 'bg-yellow-600' : 'bg-green-600'
                          }`}>
                            {risk.riskScore}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {risk.factors.slice(0, 2).map((factor, i) => (
                            <span key={i} className="text-xs bg-gray-600 text-gray-300 px-2 py-1 rounded">
                              {factor}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* AI Insights */}
                <div className="bg-gray-800 rounded-lg border border-gray-700">
                  <div className="p-4 border-b border-gray-700">
                    <h3 className="text-lg font-semibold text-white flex items-center">
                      <Brain className="w-5 h-5 mr-2 text-purple-400" />
                      AI Insights
                    </h3>
                  </div>
                  <div className="p-4 space-y-3">
                    {insights.map((insight) => (
                      <div key={insight.id} className="bg-gray-700 rounded-lg p-3">
                        <h4 className="text-sm font-medium text-white mb-1">{insight.title}</h4>
                        <p className="text-xs text-gray-400 mb-2">{insight.description}</p>
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-purple-400">
                            {(insight.confidence * 100).toFixed(0)}% confidence
                          </span>
                          {insight.actionable && (
                            <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">
                              Actionable
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedView === 'analytics' && (
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <BarChart3 className="w-8 h-8 mr-3 text-blue-400" />
                Traffic Analytics
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-700 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-white mb-4">Violations by Type</h3>
                  <div className="space-y-2">
                    {Object.entries(analytics?.violationsByType || {}).map(([type, count]) => (
                      <div key={type} className="flex justify-between items-center p-2">
                        <span className="text-gray-300 capitalize">{type.replace('_', ' ')}</span>
                        <span className="text-white font-bold">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-gray-700 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-white mb-4">Hourly Distribution</h3>
                  <div className="space-y-2">
                    {analytics?.violationsByHour.map((item) => (
                      <div key={item.hour} className="flex items-center space-x-3">
                        <span className="text-gray-300 w-12">{item.hour}:00</span>
                        <div className="flex-1 bg-gray-600 rounded-full h-4 relative">
                          <div 
                            className="bg-blue-500 h-4 rounded-full"
                            style={{ width: `${(item.count / 156) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-white font-bold w-12 text-right">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedView === 'risks' && (
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <AlertTriangle className="w-8 h-8 mr-3 text-red-400" />
                Risk Zones Analysis
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {risks.map((risk, index) => (
                  <div key={index} className="bg-gray-700 rounded-lg p-4 border-l-4 ${
                    risk.riskScore >= 80 ? 'border-red-500' : 
                    risk.riskScore >= 60 ? 'border-yellow-500' : 'border-green-500'
                  }">
                    <h3 className="text-lg font-semibold text-white mb-2">{risk.location.address}</h3>
                    <div className="flex justify-between items-center mb-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium text-white ${
                        risk.riskScore >= 80 ? 'bg-red-600' : 
                        risk.riskScore >= 60 ? 'bg-yellow-600' : 'bg-green-600'
                      }`}>
                        {risk.riskLevel.toUpperCase()}
                      </span>
                      <span className="text-white font-bold">{risk.riskScore}/100</span>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Risk Factors:</p>
                        <div className="flex flex-wrap gap-1">
                          {risk.factors.map((factor, i) => (
                            <span key={i} className="text-xs bg-gray-600 text-gray-300 px-2 py-1 rounded">
                              {factor}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Recommendations:</p>
                        <div className="flex flex-wrap gap-1">
                          {risk.recommendations.slice(0, 2).map((rec, i) => (
                            <span key={i} className="text-xs bg-blue-600 text-white px-2 py-1 rounded">
                              {rec}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedView === 'insights' && (
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center">
                <Brain className="w-8 h-8 mr-3 text-purple-400" />
                AI Intelligence Insights
              </h2>
              <div className="space-y-4">
                {insights.map((insight) => (
                  <div key={insight.id} className="bg-gray-700 rounded-lg p-6 border-l-4 border-purple-500">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-white mb-2">{insight.title}</h3>
                        <p className="text-gray-300 mb-4">{insight.description}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-purple-400">
                          {(insight.confidence * 100).toFixed(0)}%
                        </div>
                        <p className="text-xs text-gray-400">Confidence</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-400">
                        {new Date(insight.createdAt).toLocaleString()}
                      </span>
                      {insight.actionable && (
                        <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                          Take Action
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DarkThemeDashboard;
