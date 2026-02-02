import React, { useEffect, useRef, useState } from 'react';
import { TrafficRisk } from '../types';

interface ResponsiveRiskMapProps {
  risks: TrafficRisk[];
  className?: string;
}

interface RoutePoint {
  lat: number;
  lng: number;
  name: string;
}

const ResponsiveRiskMap: React.FC<ResponsiveRiskMapProps> = ({ risks, className = '' }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [selectedZone, setSelectedZone] = useState<TrafficRisk | null>(null);
  const [showRoutes, setShowRoutes] = useState(true);

  // Sample route data between high-risk zones
  const routes: RoutePoint[] = [
    { lat: 40.7128, lng: -74.0060, name: 'Main Street & 5th Ave' },
    { lat: 40.7580, lng: -73.9855, name: 'School Zone - Oak St' },
    { lat: 40.7489, lng: -73.9680, name: 'Highway 101 Exit 15' },
    { lat: 40.7282, lng: -73.9942, name: 'Downtown Plaza' },
    { lat: 40.6892, lng: -74.0445, name: 'Industrial District' }
  ];

  useEffect(() => {
    if (mapRef.current) {
      const mapElement = mapRef.current;
      mapElement.innerHTML = '';
      
      // Create responsive container
      const container = document.createElement('div');
      container.className = 'relative w-full h-full';
      mapElement.appendChild(container);

      // Create SVG for routes
      if (showRoutes) {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('class', 'absolute inset-0 w-full h-full pointer-events-none');
        svg.setAttribute('viewBox', '0 0 100 100');
        svg.setAttribute('preserveAspectRatio', 'none');
        
        // Draw routes between zones
        const routePaths = [
          { from: { x: 25, y: 30 }, to: { x: 70, y: 60 } }, // Main St to School
          { from: { x: 70, y: 60 }, to: { x: 50, y: 45 } }, // School to Highway
          { from: { x: 50, y: 45 }, to: { x: 80, y: 20 } }, // Highway to Downtown
          { from: { x: 80, y: 20 }, to: { x: 30, y: 70 } }, // Downtown to Industrial
          { from: { x: 30, y: 70 }, to: { x: 25, y: 30 } }, // Industrial to Main St
        ];

        routePaths.forEach((path, index) => {
          const pathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          const d = `M ${path.from.x} ${path.from.y} L ${path.to.x} ${path.to.y}`;
          pathElement.setAttribute('d', d);
          pathElement.setAttribute('stroke', '#ef4444');
          pathElement.setAttribute('stroke-width', '0.5');
          pathElement.setAttribute('stroke-dasharray', '2,2');
          pathElement.setAttribute('fill', 'none');
          pathElement.setAttribute('opacity', '0.6');
          svg.appendChild(pathElement);
        });

        container.appendChild(svg);
      }

      // Create risk zone elements
      risks.forEach((risk, index) => {
        const zoneElement = document.createElement('div');
        zoneElement.className = 'absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 select-none';
        
        // Responsive positioning
        const positions = [
          { top: '30%', left: '25%' }, // Main Street
          { top: '60%', left: '70%' }, // School Zone
          { top: '45%', left: '50%' }, // Highway
          { top: '20%', left: '80%' }, // Downtown
          { top: '70%', left: '30%' }  // Industrial
        ];
        
        const position = positions[index % positions.length];
        zoneElement.style.top = position.top;
        zoneElement.style.left = position.left;
        
        // Responsive sizing based on screen size
        const baseSize = window.innerWidth < 768 ? 40 : window.innerWidth < 1024 ? 50 : 60;
        const size = baseSize + (risk.riskScore * 0.4); // Responsive scaling
        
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
        
        // Responsive text sizing
        const fontSize = window.innerWidth < 768 ? 'text-xs' : window.innerWidth < 1024 ? 'text-sm' : 'text-base';
        zoneElement.innerHTML = `
          <div class="text-center">
            <div class="${fontSize} font-bold">${risk.riskScore}</div>
            <div class="text-xs">${risk.riskLevel.toUpperCase().slice(0, 3)}</div>
          </div>
        `;
        
        // Touch and click handlers
        const handleInteraction = () => {
          setSelectedZone(risk);
          // Show detailed information
          if (window.innerWidth < 768) {
            // Mobile: Show in a modal or bottom sheet
            alert(`
📍 ${risk.location.address}
🎯 Risk Score: ${risk.riskScore} (${risk.riskLevel})
⚠️ Factors: ${risk.factors.join(', ')}
💡 Recommendations: ${risk.recommendations.slice(0, 2).join(', ')}
            `);
          } else {
            // Desktop: Show popup
            console.log('Zone selected:', risk);
          }
        };
        
        zoneElement.addEventListener('click', handleInteraction);
        zoneElement.addEventListener('touchend', (e) => {
          e.preventDefault();
          handleInteraction();
        });
        
        // Hover effects (desktop only)
        if (window.innerWidth >= 1024) {
          zoneElement.addEventListener('mouseenter', () => {
            zoneElement.style.transform = 'translate(-50%, -50%) scale(1.2)';
            zoneElement.style.zIndex = '1000';
          });
          
          zoneElement.addEventListener('mouseleave', () => {
            zoneElement.style.transform = 'translate(-50%, -50%) scale(1)';
            zoneElement.style.zIndex = `${100 - risk.riskScore}`;
          });
        }
        
        container.appendChild(zoneElement);
      });

      // Handle window resize
      const handleResize = () => {
        // Recreate zones with new sizes
        if (mapRef.current) {
          mapElement.innerHTML = '';
          // This will trigger the effect again with new window size
        }
      };

      window.addEventListener('resize', handleResize);
      
      return () => {
        window.removeEventListener('resize', handleResize);
      };
    }
  }, [risks, showRoutes]);

  return (
    <div className={`relative w-full h-full min-h-[300px] ${className}`}>
      {/* Map Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg overflow-hidden">
        {/* Responsive Grid */}
        <div className="absolute inset-0 opacity-20">
          {[...Array(window.innerWidth < 768 ? 6 : 10)].map((_, i) => (
            <div 
              key={`h-${i}`} 
              className="absolute w-full border-t border-gray-400" 
              style={{ top: `${i * (100 / (window.innerWidth < 768 ? 6 : 10))}%` }}
            ></div>
          ))}
          {[...Array(window.innerWidth < 768 ? 6 : 10)].map((_, i) => (
            <div 
              key={`v-${i}`} 
              className="absolute h-full border-l border-gray-400" 
              style={{ left: `${i * (100 / (window.innerWidth < 768 ? 6 : 10))}%` }}
            ></div>
          ))}
        </div>
        
        {/* Roads */}
        <div className="absolute top-1/2 left-0 right-0 h-1 bg-gray-300 transform -translate-y-1/2 md:h-2"></div>
        <div className="absolute top-0 bottom-0 left-1/2 w-1 bg-gray-300 transform -translate-x-1/2 md:w-2"></div>
        <div className="absolute top-1/4 left-0 right-0 h-0.5 bg-gray-200 transform -translate-y-1/2 rotate-45 origin-center md:h-1"></div>
        
        {/* Risk Zones Container */}
        <div ref={mapRef} className="absolute inset-0">
          {/* Risk zones will be added here dynamically */}
        </div>
      </div>
      
      {/* Responsive Legend */}
      <div className="absolute top-2 left-2 z-50 bg-white/95 backdrop-blur rounded-lg shadow-lg p-2 md:p-4 max-w-[200px] md:max-w-xs">
        <h3 className="font-semibold text-gray-900 mb-2 md:mb-3 text-sm md:text-base flex items-center">
          <span className="w-2 h-2 md:w-3 md:h-3 bg-red-500 rounded-full mr-1 md:mr-2"></span>
          Risk Zones
        </h3>
        <div className="space-y-1 md:space-y-2">
          <div className="flex items-center">
            <div className="w-3 h-3 md:w-4 md:h-4 bg-red-500 rounded-full mr-2 border border-red-600"></div>
            <span className="text-xs md:text-sm">High (80-100)</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 md:w-4 md:h-4 bg-yellow-500 rounded-full mr-2 border border-yellow-600"></div>
            <span className="text-xs md:text-sm">Medium (60-79)</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 md:w-4 md:h-4 bg-green-500 rounded-full mr-2 border border-green-600"></div>
            <span className="text-xs md:text-sm">Low (0-59)</span>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t text-xs text-gray-500 md:hidden">
          💡 Tap zones for details
        </div>
        <div className="mt-3 pt-3 border-t text-xs text-gray-500 hidden md:block">
          💡 Click zones for details
        </div>
      </div>
      
      {/* Route Toggle */}
      <div className="absolute top-2 right-2 z-50 bg-white/95 backdrop-blur rounded-lg shadow-lg p-2">
        <button
          onClick={() => setShowRoutes(!showRoutes)}
          className={`px-3 py-1 rounded text-xs md:text-sm font-medium transition-colors ${
            showRoutes 
              ? 'bg-blue-600 text-white' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {showRoutes ? 'Hide Routes' : 'Show Routes'}
        </button>
      </div>
      
      {/* Selected Zone Details (Desktop) */}
      {selectedZone && window.innerWidth >= 1024 && (
        <div className="absolute bottom-4 left-4 z-50 bg-white/95 backdrop-blur rounded-lg shadow-lg p-4 max-w-sm">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-gray-900">{selectedZone.location.address}</h3>
            <button
              onClick={() => setSelectedZone(null)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Risk Score:</span>
              <span className={`font-medium ${
                selectedZone.riskScore >= 80 ? 'text-red-600' : 
                selectedZone.riskScore >= 60 ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {selectedZone.riskScore} ({selectedZone.riskLevel})
              </span>
            </div>
            <div>
              <span className="text-gray-600">Factors:</span>
              <ul className="mt-1 text-xs text-gray-500">
                {selectedZone.factors.slice(0, 2).map((factor, i) => (
                  <li key={i}>• {factor}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
      
      {/* Mobile Instructions */}
      <div className="absolute bottom-2 left-2 right-2 z-50 md:hidden">
        <div className="bg-white/90 backdrop-blur rounded-lg p-2 text-center">
          <p className="text-xs text-gray-600">
            🗺️ Tap zones for details • Toggle routes above
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResponsiveRiskMap;
