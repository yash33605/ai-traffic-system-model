import React from 'react';
import { AIInsight } from '../types';
import { Brain, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';

interface InsightsPanelProps {
  insights: AIInsight[];
}

const InsightsPanel: React.FC<InsightsPanelProps> = ({ insights }) => {
  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'pattern': return <TrendingUp className="h-4 w-4" />;
      case 'prediction': return <Brain className="h-4 w-4" />;
      case 'recommendation': return <CheckCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'pattern': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'prediction': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'recommendation': return 'bg-green-50 text-green-700 border-green-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold mb-6">AI Insights</h2>
      
      {insights.length === 0 ? (
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">No insights available</p>
        </div>
      ) : (
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {insights.map((insight) => (
            <div key={insight.id} className={`border rounded-lg p-4 ${getInsightColor(insight.type)}`}>
              <div className="flex items-start space-x-3">
                <div className="mt-1">
                  {getInsightIcon(insight.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-sm">{insight.title}</h3>
                    <div className="flex items-center space-x-2">
                      <span className={`text-xs font-medium ${getConfidenceColor(insight.confidence)}`}>
                        {(insight.confidence * 100).toFixed(0)}% confidence
                      </span>
                      {insight.actionable && (
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                          Actionable
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">{insight.description}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(insight.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InsightsPanel;
