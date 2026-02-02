import React, { useEffect, useRef, useState } from 'react';
import { TrafficRisk } from '../types';

interface RiskZoneMapProps {
  risks: TrafficRisk[];
  className?: string;
}

declare global {
  interface Window {
    google: any;
  }
}

const RiskZoneMap: React.FC<RiskZoneMapProps> = ({ risks, className = '' }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [markers, setMarkers] = useState<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load Google Maps script
  useEffect(() => {
    const loadGoogleMaps = () => {
      if (window.google && window.google.maps) {
        setIsLoaded(true);
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=visualization`;
      script.async = true;
      script.onload = () => {
        setIsLoaded(true);
      };
      script.onerror = () => {
        console.error('Failed to load Google Maps API');
        setIsLoaded(false);
      };
      document.head.appendChild(script);
    };

    loadGoogleMaps();
  }, []);

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !mapRef.current) return;

    const mapInstance = new window.google.maps.Map(mapRef.current, {
      center: { lat: 40.7128, lng: -74.0060 }, // New York City
      zoom: 12,
      styles: [
        {
          featureType: 'all',
          elementType: 'geometry',
          stylers: [{ color: '#f5f5f5' }]
        },
        {
          featureType: 'water',
          elementType: 'geometry',
          stylers: [{ color: '#c9e8f7' }]
        },
        {
          featureType: 'road',
          elementType: 'geometry',
          stylers: [{ color: '#ffffff' }]
        }
      ],
      mapTypeControl: false,
      fullscreenControl: false,
      streetViewControl: false
    });

    setMap(mapInstance);

    return () => {
      // Cleanup
    };
  }, [isLoaded]);

  // Add risk zones to map
  useEffect(() => {
    if (!map || !risks.length) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    setMarkers([]);

    const newMarkers: any[] = [];

    risks.forEach((risk) => {
      // Create circle overlay for risk zones
      const circle = new window.google.maps.Circle({
        strokeColor: getRiskColor(risk.riskScore),
        strokeOpacity: 0.8,
        strokeWeight: 2,
        fillColor: getRiskColor(risk.riskScore),
        fillOpacity: 0.35,
        map: map,
        center: { 
          lat: risk.location.latitude, 
          lng: risk.location.longitude 
        },
        radius: getRiskRadius(risk.riskScore)
      });

      // Create info window
      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 10px; max-width: 250px;">
            <h3 style="margin: 0 0 8px 0; color: #333; font-size: 16px;">
              ${risk.location.address}
            </h3>
            <div style="margin-bottom: 8px;">
              <span style="display: inline-block; padding: 2px 8px; background: ${getRiskColor(risk.riskScore)}; color: white; border-radius: 12px; font-size: 12px; font-weight: bold;">
                ${getRiskLabel(risk.riskScore)} RISK
              </span>
              <span style="margin-left: 8px; font-weight: bold; color: #666;">
                Score: ${risk.riskScore}
              </span>
            </div>
            <div style="margin-bottom: 8px;">
              <strong>Factors:</strong>
              <ul style="margin: 4px 0; padding-left: 16px; font-size: 13px;">
                ${risk.factors.map(factor => `<li>${factor}</li>`).join('')}
              </ul>
            </div>
            <div>
              <strong>Recommendations:</strong>
              <ul style="margin: 4px 0; padding-left: 16px; font-size: 13px;">
                ${risk.recommendations.slice(0, 2).map(rec => `<li>${rec}</li>`).join('')}
              </ul>
            </div>
          </div>
        `
      });

      // Create marker
      const marker = new window.google.maps.Marker({
        position: { 
          lat: risk.location.latitude, 
          lng: risk.location.longitude 
        },
        map: map,
        title: risk.location.address,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: getRiskColor(risk.riskScore),
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2
        }
      });

      marker.addListener('click', () => {
        infoWindow.open(map, marker);
      });

      newMarkers.push(marker);
    });

    setMarkers(newMarkers);

    // Fit map to show all markers
    if (risks.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      risks.forEach(risk => {
        bounds.extend({ 
          lat: risk.location.latitude, 
          lng: risk.location.longitude 
        });
      });
      map.fitBounds(bounds);
    }

  }, [map, risks]);

  const getRiskColor = (score: number): string => {
    if (score >= 80) return '#dc2626'; // red-600
    if (score >= 60) return '#f59e0b'; // amber-500
    return '#16a34a'; // green-600
  };

  const getRiskLabel = (score: number): string => {
    if (score >= 80) return 'HIGH';
    if (score >= 60) return 'MEDIUM';
    return 'LOW';
  };

  const getRiskRadius = (score: number): number => {
    // Radius in meters - higher risk = larger circle
    return 200 + (score * 5);
  };

  return (
    <div className={`relative ${className}`}>
      <div className="absolute top-4 left-4 z-10 bg-white rounded-lg shadow-lg p-4 max-w-xs">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
          <span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
          Risk Zone Legend
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            <div className="w-4 h-4 bg-red-500 rounded-full mr-2 opacity-70"></div>
            <span>High Risk (80-100)</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-yellow-500 rounded-full mr-2 opacity-70"></div>
            <span>Medium Risk (60-79)</span>
          </div>
          <div className="flex items-center">
            <div className="w-4 h-4 bg-green-500 rounded-full mr-2 opacity-70"></div>
            <span>Low Risk (0-59)</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t text-xs text-gray-500">
          Click on zones for details
        </div>
      </div>

      <div 
        ref={mapRef} 
        className="w-full h-full min-h-[400px] rounded-lg overflow-hidden"
        style={{ minHeight: '500px' }}
      >
        {!isLoaded && (
          <div className="flex items-center justify-center h-full bg-gray-100">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading Risk Zone Map...</p>
            </div>
          </div>
        )}
      </div>

      {/* Map Controls */}
      <div className="absolute bottom-4 right-4 z-10 bg-white rounded-lg shadow-lg p-2">
        <button
          onClick={() => {
            if (map && risks.length > 0) {
              const bounds = new window.google.maps.LatLngBounds();
              risks.forEach(risk => {
                bounds.extend({ 
                  lat: risk.location.latitude, 
                  lng: risk.location.longitude 
                });
              });
              map.fitBounds(bounds);
            }
          }}
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors"
          title="Fit all zones"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default RiskZoneMap;
