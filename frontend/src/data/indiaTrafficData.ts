// India-specific traffic data
export interface IndiaTrafficRisk {
  id: string;
  location: {
    address: string;
    city: string;
    state: string;
    latitude: number;
    longitude: number;
  };
  riskScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  factors: string[];
  recommendations: string[];
  trafficVolume: 'low' | 'medium' | 'high' | 'severe';
  peakHours: string[];
}

export interface IndiaTrafficIncident {
  id: string;
  location: {
    address: string;
    city: string;
    state: string;
    latitude: number;
    longitude: number;
  };
  type: 'accident' | 'construction' | 'congestion' | 'closure' | 'pothole' | 'waterlogging';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  time: string;
  estimatedClearance?: string;
}

export interface IndiaCity {
  id: string;
  name: string;
  state: string;
  latitude: number;
  longitude: number;
  population: string;
  trafficDensity: 'low' | 'medium' | 'high' | 'severe';
  majorRoads: string[];
  knownProblemAreas: string[];
}

// Major Indian cities with traffic data
export const indianCities: IndiaCity[] = [
  {
    id: '1',
    name: 'Mumbai',
    state: 'Maharashtra',
    latitude: 19.0760,
    longitude: 72.8777,
    population: '20.4 million',
    trafficDensity: 'severe',
    majorRoads: ['Western Express Highway', 'Eastern Express Highway', 'Sion-Panvel Highway', 'Bandra-Worli Sea Link'],
    knownProblemAreas: ['Sion', 'Dadar', 'Andheri', 'Bandra', 'Ghatkopar']
  },
  {
    id: '2',
    name: 'Delhi',
    state: 'Delhi NCR',
    latitude: 28.7041,
    longitude: 77.1025,
    population: '32.9 million',
    trafficDensity: 'severe',
    majorRoads: ['Ring Road', 'Outer Ring Road', 'NH-44', 'NH-48', 'DND Flyway'],
    knownProblemAreas: ['ITO', 'Dhaula Kuan', 'AIIMS', 'Connaught Place', 'Gurgaon Border']
  },
  {
    id: '3',
    name: 'Bangalore',
    state: 'Karnataka',
    latitude: 12.9716,
    longitude: 77.5946,
    population: '12.3 million',
    trafficDensity: 'high',
    majorRoads: ['Outer Ring Road', 'Inner Ring Road', 'Hosur Road', 'Bellary Road'],
    knownProblemAreas: ['Silk Board', 'Marathahalli', 'Electronic City', 'Whitefield', 'MG Road']
  },
  {
    id: '4',
    name: 'Chennai',
    state: 'Tamil Nadu',
    latitude: 13.0827,
    longitude: 80.2707,
    population: '10.9 million',
    trafficDensity: 'high',
    majorRoads: ['GST Road', 'OMR', 'ECR', 'Poonamallee High Road'],
    knownProblemAreas: ['T Nagar', 'Anna Salai', 'Koyambedu', 'Guindy', 'Velachery']
  },
  {
    id: '5',
    name: 'Kolkata',
    state: 'West Bengal',
    latitude: 22.5726,
    longitude: 88.3639,
    population: '14.9 million',
    trafficDensity: 'high',
    majorRoads: ['EM Bypass', 'AJC Bose Road', 'VIP Road', 'NH-12'],
    knownProblemAreas: ['Esplanade', 'Shyambazar', 'Gariahat', 'Dumdum', 'Howrah Bridge']
  },
  {
    id: '6',
    name: 'Hyderabad',
    state: 'Telangana',
    latitude: 17.3850,
    longitude: 78.4867,
    population: '10.5 million',
    trafficDensity: 'high',
    majorRoads: ['Punjagutta', 'Hitec City', 'NH-44', 'PVNR Expressway'],
    knownProblemAreas: ['Punjagutta', 'LB Nagar', 'Kukatpally', 'Dilsukhnagar', 'Hitec City']
  },
  {
    id: '7',
    name: 'Pune',
    state: 'Maharashtra',
    latitude: 18.5204,
    longitude: 73.8567,
    population: '6.9 million',
    trafficDensity: 'medium',
    majorRoads: ['Mumbai-Pune Expressway', 'Pune-Satara Road', 'Katraj-Dehu Road Bypass'],
    knownProblemAreas: ['Swargate', 'Koregaon Park', 'Shivajinagar', 'Kalyani Nagar', 'Hinjewadi']
  },
  {
    id: '8',
    name: 'Ahmedabad',
    state: 'Gujarat',
    latitude: 23.0225,
    longitude: 72.5714,
    population: '8.6 million',
    trafficDensity: 'medium',
    majorRoads: ['SG Highway', 'NH-48', 'SP Ring Road', 'Ashram Road'],
    knownProblemAreas: ['SG Highway', 'C.G. Road', 'Paldi', 'Bodakdev', 'Vastrapur']
  }
];

