import React from 'react';
import { TrafficViolation } from '../types';
import { Car, MapPin, Clock, DollarSign, AlertTriangle } from 'lucide-react';

interface ViolationsListProps {
  violations: TrafficViolation[];
}

const ViolationsList: React.FC<ViolationsListProps> = ({ violations }) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'paid': return 'bg-green-100 text-green-800';
      case 'disputed': return 'bg-red-100 text-red-800';
      case 'resolved': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getViolationTypeIcon = (type: string) => {
    switch (type) {
      case 'speeding': return '⚡';
      case 'red_light': return '🔴';
      case 'illegal_parking': return '🚫';
      case 'wrong_way': return '↩️';
      default: return '⚠️';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-6">Recent Violations</h2>
      
      {violations.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">No violations recorded</p>
        </div>
      ) : (
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {violations.map((violation) => (
            <div key={violation.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{getViolationTypeIcon(violation.violationType)}</span>
                  <div>
                    <p className="font-medium text-sm">
                      {violation.violationType.replace('_', ' ').toUpperCase()}
                    </p>
                    <p className="text-xs text-gray-500">
                      {violation.vehicleInfo.licensePlate} • {violation.vehicleInfo.vehicleType}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <span className={`text-xs font-medium px-2 py-1 rounded ${getSeverityColor(violation.severity)}`}>
                    {violation.severity.toUpperCase()}
                  </span>
                  <span className={`text-xs font-medium px-2 py-1 rounded ${getStatusColor(violation.status)}`}>
                    {violation.status.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-3 w-3" />
                  <span>{violation.location.address}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-3 w-3" />
                  <span>{new Date(violation.timestamp).toLocaleString()}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <DollarSign className="h-3 w-3" />
                  <span className="font-medium">${violation.fine}</span>
                </div>
              </div>

              {violation.evidence.description && (
                <div className="mt-3 pt-3 border-t">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="h-3 w-3 mt-0.5 text-gray-400" />
                    <p className="text-xs text-gray-600">{violation.evidence.description}</p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ViolationsList;
