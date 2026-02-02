import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrafficAnalytics } from '../types';

interface ViolationsChartProps {
  data: TrafficAnalytics | null;
}

const COLORS = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6'];

const ViolationsChart: React.FC<ViolationsChartProps> = ({ data }) => {
  if (!data) {
    return (
      <motion.div 
        initial={{ scale: 0.95 }} 
        animate={{ scale: 1 }}
        className="bg-white rounded-lg shadow p-6"
      >
        <h2 className="text-lg font-semibold mb-4">Violations Overview</h2>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-500">No data available</p>
        </div>
      </motion.div>
    );
  }

  const hourlyData = data.violationsByHour.map(item => ({
    hour: `${item.hour}:00`,
    violations: item.count
  }));

  const typeData = Object.entries(data.violationsByType).map(([type, count]) => ({
    type: type.replace('_', ' ').toUpperCase(),
    count
  }));

  return (
    <motion.div 
      initial={{ scale: 0.95 }} 
      animate={{ scale: 1 }}
      className="bg-white rounded-lg shadow p-6 animate__animated animate__fadeIn"
    >
      <h2 className="text-lg font-semibold mb-6">Violations Overview</h2>
      
      <div className="space-y-8">
        {/* Hourly Violations */}
        <div>
          <h3 className="text-md font-medium text-gray-700 mb-4">Violations by Hour</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={hourlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="violations" fill="#3B82F6" isAnimationActive={true} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Violations by Type */}
        <div>
          <h3 className="text-md font-medium text-gray-700 mb-4">Violations by Type</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={typeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
                isAnimationActive={true}
              >
                {typeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
};

export default ViolationsChart;