// India-specific traffic risks
export const indiaTrafficRisks: IndiaTrafficRisk[] = [
  // Mumbai
  {
    id: 'mum-1',
    location: {
      address: 'Sion Circle, Sion',
      city: 'Mumbai',
      state: 'Maharashtra',
      latitude: 19.0450,
      longitude: 72.8467
    },
    riskScore: 92,
    riskLevel: 'critical',
    factors: ['Heavy traffic volume', 'Poor road conditions', 'Multiple junctions', 'Peak hour congestion'],
    recommendations: ['Implement traffic signal optimization', 'Add flyover', 'Increase traffic police presence'],
    trafficVolume: 'severe',
    peakHours: ['08:00-11:00', '17:00-20:00']
  },
  {
    id: 'mum-2',
    location: {
      address: 'Bandra-Worli Sea Link',
      city: 'Mumbai',
      state: 'Maharashtra',
      latitude: 19.0500,
      longitude: 72.8200
    },
    riskScore: 78,
    riskLevel: 'high',
    factors: ['High speed vehicles', 'Weather conditions', 'Toll plaza congestion'],
    recommendations: ['Install speed cameras', 'Weather monitoring system', 'Fast tag promotion'],
    trafficVolume: 'high',
    peakHours: ['08:00-10:00', '18:00-20:00']
  },
  // Delhi
  {
    id: 'del-1',
    location: {
      address: 'ITO Crossing, Delhi',
      city: 'Delhi',
      state: 'Delhi NCR',
      latitude: 28.6314,
      longitude: 77.2445
    },
    riskScore: 88,
    riskLevel: 'critical',
    factors: ['Multiple traffic signals', 'Government offices nearby', 'Bus stand', 'Metro station'],
    recommendations: ['Synchronize traffic signals', 'Dedicated bus lanes', 'Pedestrian overbridges'],
    trafficVolume: 'severe',
    peakHours: ['08:30-11:30', '17:30-19:30']
  },
  {
    id: 'del-2',
    location: {
      address: 'Dhaula Kuan, Delhi',
      city: 'Delhi',
      state: 'Delhi NCR',
      latitude: 28.6034,
      longitude: 77.1648
    },
    riskScore: 85,
    riskLevel: 'critical',
    factors: ['Airport traffic', 'Highway junction', 'Multiple flyovers', 'Heavy vehicle movement'],
    recommendations: ['Separate airport lane', 'Better signage', 'Traffic flow monitoring'],
    trafficVolume: 'severe',
    peakHours: ['06:00-09:00', '16:00-20:00']
  },
  // Bangalore
  {
    id: 'blr-1',
    location: {
      address: 'Silk Board Junction',
      city: 'Bangalore',
      state: 'Karnataka',
      latitude: 12.9141,
      longitude: 77.6093
    },
    riskScore: 90,
    riskLevel: 'critical',
    factors: ['IT corridor traffic', 'Multiple junctions', 'Metro construction', 'Peak hour overload'],
    recommendations: ['Grade separator', 'Intelligent traffic system', 'Staggered office timings'],
    trafficVolume: 'severe',
    peakHours: ['08:00-11:00', '17:00-20:00']
  },
  {
    id: 'blr-2',
    location: {
      address: 'Marathahalli Bridge',
      city: 'Bangalore',
      state: 'Karnataka',
      latitude: 12.9591,
      longitude: 77.6992
    },
    riskScore: 82,
    riskLevel: 'high',
    factors: ['IT companies', 'Shopping malls', 'Poor drainage', 'Narrow roads'],
    recommendations: ['Road widening', 'Underpass construction', 'Better drainage system'],
    trafficVolume: 'high',
    peakHours: ['09:00-12:00', '18:00-21:00']
  },
  // Chennai
  {
    id: 'chen-1',
    location: {
      address: 'T Nagar Ranganathan Street',
      city: 'Chennai',
      state: 'Tamil Nadu',
      latitude: 13.0413,
      longitude: 80.2339
    },
    riskScore: 86,
    riskLevel: 'critical',
    factors: ['Shopping area', 'Narrow streets', 'Parking issues', 'Pedestrian congestion'],
    recommendations: ['One-way traffic', 'Multi-level parking', 'Pedestrian zones'],
    trafficVolume: 'severe',
    peakHours: ['10:00-13:00', '17:00-21:00']
  },
  // Kolkata
  {
    id: 'kol-1',
    location: {
      address: 'Esplanade Crossing',
      city: 'Kolkata',
      state: 'West Bengal',
      latitude: 22.5697,
      longitude: 88.3528
    },
    riskScore: 84,
    riskLevel: 'critical',
    factors: ['Commercial hub', 'Multiple transport modes', 'Tram tracks', 'Heavy pedestrian movement'],
    recommendations: ['Integrated transport management', 'Dedicated lanes', 'Smart traffic signals'],
    trafficVolume: 'severe',
    peakHours: ['08:00-11:00', '17:00-20:00']
  },
  // Hyderabad
  {
    id: 'hyd-1',
    location: {
      address: 'Punjagutta Junction',
      city: 'Hyderabad',
      state: 'Telangana',
      latitude: 17.4165,
      longitude: 78.4523
    },
    riskScore: 79,
    riskLevel: 'high',
    factors: ['Multiple flyovers', 'IT corridor', 'Shopping areas', 'Metro construction'],
    recommendations: ['Flyover synchronization', 'Alternative routes', 'Real-time traffic updates'],
    trafficVolume: 'high',
    peakHours: ['09:00-12:00', '17:00-20:00']
  }
];

