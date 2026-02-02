import React from 'react';
import { TrafficRisk } from '../types';
import { AlertTriangle, MapPin } from 'lucide-react';

interface RiskMapProps {
  risks: TrafficRisk[];
}

const RiskMap: React.FC<RiskMapProps> = ({ risks }) => {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getRiskTextColor = (level: string) => {
    switch (level) {
      case 'critical': return 'text-red-700';
      case 'high': return 'text-orange-700';
      case 'medium': return 'text-yellow-700';
      case 'low': return 'text-green-700';
      default: return 'text-gray-700';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-6">High Risk Areas</h2>
      
      {risks.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">No risk areas identified</p>
        </div>
      ) : (
        <div className="space-y-4">
          {risks.map((risk) => (
            <div key={risk.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-full ${getRiskColor(risk.riskLevel)}`}>
                    <AlertTriangle className="h-4 w-4 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <p className="text-sm font-medium text-gray-900">
                        {risk.location.address}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4 mb-2">
                      <span className={`text-xs font-semibold ${getRiskTextColor(risk.riskLevel)}`}>
                        {risk.riskLevel.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500">
                        Risk Score: {risk.riskScore.toFixed(1)}
                      </span>
                    </div>
                    <div className="text-xs text-gray-600">
                      <p className="mb-1">
                        Time Window: {new Date(risk.timeWindow.start).toLocaleTimeString()} - {new Date(risk.timeWindow.end).toLocaleTimeString()}
                      </p>
                      <div className="mt-2">
                        <p className="font-medium mb-1">Risk Factors:</p>
                        <ul className="list-disc list-inside space-y-1">
                          {risk.factors.map((factor, index) => (
                            <li key={index}>{factor}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RiskMap;
