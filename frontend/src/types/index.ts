export interface TrafficViolation {
  id: string;
  timestamp: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  violationType: 'speeding' | 'red_light' | 'illegal_parking' | 'wrong_way' | 'other';
  severity: 'low' | 'medium' | 'high';
  vehicleInfo: {
    licensePlate: string;
    vehicleType: 'car' | 'truck' | 'motorcycle' | 'bus';
    color: string;
    make?: string;
    model?: string;
  };
  evidence: {
    imageUrl?: string;
    videoUrl?: string;
    description: string;
  };
  fine: number;
  status: 'pending' | 'paid' | 'disputed' | 'resolved';
}

export interface TrafficRisk {
  id: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskScore: number;
  factors: string[];
  timeWindow: {
    start: string;
    end: string;
  };
  recommendations: string[];
}

export interface TrafficAnalytics {
  totalViolations: number;
  violationsByType: Record<string, number>;
  violationsByHour: Array<{ hour: number; count: number }>;
  violationsByDay: Array<{ day: string; count: number }>;
  highRiskAreas: Array<{
    location: string;
    riskScore: number;
    violationCount: number;
  }>;
  revenueGenerated: number;
  averageFine: number;
}

export interface AIInsight {
  id: string;
  type: 'pattern' | 'prediction' | 'recommendation';
  title: string;
  description: string;
  confidence: number;
  actionable: boolean;
  createdAt: string;
}
