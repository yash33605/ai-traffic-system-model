import React, { useState } from 'react';
import AdminLogin from './components/AdminLogin';
import DarkThemeDashboard from './components/DarkThemeDashboard';
import './App.css';

interface User {
  email: string;
  role: string;
}

function AppTest() {
  const [user, setUser] = useState<User | null>(null);
  const [city, setCity] = useState("");
  const [mapCenter, setMapCenter] = useState([28.4595, 77.0266]); // DEFAULT - Delhi area
  const [zones, setZones] = useState([]);

  const handleLogin = (credentials: { email: string; password: string }) => {
    setUser({
      email: credentials.email,
      role: 'Traffic Authority Admin'
    });
  };

  const handleLogout = () => {
    setUser(null);
  };

  const searchCity = async () => {
    if (!city.trim()) return;

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${city}` 
    );
    const data = await res.json();

    if (!data || data.length === 0) {
      alert("City not found");
      return;
    }

    const lat = Number(data[0].lat);
    const lon = Number(data[0].lon);

    if (isNaN(lat) || isNaN(lon)) return;

    // 🔥 MUST CHANGE VALUE
    setMapCenter([lat, lon]);
  };

  if (!user) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return (
    <div className="App min-h-screen bg-gray-50">
      <DarkThemeDashboard 
        user={user} 
        onLogout={handleLogout}
        liveData={zones}
        onRefreshData={async () => {}}
        mapCenter={mapCenter as [number, number]}
        mapZoom={12}
        onMapCenterChange={(center) => setMapCenter(center)}
        onMapZoomChange={(zoom) => console.log('Zoom changed:', zoom)}
      />
    </div>
  );
}

export default AppTest;
