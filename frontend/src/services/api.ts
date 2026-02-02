import axios from 'axios';
import { TrafficViolation, TrafficRisk, TrafficAnalytics, AIInsight } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Traffic Violations
export const getViolations = async (filters?: any): Promise<TrafficViolation[]> => {
  const response = await api.get('/violations', { params: filters });
  return response.data;
};

export const getViolation = async (id: string): Promise<TrafficViolation> => {
  const response = await api.get(`/violations/${id}`);
  return response.data;
};

export const createViolation = async (violation: Partial<TrafficViolation>): Promise<TrafficViolation> => {
  const response = await api.post('/violations', violation);
  return response.data;
};

export const updateViolation = async (id: string, violation: Partial<TrafficViolation>): Promise<TrafficViolation> => {
  const response = await api.put(`/violations/${id}`, violation);
  return response.data;
};

// Traffic Risks
export const getRisks = async (filters?: any): Promise<TrafficRisk[]> => {
  const response = await api.get('/risks', { params: filters });
  return response.data;
};

export const analyzeRisk = async (location: { latitude: number; longitude: number }): Promise<TrafficRisk> => {
  const response = await api.post('/risks/analyze', location);
  return response.data;
};

// Analytics
export const getAnalytics = async (timeRange?: string): Promise<TrafficAnalytics> => {
  const response = await api.get('/analytics', { params: { timeRange } });
  return response.data;
};

// AI Insights
export const getInsights = async (): Promise<AIInsight[]> => {
  const response = await api.get('/insights');
  return response.data;
};

export const generateInsight = async (query: string): Promise<AIInsight> => {
  const response = await api.post('/insights/generate', { query });
  return response.data;
};

export default api;
