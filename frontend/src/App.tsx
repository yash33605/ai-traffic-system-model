import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import AdminLogin from './components/AdminLogin';
import DarkThemeDashboard from './components/DarkThemeDashboard';
import './App.css';

interface User {
  email: string;
  role: string;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [zones, setZones] = useState<any[]>([]);

  const handleLogin = (credentials: { email: string; password: string }) => {
    setUser({
      email: credentials.email,
      role: 'Traffic Authority Admin'
    });
  };

  const handleLogout = () => {
    setUser(null);
  };

  // Auto-refresh live data every 5 minutes (start after 3 seconds)
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
      const interval = setInterval(fetchData, 300000); // every 5 min
      return () => clearInterval(interval);
    }, 3000); // Start after 3 seconds
    
    return () => clearTimeout(timer);
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/data/live-violations");
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      setZones(data);
      console.log('🔄 Live data updated:', data.length, 'violations');
      
      // Sample toast notifications
      if (Math.random() > 0.7) {
        toast.success("🚑 Emergency vehicle detected");
      }
      if (Math.random() > 0.8) {
        toast("🧠 AI updated signal timing");
      }
    } catch (error) {
      console.error('❌ Error fetching live data:', error);
      toast.error('❌ Failed to fetch traffic data');
      // Set empty array to prevent crashes
      setZones([]);
    }
  };

  if (!user) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return (
    <>
      <Toaster />
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="App"
      >
        <DarkThemeDashboard 
          user={user} 
          onLogout={handleLogout}
          liveData={zones}
          onRefreshData={fetchData}
        />
      </motion.div>
    </>
  );
}

export default App;
