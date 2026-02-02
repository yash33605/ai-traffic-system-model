import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMapEvents } from 'react-leaflet';
import { TrafficRisk } from '../types';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import '../utils/fixLeafletIcon'; // Import the icon fix
import MapUpdater from './MapUpdater';

interface LeafletMapProps {
  risks: TrafficRisk[];
  center?: [number, number];
  zoom?: number;
  className?: string;
}

interface TrafficIncident {
  id: string;
  position: [number, number];
  type: 'accident' | 'construction' | 'congestion' | 'closure';
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  time: string;
}

// Custom icons for different incident types
const createCustomIcon = (type: string, severity: string) => {
  const colors = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#10b981'
  };

  const icons = {
    accident: '🚗',
    construction: '🚧',
    congestion: '🚦',
    closure: '🚫'
  };

  return L.divIcon({
    html: `<div style="background-color: ${colors[severity as keyof typeof colors]}; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">${icons[type as keyof typeof icons]}</div>`,
    className: 'custom-incident-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15]
  });
};

// Traffic flow component
const TrafficFlow: React.FC = () => {
  const [trafficData] = useState([
    { positions: [[40.7580, -73.9855], [40.7489, -73.9680], [40.7282, -73.9942]] as [number, number][], color: '#ef4444', weight: 6 },
    { positions: [[40.6892, -74.0445], [40.7061, -74.0087], [40.7282, -73.9942]] as [number, number][], color: '#f59e0b', weight: 5 },
    { positions: [[40.7489, -73.9680], [40.7580, -73.9855], [40.7614, -73.9776]] as [number, number][], color: '#10b981', weight: 4 },
  ]);

  return (
    <>
      {trafficData.map((traffic, index) => (
        <Polyline
          key={index}
          positions={traffic.positions}
          color={traffic.color}
          weight={traffic.weight}
          opacity={0.7}
          dashArray="10, 5"
          dashOffset="0"
          className="traffic-flow"
        />
      ))}
    </>
  );
};

