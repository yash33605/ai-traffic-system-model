import React, { useState, useEffect, useRef } from 'react';
import { Search, X, MapPin, Clock, TrendingUp } from 'lucide-react';
import { indianCities, indiaTrafficRisks, indiaTrafficIncidents } from '../data/indiaTrafficData';

interface SearchBarProps {
  onSearch: (query: string, filters: SearchFilters) => void;
  onLocationSelect?: (location: LocationResult) => void;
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
}

interface SearchSuggestion {
  id: string;
  text: string;
  type: 'location' | 'risk' | 'incident' | 'recent';
  data?: any;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, onLocationSelect, className = '' }) => {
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
  const searchRef = useRef<HTMLDivElement>(null);

  // Sample locations for search - Indian cities
  const sampleLocations: LocationResult[] = [
    { id: '1', name: 'Mumbai - Sion Circle', address: 'Sion, Mumbai, Maharashtra', lat: 19.0450, lng: 72.8467, type: 'intersection' },
    { id: '2', name: 'Delhi - ITO Crossing', address: 'ITO, Delhi, Delhi NCR', lat: 28.6314, lng: 77.2445, type: 'intersection' },
    { id: '3', name: 'Bangalore - Silk Board', address: 'Silk Board Junction, Bangalore, Karnataka', lat: 12.9141, lng: 77.6093, type: 'intersection' },
    { id: '4', name: 'Chennai - T Nagar', address: 'T Nagar, Chennai, Tamil Nadu', lat: 13.0413, lng: 80.2339, type: 'area' },
    { id: '5', name: 'Kolkata - Esplanade', address: 'Esplanade, Kolkata, West Bengal', lat: 22.5697, lng: 88.3528, type: 'area' },
    { id: '6', name: 'Hyderabad - Hitec City', address: 'Hitec City, Hyderabad, Telangana', lat: 17.4486, lng: 78.3908, type: 'area' },
    { id: '7', name: 'Pune - Hinjewadi', address: 'Hinjewadi, Pune, Maharashtra', lat: 18.5883, lng: 73.7369, type: 'area' },
    { id: '8', name: 'Ahmedabad - SG Highway', address: 'SG Highway, Ahmedabad, Gujarat', lat: 23.0773, lng: 72.5144, type: 'street' },
    { id: '9', name: 'Mumbai - Bandra-Worli Sea Link', address: 'Bandra-Worli Sea Link, Mumbai', lat: 19.0500, lng: 72.8200, type: 'landmark' },
    { id: '10', name: 'Delhi - Dhaula Kuan', address: 'Dhaula Kuan, Delhi', lat: 28.6034, lng: 77.1648, type: 'intersection' },
    { id: '11', name: 'Bangalore - Marathahalli', address: 'Marathahalli, Bangalore', lat: 12.9591, lng: 77.6992, type: 'area' },
    { id: '12', name: 'Chennai - Marina Beach', address: 'Marina Beach, Chennai', lat: 13.0475, lng: 80.2894, type: 'landmark' },
  ];

  // Sample risks and incidents for search - Indian data
  const sampleRisks = [
    { id: '1', location: 'Sion Circle, Mumbai', riskScore: 92, type: 'risk' },
    { id: '2', location: 'ITO Crossing, Delhi', riskScore: 88, type: 'risk' },
    { id: '3', location: 'Silk Board Junction, Bangalore', riskScore: 90, type: 'risk' },
    { id: '4', location: 'T Nagar, Chennai', riskScore: 86, type: 'risk' },
    { id: '5', location: 'Esplanade, Kolkata', riskScore: 84, type: 'risk' },
  ];

  const sampleIncidents = [
    { id: '1', location: 'Western Express Highway, Mumbai', type: 'accident', severity: 'high' },
    { id: '2', location: 'NH-44, Gurgaon Border, Delhi', type: 'congestion', severity: 'high' },
    { id: '3', location: 'Outer Ring Road, Marathahalli, Bangalore', type: 'pothole', severity: 'medium' },
    { id: '4', location: 'GST Road, Tambaram, Chennai', type: 'construction', severity: 'medium' },
    { id: '5', location: 'Hitec City Junction, Hyderabad', type: 'congestion', severity: 'high' },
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
    if (query.length < 2) {
      setSuggestions([]);
      return;
    }

    const newSuggestions: SearchSuggestion[] = [];
    const lowerQuery = query.toLowerCase();

    // Location suggestions
    sampleLocations.forEach(location => {
      if (location.name.toLowerCase().includes(lowerQuery) || 
          location.address.toLowerCase().includes(lowerQuery)) {
        newSuggestions.push({
          id: `loc-${location.id}`,
          text: location.name,
          type: 'location',
          data: location
        });
      }
    });

    // Risk suggestions
    sampleRisks.forEach(risk => {
      if (risk.location.toLowerCase().includes(lowerQuery)) {
        newSuggestions.push({
          id: `risk-${risk.id}`,
          text: `Risk Zone: ${risk.location}`,
          type: 'risk',
          data: risk
        });
      }
    });

    // Incident suggestions
    sampleIncidents.forEach(incident => {
      if (incident.location.toLowerCase().includes(lowerQuery)) {
        newSuggestions.push({
          id: `inc-${incident.id}`,
          text: `${incident.type.charAt(0).toUpperCase() + incident.type.slice(1)}: ${incident.location}`,
          type: 'incident',
          data: incident
        });
      }
    });

    // Recent searches
    recentSearches.forEach(search => {
      if (search.toLowerCase().includes(lowerQuery)) {
        newSuggestions.push({
          id: `recent-${search}`,
          text: search,
          type: 'recent'
        });
      }
    });

    // Limit suggestions and sort by relevance
    setSuggestions(newSuggestions.slice(0, 8));
  }, [query, recentSearches]);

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
    if (suggestion.type === 'location' && suggestion.data) {
      setQuery(suggestion.text);
      onLocationSelect?.(suggestion.data);
    } else {
      setQuery(suggestion.text);
    }
    setShowSuggestions(false);
    performSearch();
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

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search locations, risks, incidents..."
            className="bg-gray-700 text-white pl-10 pr-20 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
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

      {/* Search Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute top-full mt-2 w-full bg-gray-800 rounded-lg shadow-lg border border-gray-700 z-50 max-h-64 overflow-y-auto">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion.id}
              onClick={() => handleSuggestionClick(suggestion)}
              className="w-full text-left px-4 py-3 hover:bg-gray-700 transition-colors flex items-center space-x-3 border-b border-gray-700 last:border-b-0"
            >
              {getSuggestionIcon(suggestion.type)}
              <div className="flex-1">
                <p className="text-sm text-white">{suggestion.text}</p>
                {suggestion.type === 'location' && suggestion.data && (
                  <p className="text-xs text-gray-400">{suggestion.data.address}</p>
                )}
                {suggestion.type === 'risk' && suggestion.data && (
                  <p className="text-xs text-gray-400">Risk Score: {suggestion.data.riskScore}</p>
                )}
                {suggestion.type === 'incident' && suggestion.data && (
                  <p className="text-xs text-gray-400">Severity: {suggestion.data.severity}</p>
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

export default SearchBar;
