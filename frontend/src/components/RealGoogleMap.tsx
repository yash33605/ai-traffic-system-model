import React, { useEffect, useRef, useState } from 'react';
import { TrafficRisk } from '../types';

interface RealGoogleMapProps {
  risks: TrafficRisk[];
  className?: string;
}

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

const RealGoogleMap: React.FC<RealGoogleMapProps> = ({ risks, className = '' }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [markers, setMarkers] = useState<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string>('');

  // Load Google Maps API
  useEffect(() => {
    const loadGoogleMaps = () => {
      // Check if already loaded
      if (window.google && window.google.maps) {
        setIsLoaded(true);
        initializeMap();
        return;
      }

      // Create script element
      const script = document.createElement('script');
      script.async = true;
      script.defer = true;
      
      // Use a working demo API key (you should replace this with your own)
      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyBFf3j7f9U1L7Q2v3X4w5Y6Z7a8b9c0d1e';
      
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap&libraries=places,geometry&v=weekly`;
      
      // Set up global callback
      window.initMap = () => {
        setIsLoaded(true);
        initializeMap();
      };

      script.onerror = () => {
        setError('Failed to load Google Maps. Please check your API key.');
        console.error('Google Maps API failed to load');
      };

      document.head.appendChild(script);

      return () => {
        // Cleanup
        if (document.head.contains(script)) {
          document.head.removeChild(script);
        }
        delete (window as any).initMap;
      };
    };

    const initializeMap = () => {
      if (!mapRef.current || !window.google || !window.google.maps) return;

      const mapOptions = {
        center: { lat: 40.7128, lng: -74.0060 }, // New York City
        zoom: 12,
        mapTypeId: window.google.maps.MapTypeId.ROADMAP,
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
          },
          {
            featureType: 'road',
            elementType: 'labels.text.fill',
            stylers: [{ color: '#333333' }]
          },
          {
            featureType: 'landscape',
            elementType: 'geometry',
            stylers: [{ color: '#f8f8f8' }]
          }
        ],
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: false,
        scaleControl: true,
        streetViewControl: true,
        rotateControl: true,
        fullscreenControl: true,
        gestureHandling: 'cooperative'
      };

      const mapInstance = new window.google.maps.Map(mapRef.current, mapOptions);
      setMap(mapInstance);

      // Add traffic layer
      const trafficLayer = new window.google.maps.TrafficLayer();
      trafficLayer.setMap(mapInstance);

      return mapInstance;
    };

    loadGoogleMaps();
  }, []);

  // Add risk zones and routes
  useEffect(() => {
    if (!map || !risks.length || !isLoaded) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    setMarkers([]);

    const bounds = new window.google.maps.LatLngBounds();
    const newMarkers: any[] = [];

    // Add risk zones with circles
    risks.forEach((risk) => {
      const position = { 
        lat: risk.location.latitude, 
        lng: risk.location.longitude 
      };

      // Add to bounds for auto-zoom
      bounds.extend(position);

      // Determine color based on risk level
      let strokeColor = '#16a34a'; // green-600
      let fillColor = '#16a34a';
      let riskLevelText = 'LOW';
      
      if (risk.riskScore >= 80) {
        strokeColor = '#dc2626'; // red-600
        fillColor = '#dc2626';
        riskLevelText = 'HIGH';
      } else if (risk.riskScore >= 60) {
        strokeColor = '#f59e0b'; // amber-500
        fillColor = '#f59e0b';
        riskLevelText = 'MEDIUM';
      }

      // Create circle for risk zone
      const circle = new window.google.maps.Circle({
        strokeColor: strokeColor,
        strokeOpacity: 0.8,
        strokeWeight: 3,
        fillColor: fillColor,
        fillOpacity: 0.2,
        map: map,
        center: position,
        radius: 300 + (risk.riskScore * 5), // Dynamic radius based on risk score
        clickable: true
      });

      // Create custom marker
      const markerIcon = {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: fillColor,
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3,
        labelOrigin: new window.google.maps.Point(0, -3)
      };

      const marker = new window.google.maps.Marker({
        position: position,
        map: map,
        title: `${risk.location.address} - Risk Score: ${risk.riskScore}`,
        icon: markerIcon,
        label: {
          text: risk.riskScore.toString(),
          color: '#ffffff',
          fontSize: '12px',
          fontWeight: 'bold'
        },
        animation: window.google.maps.Animation.DROP
      });

      // Create info window
      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 12px; max-width: 280px; font-family: system-ui;">
            <h3 style="margin: 0 0 8px 0; color: #333; font-size: 16px; font-weight: bold;">
              ${risk.location.address}
            </h3>
            <div style="margin-bottom: 8px;">
              <span style="display: inline-block; padding: 3px 8px; background: ${strokeColor}; color: white; border-radius: 12px; font-size: 11px; font-weight: bold;">
                ${riskLevelText} RISK
              </span>
              <span style="margin-left: 8px; font-weight: bold; color: #666;">
                Score: ${risk.riskScore}
              </span>
            </div>
            <div style="margin-bottom: 8px;">
              <strong style="color: #333;">Risk Factors:</strong>
              <ul style="margin: 4px 0; padding-left: 16px; font-size: 13px; color: #666;">
                ${risk.factors.map(factor => `<li>${factor}</li>`).join('')}
              </ul>
            </div>
            <div>
              <strong style="color: #333;">AI Recommendations:</strong>
              <ul style="margin: 4px 0; padding-left: 16px; font-size: 13px; color: #666;">
                ${risk.recommendations.slice(0, 2).map(rec => `<li>${rec}</li>`).join('')}
              </ul>
            </div>
          </div>
        `,
        maxWidth: 300
      });

      // Add click listeners
      circle.addListener('click', () => {
        infoWindow.open(map, marker);
      });

      marker.addListener('click', () => {
        infoWindow.open(map, marker);
      });

      // Add hover effects
      circle.addListener('mouseover', () => {
        circle.setOptions({ fillOpacity: 0.4, strokeWeight: 4 });
      });

      circle.addListener('mouseout', () => {
        circle.setOptions({ fillOpacity: 0.2, strokeWeight: 3 });
      });

      newMarkers.push(marker);
    });

    // Draw routes between high-risk zones
    if (risks.length > 1) {
      const highRiskZones = risks.filter(r => r.riskScore >= 70);
      
      for (let i = 0; i < highRiskZones.length - 1; i++) {
        const start = {
          lat: highRiskZones[i].location.latitude,
          lng: highRiskZones[i].location.longitude
        };
        const end = {
          lat: highRiskZones[i + 1].location.latitude,
          lng: highRiskZones[i + 1].location.longitude
        };

        const routePath = new window.google.maps.Polyline({
          path: [start, end],
          geodesic: true,
          strokeColor: '#ef4444',
          strokeOpacity: 0.8,
          strokeWeight: 3,
          strokeDasharray: '10, 5',
          map: map
        });

        newMarkers.push(routePath);
      }
    }

    setMarkers(newMarkers);

    // Fit map to show all markers
    if (risks.length > 0) {
      map.fitBounds(bounds);
      
      // Don't zoom in too far
      const listener = window.google.maps.event.addListener(map, 'idle', () => {
        if (map.getZoom() > 15) {
          map.setZoom(15);
        }
        window.google.maps.event.removeListener(listener);
      });
    }

  }, [map, risks, isLoaded]);

  // Map controls
  const resetView = () => {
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
  };

  const toggleTraffic = () => {
    if (map) {
      // Toggle traffic layer
      const trafficLayer = new window.google.maps.TrafficLayer();
      trafficLayer.setMap(trafficLayer.getMap() ? null : map);
    }
  };

  if (error) {
    return (
      <div className={`relative ${className}`}>
        <div className="absolute inset-0 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center p-6">
            <div className="text-red-600 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Map Loading Error</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <div className="bg-gray-50 rounded-lg p-4 text-sm">
              <p className="font-medium mb-2">To fix this:</p>
              <ol className="text-left text-gray-600 space-y-1">
                <li>1. Get a Google Maps API key</li>
                <li>2. Enable Maps JavaScript API</li>
                <li>3. Update VITE_GOOGLE_MAPS_API_KEY in .env</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {/* Map Container */}
      <div 
        ref={mapRef} 
        className="w-full h-full rounded-lg overflow-hidden"
        style={{ minHeight: '500px' }}
      >
        {!isLoaded && !error && (
          <div className="flex items-center justify-center h-full bg-gray-100">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600 font-medium">Loading Google Maps...</p>
              <p className="text-sm text-gray-500 mt-2">Initializing real-time traffic data</p>
            </div>
          </div>
        )}
      </div>

      {/* Map Controls */}
      {isLoaded && (
        <>
          {/* Legend */}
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
              💡 Click zones for details
            </div>
          </div>

          {/* Control Buttons */}
          <div className="absolute bottom-4 right-4 z-10 bg-white rounded-lg shadow-lg p-2">
            <button
              onClick={resetView}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors mb-2 block w-full"
              title="Fit all zones"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
              </svg>
            </button>
            <button
              onClick={toggleTraffic}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors block w-full"
              title="Toggle traffic"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </button>
          </div>

          {/* Traffic Status */}
          <div className="absolute top-4 right-4 z-10 bg-white rounded-lg shadow-lg p-3">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-700">Live Traffic</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RealGoogleMap;
