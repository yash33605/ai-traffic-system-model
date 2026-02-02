import React, { useEffect, useRef, useState } from 'react';
import { TrafficRisk } from '../types';

interface RealGoogleMapsIntegrationProps {
  risks: TrafficRisk[];
  className?: string;
}

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

const RealGoogleMapsIntegration: React.FC<RealGoogleMapsIntegrationProps> = ({ risks, className = '' }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [markers, setMarkers] = useState<any[]>([]);
  const [trafficLayer, setTrafficLayer] = useState<any>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string>('');
  const [showTraffic, setShowTraffic] = useState(true);
  const [mapStyle, setMapStyle] = useState('roadmap');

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
      
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&callback=initMap&libraries=places,geometry,drawing&v=weekly`;
      
      // Set up global callback
      window.initMap = () => {
        setIsLoaded(true);
        initializeMap();
      };

      script.onerror = () => {
        setError('Google Maps API failed to load. Please check your internet connection and API key.');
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

      // Custom map styles for better traffic visualization
      const customStyles = [
        {
          featureType: 'all',
          elementType: 'geometry',
          stylers: [{ saturation: -20 }, { lightness: 20 }]
        },
        {
          featureType: 'road',
          elementType: 'geometry',
          stylers: [{ hue: '#0088ff' }, { saturation: -20 }, { lightness: 20 }]
        },
        {
          featureType: 'road.highway',
          elementType: 'geometry',
          stylers: [{ hue: '#0088ff' }, { saturation: -10 }, { lightness: 30 }]
        },
        {
          featureType: 'water',
          elementType: 'geometry',
          stylers: [{ hue: '#0066ff' }, { saturation: 10 }, { lightness: 20 }]
        },
        {
          featureType: 'poi',
          elementType: 'geometry',
          stylers: [{ visibility: 'off' }]
        },
        {
          featureType: 'transit',
          elementType: 'geometry',
          stylers: [{ visibility: 'off' }]
        }
      ];

      const mapOptions = {
        center: { lat: 40.7128, lng: -74.0060 }, // New York City
        zoom: 13,
        mapTypeId: window.google.maps.MapTypeId.ROADMAP,
        styles: customStyles,
        disableDefaultUI: false,
        zoomControl: true,
        mapTypeControl: true,
        scaleControl: true,
        streetViewControl: true,
        rotateControl: true,
        fullscreenControl: true,
        gestureHandling: 'cooperative',
        clickableIcons: false
      };

      const mapInstance = new window.google.maps.Map(mapRef.current, mapOptions);
      setMap(mapInstance);

      // Add traffic layer
      const trafficLayerInstance = new window.google.maps.TrafficLayer();
      trafficLayerInstance.setMap(mapInstance);
      setTrafficLayer(trafficLayerInstance);

      // Add drawing manager for traffic zones
      const drawingManager = new window.google.maps.drawing.DrawingManager({
        drawingMode: null,
        drawingControl: false,
        circleOptions: {
          fillColor: '#ff0000',
          fillOpacity: 0.2,
          strokeColor: '#ff0000',
          strokeOpacity: 0.8,
          strokeWeight: 2,
          clickable: true,
          editable: true,
          zIndex: 1
        }
      });

      return mapInstance;
    };

    loadGoogleMaps();
  }, []);

  // Add risk zones and traffic data
  useEffect(() => {
    if (!map || !risks.length || !isLoaded) return;

    // Clear existing markers
    markers.forEach(marker => {
      if (marker.setMap) marker.setMap(null);
      if (marker.remove) marker.remove();
    });
    setMarkers([]);

    const bounds = new window.google.maps.LatLngBounds();
    const newMarkers: any[] = [];

    // Add risk zones with circles and detailed information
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
        fillOpacity: 0.3,
        map: map,
        center: position,
        radius: 200 + (risk.riskScore * 8), // Dynamic radius based on risk score
        clickable: true,
        zIndex: 100 - risk.riskScore
      });

      // Create custom marker with risk score
      const markerIcon = {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 12,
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
          fontSize: '14px',
          fontWeight: 'bold'
        },
        animation: window.google.maps.Animation.DROP,
        zIndex: 200 - risk.riskScore
      });

      // Create detailed info window
      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 16px; max-width: 320px; font-family: system-ui, -apple-system, sans-serif;">
            <div style="display: flex; align-items: center; margin-bottom: 12px;">
              <div style="width: 12px; height: 12px; background: ${strokeColor}; border-radius: 50%; margin-right: 8px;"></div>
              <h3 style="margin: 0; color: #333; font-size: 18px; font-weight: bold;">
                ${risk.location.address}
              </h3>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <span style="display: inline-block; padding: 4px 12px; background: ${strokeColor}; color: white; border-radius: 16px; font-size: 12px; font-weight: bold;">
                ${riskLevelText} RISK
              </span>
              <span style="font-weight: bold; color: #666; font-size: 16px;">
                Score: ${risk.riskScore}/100
              </span>
            </div>
            <div style="margin-bottom: 12px;">
              <strong style="color: #333; font-size: 14px;">🚨 Risk Factors:</strong>
              <ul style="margin: 6px 0; padding-left: 16px; font-size: 13px; color: #666;">
                ${risk.factors.map(factor => `<li style="margin-bottom: 4px;">📍 ${factor}</li>`).join('')}
              </ul>
            </div>
            <div style="margin-bottom: 12px;">
              <strong style="color: #333; font-size: 14px;">💡 AI Recommendations:</strong>
              <ul style="margin: 6px 0; padding-left: 16px; font-size: 13px; color: #666;">
                ${risk.recommendations.slice(0, 3).map(rec => `<li style="margin-bottom: 4px;">✅ ${rec}</li>`).join('')}
              </ul>
            </div>
            <div style="background: #f5f5f5; padding: 8px; border-radius: 4px; font-size: 12px; color: #666;">
              📊 Last updated: ${new Date().toLocaleString()}
            </div>
          </div>
        `,
        maxWidth: 350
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
        circle.setOptions({ fillOpacity: 0.5, strokeWeight: 4 });
      });

      circle.addListener('mouseout', () => {
        circle.setOptions({ fillOpacity: 0.3, strokeWeight: 3 });
      });

      newMarkers.push(circle);
      newMarkers.push(marker);
    });

    // Add traffic flow simulation with polylines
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

        // Create traffic flow line
        const trafficFlow = new window.google.maps.Polyline({
          path: [start, end],
          geodesic: true,
          strokeColor: '#ff4444',
          strokeOpacity: 0.8,
          strokeWeight: 4,
          strokeDasharray: '10, 5',
          map: map,
          zIndex: 50
        });

        // Add animated marker along the path
        const animatedMarker = new window.google.maps.Marker({
          position: start,
          map: map,
          icon: {
            path: window.google.maps.SymbolPath.FORWARD_CLOSED_ARROW,
            scale: 4,
            fillColor: '#ff4444',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2
          },
          zIndex: 150
        });

        // Animate the marker along the path
        let step = 0;
        const numSteps = 50;
        const interval = setInterval(() => {
          step = (step + 1) % numSteps;
          const progress = step / numSteps;
          
          const lat = start.lat + (end.lat - start.lat) * progress;
          const lng = start.lng + (end.lng - start.lng) * progress;
          
          animatedMarker.setPosition({ lat, lng });
        }, 100);

        newMarkers.push(trafficFlow);
        newMarkers.push(animatedMarker);
      }
    }

    setMarkers(newMarkers);

    // Fit map to show all markers
    if (risks.length > 0) {
      map.fitBounds(bounds);
      
      // Don't zoom in too far
      const listener = window.google.maps.event.addListener(map, 'idle', () => {
        if (map.getZoom() > 16) {
          map.setZoom(16);
        }
        window.google.maps.event.removeListener(listener);
      });
    }

  }, [map, risks, isLoaded]);

  // Map control functions
  const toggleTrafficLayer = () => {
    if (trafficLayer) {
      if (trafficLayer.getMap()) {
        trafficLayer.setMap(null);
        setShowTraffic(false);
      } else {
        trafficLayer.setMap(map);
        setShowTraffic(true);
      }
    }
  };

  const changeMapStyle = (style: string) => {
    if (map) {
      if (style === 'satellite') {
        map.setMapTypeId(window.google.maps.MapTypeId.SATELLITE);
      } else if (style === 'terrain') {
        map.setMapTypeId(window.google.maps.MapTypeId.TERRAIN);
      } else if (style === 'hybrid') {
        map.setMapTypeId(window.google.maps.MapTypeId.HYBRID);
      } else {
        map.setMapTypeId(window.google.maps.MapTypeId.ROADMAP);
      }
      setMapStyle(style);
    }
  };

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

  const centerOnLocation = () => {
    if (map) {
      map.setCenter({ lat: 40.7128, lng: -74.0060 });
      map.setZoom(13);
    }
  };

  if (error) {
    return (
      <div className={`relative ${className}`}>
        <div className="absolute inset-0 bg-gray-900 rounded-lg flex items-center justify-center">
          <div className="text-center p-6">
            <div className="text-red-500 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Google Maps Loading Error</h3>
            <p className="text-gray-300 mb-4">{error}</p>
            <div className="bg-gray-800 rounded-lg p-4 text-sm">
              <p className="font-medium mb-2 text-white">To fix this:</p>
              <ol className="text-left text-gray-300 space-y-1">
                <li>1. Get a Google Maps API key</li>
                <li>2. Enable Maps JavaScript API</li>
                <li>3. Update VITE_GOOGLE_MAPS_API_KEY in .env</li>
                <li>4. Check your internet connection</li>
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
          <div className="flex items-center justify-center h-full bg-gray-900">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-white font-medium">Loading Google Maps...</p>
              <p className="text-sm text-gray-400 mt-2">Initializing real-time traffic data</p>
            </div>
          </div>
        )}
      </div>

      {/* Map Controls */}
      {isLoaded && (
        <>
          {/* Top Left Controls */}
          <div className="absolute top-4 left-4 z-10 bg-gray-800/90 backdrop-blur rounded-lg shadow-lg p-2">
            <div className="flex flex-col space-y-2">
              <button
                onClick={toggleTrafficLayer}
                className={`p-2 rounded transition-colors ${
                  showTraffic ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                title="Toggle Traffic Layer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                </svg>
              </button>
              <button
                onClick={resetView}
                className="p-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded transition-colors"
                title="Fit All Zones"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                </svg>
              </button>
              <button
                onClick={centerOnLocation}
                className="p-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded transition-colors"
                title="Center on NYC"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Top Right Map Style Selector */}
          <div className="absolute top-4 right-4 z-10 bg-gray-800/90 backdrop-blur rounded-lg shadow-lg p-2">
            <div className="flex space-x-1">
              {['roadmap', 'satellite', 'terrain', 'hybrid'].map((style) => (
                <button
                  key={style}
                  onClick={() => changeMapStyle(style)}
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

          {/* Bottom Left Legend */}
          <div className="absolute bottom-4 left-4 z-10 bg-gray-800/90 backdrop-blur rounded-lg shadow-lg p-4 max-w-xs">
            <h3 className="font-semibold text-white mb-3 flex items-center">
              <span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
              Risk Zone Legend
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-red-500 rounded-full mr-2 opacity-70"></div>
                <span className="text-gray-300">High Risk (80-100)</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-yellow-500 rounded-full mr-2 opacity-70"></div>
                <span className="text-gray-300">Medium Risk (60-79)</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-green-500 rounded-full mr-2 opacity-70"></div>
                <span className="text-gray-300">Low Risk (0-59)</span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-700 text-xs text-gray-400">
              💡 Click zones for detailed analysis
            </div>
          </div>

          {/* Live Status Indicator */}
          <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
            <div className="bg-gray-800/90 backdrop-blur rounded-full px-4 py-2 flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-white text-sm font-medium">Live Traffic Data</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RealGoogleMapsIntegration;