// India-specific traffic incidents
export const indiaTrafficIncidents: IndiaTrafficIncident[] = [
  // Mumbai incidents
  {
    id: 'inc-mum-1',
    location: {
      address: 'Western Express Highway, Andheri',
      city: 'Mumbai',
      state: 'Maharashtra',
      latitude: 19.1193,
      longitude: 72.8464
    },
    type: 'accident',
    severity: 'high',
    title: 'Multi-vehicle collision on WEH',
    description: '5 vehicles involved, 2 lanes blocked',
    time: '15 mins ago',
    estimatedClearance: '45 mins'
  },
  {
    id: 'inc-mum-2',
    location: {
      address: 'Sion-Panvel Highway',
      city: 'Mumbai',
      state: 'Maharashtra',
      latitude: 19.0500,
      longitude: 73.0500
    },
    type: 'construction',
    severity: 'medium',
    title: 'Metro construction work',
    description: 'Lane reduction due to metro work',
    time: '2 hours ago',
    estimatedClearance: '2 weeks'
  },
  {
    id: 'inc-mum-3',
    location: {
      address: 'Kurla West',
      city: 'Mumbai',
      state: 'Maharashtra',
      latitude: 19.0667,
      longitude: 72.8833
    },
    type: 'waterlogging',
    severity: 'high',
    title: 'Waterlogging after rain',
    description: 'Heavy waterlogging causing traffic jam',
    time: '30 mins ago',
    estimatedClearance: '2 hours'
  },
  // Delhi incidents
  {
    id: 'inc-del-1',
    location: {
      address: 'NH-44, Gurgaon Border',
      city: 'Delhi',
      state: 'Delhi NCR',
      latitude: 28.4595,
      longitude: 77.0266
    },
    type: 'congestion',
    severity: 'high',
    title: 'Severe traffic congestion',
    description: '15 km traffic jam due to volume',
    time: '10 mins ago',
    estimatedClearance: '1 hour'
  },
  {
    id: 'inc-del-2',
    location: {
      address: 'DND Flyway',
      city: 'Delhi',
      state: 'Delhi NCR',
      latitude: 28.5906,
      longitude: 77.2983
    },
    type: 'accident',
    severity: 'medium',
    title: 'Minor accident on flyway',
    description: '2 cars collided, 1 lane blocked',
    time: '45 mins ago',
    estimatedClearance: '30 mins'
  },
  // Bangalore incidents
  {
    id: 'inc-blr-1',
    location: {
      address: 'Outer Ring Road, Marathahalli',
      city: 'Bangalore',
      state: 'Karnataka',
      latitude: 12.9591,
      longitude: 77.6992
    },
    type: 'pothole',
    severity: 'medium',
    title: 'Large potholes on ORR',
    description: 'Multiple potholes causing slow traffic',
    time: '1 hour ago',
    estimatedClearance: '3 days'
  },
  {
    id: 'inc-blr-2',
    location: {
      address: 'Electronic City Flyover',
      city: 'Bangalore',
      state: 'Karnataka',
      latitude: 12.8399,
      longitude: 77.6770
    },
    type: 'congestion',
    severity: 'high',
    title: 'IT rush hour congestion',
    description: 'Heavy traffic from IT companies',
    time: '20 mins ago',
    estimatedClearance: '45 mins'
  },
  // Chennai incidents
  {
    id: 'inc-chen-1',
    location: {
      address: 'GST Road, Tambaram',
      city: 'Chennai',
      state: 'Tamil Nadu',
      latitude: 12.9251,
      longitude: 80.1225
    },
    type: 'construction',
    severity: 'medium',
    title: 'Road widening work',
    description: 'Chennai Metro construction ongoing',
    time: '3 hours ago',
    estimatedClearance: '1 month'
  },
  // Hyderabad incidents
  {
    id: 'inc-hyd-1',
    location: {
      address: 'Hitec City Junction',
      city: 'Hyderabad',
      state: 'Telangana',
      latitude: 17.4486,
      longitude: 78.3908
    },
    type: 'congestion',
    severity: 'high',
    title: 'IT corridor rush hour',
    description: 'Heavy traffic from IT companies',
    time: '25 mins ago',
    estimatedClearance: '1 hour'
  }
];

// India traffic analytics
export const indiaTrafficAnalytics = {
  totalCities: 8,
  totalRiskZones: 9,
  totalIncidents: 9,
  highRiskCities: ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata'],
  incidentsByType: {
    accident: 3,
    construction: 3,
    congestion: 3,
    waterlogging: 1,
    pothole: 1
  },
  incidentsByCity: {
    'Mumbai': 3,
    'Delhi': 2,
    'Bangalore': 2,
    'Chennai': 1,
    'Hyderabad': 1
  },
  riskDistribution: {
    critical: 5,
    high: 4,
    medium: 0,
    low: 0
  },
  peakTrafficHours: ['08:00-11:00', '17:00-20:00'],
  mostProblematicAreas: [
    'Sion Circle, Mumbai',
    'ITO Crossing, Delhi',
    'Silk Board Junction, Bangalore',
    'T Nagar, Chennai',
    'Esplanade, Kolkata'
  ]
};
