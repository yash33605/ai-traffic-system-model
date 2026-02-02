import React, { useState, useEffect, useRef } from 'react';
import { Search, X, MapPin, Clock, TrendingUp, Navigation } from 'lucide-react';
import { indianCities, indiaTrafficRisks, indiaTrafficIncidents } from '../data/indiaTrafficData';

interface IntegratedSearchMapProps {
  onLocationSelect: (location: LocationResult) => void;
  onSearch: (query: string, filters: SearchFilters) => void;
  liveData?: any[];
  zones?: any[];
  className?: string;
}

interface SearchFilters {
  type: 'all' | 'risks' | 'incidents' | 'locations';
  severity: 'all' | 'high' | 'medium' | 'low';
  timeRange: 'all' | 'today' | 'week' | 'month';
}

interface LocationResult {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  type: 'intersection' | 'street' | 'area' | 'landmark';
  city?: string;
  state?: string;
}

interface SearchSuggestion {
  id: string;
  text: string;
  type: 'location' | 'risk' | 'incident' | 'recent' | 'city' | 'zone';
  data?: any;
  lat?: number;
  lng?: number;
}

const IntegratedSearchMap: React.FC<IntegratedSearchMapProps> = ({ onLocationSelect, onSearch, liveData = [], zones = [], className = '' }) => {
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [filters, setFilters] = useState<SearchFilters>({
    type: 'all',
    severity: 'all',
    timeRange: 'all'
  });
  const [showFilters, setShowFilters] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchHistory, setSearchHistory] = useState<LocationResult[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  // Enhanced locations with city mapping
  const cityLocationMap: { [key: string]: LocationResult } = {
    'mumbai': {
      id: 'mumbai-main',
      name: 'Mumbai',
      address: 'Mumbai, Maharashtra, India',
      lat: 19.0760,
      lng: 72.8777,
      type: 'area',
      city: 'Mumbai',
      state: 'Maharashtra'
    },
    'delhi': {
      id: 'delhi-main',
      name: 'Delhi',
      address: 'Delhi NCR, India',
      lat: 28.7041,
      lng: 77.1025,
      type: 'area',
      city: 'Delhi',
      state: 'Delhi NCR'
    },
    'bangalore': {
      id: 'bangalore-main',
      name: 'Bangalore',
      address: 'Bangalore, Karnataka, India',
      lat: 12.9716,
      lng: 77.5946,
      type: 'area',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    'bengaluru': {
      id: 'bangalore-main',
      name: 'Bangalore',
      address: 'Bangalore, Karnataka, India',
      lat: 12.9716,
      lng: 77.5946,
      type: 'area',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    'chennai': {
      id: 'chennai-main',
      name: 'Chennai',
      address: 'Chennai, Tamil Nadu, India',
      lat: 13.0827,
      lng: 80.2707,
      type: 'area',
      city: 'Chennai',
      state: 'Tamil Nadu'
    },
    'kolkata': {
      id: 'kolkata-main',
      name: 'Kolkata',
      address: 'Kolkata, West Bengal, India',
      lat: 22.5726,
      lng: 88.3639,
      type: 'area',
      city: 'Kolkata',
      state: 'West Bengal'
    },
    'hyderabad': {
      id: 'hyderabad-main',
      name: 'Hyderabad',
      address: 'Hyderabad, Telangana, India',
      lat: 17.3850,
      lng: 78.4867,
      type: 'area',
      city: 'Hyderabad',
      state: 'Telangana'
    },
    'pune': {
      id: 'pune-main',
      name: 'Pune',
      address: 'Pune, Maharashtra, India',
      lat: 18.5204,
      lng: 73.8567,
      type: 'area',
      city: 'Pune',
      state: 'Maharashtra'
    },
    'ahmedabad': {
      id: 'ahmedabad-main',
      name: 'Ahmedabad',
      address: 'Ahmedabad, Gujarat, India',
      lat: 23.0225,
      lng: 72.5714,
      type: 'area',
      city: 'Ahmedabad',
      state: 'Gujarat'
    }
  };

  // Detailed locations for search
  const detailedLocations: LocationResult[] = [
    { id: '1', name: 'Mumbai - Sion Circle', address: 'Sion, Mumbai, Maharashtra', lat: 19.0450, lng: 72.8467, type: 'intersection', city: 'Mumbai', state: 'Maharashtra' },
    { id: '2', name: 'Delhi - ITO Crossing', address: 'ITO, Delhi, Delhi NCR', lat: 28.6314, lng: 77.2445, type: 'intersection', city: 'Delhi', state: 'Delhi NCR' },
    { id: '3', name: 'Bangalore - Silk Board', address: 'Silk Board Junction, Bangalore, Karnataka', lat: 12.9141, lng: 77.6093, type: 'intersection', city: 'Bangalore', state: 'Karnataka' },
    { id: '4', name: 'Chennai - T Nagar', address: 'T Nagar, Chennai, Tamil Nadu', lat: 13.0413, lng: 80.2339, type: 'area', city: 'Chennai', state: 'Tamil Nadu' },
    { id: '5', name: 'Kolkata - Esplanade', address: 'Esplanade, Kolkata, West Bengal', lat: 22.5697, lng: 88.3528, type: 'area', city: 'Kolkata', state: 'West Bengal' },
    { id: '6', name: 'Hyderabad - Hitec City', address: 'Hitec City, Hyderabad, Telangana', lat: 17.4486, lng: 78.3908, type: 'area', city: 'Hyderabad', state: 'Telangana' },
    { id: '7', name: 'Pune - Hinjewadi', address: 'Hinjewadi, Pune, Maharashtra', lat: 18.5883, lng: 73.7369, type: 'area', city: 'Pune', state: 'Maharashtra' },
    { id: '8', name: 'Ahmedabad - SG Highway', address: 'SG Highway, Ahmedabad, Gujarat', lat: 23.0773, lng: 72.5144, type: 'street', city: 'Ahmedabad', state: 'Gujarat' },
    { id: '9', name: 'Mumbai - Bandra-Worli Sea Link', address: 'Bandra-Worli Sea Link, Mumbai', lat: 19.0500, lng: 72.8200, type: 'landmark', city: 'Mumbai', state: 'Maharashtra' },
    { id: '10', name: 'Delhi - Dhaula Kuan', address: 'Dhaula Kuan, Delhi', lat: 28.6034, lng: 77.1648, type: 'intersection', city: 'Delhi', state: 'Delhi NCR' },
    { id: '11', name: 'Bangalore - Marathahalli', address: 'Marathahalli, Bangalore', lat: 12.9591, lng: 77.6992, type: 'area', city: 'Bangalore', state: 'Karnataka' },
    { id: '12', name: 'Chennai - Marina Beach', address: 'Marina Beach, Chennai', lat: 13.0475, lng: 80.2894, type: 'landmark', city: 'Chennai', state: 'Tamil Nadu' },
  ];

  // Sample risks and incidents for search
  const sampleRisks = [
    { id: '1', location: 'Sion Circle, Mumbai', riskScore: 92, type: 'risk', lat: 19.0450, lng: 72.8467 },
    { id: '2', location: 'ITO Crossing, Delhi', riskScore: 88, type: 'risk', lat: 28.6314, lng: 77.2445 },
    { id: '3', location: 'Silk Board Junction, Bangalore', riskScore: 90, type: 'risk', lat: 12.9141, lng: 77.6093 },
    { id: '4', location: 'T Nagar, Chennai', riskScore: 86, type: 'risk', lat: 13.0413, lng: 80.2339 },
    { id: '5', location: 'Esplanade, Kolkata', riskScore: 84, type: 'risk', lat: 22.5697, lng: 88.3528 },
  ];

  const sampleIncidents = [
    { id: '1', location: 'Western Express Highway, Mumbai', type: 'accident', severity: 'high', lat: 19.1193, lng: 72.8464 },
    { id: '2', location: 'NH-44, Gurgaon Border, Delhi', type: 'congestion', severity: 'high', lat: 28.4595, lng: 77.0266 },
    { id: '3', location: 'Outer Ring Road, Marathahalli, Bangalore', type: 'pothole', severity: 'medium', lat: 12.9591, lng: 77.6992 },
    { id: '4', location: 'GST Road, Tambaram, Chennai', type: 'construction', severity: 'medium', lat: 12.9251, lng: 80.1225 },
    { id: '5', location: 'Hitec City Junction, Hyderabad', type: 'congestion', severity: 'high', lat: 17.4486, lng: 78.3908 },
  ];

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('trafficRecentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  // Generate suggestions based on query
  useEffect(() => {
    const safeQuery = typeof query === "string" ? query : "";
    if (safeQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    const newSuggestions: SearchSuggestion[] = [];
    const lowerQuery = safeQuery.toLowerCase();

    // City-level search (highest priority)
    Object.keys(cityLocationMap).forEach(city => {
      if (city.includes(lowerQuery)) {
        const location = cityLocationMap[city];
        newSuggestions.push({
          id: `city-${city}`,
          text: `🏙️ ${location.name} - Navigate to city`,
          type: 'city',
          data: location,
          lat: location.lat,
          lng: location.lng
        });
      }
    });

    // Live traffic violations from API
    const safeLiveData = Array.isArray(liveData) ? liveData : [];
    safeLiveData.forEach(violation => {
      const city = (typeof violation.location?.city === "string" ? violation.location?.city : "").toLowerCase().trim();
      const address = (typeof violation.location?.address === "string" ? violation.location?.address : "").toLowerCase().trim();
      
      if (city.includes(lowerQuery.trim()) || address.includes(lowerQuery.trim())) {
        newSuggestions.push({
          id: `live-${violation.id}`,
          text: `🚗 ${violation.violationType}: ${violation.location?.address}`,
          type: 'incident',
          data: violation,
          lat: violation.location?.latitude,
          lng: violation.location?.longitude
        });
      }
    });

    // Zones filtering with safe pattern
    const safeZones = Array.isArray(zones) ? zones : [];
    const filteredZones = safeZones.filter(z =>
      (typeof z.location === "string" ? z.location : "")
        .toLowerCase()
        .includes(
          typeof query === "string" ? query.toLowerCase() : ""
        )
    );

    filteredZones.forEach((zone: any) => {
      newSuggestions.push({
        id: `zone-${zone.id}`,
        text: `📍 ${zone.location}`,
        type: 'zone',
        data: zone,
        lat: zone.lat,
        lng: zone.lng
      });
    });

    // Detailed location suggestions
    const safeDetailedLocations = Array.isArray(detailedLocations) ? detailedLocations : [];
    safeDetailedLocations.forEach(location => {
      if ((typeof location.name === "string" ? location.name : "").toLowerCase().trim().includes(lowerQuery.trim()) || 
          (typeof location.address === "string" ? location.address : "").toLowerCase().trim().includes(lowerQuery.trim())) {
        newSuggestions.push({
          id: `loc-${location.id}`,
          text: `📍 ${location.name}`,
          type: 'location',
          data: location,
          lat: location.lat,
          lng: location.lng
        });
      }
    });

    // Risk suggestions
    sampleRisks.forEach(risk => {
      if ((typeof risk.location === "string" ? risk.location : "").toLowerCase().trim().includes(lowerQuery.trim())) {
        newSuggestions.push({
          id: `risk-${risk.id}`,
          text: `⚠️ Risk Zone: ${risk.location}`,
          type: 'risk',
          data: risk,
          lat: risk.lat,
          lng: risk.lng
        });
      }
    });

    // Incident suggestions
    sampleIncidents.forEach(incident => {
      if ((typeof incident.location === "string" ? incident.location : "").toLowerCase().trim().includes(lowerQuery.trim())) {
        newSuggestions.push({
          id: `inc-${incident.id}`,
          text: `🚗 ${incident.type.charAt(0).toUpperCase() + incident.type.slice(1)}: ${incident.location}`,
          type: 'incident',
          data: incident,
          lat: incident.lat,
          lng: incident.lng
        });
      }
    });

    // Recent searches
    const safeRecentSearches = Array.isArray(recentSearches) ? recentSearches : [];
    safeRecentSearches.forEach(search => {
      if ((typeof search === "string" ? search : "").toLowerCase().trim().includes(lowerQuery.trim())) {
        newSuggestions.push({
          id: `recent-${search}`,
          text: `🕐 ${search}`,
          type: 'recent'
        });
      }
    });

    // Sort suggestions: cities first, then live violations, then locations, then zones, then risks/incidents, then recent
    newSuggestions.sort((a, b) => {
      const priority = { city: 0, incident: 1, location: 2, zone: 3, risk: 4, recent: 5 };
      return (priority[a.type] || 99) - (priority[b.type] || 99);
    });

    setSuggestions(newSuggestions.slice(0, 10));
  }, [query, recentSearches, liveData]);

  // Handle click outside to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch();
  };

  const performSearch = () => {
    if (!query.trim()) return;

    setIsSearching(true);
    
    // Check if it's a city search first
    const lowerQuery = query.toLowerCase();
    const cityLocation = cityLocationMap[lowerQuery];
    
    if (cityLocation) {
      // Direct city navigation
      navigateToLocation(cityLocation);
    } else {
      // Try to find exact match in detailed locations
      const exactMatch = detailedLocations.find(loc => 
        loc.name.toLowerCase() === lowerQuery || 
        loc.address.toLowerCase() === lowerQuery
      );
      
      if (exactMatch) {
        navigateToLocation(exactMatch);
      } else {
        // General search
        executeGeneralSearch();
      }
    }
  };

  const navigateToLocation = (location: LocationResult) => {
    console.log('Navigating to location:', location);
    
    // Add to search history
    setSearchHistory(prev => [location, ...prev.filter(l => l.id !== location.id)].slice(0, 5));
    
    // Add to recent searches
    const newRecentSearches = [location.name, ...recentSearches.filter(s => s !== location.name)].slice(0, 5);
    setRecentSearches(newRecentSearches);
    localStorage.setItem('trafficRecentSearches', JSON.stringify(newRecentSearches));
    
    // Navigate map to location
    onLocationSelect(location);
    
    // Add navigation notification
    const navigationNotification = {
      id: Date.now().toString(),
      type: 'info' as const,
      title: 'Map Navigated',
      message: `Navigated to ${location.name}`,
      time: 'Just now',
      read: false
    };
    
    // Clear suggestions and search
    setSuggestions([]);
    setShowSuggestions(false);
    setIsSearching(false);
    
    // Show success feedback
    setQuery(location.name);
  };

  const executeGeneralSearch = () => {
    // Add to recent searches
    const newRecentSearches = [query, ...recentSearches.filter(s => s !== query)].slice(0, 5);
    setRecentSearches(newRecentSearches);
    localStorage.setItem('trafficRecentSearches', JSON.stringify(newRecentSearches));

    // Call search callback
    onSearch(query, filters);

    // Clear suggestions
    setShowSuggestions(false);

    // Simulate search completion
    setTimeout(() => setIsSearching(false), 1000);
  };

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    if (suggestion.lat && suggestion.lng && suggestion.data) {
      // Navigate to location
      navigateToLocation(suggestion.data as LocationResult);
    } else {
      // General search
      setQuery(suggestion.text);
      setShowSuggestions(false);
      executeGeneralSearch();
    }
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleFilterChange = (key: keyof SearchFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'city':
        return <span className="text-lg">🏙️</span>;
      case 'location':
        return <MapPin className="w-4 h-4 text-blue-500" />;
      case 'risk':
        return <TrendingUp className="w-4 h-4 text-red-500" />;
      case 'incident':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'recent':
        return <Clock className="w-4 h-4 text-gray-500" />;
      default:
        return <Search className="w-4 h-4 text-gray-500" />;
    }
  };

  // Quick city buttons
  const quickCities = [
    { name: 'Mumbai', key: 'mumbai' },
    { name: 'Delhi', key: 'delhi' },
    { name: 'Bangalore', key: 'bangalore' },
    { name: 'Chennai', key: 'chennai' },
    { name: 'Kolkata', key: 'kolkata' },
    { name: 'Hyderabad', key: 'hyderabad' }
  ];

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search cities, locations, risks... (e.g., Delhi, Mumbai, Sion)"
            className="bg-gray-700 text-white pl-10 pr-20 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-80 text-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            disabled={isSearching}
          />
          <div className="absolute right-2 flex items-center space-x-1">
            {query && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="p-1 text-gray-400 hover:text-white transition-colors"
              title="Search Filters"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </button>
          </div>
        </div>

        {isSearching && (
          <div className="absolute right-12 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
          </div>
        )}
      </form>

      {/* Quick City Navigation */}
      {!query && !showSuggestions && (
        <div className="absolute top-full mt-2 w-full bg-gray-800 rounded-lg shadow-lg border border-gray-700 z-50 p-3">
          <p className="text-xs text-gray-400 mb-2">Quick Navigation:</p>
          <div className="grid grid-cols-3 gap-2">
            {quickCities.map((city) => (
              <button
                key={city.key}
                onClick={() => {
                  const location = cityLocationMap[city.key];
                  if (location) {
                    navigateToLocation(location);
                  }
                }}
                className="px-3 py-2 bg-gray-700 text-gray-300 hover:bg-blue-600 hover:text-white rounded text-xs font-medium transition-colors flex items-center justify-center space-x-1"
              >
                <Navigation className="w-3 h-3" />
                <span>{city.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search Suggestions Dropdown */}
      {showSuggestions && Array.isArray(suggestions) && suggestions.length > 0 && (
        <div className="absolute top-full mt-2 w-full bg-gray-800 rounded-lg shadow-lg border border-gray-700 z-50 max-h-80 overflow-y-auto">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.id}
              onClick={() => handleSuggestionClick(suggestion)}
              className="w-full text-left px-4 py-3 hover:bg-gray-700 transition-colors flex items-start space-x-3 border-b border-gray-700 last:border-b-0"
            >
              <div className="mt-1">
                {getSuggestionIcon(suggestion.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{suggestion.text}</p>
                {suggestion.type === 'location' && suggestion.data && (
                  <p className="text-xs text-gray-400 truncate">{suggestion.data.address}</p>
                )}
                {suggestion.type === 'risk' && suggestion.data && (
                  <p className="text-xs text-gray-400">Risk Score: {suggestion.data.riskScore}</p>
                )}
                {suggestion.type === 'incident' && suggestion.data && (
                  <p className="text-xs text-gray-400">Severity: {suggestion.data.severity}</p>
                )}
                {suggestion.type === 'city' && (
                  <p className="text-xs text-green-400">🗺️ Click to navigate map</p>
                )}
                {suggestion.type === 'recent' && (
                  <p className="text-xs text-gray-400">Recent search</p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Search Filters Panel */}
      {showFilters && (
        <div className="absolute top-full mt-2 w-80 bg-gray-800 rounded-lg shadow-lg border border-gray-700 z-50 p-4">
          <h3 className="text-white font-semibold mb-4">Search Filters</h3>
          
          <div className="space-y-4">
            {/* Type Filter */}
            <div>
              <label className="text-sm text-gray-300 mb-2 block">Search Type</label>
              <div className="grid grid-cols-2 gap-2">
                {['all', 'risks', 'incidents', 'locations'].map((type) => (
                  <button
                    key={type}
                    onClick={() => handleFilterChange('type', type)}
                    className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                      filters.type === type 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Severity Filter */}
            <div>
              <label className="text-sm text-gray-300 mb-2 block">Severity</label>
              <div className="grid grid-cols-2 gap-2">
                {['all', 'high', 'medium', 'low'].map((severity) => (
                  <button
                    key={severity}
                    onClick={() => handleFilterChange('severity', severity)}
                    className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                      filters.severity === severity 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {severity.charAt(0).toUpperCase() + severity.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Range Filter */}
            <div>
              <label className="text-sm text-gray-300 mb-2 block">Time Range</label>
              <div className="grid grid-cols-2 gap-2">
                {['all', 'today', 'week', 'month'].map((timeRange) => (
                  <button
                    key={timeRange}
                    onClick={() => handleFilterChange('timeRange', timeRange)}
                    className={`px-3 py-2 rounded text-xs font-medium transition-colors ${
                      filters.timeRange === timeRange 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {timeRange.charAt(0).toUpperCase() + timeRange.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Apply Filters Button */}
            <div className="flex space-x-2 pt-2">
              <button
                onClick={() => {
                  performSearch();
                  setShowFilters(false);
                }}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
              >
                Apply Filters
              </button>
              <button
                onClick={() => setFilters({ type: 'all', severity: 'all', timeRange: 'all' })}
                className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg hover:bg-gray-600 transition-colors text-sm font-medium"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IntegratedSearchMap;
