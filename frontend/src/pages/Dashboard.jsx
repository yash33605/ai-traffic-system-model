import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [traffic, setTraffic] = useState({});
  const [aiResult, setAiResult] = useState({});
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchTraffic = async () => {
    const res = await fetch("http://localhost:5000/api/traffic/live");
    setTraffic(await res.json());
  };

  const analyzeTraffic = async () => {
    const res = await fetch("http://localhost:5000/api/traffic/analyze", {
      method: "POST",
    });
    setAiResult(await res.json());
  };

  const emergency = async () => {
    const res = await fetch("http://localhost:5000/api/traffic/emergency", {
      method: "POST",
    });
    const data = await res.json();
    alert(data.message);
  };

  const getInsight = async () => {
    const res = await fetch("http://localhost:5000/api/traffic/insight");
    setInsight((await res.json()).insight);
  };

  useEffect(() => {
    fetchTraffic();
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gray-900 text-white p-8"
    >
      <div className="max-w-6xl mx-auto">
        <motion.h1
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="text-4xl font-bold mb-8 text-center bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent"
        >
          🚦 AI Traffic Management Dashboard
        </motion.h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-blue-500 transition-all"
          >
            <h3 className="text-xl font-semibold mb-2 text-blue-400">🚗 Vehicle Count</h3>
            <p className="text-3xl font-bold">{traffic.vehicleCount || 0}</p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-green-500 transition-all"
          >
            <h3 className="text-xl font-semibold mb-2 text-green-400">📊 Congestion</h3>
            <p className="text-3xl font-bold">{traffic.congestion || 'Low'}</p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-yellow-500 transition-all"
          >
            <h3 className="text-xl font-semibold mb-2 text-yellow-400">🚦 Signal</h3>
            <p className="text-3xl font-bold">{traffic.signal || 'GREEN'}</p>
          </motion.div>
        </div>

        <div className="flex flex-wrap gap-4 justify-center">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchTraffic}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold transition-all hover:brightness-110"
          >
            Refresh
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={analyzeTraffic}
            className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-lg font-semibold transition-all hover:brightness-110"
          >
            Analyze
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={emergency}
            className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg font-semibold transition-all hover:brightness-110"
          >
            🚑 Emergency
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={getInsight}
            className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-semibold transition-all hover:brightness-110"
          >
            AI Insight
          </motion.button>
        </div>

        {/* Data Display Section */}
        <div className="mt-8 bg-gray-800 rounded-lg p-6 border border-gray-700">
          <h3 className="text-xl font-semibold mb-4 text-white">📊 Traffic Data</h3>
          <p>Vehicles: {traffic.vehicleCount}</p>
          <p>Congestion: {traffic.congestion}</p>
          <p>Signal: {traffic.signal}</p>
          
          <h3 className="text-xl font-semibold mb-4 mt-6 text-white">🧠 AI Analysis</h3>
          <p>{aiResult.suggestion}</p>
          
          <h3 className="text-xl font-semibold mb-4 mt-6 text-white">💡 AI Insight</h3>
          <p>{insight}</p>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
