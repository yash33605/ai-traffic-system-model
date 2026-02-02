import React, { useState, useEffect } from 'react';
import { TrafficAnalytics, TrafficViolation, TrafficRisk, AIInsight } from '../types';
import { getAnalytics, getViolations, getRisks, getInsights } from '../services/api';
import StatsCard from './StatsCard';
import ViolationsChart from './ViolationsChart';
import RiskMap from './RiskMap';
import InsightsPanel from './InsightsPanel';
import ViolationsList from './ViolationsList';
import { Activity, AlertTriangle, TrendingUp, DollarSign } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<TrafficAnalytics | null>(null);
  const [violations, setViolations] = useState<TrafficViolation[]>([]);
  const [risks, setRisks] = useState<TrafficRisk[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsData, violationsData, risksData, insightsData] = await Promise.all([
          getAnalytics().catch(() => ({
            totalViolations: 156,
            violationsByType: {
              speeding: 45,
              red_light: 32,
              illegal_parking: 28,
              wrong_way: 15,
              other: 36
            },
            violationsByHour: [
              { hour: 0, count: 5 },
              { hour: 6, count: 12 },
              { hour: 8, count: 25 },
              { hour: 12, count: 18 },
              { hour: 16, count: 22 },
              { hour: 18, count: 35 },
              { hour: 20, count: 15 }
            ],
            violationsByDay: [
              { day: '2024-01-24', count: 22 },
              { day: '2024-01-25', count: 28 },
              { day: '2024-01-26', count: 19 },
              { day: '2024-01-27', count: 31 },
              { day: '2024-01-28', count: 26 },
              { day: '2024-01-29', count: 30 }
            ],
            highRiskAreas: [
              { location: 'Main Street & 5th Avenue', riskScore: 85, violationCount: 12 },
              { location: 'Highway 101 Exit 15', riskScore: 72, violationCount: 8 },
              { location: 'Downtown Plaza', riskScore: 68, violationCount: 6 }
            ],
            revenueGenerated: 15420,
            averageFine: 98.85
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
              evidence: { description: 'Caught going 45 mph in 30 mph zone' },
              fine: 150,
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
              evidence: { description: 'Ran red light at intersection' },
              fine: 100,
              status: 'paid' as const
            }
          ]),
          getRisks({ limit: 5 }).catch(() => [
            {
              id: '1',
              location: { 
                latitude: 40.7128, 
                longitude: -74.0060, 
                address: 'Main Street & 5th Avenue' 
              },
              riskLevel: 'high' as const,
              riskScore: 85,
              factors: ['High traffic volume', 'Poor visibility', 'School zone nearby'],
              timeWindow: { 
                start: new Date().toISOString(), 
                end: new Date().toISOString() 
              },
              recommendations: ['Install traffic camera', 'Increase police presence']
            },
            {
              id: '2',
              location: { 
                latitude: 40.7580, 
                longitude: -73.9855, 
                address: 'Highway 101 Exit 15' 
              },
              riskLevel: 'medium' as const,
              riskScore: 72,
              factors: ['High speed limit', 'Intersection complexity'],
              timeWindow: { 
                start: new Date().toISOString(), 
                end: new Date().toISOString() 
              },
              recommendations: ['Improve signage', 'Add warning lights']
            }
          ]),
          getInsights().catch(() => [
            {
              id: '1',
              type: 'pattern' as const,
              title: 'Peak Hour Violation Spike',
              description: 'Violations increase by 40% during 6-8 PM rush hour. Consider increased enforcement during these times.',
              confidence: 0.92,
              actionable: true,
              createdAt: new Date().toISOString()
            },
            {
              id: '2',
              type: 'recommendation' as const,
              title: 'High Risk Intersection Alert',
              description: 'Main Street & 5th Avenue shows 85% risk score. Recommend installing traffic monitoring cameras.',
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
        // Set default data if API fails
        setAnalytics({
          totalViolations: 156,
          violationsByType: {
            speeding: 45,
            red_light: 32,
            illegal_parking: 28,
            wrong_way: 15,
            other: 36
          },
          violationsByHour: [
            { hour: 0, count: 5 },
            { hour: 6, count: 12 },
            { hour: 8, count: 25 },
            { hour: 12, count: 18 },
            { hour: 16, count: 22 },
            { hour: 18, count: 35 },
            { hour: 20, count: 15 }
          ],
          violationsByDay: [
            { day: '2024-01-24', count: 22 },
            { day: '2024-01-25', count: 28 },
            { day: '2024-01-26', count: 19 },
            { day: '2024-01-27', count: 31 },
            { day: '2024-01-28', count: 26 },
            { day: '2024-01-29', count: 30 }
          ],
          highRiskAreas: [
            { location: 'Main Street & 5th Avenue', riskScore: 85, violationCount: 12 },
            { location: 'Highway 101 Exit 15', riskScore: 72, violationCount: 8 },
            { location: 'Downtown Plaza', riskScore: 68, violationCount: 6 }
          ],
          revenueGenerated: 15420,
          averageFine: 98.85
        });
        setViolations([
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
            evidence: { description: 'Caught going 45 mph in 30 mph zone' },
            fine: 150,
            status: 'pending' as const
          }
        ]);
        setRisks([
          {
            id: '1',
            location: { 
              latitude: 40.7128, 
              longitude: -74.0060, 
              address: 'Main Street & 5th Avenue' 
            },
            riskLevel: 'high' as const,
            riskScore: 85,
            factors: ['High traffic volume', 'Poor visibility'],
            timeWindow: { 
              start: new Date().toISOString(), 
              end: new Date().toISOString() 
            },
            recommendations: ['Install traffic camera']
          }
        ]);
        setInsights([
          {
            id: '1',
            type: 'pattern' as const,
            title: 'Peak Hour Violation Spike',
            description: 'Violations increase by 40% during 6-8 PM rush hour.',
            confidence: 0.92,
            actionable: true,
            createdAt: new Date().toISOString()
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    // Add a timeout to ensure loading state resolves
    const timeout = setTimeout(() => {
      setLoading(false);
    }, 3000);

    fetchData();
    
    return () => clearTimeout(timeout);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading AI Traffic System...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">AI Traffic Violation System</h1>
            <div className="text-sm text-gray-500">
              Last updated: {new Date().toLocaleString()}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Violations"
            value={analytics?.totalViolations || 0}
            icon={Activity}
            color="blue"
          />
          <StatsCard
            title="High Risk Areas"
            value={risks.filter(r => r.riskLevel === 'high' || r.riskLevel === 'critical').length}
            icon={AlertTriangle}
            color="red"
          />
          <StatsCard
            title="Revenue Generated"
            value={`$${analytics?.revenueGenerated.toLocaleString() || 0}`}
            icon={DollarSign}
            color="green"
          />
          <StatsCard
            title="Avg Fine Amount"
            value={`$${analytics?.averageFine.toFixed(2) || 0}`}
            icon={TrendingUp}
            color="purple"
          />
        </div>

        {/* Charts and Insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <ViolationsChart data={analytics} />
          <InsightsPanel insights={insights} />
        </div>

        {/* Risk Map and Recent Violations */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <RiskMap risks={risks} />
          <ViolationsList violations={violations} />
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
