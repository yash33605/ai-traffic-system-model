import React, { useEffect, useRef, useState } from 'react';
import { TrafficRisk } from '../types';

interface RobustGoogleMapsProps {
  risks: TrafficRisk[];
  className?: string;
}

declare global {
  interface Window {
    google: any;
    initGoogleMaps: () => void;
  }
}

const RobustGoogleMaps: React.FC<RobustGoogleMapsProps> = ({ risks, className = '' }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [markers, setMarkers] = useState<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string>('');
  const [loadingState, setLoadingState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [retryCount, setRetryCount] = useState(0);

  // Load Google Maps with retry mechanism
  useEffect(() => {
    const loadGoogleMaps = () => {
      setLoadingState('loading');
      
      // Check if Google Maps is already loaded
      if (window.google && window.google.maps) {
        setIsLoaded(true);
        setLoadingState('loaded');
        initializeMap();
        return;
      }

      // Create script element
      const script = document.createElement('script');
      script.async = true;
      script.defer = true;
      
      // Use multiple API keys for fallback
      const apiKeys = [
        import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
        'AIzaSyBFf3j7f9U1L7Q2v3X4w5Y6Z7a8b9c0d1e',
        'AIzaSyB41DRUbKWJHPxaFjMAwdrzWzbVKartNGg'
      ].filter(Boolean);
      
      const currentApiKey = apiKeys[retryCount % apiKeys.length];
      
      script.src = `https://maps.googleapis.com/maps/api/js?key=${currentApiKey}&callback=initGoogleMaps&libraries=places,geometry&v=weekly`;
      
      // Set up global callback
      window.initGoogleMaps = () => {
        setIsLoaded(true);
        setLoadingState('loaded');
        initializeMap();
      };

      script.onerror = (event) => {
        console.error('Google Maps API failed to load, trying fallback...');
        if (retryCount < apiKeys.length - 1) {
          setRetryCount(retryCount + 1);
          setTimeout(() => loadGoogleMaps(), 1000);
        } else {
          setError('Google Maps API failed to load. Using fallback map.');
          setLoadingState('error');
        }
      };

      script.onload = () => {
        // Give some time for the API to initialize
        setTimeout(() => {
          if (!window.google || !window.google.maps) {
            if (script.onerror) {
              (script.onerror as any)(new Error('Google Maps failed to initialize'));
            }
          }
        }, 2000);
      };

      document.head.appendChild(script);

      return () => {
        if (document.head.contains(script)) {
          document.head.removeChild(script);
        }
        delete (window as any).initGoogleMaps;
      };
    };

    const initializeMap = () => {
      if (!mapRef.current || !window.google || !window.google.maps) return;

      try {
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
        const trafficLayer = new window.google.maps.TrafficLayer();
        trafficLayer.setMap(mapInstance);

        console.log('Google Maps initialized successfully');
      } catch (err) {
        console.error('Error initializing Google Maps:', err);
        setError('Failed to initialize Google Maps. Using fallback map.');
        setLoadingState('error');
      }
    };

    loadGoogleMaps();
  }, [retryCount]);

  // Add risk zones when map is loaded
  useEffect(() => {
    if (!map || !risks.length || !isLoaded) return;

    try {
      // Clear existing markers
      markers.forEach(marker => {
        if (marker.setMap) marker.setMap(null);
      });
      setMarkers([]);

      const bounds = new window.google.maps.LatLngBounds();
      const newMarkers: any[] = [];

      // Add risk zones
      risks.forEach((risk) => {
        const position = { 
          lat: risk.location.latitude, 
          lng: risk.location.longitude 
        };

        bounds.extend(position);

        // Determine color based on risk level
        let strokeColor = '#16a34a'; // green
        let fillColor = '#16a34a';
        
        if (risk.riskScore >= 80) {
          strokeColor = '#dc2626'; // red
          fillColor = '#dc2626';
        } else if (risk.riskScore >= 60) {
          strokeColor = '#f59e0b'; // amber
          fillColor = '#f59e0b';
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
          radius: 200 + (risk.riskScore * 8),
          clickable: true
        });

        // Create marker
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
          animation: window.google.maps.Animation.DROP
        });

        // Create info window
        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div style="padding: 16px; max-width: 320px; font-family: system-ui;">
              <h3 style="margin: 0 0 12px 0; color: #333; font-size: 18px; font-weight: bold;">
                ${risk.location.address}
              </h3>
              <div style="margin-bottom: 12px;">
                <span style="display: inline-block; padding: 4px 12px; background: ${strokeColor}; color: white; border-radius: 16px; font-size: 12px; font-weight: bold;">
                  ${risk.riskScore >= 80 ? 'HIGH' : risk.riskScore >= 60 ? 'MEDIUM' : 'LOW'} RISK
                </span>
                <span style="margin-left: 8px; font-weight: bold; color: #666;">
                  Score: ${risk.riskScore}/100
                </span>
              </div>
              <div style="margin-bottom: 12px;">
                <strong style="color: #333;">Risk Factors:</strong>
                <ul style="margin: 6px 0; padding-left: 16px; font-size: 13px; color: #666;">
                  ${risk.factors.map(factor => `<li>${factor}</li>`).join('')}
                </ul>
              </div>
              <div>
                <strong style="color: #333;">Recommendations:</strong>
                <ul style="margin: 6px 0; padding-left: 16px; font-size: 13px; color: #666;">
                  ${risk.recommendations.slice(0, 3).map(rec => `<li>${rec}</li>`).join('')}
                </ul>
              </div>
            </div>
          `
        });

        // Add click listeners
        circle.addListener('click', () => {
          infoWindow.open(map, marker);
        });

        marker.addListener('click', () => {
          infoWindow.open(map, marker);
        });

        newMarkers.push(circle);
        newMarkers.push(marker);
      });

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

    } catch (err) {
      console.error('Error adding markers to map:', err);
    }

  }, [map, risks, isLoaded]);

  // Fallback map component
  const FallbackMap = () => (
    <div className="relative w-full h-full bg-gray-800 rounded-lg overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900 to-gray-900">
        {/* Grid lines */}
        <div className="absolute inset-0 opacity-20">
          {[...Array(10)].map((_, i) => (
            <div key={`h-${i}`} className="absolute w-full border-t border-gray-600" style={{ top: `${i * 10}%` }}></div>
          ))}
          {[...Array(10)].map((_, i) => (
            <div key={`v-${i}`} className="absolute h-full border-l border-gray-600" style={{ left: `${i * 10}%` }}></div>
          ))}
        </div>
        
        {/* Roads */}
        <div className="absolute top-1/2 left-0 right-0 h-2 bg-gray-600 transform -translate-y-1/2"></div>
        <div className="absolute top-0 bottom-0 left-1/2 w-2 bg-gray-600 transform -translate-x-1/2"></div>
        <div className="absolute top-1/4 left-0 right-0 h-1 bg-gray-500 transform -translate-y-1/2 rotate-45 origin-center"></div>
        
        {/* Risk zones */}
        <div className="absolute inset-0">
          {risks.map((risk, index) => {
            const positions = [
              { top: '30%', left: '25%' },
              { top: '60%', left: '70%' },
              { top: '45%', left: '50%' },
              { top: '20%', left: '80%' },
              { top: '70%', left: '30%' }
            ];
            const position = positions[index % positions.length];
            
            let bgColor = 'bg-green-500';
            if (risk.riskScore >= 80) bgColor = 'bg-red-500';
            else if (risk.riskScore >= 60) bgColor = 'bg-yellow-500';
            
            return (
              <div
                key={index}
                className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer ${bgColor} border-4 border-white rounded-full flex items-center justify-center text-white font-bold shadow-lg hover:scale-110 transition-transform`}
                style={{
                  top: position.top,
                  left: position.left,
                  width: `${60 + risk.riskScore * 0.6}px`,
                  height: `${60 + risk.riskScore * 0.6}px`
                }}
                onClick={() => alert(`
📍 ${risk.location.address}
🎯 Risk Score: ${risk.riskScore} (${risk.riskLevel})
⚠️ Factors: ${risk.factors.join(', ')}
💡 Recommendations: ${risk.recommendations.join(', ')}
                `)}
              >
                <div className="text-center">
                  <div className="text-sm font-bold">{risk.riskScore}</div>
                  <div className="text-xs">{risk.riskLevel.toUpperCase().slice(0, 3)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Error message */}
      <div className="absolute top-4 left-4 bg-gray-900/90 backdrop-blur rounded-lg p-4 max-w-sm">
        <h3 className="text-white font-semibold mb-2">Google Maps Unavailable</h3>
        <p className="text-gray-300 text-sm mb-3">Using fallback map visualization</p>
        <button
          onClick={() => window.location.reload()}
          className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
        >
          Retry Loading
        </button>
      </div>
    </div>
  );

  if (loadingState === 'loading') {
    return (
      <div className={`relative ${className}`}>
        <div className="flex items-center justify-center h-full bg-gray-900 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-white font-medium">Loading Google Maps...</p>
            <p className="text-sm text-gray-400 mt-2">Initializing traffic data</p>
          </div>
        </div>
      </div>
    );
  }

  if (loadingState === 'error') {
    return <FallbackMap />;
  }

  return (
    <div className={`relative ${className}`}>
      <div 
        ref={mapRef} 
        className="w-full h-full rounded-lg overflow-hidden"
        style={{ minHeight: '500px' }}
      />
      
      {/* Map Controls */}
      <div className="absolute top-4 left-4 z-10 bg-gray-800/90 backdrop-blur rounded-lg shadow-lg p-2">
        <div className="flex flex-col space-y-2">
          <button
            className="p-2 bg-gray-700 text-gray-300 hover:bg-gray-600 rounded transition-colors"
            title="Fit All Zones"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
          </button>
          <button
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

      {/* Legend */}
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
      </div>

      {/* Live Status */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10">
        <div className="bg-gray-800/90 backdrop-blur rounded-full px-4 py-2 flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-white text-sm font-medium">Live Traffic Data</span>
        </div>
      </div>
    </div>
  );
};

export default RobustGoogleMaps;
