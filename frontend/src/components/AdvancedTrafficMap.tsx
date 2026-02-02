import React, { useEffect, useRef, useState } from 'react';
import { TrafficRisk } from '../types';

interface AdvancedTrafficMapProps {
  risks: TrafficRisk[];
  className?: string;
}

interface TrafficFlow {
  from: { x: number; y: number };
  to: { x: number; y: number };
  intensity: 'low' | 'medium' | 'high' | 'severe';
  direction: 'north' | 'south' | 'east' | 'west' | 'northeast' | 'northwest' | 'southeast' | 'southwest';
}

interface TrafficIncident {
  id: string;
  x: number;
  y: number;
  type: 'accident' | 'construction' | 'congestion' | 'closure';
  severity: 'low' | 'medium' | 'high';
  description: string;
}

const AdvancedTrafficMap: React.FC<AdvancedTrafficMapProps> = ({ risks, className = '' }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [selectedIncident, setSelectedIncident] = useState<TrafficIncident | null>(null);
  const [showTrafficFlow, setShowTrafficFlow] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);
  const [trafficDensity, setTrafficDensity] = useState<'light' | 'moderate' | 'heavy'>('moderate');

  // Sample traffic flow data
  const trafficFlows: TrafficFlow[] = [
    { from: { x: 20, y: 50 }, to: { x: 80, y: 50 }, intensity: 'high', direction: 'east' },
    { from: { x: 50, y: 20 }, to: { x: 50, y: 80 }, intensity: 'medium', direction: 'south' },
    { from: { x: 30, y: 30 }, to: { x: 70, y: 70 }, intensity: 'severe', direction: 'southeast' },
    { from: { x: 70, y: 30 }, to: { x: 30, y: 70 }, intensity: 'low', direction: 'southwest' },
    { from: { x: 15, y: 60 }, to: { x: 85, y: 40 }, intensity: 'medium', direction: 'east' },
    { from: { x: 25, y: 25 }, to: { x: 75, y: 75 }, intensity: 'high', direction: 'southeast' },
  ];

  // Sample traffic incidents
  const trafficIncidents: TrafficIncident[] = [
    { id: '1', x: 35, y: 45, type: 'accident', severity: 'high', description: 'Multi-vehicle collision' },
    { id: '2', x: 65, y: 35, type: 'construction', severity: 'medium', description: 'Road work - lane closure' },
    { id: '3', x: 50, y: 60, type: 'congestion', severity: 'high', description: 'Heavy traffic congestion' },
    { id: '4', x: 25, y: 70, type: 'closure', severity: 'high', description: 'Road closure - detour required' },
    { id: '5', x: 75, y: 65, type: 'accident', severity: 'medium', description: 'Minor fender bender' },
  ];

  useEffect(() => {
    if (mapRef.current) {
      const mapElement = mapRef.current;
      mapElement.innerHTML = '';
      
      // Create main container
      const container = document.createElement('div');
      container.className = 'relative w-full h-full';
      mapElement.appendChild(container);

      // Create SVG for traffic flows
      if (showTrafficFlow) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'absolute inset-0 w-full h-full pointer-events-none');
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('preserveAspectRatio', 'none');
        
        // Draw traffic flows with animated arrows
        trafficFlows.forEach((flow) => {
          const pathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          const d = `M ${flow.from.x} ${flow.from.y} L ${flow.to.x} ${flow.to.y}`;
          pathElement.setAttribute('d', d);
          
          // Color based on intensity
          let strokeColor = '#10b981'; // green for low
          let strokeWidth = '2';
          let strokeDasharray = '8,4';
          
          if (flow.intensity === 'medium') {
            strokeColor = '#f59e0b'; // yellow
            strokeWidth = '3';
            strokeDasharray = '6,3';
          } else if (flow.intensity === 'high') {
            strokeColor = '#ef4444'; // red
            strokeWidth = '4';
            strokeDasharray = '4,2';
          } else if (flow.intensity === 'severe') {
            strokeColor = '#dc2626'; // dark red
            strokeWidth = '5';
            strokeDasharray = '2,1';
          }
          
          pathElement.setAttribute('stroke', strokeColor);
          pathElement.setAttribute('stroke-width', strokeWidth);
          pathElement.setAttribute('stroke-dasharray', strokeDasharray);
          pathElement.setAttribute('fill', 'none');
          pathElement.setAttribute('opacity', '0.8');
          
          // Add animation
          const animateElement = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
          animateElement.setAttribute('attributeName', 'stroke-dashoffset');
          animateElement.setAttribute('from', '0');
          animateElement.setAttribute('to', strokeDasharray);
          animateElement.setAttribute('dur', '2s');
          animateElement.setAttribute('repeatCount', 'indefinite');
          
          pathElement.appendChild(animateElement);
          svg.appendChild(pathElement);

          // Add directional arrows
          const arrowGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          const midX = (flow.from.x + flow.to.x) / 2;
          const midY = (flow.from.y + flow.to.y) / 2;
          
          // Calculate arrow direction
          const angle = Math.atan2(flow.to.y - flow.from.y, flow.to.x - flow.from.x);
          const arrowSize = 3;
          
          const arrowPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          const arrowD = `M ${midX} ${midY} L ${midX - arrowSize * Math.cos(angle - Math.PI/6)} ${midY - arrowSize * Math.sin(angle - Math.PI/6)} L ${midX - arrowSize * Math.cos(angle + Math.PI/6)} ${midY - arrowSize * Math.sin(angle + Math.PI/6)} Z`;
          arrowPath.setAttribute('d', arrowD);
          arrowPath.setAttribute('fill', strokeColor);
          arrowPath.setAttribute('opacity', '0.9');
          
          arrowGroup.appendChild(arrowPath);
          svg.appendChild(arrowGroup);
        });

        container.appendChild(svg);
      }

      // Create road network background
      const roadNetwork = document.createElement('div');
      roadNetwork.className = 'absolute inset-0';
      
      // Main highways (thicker lines)
      const mainHighways = [
        { x1: 10, y1: 50, x2: 90, y2: 50, width: 8 }, // Horizontal main highway
        { x1: 50, y1: 10, x2: 50, y2: 90, width: 8 }, // Vertical main highway
        { x1: 20, y1: 20, x2: 80, y2: 80, width: 6 }, // Diagonal highway
        { x1: 80, y1: 20, x2: 20, y2: 80, width: 6 }, // Other diagonal
      ];

      mainHighways.forEach(highway => {
        const roadElement = document.createElement('div');
        roadElement.className = 'absolute bg-gray-700';
        roadElement.style.left = `${Math.min(highway.x1, highway.x2)}%`;
        roadElement.style.top = `${Math.min(highway.y1, highway.y2)}%`;
        
        const width = Math.abs(highway.x2 - highway.x1);
        const height = Math.abs(highway.y2 - highway.y1);
        
        if (width > height) {
          roadElement.style.width = `${width}%`;
          roadElement.style.height = `${highway.width / 10}%`;
          roadElement.style.top = `${highway.y1 - highway.width / 20}%`;
        } else {
          roadElement.style.height = `${height}%`;
          roadElement.style.width = `${highway.width / 10}%`;
          roadElement.style.left = `${highway.x1 - highway.width / 20}%`;
        }
        
        roadElement.style.transform = width > height ? 'none' : 'rotate(90deg)';
        roadElement.style.transformOrigin = 'center';
        roadElement.style.opacity = '0.3';
        
        roadNetwork.appendChild(roadElement);
      });

      // Secondary roads (thinner lines)
      const secondaryRoads = [
        { x1: 25, y1: 25, x2: 75, y2: 25, width: 4 },
        { x1: 25, y1: 75, x2: 75, y2: 75, width: 4 },
        { x1: 25, y1: 25, x2: 25, y2: 75, width: 4 },
        { x1: 75, y1: 25, x2: 75, y2: 75, width: 4 },
        { x1: 35, y1: 35, x2: 65, y2: 35, width: 3 },
        { x1: 35, y1: 65, x2: 65, y2: 65, width: 3 },
      ];

      secondaryRoads.forEach(road => {
        const roadElement = document.createElement('div');
        roadElement.className = 'absolute bg-gray-600';
        roadElement.style.left = `${Math.min(road.x1, road.x2)}%`;
        roadElement.style.top = `${Math.min(road.y1, road.y2)}%`;
        
        const width = Math.abs(road.x2 - road.x1);
        const height = Math.abs(road.y2 - road.y1);
        
        if (width > height) {
          roadElement.style.width = `${width}%`;
          roadElement.style.height = `${road.width / 10}%`;
          roadElement.style.top = `${road.y1 - road.width / 20}%`;
        } else {
          roadElement.style.height = `${height}%`;
          roadElement.style.width = `${road.width / 10}%`;
          roadElement.style.left = `${road.x1 - road.width / 20}%`;
        }
        
        roadElement.style.opacity = '0.2';
        
        roadNetwork.appendChild(roadElement);
      });

      container.appendChild(roadNetwork);

      // Add risk zones
      risks.forEach((risk) => {
        const zoneElement = document.createElement('div');
        zoneElement.className = 'absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 select-none';
        
        // Position based on risk data
        const positions = [
          { top: '30%', left: '25%' }, // Main Street
          { top: '60%', left: '70%' }, // School Zone
          { top: '45%', left: '50%' }, // Highway
          { top: '20%', left: '80%' }, // Downtown
          { top: '70%', left: '30%' }  // Industrial
        ];
        
        const position = positions[Math.min(risks.length - 1, risks.indexOf(risk))] || positions[0];
        zoneElement.style.top = position.top;
        zoneElement.style.left = position.left;
        
        // Size and color based on risk score
        const size = 50 + (risk.riskScore * 0.6);
        let bgColor = 'bg-green-500';
        let borderColor = 'border-green-600';
        
        if (risk.riskScore >= 80) {
          bgColor = 'bg-red-500';
          borderColor = 'border-red-600';
        } else if (risk.riskScore >= 60) {
          bgColor = 'bg-yellow-500';
          borderColor = 'border-yellow-600';
        }
        
        zoneElement.className += ` ${bgColor} ${borderColor} border-4 rounded-full flex items-center justify-center text-white font-bold shadow-lg`;
        zoneElement.style.width = `${size}px`;
        zoneElement.style.height = `${size}px`;
        zoneElement.style.zIndex = `${100 - risk.riskScore}`;
        
        zoneElement.innerHTML = `
          <div class="text-center">
            <div class="text-sm font-bold">${risk.riskScore}</div>
            <div class="text-xs">${risk.riskLevel.toUpperCase().slice(0, 3)}</div>
          </div>
        `;
        
        zoneElement.addEventListener('click', () => {
          alert(`
📍 ${risk.location.address}
🎯 Risk Score: ${risk.riskScore} (${risk.riskLevel})
⚠️ Factors: ${risk.factors.join(', ')}
💡 Recommendations: ${risk.recommendations.join(', ')}
          `);
        });
        
        container.appendChild(zoneElement);
      });

      // Add traffic incidents
      if (showIncidents) {
        trafficIncidents.forEach((incident) => {
          const incidentElement = document.createElement('div');
          incidentElement.className = 'absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300';
          incidentElement.style.top = `${incident.y}%`;
          incidentElement.style.left = `${incident.x}%`;
          incidentElement.style.zIndex = '200';
          
          // Icon and color based on incident type
          let icon = '⚠️';
          let bgColor = 'bg-yellow-500';
          let borderColor = 'border-yellow-600';
          
          if (incident.type === 'accident') {
            icon = '🚗';
            bgColor = 'bg-red-500';
            borderColor = 'border-red-600';
          } else if (incident.type === 'construction') {
            icon = '🚧';
            bgColor = 'bg-orange-500';
            borderColor = 'border-orange-600';
          } else if (incident.type === 'closure') {
            icon = '🚫';
            bgColor = 'bg-red-600';
            borderColor = 'border-red-700';
          }
          
          incidentElement.className += ` ${bgColor} ${borderColor} border-2 rounded-full p-2 shadow-lg`;
          incidentElement.innerHTML = `<span class="text-lg">${icon}</span>`;
          
          incidentElement.addEventListener('click', () => {
            setSelectedIncident(incident);
          });
          
          incidentElement.addEventListener('mouseenter', () => {
            incidentElement.style.transform = 'translate(-50%, -50%) scale(1.2)';
          });
          
          incidentElement.addEventListener('mouseleave', () => {
            incidentElement.style.transform = 'translate(-50%, -50%) scale(1)';
          });
          
          container.appendChild(incidentElement);
        });
      }

      // Add traffic density overlay
      const densityOverlay = document.createElement('div');
      densityOverlay.className = 'absolute inset-0 pointer-events-none';
      
      if (trafficDensity === 'heavy') {
        densityOverlay.innerHTML = `
          <div class="absolute inset-0 bg-gradient-to-br from-red-900/20 via-orange-900/15 to-yellow-900/10"></div>
        `;
      } else if (trafficDensity === 'moderate') {
        densityOverlay.innerHTML = `
          <div class="absolute inset-0 bg-gradient-to-br from-yellow-900/10 via-orange-900/5 to-transparent"></div>
        `;
      }
      
      container.appendChild(densityOverlay);
    }
  }, [risks, showTrafficFlow, showIncidents, trafficDensity]);

  const getTrafficFlowColor = (intensity: string) => {
    switch (intensity) {
      case 'low': return 'text-green-500';
      case 'medium': return 'text-yellow-500';
      case 'high': return 'text-red-500';
      case 'severe': return 'text-red-700';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className={`relative w-full h-full bg-gray-900 rounded-lg overflow-hidden ${className}`}>
      {/* Map Container */}
      <div ref={mapRef} className="absolute inset-0">
        {/* Map content will be rendered here */}
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 left-4 z-50 space-y-2">
        {/* Traffic Flow Toggle */}
        <button
          onClick={() => setShowTrafficFlow(!showTrafficFlow)}
          className={`p-2 rounded-lg transition-colors ${
            showTrafficFlow ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300'
          }`}
          title="Toggle Traffic Flow"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </button>

        {/* Incidents Toggle */}
        <button
          onClick={() => setShowIncidents(!showIncidents)}
          className={`p-2 rounded-lg transition-colors ${
            showIncidents ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-300'
          }`}
          title="Toggle Incidents"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </button>

        {/* Traffic Density */}
        <div className="bg-gray-800 rounded-lg p-2">
          <select
            value={trafficDensity}
            onChange={(e) => setTrafficDensity(e.target.value as any)}
            className="bg-transparent text-white text-sm outline-none"
          >
            <option value="light" className="bg-gray-800">Light</option>
            <option value="moderate" className="bg-gray-800">Moderate</option>
            <option value="heavy" className="bg-gray-800">Heavy</option>
          </select>
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 z-50 bg-gray-800/90 backdrop-blur rounded-lg p-3 max-w-xs">
        <h3 className="text-white font-semibold mb-2 text-sm">Traffic Flow</h3>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-1 bg-green-500 rounded"></div>
            <span className="text-gray-300 text-xs">Light Traffic</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-1 bg-yellow-500 rounded"></div>
            <span className="text-gray-300 text-xs">Moderate Traffic</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-1 bg-red-500 rounded"></div>
            <span className="text-gray-300 text-xs">Heavy Traffic</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-1 bg-red-700 rounded"></div>
            <span className="text-gray-300 text-xs">Severe Traffic</span>
          </div>
        </div>
        
        <div className="mt-3 pt-3 border-t border-gray-700">
          <h3 className="text-white font-semibold mb-2 text-sm">Incidents</h3>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-lg">🚗</span>
              <span className="text-gray-300 text-xs">Accident</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-lg">🚧</span>
              <span className="text-gray-300 text-xs">Construction</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-lg">⚠️</span>
              <span className="text-gray-300 text-xs">Congestion</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-lg">🚫</span>
              <span className="text-gray-300 text-xs">Road Closure</span>
            </div>
          </div>
        </div>
      </div>

      {/* Selected Incident Details */}
      {selectedIncident && (
        <div className="absolute top-4 right-4 z-50 bg-gray-800/90 backdrop-blur rounded-lg p-4 max-w-sm">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-white font-semibold">Traffic Incident</h3>
            <button
              onClick={() => setSelectedIncident(null)}
              className="text-gray-400 hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="space-y-2">
            <p className="text-white text-sm">{selectedIncident.description}</p>
            <div className="flex items-center space-x-2">
              <span className={`px-2 py-1 rounded text-xs ${
                selectedIncident.severity === 'high' ? 'bg-red-600 text-white' :
                selectedIncident.severity === 'medium' ? 'bg-yellow-600 text-white' :
                'bg-green-600 text-white'
              }`}>
                {selectedIncident.severity.toUpperCase()}
              </span>
              <span className="text-gray-400 text-xs capitalize">{selectedIncident.type}</span>
            </div>
          </div>
        </div>
      )}

      {/* Real-time Status */}
      <div className="absolute top-4 right-4 z-50 bg-gray-800/90 backdrop-blur rounded-lg p-3">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-white text-sm">Live Traffic Data</span>
        </div>
        <div className="text-xs text-gray-400 mt-1">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
};

export default AdvancedTrafficMap;
