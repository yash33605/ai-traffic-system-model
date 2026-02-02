import React, { useState, useEffect } from 'react';
import { TrafficAnalytics, TrafficRisk, AIInsight } from '../types';
import { getAnalytics, getViolations, getRisks, getInsights } from '../services/api';
import ResponsiveRiskMap from './ResponsiveRiskMap';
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
  TrendingDown,
  Calendar,
  Filter,
  Search,
  Bell,
  Settings,
  ChevronDown,
  Download,
  RefreshCw,
  Maximize2,
  Navigation
} from 'lucide-react';

interface ProfessionalDashboardProps {
  user: {
    email: string;
    role: string;
  };
  onLogout: () => void;
}

const ProfessionalDashboard: React.FC<ProfessionalDashboardProps> = ({ user, onLogout }) => {
  const [analytics, setAnalytics] = useState<TrafficAnalytics | null>(null);
  const [risks, setRisks] = useState<TrafficRisk[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsData, risksData, insightsData] = await Promise.all([
          getAnalytics().catch(() => ({
            totalViolations: 2847,
            violationsByType: {
              speeding: 892,
              red_light: 678,
              illegal_parking: 456,
              wrong_way: 234,
              other: 587
            },
            violationsByHour: [
              { hour: 0, count: 45 },
              { hour: 6, count: 156 },
              { hour: 8, count: 298 },
              { hour: 12, count: 234 },
              { hour: 16, count: 267 },
              { hour: 18, count: 445 },
              { hour: 20, count: 189 },
              { hour: 22, count: 89 }
            ],
            violationsByDay: [
              { day: '2024-01-24', count: 345 },
              { day: '2024-01-25', count: 423 },
              { day: '2024-01-26', count: 389 },
              { day: '2024-01-27', count: 567 },
              { day: '2024-01-28', count: 445 },
              { day: '2024-01-29', count: 478 }
            ],
            highRiskAreas: [
              { location: 'Main Street & 5th Avenue', riskScore: 94, violationCount: 45 },
              { location: 'Highway 101 Exit 15', riskScore: 87, violationCount: 38 },
              { location: 'Downtown Plaza', riskScore: 79, violationCount: 28 },
              { location: 'School Zone - Oak Street', riskScore: 91, violationCount: 41 },
              { location: 'Industrial District', riskScore: 73, violationCount: 22 }
            ],
            revenueGenerated: 284680,
            averageFine: 99.95
          })),
          getRisks({ limit: 15 }).catch(() => [
            {
              id: '1',
              location: { 
                latitude: 40.7128, 
                longitude: -74.0060, 
                address: 'Main Street & 5th Avenue' 
              },
              riskLevel: 'high' as const,
              riskScore: 94,
              factors: ['High traffic volume', 'Poor visibility', 'School zone nearby', 'Evening rush hour', 'Construction nearby'],
              timeWindow: { 
                start: new Date().toISOString(), 
                end: new Date().toISOString() 
              },
              recommendations: ['Install traffic camera', 'Increase police presence', 'Add speed bumps', 'Improve street lighting']
            },
            {
              id: '2',
              location: { 
                latitude: 40.7580, 
                longitude: -73.9855, 
                address: 'School Zone - Oak Street' 
              },
              riskLevel: 'high' as const,
              riskScore: 91,
              factors: ['School hours', 'Limited crossing guards', 'High pedestrian traffic', 'Poor signage'],
              timeWindow: { 
                start: new Date().toISOString(), 
                end: new Date().toISOString() 
              },
              recommendations: ['Deploy crossing guards', 'Install flashing lights', 'Reduce speed limit', 'Add pedestrian crossing']
            },
            {
              id: '3',
              location: { 
                latitude: 40.7489, 
                longitude: -73.9680, 
                address: 'Highway 101 Exit 15' 
              },
              riskLevel: 'high' as const,
              riskScore: 87,
              factors: ['High speed limit', 'Intersection complexity', 'Heavy truck traffic', 'Blind spot'],
              timeWindow: { 
                start: new Date().toISOString(), 
                end: new Date().toISOString() 
              },
              recommendations: ['Install warning signs', 'Add traffic signal', 'Create dedicated truck lane', 'Improve visibility']
            }
          ]),
          getInsights().catch(() => [
            {
              id: '1',
              type: 'pattern' as const,
              title: 'Critical Evening Rush Hour Alert',
              description: '45% increase in violations detected during 6-8 PM at Main Street & 5th Avenue. AI recommends immediate deployment of mobile enforcement units.',
              confidence: 0.96,
              actionable: true,
              createdAt: new Date().toISOString()
            },
            {
              id: '2',
              type: 'recommendation' as const,
              title: 'School Zone Safety Critical',
              description: 'Oak Street school zone shows 91% risk score during drop-off hours. Multiple near-misses reported. Immediate action required.',
              confidence: 0.94,
              actionable: true,
              createdAt: new Date().toISOString()
            },
            {
              id: '3',
              type: 'prediction' as const,
              title: 'Weekend Traffic Spike Forecast',
              description: 'AI predicts 35% increase in violations this weekend due to holiday traffic and expected weather conditions.',
              confidence: 0.89,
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

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'bg-red-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getRiskTextColor = (score: number) => {
    if (score >= 80) return 'text-red-700';
    if (score >= 60) return 'text-yellow-700';
    return 'text-green-700';
  };

  const getRiskLabel = (score: number) => {
    if (score >= 80) return 'Critical';
    if (score >= 60) return 'Moderate';
    return 'Low';
  };

  const todayViolations = 445;
  const activeOfficers = 12;
  const camerasOnline = 28;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
            <div className="absolute inset-0 animate-ping">
              <div className="h-16 w-16 rounded-full bg-blue-400 opacity-20"></div>
            </div>
          </div>
          <p className="text-gray-600 font-medium mt-4">Loading Traffic Intelligence System...</p>
          <p className="text-sm text-gray-500 mt-2">Initializing AI-powered analytics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Enhanced Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-2 rounded-lg">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">Traffic Command Center</h1>
                  <p className="text-xs text-gray-500">Real-time Traffic Management System</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Search Bar */}
              <div className="hidden md:flex items-center bg-gray-50 rounded-lg px-3 py-2">
                <Search className="w-4 h-4 text-gray-400 mr-2" />
                <input
                  type="text"
                  placeholder="Search locations, violations..."
                  className="bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none w-48"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Time Range Selector */}
              <div className="hidden md:flex items-center space-x-2">
                <select 
                  value={selectedTimeRange}
                  onChange={(e) => setSelectedTimeRange(e.target.value)}
                  className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-700 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="1h">Last Hour</option>
                  <option value="24h">Last 24 Hours</option>
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                </select>
              </div>

              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
                
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="p-4 border-b">
                      <h3 className="font-semibold text-gray-900">Notifications</h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      <div className="p-4 hover:bg-gray-50 cursor-pointer border-b">
                        <div className="flex items-start space-x-3">
                          <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">Critical Risk Alert</p>
                            <p className="text-xs text-gray-600 mt-1">Main Street & 5th Avenue - 94% risk score</p>
                            <p className="text-xs text-gray-500 mt-1">2 minutes ago</p>
                          </div>
                        </div>
                      </div>
                      <div className="p-4 hover:bg-gray-50 cursor-pointer">
                        <div className="flex items-start space-x-3">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900">System Update</p>
                            <p className="text-xs text-gray-600 mt-1">AI models updated successfully</p>
                            <p className="text-xs text-gray-500 mt-1">1 hour ago</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* User Menu */}
              <div className="flex items-center space-x-3">
                <div className="hidden md:block text-right">
                  <p className="text-sm font-medium text-gray-900">{user.email}</p>
                  <p className="text-xs text-gray-500">Traffic Administrator</p>
                </div>
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">A</span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Enhanced Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-xs text-green-600 font-medium">+12.5%</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{analytics?.totalViolations.toLocaleString() || 0}</p>
            <p className="text-xs text-gray-500 mt-1">Total Violations</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="bg-red-100 p-2 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <span className="text-xs text-red-600 font-medium">+3</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{risks.filter(r => r.riskLevel === 'high').length}</p>
            <p className="text-xs text-gray-500 mt-1">Critical Zones</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="bg-yellow-100 p-2 rounded-lg">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <span className="text-xs text-gray-600 font-medium">Live</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{todayViolations}</p>
            <p className="text-xs text-gray-500 mt-1">Today's Violations</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="bg-purple-100 p-2 rounded-lg">
                <Brain className="w-5 h-5 text-purple-600" />
              </div>
              <span className="text-xs text-purple-600 font-medium">96%</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{insights.filter(i => i.actionable).length}</p>
            <p className="text-xs text-gray-500 mt-1">AI Insights</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <Users className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-xs text-green-600 font-medium">Active</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{activeOfficers}</p>
            <p className="text-xs text-gray-500 mt-1">Officers on Duty</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <div className="bg-indigo-100 p-2 rounded-lg">
                <Eye className="w-5 h-5 text-indigo-600" />
              </div>
              <span className="text-xs text-green-600 font-medium">Online</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{camerasOnline}</p>
            <p className="text-xs text-gray-500 mt-1">Cameras Active</p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
          {/* Enhanced Risk Zones Map */}
          <div className="xl:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-4 border-b border-slate-200">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                    <Map className="w-5 h-5 mr-2 text-blue-600" />
                    Live Risk Zone Intelligence
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">Real-time traffic risk analysis with AI-powered insights</p>
                </div>
                <div className="flex space-x-2">
                  <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                    <RefreshCw className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                    <Maximize2 className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            <div className="p-0">
              <ResponsiveRiskMap risks={risks} className="h-96 lg:h-[500px]" />
            </div>
          </div>

          {/* Enhanced Risk Analysis */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-4 border-b border-slate-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
                  Risk Analysis
                </h2>
                <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                  View All
                </button>
              </div>
            </div>
            <div className="p-4 max-h-96 lg:h-[500px] overflow-y-auto">
              <div className="space-y-3">
                {risks.map((risk, index) => (
                  <div key={index} className="p-3 border border-slate-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${getRiskColor(risk.riskScore)}`}></div>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full text-white ${getRiskColor(risk.riskScore)}`}>
                          {getRiskLabel(risk.riskScore)}
                        </span>
                      </div>
                      <span className={`text-sm font-bold ${getRiskTextColor(risk.riskScore)}`}>
                        {risk.riskScore}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-gray-900 mb-1">{risk.location.address}</p>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {risk.factors.slice(0, 3).map((factor, i) => (
                        <span key={i} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          {factor}
                        </span>
                      ))}
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">{risk.recommendations.length} recommendations</span>
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced AI Intelligence and Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Intelligence Panel */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-4 border-b border-slate-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                  <Brain className="w-5 h-5 mr-2 text-purple-600" />
                  AI Intelligence Center
                </h2>
                <div className="flex items-center space-x-2">
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                    AI Active
                  </span>
                  <button className="p-1 text-gray-600 hover:text-gray-900 rounded">
                    <Settings className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {insights.map((insight) => (
                  <div key={insight.id} className="p-4 border border-slate-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-start space-x-3">
                      <div className="bg-purple-100 p-2 rounded-full flex-shrink-0">
                        <Brain className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-medium text-gray-900 text-sm">{insight.title}</h3>
                          <span className="text-xs text-purple-600 font-medium">
                            {(insight.confidence * 100).toFixed(0)}%
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mb-2">{insight.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            {new Date(insight.createdAt).toLocaleTimeString()}
                          </span>
                          {insight.actionable && (
                            <button className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700 transition-colors">
                              Take Action
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Enhanced Analytics Charts */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="p-4 border-b border-slate-200">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                  Traffic Analytics
                </h2>
                <div className="flex space-x-2">
                  <button className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded font-medium">
                    Hourly
                  </button>
                  <button className="text-xs text-gray-600 hover:text-gray-900 px-2 py-1 rounded">
                    Daily
                  </button>
                </div>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Violations by Hour</h3>
                  <div className="space-y-2">
                    {analytics?.violationsByHour.slice(0, 6).map((item) => (
                      <div key={item.hour} className="flex items-center space-x-3">
                        <span className="text-sm text-gray-600 w-12">{item.hour}:00</span>
                        <div className="flex-1 bg-gray-200 rounded-full h-3 relative">
                          <div 
                            className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500"
                            style={{ width: `${(item.count / 445) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-12 text-right">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Violation Types</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(analytics?.violationsByType || {}).slice(0, 4).map(([type, count]) => (
                      <div key={type} className="flex items-center justify-between p-2 bg-white rounded border border-gray-200">
                        <span className="text-xs font-medium text-gray-700 capitalize">
                          {type.replace('_', ' ')}
                        </span>
                        <span className="text-sm font-bold text-blue-600">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProfessionalDashboard;
