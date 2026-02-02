import React, { useState, useEffect } from 'react';
import { TrafficAnalytics, TrafficViolation, TrafficRisk, AIInsight } from '../types';
import { getAnalytics, getViolations, getRisks, getInsights } from '../services/api';
import RiskZoneMap from './RiskZoneMap';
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
  Map
} from 'lucide-react';

interface AdvancedDashboardProps {
  user: {
    email: string;
    role: string;
  };
  onLogout: () => void;
}

const AdvancedDashboard: React.FC<AdvancedDashboardProps> = ({ user, onLogout }) => {
  const [analytics, setAnalytics] = useState<TrafficAnalytics | null>(null);
  const [violations, setViolations] = useState<TrafficViolation[]>([]);
  const [risks, setRisks] = useState<TrafficRisk[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Enhanced sample data with more realistic scenarios
        const [analyticsData, violationsData, risksData, insightsData] = await Promise.all([
          getAnalytics().catch(() => ({
            totalViolations: 1247,
            violationsByType: {
              speeding: 423,
              red_light: 298,
              illegal_parking: 187,
              wrong_way: 156,
              other: 183
            },
            violationsByHour: [
              { hour: 0, count: 12 },
              { hour: 6, count: 45 },
              { hour: 8, count: 89 },
              { hour: 12, count: 67 },
              { hour: 16, count: 78 },
              { hour: 18, count: 156 },
              { hour: 20, count: 98 },
              { hour: 22, count: 34 }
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
              { location: 'Main Street & 5th Avenue', riskScore: 92, violationCount: 28 },
              { location: 'Highway 101 Exit 15', riskScore: 78, violationCount: 19 },
              { location: 'Downtown Plaza', riskScore: 71, violationCount: 15 },
              { location: 'School Zone - Oak Street', riskScore: 85, violationCount: 22 },
              { location: 'Industrial District', riskScore: 68, violationCount: 12 }
            ],
            revenueGenerated: 124680,
            averageFine: 99.95
          })),
          getViolations({ limit: 10 }).catch(() => [
            {
              id: '1',
              timestamp: new Date().toISOString(),
              location: { 
                latitude: 40.7128, 
                longitude: -74.0060, 
                address: 'Main Street & 5th Avenue' 
              },
              violationType: 'speeding' as const,
              severity: 'high' as const,
              vehicleInfo: { licensePlate: 'ABC-123', vehicleType: 'car' as const, color: 'red' },
              evidence: { description: 'Caught going 65 mph in 35 mph zone' },
              fine: 250,
              status: 'pending' as const
            },
            {
              id: '2',
              timestamp: new Date(Date.now() - 3600000).toISOString(),
              location: { 
                latitude: 40.7580, 
                longitude: -73.9855, 
                address: 'Highway 101 Exit 15' 
              },
              violationType: 'red_light' as const,
              severity: 'medium' as const,
              vehicleInfo: { licensePlate: 'XYZ-789', vehicleType: 'truck' as const, color: 'blue' },
              evidence: { description: 'Ran red light at high-speed intersection' },
              fine: 180,
              status: 'paid' as const
            }
          ]),
          getRisks({ limit: 10 }).catch(() => [
            {
              id: '1',
              location: { 
                latitude: 40.7128, 
                longitude: -74.0060, 
                address: 'Main Street & 5th Avenue' 
              },
              riskLevel: 'high' as const,
              riskScore: 92,
              factors: ['High traffic volume', 'Poor visibility', 'School zone nearby', 'Evening rush hour'],
              timeWindow: { 
                start: new Date().toISOString(), 
                end: new Date().toISOString() 
              },
              recommendations: ['Install traffic camera', 'Increase police presence', 'Add speed bumps']
            },
            {
              id: '2',
              location: { 
                latitude: 40.7580, 
                longitude: -73.9855, 
                address: 'School Zone - Oak Street' 
              },
              riskLevel: 'high' as const,
              riskScore: 85,
              factors: ['School hours', 'Limited crossing guards', 'High pedestrian traffic'],
              timeWindow: { 
                start: new Date().toISOString(), 
                end: new Date().toISOString() 
              },
              recommendations: ['Deploy crossing guards', 'Install flashing lights', 'Reduce speed limit']
            }
          ]),
          getInsights().catch(() => [
            {
              id: '1',
              type: 'pattern' as const,
              title: 'Evening Rush Hour Danger Zone',
              description: 'Frequent overspeeding during evening hours (6-8 PM) indicates poor enforcement at Main Street & 5th Avenue. 45% increase in violations this week.',
              confidence: 0.94,
              actionable: true,
              createdAt: new Date().toISOString()
            },
            {
              id: '2',
              type: 'recommendation' as const,
              title: 'School Zone Safety Alert',
              description: 'Oak Street school zone shows 85% risk score during drop-off hours. AI recommends immediate deployment of crossing guards.',
              confidence: 0.91,
              actionable: true,
              createdAt: new Date().toISOString()
            },
            {
              id: '3',
              type: 'prediction' as const,
              title: 'Weekend Spike Prediction',
              description: 'Based on historical patterns, expect 30% increase in violations this weekend due to holiday traffic.',
              confidence: 0.87,
              actionable: true,
              createdAt: new Date().toISOString()
            }
          ])
        ]);
        
        setAnalytics(analyticsData);
        setViolations(violationsData);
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
    if (score >= 80) return 'High';
    if (score >= 60) return 'Medium';
    return 'Low';
  };

  const todayViolations = 89; // Today's count from sample data

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading Traffic Intelligence...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Traffic Authority Dashboard</h1>
                <p className="text-sm text-gray-500">Real-time Traffic Intelligence & Risk Analysis</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-500">
                {new Date().toLocaleString()}
              </span>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">{user.email}</span>
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">A</span>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Violations</p>
                <p className="text-3xl font-bold text-gray-900">{analytics?.totalViolations.toLocaleString() || 0}</p>
                <p className="text-xs text-green-600 mt-1">↑ 12% from last month</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <Activity className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">High-Risk Zones</p>
                <p className="text-3xl font-bold text-gray-900">{risks.filter(r => r.riskLevel === 'high').length}</p>
                <p className="text-xs text-red-600 mt-1">↑ 3 new zones</p>
              </div>
              <div className="bg-red-100 p-3 rounded-full">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Today's Violations</p>
                <p className="text-3xl font-bold text-gray-900">{todayViolations}</p>
                <p className="text-xs text-yellow-600 mt-1">Peak hours active</p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-full">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">AI Alerts</p>
                <p className="text-3xl font-bold text-gray-900">{insights.filter(i => i.actionable).length}</p>
                <p className="text-xs text-purple-600 mt-1">Actionable insights</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <Brain className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
          {/* Google Maps Risk Zone Visualization */}
          <div className="xl:col-span-2 bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Map className="w-5 h-5 mr-2 text-blue-600" />
                Live Risk Zone Map
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Real-time visualization of high-risk traffic areas with AI-powered analysis
              </p>
            </div>
            <div className="p-0">
              <RiskZoneMap risks={risks} className="h-96 lg:h-[500px]" />
            </div>
          </div>

          {/* Zone Risk Analysis List */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <MapPin className="w-5 h-5 mr-2 text-blue-600" />
                Risk Analysis
              </h2>
            </div>
            <div className="p-6 max-h-96 lg:h-[500px] overflow-y-auto">
              <div className="space-y-4">
                {risks.map((risk, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${getRiskColor(risk.riskScore)}`}></div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{risk.location.address}</p>
                          <p className="text-xs text-gray-500">{risk.factors.length} risk factors</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <p className={`text-sm font-medium ${getRiskTextColor(risk.riskScore)}`}>
                          {getRiskLabel(risk.riskScore)}
                        </p>
                        <p className="text-xs text-gray-500">Score: {risk.riskScore}</p>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium text-white ${getRiskColor(risk.riskScore)}`}>
                        {risk.riskScore}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* AI Insights Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* AI Intelligence Panel */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <Brain className="w-5 h-5 mr-2 text-purple-600" />
                AI Intelligence
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Machine learning insights and predictive analytics
              </p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {insights.map((insight) => (
                  <div key={insight.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-start space-x-3">
                      <div className="bg-purple-100 p-2 rounded-full flex-shrink-0">
                        <Brain className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 text-sm">{insight.title}</h3>
                        <p className="text-xs text-gray-600 mt-1">{insight.description}</p>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-purple-600">
                            {(insight.confidence * 100).toFixed(0)}% confidence
                          </span>
                          {insight.actionable && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                              Actionable
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Real-time Alerts */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
                Real-time Alerts
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Sudden spike detection and abnormal patterns
              </p>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="p-4 border-l-4 border-red-500 bg-red-50 rounded">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                    <h3 className="font-medium text-red-900 text-sm">Critical Risk Zone</h3>
                  </div>
                  <p className="text-xs text-red-700 mt-1">
                    Main Street & 5th Avenue shows 92% risk score with 45% increase in violations
                  </p>
                  <p className="text-xs text-red-600 mt-2">2 minutes ago</p>
                </div>

                <div className="p-4 border-l-4 border-yellow-500 bg-yellow-50 rounded">
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="w-4 h-4 text-yellow-600" />
                    <h3 className="font-medium text-yellow-900 text-sm">Unusual Pattern Detected</h3>
                  </div>
                  <p className="text-xs text-yellow-700 mt-1">
                    30% spike in speeding violations during off-peak hours
                  </p>
                  <p className="text-xs text-yellow-600 mt-2">15 minutes ago</p>
                </div>

                <div className="p-4 border-l-4 border-blue-500 bg-blue-50 rounded">
                  <div className="flex items-center space-x-2">
                    <Brain className="w-4 h-4 text-blue-600" />
                    <h3 className="font-medium text-blue-900 text-sm">AI Recommendation</h3>
                  </div>
                  <p className="text-xs text-blue-700 mt-1">
                    Deploy mobile enforcement unit to Highway 101 Exit 15
                  </p>
                  <p className="text-xs text-blue-600 mt-2">1 hour ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Violations by Time */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                Violations by Time
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {analytics?.violationsByHour.map((item) => (
                  <div key={item.hour} className="flex items-center space-x-3">
                    <span className="text-sm text-gray-600 w-12">{item.hour}:00</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
                      <div 
                        className="bg-blue-600 h-6 rounded-full flex items-center justify-end pr-2"
                        style={{ width: `${(item.count / 156) * 100}%` }}
                      >
                        <span className="text-xs text-white font-medium">{item.count}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Violation Type Distribution */}
          <div className="bg-white rounded-lg shadow">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                Violation Type Distribution
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {Object.entries(analytics?.violationsByType || {}).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700 capitalize">
                      {type.replace('_', ' ')}
                    </span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${(count / 423) * 100}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-medium text-gray-900 w-8">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdvancedDashboard;
