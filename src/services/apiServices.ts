// src/services/apiService.ts

import axios from 'axios';
import { Member, VpnTunnel, SecurityPolicy, FlowRule, AuditLog, User } from '../types/models';

// Configurez l'URL de base de votre API backend.
// Assurez-vous que le port correspond à celui de votre serveur Flask.
const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:5000', // URL de base pour les routes /api et /auth
});

// Intercepteur pour ajouter le token JWT à chaque requête authentifiée
apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    // Les endpoints protégés attendent un header 'Authorization' de type 'Bearer'
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

// --- Services d'Authentification (/auth) ---

export const login = async (credentials: any) => {
  const response = await apiClient.post('/auth/login', credentials);
  if (response.data.access_token) {
    localStorage.setItem('accessToken', response.data.access_token);
  }
  return response.data;
};

export const register = (userData: any) => {
  return apiClient.post('/auth/register', userData);
};

export const logout = () => {
  localStorage.removeItem('accessToken');
};


// --- Services pour les Membres (/api/members) ---

export const getMembers = (): Promise<{ data: Member[] }> => {
  return apiClient.get('/api/members');
};

export const createMember = (memberData: Omit<Member, 'id'>): Promise<{ data: Member }> => {
  return apiClient.post('/api/members', memberData);
};

export const updateMember = (id: number, memberData: Partial<Member>): Promise<{ data: Member }> => {
  return apiClient.put(`/api/members/${id}`, memberData);
};

export const deleteMember = (id: number): Promise<{ data: { success: string } }> => {
  return apiClient.delete(`/api/members/${id}`);
};


// --- Services pour les Tunnels VPN (/api/tunnels) ---

export const getTunnels = (): Promise<{ data: VpnTunnel[] }> => {
  return apiClient.get('/api/tunnels');
};

export const createTunnel = (tunnelData: any): Promise<{ data: VpnTunnel }> => {
  return apiClient.post('/api/tunnels', tunnelData);
};

export const updateTunnel = (id: number, tunnelData: Partial<VpnTunnel>): Promise<{ data: VpnTunnel }> => {
  return apiClient.put(`/api/tunnels/${id}`, tunnelData);
};

export const deleteTunnel = (id: number): Promise<{ data: { success: string } }> => {
  return apiClient.delete(`/api/tunnels/${id}`);
};

export const updateTunnelStatus = (id: number, status: 'ACTIVE' | 'INACTIVE'): Promise<{ data: VpnTunnel }> => {
  return apiClient.put(`/api/tunnels/${id}/status`, { status });
};


// --- Services pour les Politiques de Sécurité (/api/policies) ---

export const getPolicies = (): Promise<{ data: SecurityPolicy[] }> => {
  return apiClient.get('/api/policies');
};

export const createPolicy = (policyData: { nom: string }): Promise<{ data: SecurityPolicy }> => {
  return apiClient.post('/api/policies', policyData);
};

export const addRuleToPolicy = (policyId: number, ruleData: Omit<FlowRule, 'id' | 'policy_id'>): Promise<{ data: FlowRule }> => {
  return apiClient.post(`/api/policies/${policyId}/rules`, ruleData);
};


// --- Services pour les Logs d'Audit (/api/audit-logs) ---

export const getAuditLogs = (): Promise<{ data: AuditLog[] }> => {
  return apiClient.get('/api/audit-logs');
};