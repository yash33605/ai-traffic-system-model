import React, { useEffect, useRef, useState, useCallback } from 'react';
import { TrafficRisk } from '../types';

interface AdvancedGoogleMapProps {
  risks: TrafficRisk[];
  className?: string;
}

interface MapMarker {
  id: string;
  position: { lat: number; lng: number };
  title: string;
  type: 'risk' | 'incident' | 'camera';
  severity: 'high' | 'medium' | 'low';
  data: any;
}

interface TrafficIncident {
  id: string;
  position: { lat: number; lng: number };
  type: 'accident' | 'construction' | 'congestion' | 'closure';
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  time: string;
}

const AdvancedGoogleMap: React.FC<AdvancedGoogleMapProps> = ({ risks, className = '' }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 40.7128, lng: -74.0060 });
  const [mapZoom, setMapZoom] = useState(13);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  const [incidents, setIncidents] = useState<TrafficIncident[]>([]);
  const [selectedMarker, setSelectedMarker] = useState<MapMarker | TrafficIncident | null>(null);
  const [showTraffic, setShowTraffic] = useState(true);
  const [mapStyle, setMapStyle] = useState<'roadmap' | 'satellite' | 'terrain'>('roadmap');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // Sample traffic incidents
  const sampleIncidents: TrafficIncident[] = [
    {
      id: '1',
      position: { lat: 40.7580, lng: -73.9855 },
      type: 'accident',
      severity: 'high',
      title: 'Multi-vehicle collision',
      description: 'Highway 101 - Multiple vehicles involved',
      time: '2 mins ago'
    },
    {
      id: '2',
      position: { lat: 40.7489, lng: -73.9680 },
      type: 'construction',
      severity: 'medium',
      title: 'Road construction',
      description: 'Lane closure on Main Street',
      time: '15 mins ago'
    },
    {
      id: '3',
      position: { lat: 40.7282, lng: -73.9942 },
      type: 'congestion',
      severity: 'high',
      title: 'Heavy traffic',
      description: 'Unusual congestion detected',
      time: '5 mins ago'
    },
    {
      id: '4',
      position: { lat: 40.6892, lng: -74.0445 },
      type: 'closure',
      severity: 'high',
      title: 'Road closure',
      description: 'Industrial District - Detour required',
      time: '30 mins ago'
    }
  ];

  // Initialize map
  useEffect(() => {
    setIsLoading(true);
    
    // Convert risks to markers
    const riskMarkers: MapMarker[] = risks.map((risk) => ({
      id: risk.id,
      position: { 
        lat: risk.location.latitude, 
        lng: risk.location.longitude 
      },
      title: risk.location.address,
      type: 'risk',
      severity: risk.riskScore >= 80 ? 'high' : risk.riskScore >= 60 ? 'medium' : 'low',
      data: risk
    }));

    setMarkers(riskMarkers);
    setIncidents(sampleIncidents);
    
    // Simulate loading
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  }, [risks]);

  // Draw map on canvas
  const drawMap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Set background based on map style
    if (mapStyle === 'satellite') {
      // Satellite view - darker background
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#1a1a2e');
      gradient.addColorStop(1, '#16213e');
      ctx.fillStyle = gradient;
    } else if (mapStyle === 'terrain') {
      // Terrain view - greenish background
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#2d5016');
      gradient.addColorStop(1, '#3a5f0b');
      ctx.fillStyle = gradient;
    } else {
      // Roadmap view - light gray background
      const gradient = ctx.createLinearGradient(0, 0, width, height);
      gradient.addColorStop(0, '#f8f9fa');
      gradient.addColorStop(1, '#e9ecef');
      ctx.fillStyle = gradient;
    }
    ctx.fillRect(0, 0, width, height);

    // Draw grid for reference
    ctx.strokeStyle = mapStyle === 'roadmap' ? '#dee2e6' : '#495057';
    ctx.lineWidth = 0.5;
    ctx.globalAlpha = 0.3;
    
    for (let i = 0; i <= 10; i++) {
      // Vertical lines
      ctx.beginPath();
      ctx.moveTo(i * width / 10, 0);
      ctx.lineTo(i * width / 10, height);
      ctx.stroke();
      
      // Horizontal lines
      ctx.beginPath();
      ctx.moveTo(0, i * height / 10);
      ctx.lineTo(width, i * height / 10);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Draw roads
    ctx.strokeStyle = mapStyle === 'satellite' ? '#4a5568' : mapStyle === 'terrain' ? '#2d3748' : '#718096';
    ctx.lineWidth = 3;
    
    // Main highways
    ctx.beginPath();
    ctx.moveTo(width * 0.1, height * 0.5);
    ctx.lineTo(width * 0.9, height * 0.5);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(width * 0.5, height * 0.1);
    ctx.lineTo(width * 0.5, height * 0.9);
    ctx.stroke();
    
    // Secondary roads
    ctx.lineWidth = 2;
    ctx.strokeStyle = mapStyle === 'satellite' ? '#4a5568' : mapStyle === 'terrain' ? '#4a5568' : '#a0aec0';
    
    ctx.beginPath();
    ctx.moveTo(width * 0.2, height * 0.2);
    ctx.lineTo(width * 0.8, height * 0.8);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(width * 0.8, height * 0.2);
    ctx.lineTo(width * 0.2, height * 0.8);
    ctx.stroke();

    // Draw traffic flow if enabled
    if (showTraffic) {
      // Simulate traffic flow with animated lines
      const time = Date.now() / 1000;
      const offset = (time % 10) / 10;
      
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 5]);
      ctx.lineDashOffset = -offset * 15;
      
      ctx.beginPath();
      ctx.moveTo(width * 0.1, height * 0.5);
      ctx.lineTo(width * 0.9, height * 0.5);
      ctx.stroke();
      
      ctx.strokeStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(width * 0.5, height * 0.1);
      ctx.lineTo(width * 0.5, height * 0.9);
      ctx.stroke();
      
      ctx.setLineDash([]);
    }

    // Draw markers
    [...markers, ...incidents].forEach((item) => {
      const x = ((item.position.lng - mapCenter.lng) * 10000 + width / 2);
      const y = ((mapCenter.lat - item.position.lat) * 10000 + height / 2);
      
      if (x < 0 || x > width || y < 0 || y > height) return;

      // Draw marker shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(x + 2, y + 2, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw marker
      if (item.type === 'risk') {
        const riskData = item.data as TrafficRisk;
        let color = '#10b981'; // green
        if (riskData.riskScore >= 80) color = '#ef4444'; // red
        else if (riskData.riskScore >= 60) color = '#f59e0b'; // yellow
        
        // Draw circle
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        
        // Draw center dot
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw score
        ctx.fillStyle = 'white';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(riskData.riskScore.toString(), x, y);
      } else {
        // Draw incident marker
        let color = '#10b981';
        let icon = '⚠️';
        
        if (item.type === 'accident') {
          color = '#ef4444';
          icon = '🚗';
        } else if (item.type === 'construction') {
          color = '#f59e0b';
          icon = '🚧';
        } else if (item.type === 'congestion') {
          color = '#ef4444';
          icon = '🚦';
        } else if (item.type === 'closure') {
          color = '#dc2626';
          icon = '🚫';
        }
        
        // Draw incident marker
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw icon
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(icon, x, y);
      }
    });

    // Draw selected marker info
    if (selectedMarker) {
      const x = ((selectedMarker.position.lng - mapCenter.lng) * 10000 + width / 2);
      const y = ((mapCenter.lat - selectedMarker.position.lat) * 10000 + height / 2);
      
      if (x >= 0 && x <= width && y >= 0 && y <= height) {
        // Draw info box
        const boxWidth = 200;
        const boxHeight = 80;
        const boxX = Math.min(x + 20, width - boxWidth - 10);
        const boxY = Math.max(y - boxHeight - 20, 10);
        
        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
        
        // Border
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);
        
        // Text
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.fillText(selectedMarker.title, boxX + 10, boxY + 20);
        
        if (selectedMarker.type === 'risk') {
          const riskData = selectedMarker.data as TrafficRisk;
          ctx.font = '10px Arial';
          ctx.fillText(`Risk: ${riskData.riskScore}/100`, boxX + 10, boxY + 40);
          ctx.fillText(`Level: ${riskData.riskLevel}`, boxX + 10, boxY + 55);
        } else {
          const incident = selectedMarker as TrafficIncident;
          ctx.font = '10px Arial';
          ctx.fillText(`Type: ${incident.type}`, boxX + 10, boxY + 40);
          ctx.fillText(`Severity: ${incident.severity}`, boxX + 10, boxY + 55);
        }
      }
    }
  }, [mapCenter, mapZoom, markers, incidents, selectedMarker, showTraffic, mapStyle]);

  // Animation loop
  useEffect(() => {
    const animate = () => {
      drawMap();
      requestAnimationFrame(animate);
    };
    animate();
  }, [drawMap]);

  // Handle mouse events
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;
    
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    
    setMapCenter(prev => ({
      lat: prev.lat + deltaY / 10000,
      lng: prev.lng - deltaX / 10000
    }));
    
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if click is on a marker
    const clickedMarker = [...markers, ...incidents].find((item) => {
      const markerX = ((item.position.lng - mapCenter.lng) * 10000 + canvas.width / 2);
      const markerY = ((mapCenter.lat - item.position.lat) * 10000 + canvas.height / 2);
      
      const distance = Math.sqrt(Math.pow(x - markerX, 2) + Math.pow(y - markerY, 2));
      return distance < 20;
    });

    setSelectedMarker(clickedMarker || null);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setMapZoom(prev => Math.max(1, Math.min(20, prev * delta)));
  };

  // Control functions
  const zoomIn = () => setMapZoom(prev => Math.min(20, prev + 1));
  const zoomOut = () => setMapZoom(prev => Math.max(1, prev - 1));
  const resetView = () => {
    setMapCenter({ lat: 40.7128, lng: -74.0060 });
    setMapZoom(13);
  };
  const toggleTraffic = () => setShowTraffic(!showTraffic);

  if (isLoading) {
    return (
      <div className={`relative ${className}`}>
        <div className="flex items-center justify-center h-full bg-gray-900 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-white font-medium">Loading Advanced Map...</p>
            <p className="text-sm text-gray-400 mt-2">Initializing traffic data</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="w-full h-full rounded-lg cursor-move"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleClick}
        onWheel={handleWheel}
      />
      
      {/* Map Controls */}
      <div className="absolute top-4 left-4 z-10 bg-gray-800/90 backdrop-blur rounded-lg shadow-lg p-2">
        <div className="flex flex-col space-y-2">
          <button
            onClick={zoomIn}
            className="p-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded transition-colors"
            title="Zoom In"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </button>
          <button
            onClick={zoomOut}
            className="p-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded transition-colors"
            title="Zoom Out"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          <button
            onClick={resetView}
            className="p-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded transition-colors"
            title="Reset View"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          </button>
          <button
            onClick={toggleTraffic}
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
      <div className="absolute top-4 right-4 z-10 bg-gray-800/90 backdrop-blur rounded-lg shadow-lg p-2">
        <div className="flex space-x-1">
          {(['roadmap', 'satellite', 'terrain'] as const).map((style) => (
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
      <div className="absolute bottom-4 left-4 z-10 bg-gray-800/90 backdrop-blur rounded-lg shadow-lg p-4 max-w-xs">
        <h3 className="font-semibold text-white mb-3">Map Legend</h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-red-500 rounded-full mr-2"></div>
            <span className="text-gray-300">High Risk (80-100)</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-yellow-500 rounded-full mr-2"></div>
            <span className="text-gray-300">Medium Risk (60-79)</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-green-500 rounded-full mr-2"></div>
            <span className="text-gray-300">Low Risk (0-59)</span>
          </div>
          <div className="flex items-center">
            <span className="mr-2">🚗</span>
            <span className="text-gray-300">Accident</span>
          </div>
          <div className="flex items-center">
            <span className="mr-2">🚧</span>
            <span className="text-gray-300">Construction</span>
          </div>
          <div className="flex items-center">
            <span className="mr-2">🚦</span>
            <span className="text-gray-300">Congestion</span>
          </div>
          <div className="flex items-center">
            <span className="mr-2">🚫</span>
            <span className="text-gray-300">Closure</span>
          </div>
        </div>
      </div>

      {/* Status */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
        <div className="bg-gray-800/90 backdrop-blur rounded-full px-4 py-2 flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-white text-sm font-medium">Live Traffic Data</span>
        </div>
      </div>

      {/* Coordinates Display */}
      <div className="absolute bottom-4 right-4 z-10 bg-gray-800/90 backdrop-blur rounded-lg px-3 py-2">
        <div className="text-xs text-gray-300">
          <div>Lat: {mapCenter.lat.toFixed(4)}</div>
          <div>Lng: {mapCenter.lng.toFixed(4)}</div>
          <div>Zoom: {mapZoom.toFixed(1)}x</div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedGoogleMap;
