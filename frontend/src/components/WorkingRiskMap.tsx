import React, { useEffect, useRef } from 'react';
import { TrafficRisk } from '../types';

interface WorkingRiskMapProps {
  risks: TrafficRisk[];
  className?: string;
}

const WorkingRiskMap: React.FC<WorkingRiskMapProps> = ({ risks, className = '' }) => {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Create a simple visual representation of risk zones
    if (mapRef.current) {
      const mapElement = mapRef.current;
      
      // Clear existing content
      mapElement.innerHTML = '';
      
      // Create risk zone elements
      risks.forEach((risk, index) => {
        const zoneElement = document.createElement('div');
        zoneElement.className = 'absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 hover:scale-110';
        
        // Position based on risk score (simulate geographic distribution)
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
        
        // Size and color based on risk score
        const size = 60 + (risk.riskScore * 0.8); // 60-140px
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
        zoneElement.style.zIndex = `${100 - risk.riskScore}`; // Higher risk = lower z-index (appears on top)
        
        // Add risk score
        zoneElement.innerHTML = `
          <div class="text-center">
            <div class="text-lg">${risk.riskScore}</div>
            <div class="text-xs">${risk.riskLevel.toUpperCase()}</div>
          </div>
        `;
        
        // Add click handler
        zoneElement.addEventListener('click', () => {
          alert(`
📍 ${risk.location.address}
🎯 Risk Score: ${risk.riskScore} (${risk.riskLevel})
⚠️ Factors: ${risk.factors.join(', ')}
💡 Recommendations: ${risk.recommendations.join(', ')}
          `);
        });
        
        // Add hover effect
        zoneElement.addEventListener('mouseenter', () => {
          zoneElement.style.transform = 'translate(-50%, -50%) scale(1.2)';
          zoneElement.style.zIndex = '1000';
        });
        
        zoneElement.addEventListener('mouseleave', () => {
          zoneElement.style.transform = 'translate(-50%, -50%) scale(1)';
          zoneElement.style.zIndex = `${100 - risk.riskScore}`;
        });
        
        mapElement.appendChild(zoneElement);
      });
    }
  }, [risks]);

  return (
    <div className={`relative ${className}`}>
      {/* Map Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-green-50 rounded-lg overflow-hidden">
        {/* Grid lines to simulate map */}
        <div className="absolute inset-0 opacity-20">
          {[...Array(10)].map((_, i) => (
            <div key={`h-${i}`} className="absolute w-full border-t border-gray-400" style={{ top: `${i * 10}%` }}></div>
          ))}
          {[...Array(10)].map((_, i) => (
            <div key={`v-${i}`} className="absolute h-full border-l border-gray-400" style={{ left: `${i * 10}%` }}></div>
          ))}
        </div>
        
        {/* Roads */}
        <div className="absolute top-1/2 left-0 right-0 h-2 bg-gray-300 transform -translate-y-1/2"></div>
        <div className="absolute top-0 bottom-0 left-1/2 w-2 bg-gray-300 transform -translate-x-1/2"></div>
        <div className="absolute top-1/4 left-0 right-0 h-1 bg-gray-200 transform -translate-y-1/2 rotate-45 origin-center"></div>
        
        {/* Risk Zones Container */}
        <div ref={mapRef} className="absolute inset-0">
          {/* Risk zones will be added here dynamically */}
        </div>
      </div>
      
      {/* Legend */}
      <div className="absolute top-4 left-4 z-50 bg-white rounded-lg shadow-lg p-4 max-w-xs">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
          <span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
          Risk Zone Legend
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-red-500 rounded-full mr-2 border-2 border-red-600"></div>
            <span>High Risk (80-100)</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-yellow-500 rounded-full mr-2 border-2 border-yellow-600"></div>
            <span>Medium Risk (60-79)</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-green-500 rounded-full mr-2 border-2 border-green-600"></div>
            <span>Low Risk (0-59)</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t text-xs text-gray-500">
          💡 Click zones for details
        </div>
      </div>
      
      {/* Map Controls */}
      <div className="absolute bottom-4 right-4 z-50 bg-white rounded-lg shadow-lg p-2">
        <button
          onClick={() => {
            // Reset view
            if (mapRef.current) {
              const zones = mapRef.current.querySelectorAll('div[style*="position: absolute"]');
              zones.forEach(zone => {
                (zone as HTMLElement).style.transform = 'translate(-50%, -50%) scale(1)';
              });
            }
          }}
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
          title="Reset view"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
          </svg>
        </button>
      </div>
      
      {/* Instructions */}
      <div className="absolute bottom-4 left-4 z-50 bg-white/90 backdrop-blur rounded-lg p-3 max-w-xs">
        <p className="text-xs text-gray-600">
          🗺️ Interactive Risk Zone Map<br/>
          Click on any zone to see detailed analysis
        </p>
      </div>
    </div>
  );
};

export default WorkingRiskMap;