// Map events handler
const MapEvents: React.FC<{ onMapClick: (lat: number, lng: number) => void }> = ({ onMapClick }) => {
  useMapEvents({
    click: (e) => {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const LeafletMap: React.FC<LeafletMapProps> = ({ risks, center = [40.7128, -74.0060], zoom = 13, className = '' }) => {
  const [selectedRisk, setSelectedRisk] = useState<TrafficRisk | null>(null);
  const [showTraffic, setShowTraffic] = useState(true);
  const [mapStyle, setMapStyle] = useState<'streets' | 'satellite' | 'dark'>('streets');
  const [incidents] = useState<TrafficIncident[]>([
    {
      id: '1',
      position: [40.7580, -73.9855],
      type: 'accident',
      severity: 'high',
      title: 'Multi-vehicle collision',
      description: 'Highway 101 - Multiple vehicles involved',
      time: '2 mins ago'
    },
    {
      id: '2',
      position: [40.7489, -73.9680],
      type: 'construction',
      severity: 'medium',
      title: 'Road construction',
      description: 'Lane closure on Main Street',
      time: '15 mins ago'
    },
    {
      id: '3',
      position: [40.7282, -73.9942],
      type: 'congestion',
      severity: 'high',
      title: 'Heavy traffic',
      description: 'Unusual congestion detected',
      time: '5 mins ago'
    },
    {
      id: '4',
      position: [40.6892, -74.0445],
      type: 'closure',
      severity: 'high',
      title: 'Road closure',
      description: 'Industrial District - Detour required',
      time: '30 mins ago'
    }
  ]);

  // Get tile layer URL based on map style
  const getTileLayerUrl = () => {
    switch (mapStyle) {
      case 'satellite':
        return 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      case 'dark':
        return 'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png';
      default:
        return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
    }
  };

  const getTileLayerAttribution = () => {
    switch (mapStyle) {
      case 'satellite':
        return 'Tiles &copy; Esri';
      case 'dark':
        return '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a>';
      default:
        return '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
    }
  };

  const handleMapClick = (lat: number, lng: number) => {
    console.log(`Map clicked at: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  };

  const getRiskColor = (riskScore: number) => {
    if (riskScore >= 80) return '#ef4444';
    if (riskScore >= 60) return '#f59e0b';
    return '#10b981';
  };

  const getRiskOpacity = (riskScore: number) => {
    return 0.3 + (riskScore / 100) * 0.4;
  };

  return (
    <div className={`relative ${className}`}>
      <MapContainer
        center={[28.4595, 77.0266]}  // FIXED INITIAL CENTER
        zoom={12}
        className="w-full h-full rounded-lg"
        style={{ height: '100%', width: '100%' }}
      >
        {/* This component updates the map center when the center prop changes */}
        <MapUpdater center={center} />
        
        <TileLayer
          url={getTileLayerUrl()}
          attribution={getTileLayerAttribution()}
        />

        <MapEvents onMapClick={handleMapClick} />

        {/* Traffic flow visualization */}
        {showTraffic && <TrafficFlow />}

        {/* Risk zones as circles */}
        {risks.map((risk) => (
          <Circle
            key={risk.id}
            center={[risk.location.latitude, risk.location.longitude]}
            radius={500 + (risk.riskScore * 10)}
            pathOptions={{
              color: getRiskColor(risk.riskScore),
              fillColor: getRiskColor(risk.riskScore),
              fillOpacity: getRiskOpacity(risk.riskScore),
              weight: 2,
            }}
            eventHandlers={{
              click: () => setSelectedRisk(risk),
            }}
          >
            <Popup>
              <div className="p-3 min-w-[200px]">
                <h3 className="font-bold text-lg mb-2">{risk.location.address}</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Risk Score:</span>
                    <span className={`font-bold ${
                      risk.riskScore >= 80 ? 'text-red-600' : 
                      risk.riskScore >= 60 ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {risk.riskScore}/100
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Risk Level:</span>
                    <span className="capitalize">{risk.riskLevel}</span>
                  </div>
                  <div>
                    <span className="font-medium">Factors:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {risk.factors.map((factor, index) => (
                        <span key={index} className="bg-gray-200 px-2 py-1 rounded text-xs">
                          {factor}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-medium">Recommendations:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {risk.recommendations.slice(0, 2).map((rec, index) => (
                        <span key={index} className="bg-blue-100 px-2 py-1 rounded text-xs">
                          {rec}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Popup>
          </Circle>
        ))}

        {/* Traffic incidents as markers */}
        {incidents.map((incident) => (
          <Marker
            key={incident.id}
            position={incident.position}
            icon={createCustomIcon(incident.type, incident.severity)}
          >
            <Popup>
              <div className="p-3 min-w-[200px]">
                <h3 className="font-bold text-lg mb-2">{incident.title}</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Type:</span>
                    <span className="capitalize">{incident.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Severity:</span>
                    <span className={`capitalize ${
                      incident.severity === 'high' ? 'text-red-600' : 
                      incident.severity === 'medium' ? 'text-yellow-600' : 'text-green-600'
                    }`}>
                      {incident.severity}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Description:</span>
                    <p className="text-sm text-gray-600 mt-1">{incident.description}</p>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Time:</span>
                    <span className="text-sm text-gray-600">{incident.time}</span>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map Controls */}
      <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur rounded-lg shadow-lg p-2">
        <div className="flex flex-col space-y-2">
          <button
            onClick={() => setShowTraffic(!showTraffic)}
            className={`p-2 rounded transition-colors ${
              showTraffic ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
            title="Toggle Traffic"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Map Style Selector */}
      <div className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur rounded-lg shadow-lg p-2">
        <div className="flex flex-col space-y-1">
          {(['streets', 'satellite', 'dark'] as const).map((style) => (
            <button
              key={style}
              onClick={() => setMapStyle(style)}
              className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                mapStyle === style 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {style.charAt(0).toUpperCase() + style.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/90 backdrop-blur rounded-lg shadow-lg p-4 max-w-xs">
        <h3 className="font-semibold text-gray-800 mb-3">Map Legend</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-red-500 rounded-full mr-2 opacity-60"></div>
            <span className="text-gray-700">High Risk (80-100)</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-yellow-500 rounded-full mr-2 opacity-60"></div>
            <span className="text-gray-700">Medium Risk (60-79)</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-green-500 rounded-full mr-2 opacity-60"></div>
            <span className="text-gray-700">Low Risk (0-59)</span>
          </div>
          <div className="flex items-center">
            <span className="mr-2">🚗</span>
            <span className="text-gray-700">Accident</span>
          </div>
          <div className="flex items-center">
            <span className="mr-2">🚧</span>
            <span className="text-gray-700">Construction</span>
          </div>
          <div className="flex items-center">
            <span className="mr-2">🚦</span>
            <span className="text-gray-700">Congestion</span>
          </div>
          <div className="flex items-center">
            <span className="mr-2">🚫</span>
            <span className="text-gray-700">Closure</span>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
        <div className="bg-white/90 backdrop-blur rounded-full px-4 py-2 flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-gray-800 text-sm font-medium">Live Traffic Data</span>
        </div>
      </div>

      {/* Selected Risk Info */}
      {selectedRisk && (
        <div className="absolute bottom-4 right-4 z-10 bg-white/90 backdrop-blur rounded-lg shadow-lg p-4 max-w-sm">
          <div className="flex justify-between items-start mb-3">
            <h3 className="font-semibold text-gray-800">Selected Risk Zone</h3>
            <button
              onClick={() => setSelectedRisk(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <div className="space-y-2">
            <div>
              <span className="font-medium text-gray-700">Location:</span>
              <p className="text-sm text-gray-600">{selectedRisk.location.address}</p>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-gray-700">Risk Score:</span>
              <span className={`font-bold ${
                selectedRisk.riskScore >= 80 ? 'text-red-600' : 
                selectedRisk.riskScore >= 60 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {selectedRisk.riskScore}/100
              </span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-gray-700">Level:</span>
              <span className="capitalize">{selectedRisk.riskLevel}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeafletMap;
