// src/services/apiServices.ts

import axios from 'axios';
import {
  Member,
  MemberStats,
  VpnTunnel,
  SecurityPolicy,
  FlowRule,
  AuditLog,
  User,
  Role,
  UserFormData,
  DashboardStats,     
  PaginatedResponse,  
  TopologyData,
  FlowStatsData, 
} from '../types/models';

const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:5000',
});

apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, error => {
  return Promise.reject(error);
});

// --- ✅ NOUVEAU: Service pour le Tableau de Bord ---
export const getDashboardStats = (): Promise<{ data: DashboardStats }> => {
  return apiClient.get('/api/dashboard/stats');
};

// --- ✅ NOUVEAU: Services pour le Contrôleur SDN ---
export const getSdnTopology = (): Promise<{ data: TopologyData }> => {
  return apiClient.get('/api/sdn/topology');
};

export const getSdnFlowStats = (): Promise<{ data: FlowStatsData }> => {
  return apiClient.get('/api/sdn/flow-stats');
};

// --- Services d'Authentification (/auth) ---
export const login = async (credentials: any) => {
  const response = await apiClient.post('/auth/login', credentials);
  if (response.data.access_token) {
    localStorage.setItem('accessToken', response.data.access_token);
  }
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('accessToken');
};

// --- Services pour le Profil Utilisateur (/api/profile) ---
export const getProfile = (): Promise<{ data: User }> => {
  return apiClient.get('/api/profile/');
};

export const updateProfile = (profileData: { firstName?: string; lastName?: string; email?: string; phone?: string }): Promise<{ data: User }> => {
    return apiClient.put('/api/profile/', profileData);
};

export const updatePreferences = (preferences: Record<string, any>): Promise<{ data: User }> => {
  return apiClient.put('/api/profile/preferences', preferences);
};

export const removeAvatar = (): Promise<{ data: { message: string } }> => {
  return apiClient.delete('/api/profile/avatar');
};

export const uploadAvatar = (formData: FormData): Promise<any> => {
  return apiClient.post('/api/profile/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};
export const updatePassword = (passwordData: { currentPassword: string; newPassword: string }): Promise<{ data: { message: string } }> => {
  return apiClient.put('/api/profile/password', passwordData);
};

// --- Services pour la Gestion des Utilisateurs (Admin) ---
export const createUser = (userData: UserFormData): Promise<{ data: User }> => {
  return apiClient.post('/api/users/', userData);
};

// ✅ MODIFIÉ: Ajout de la pagination
export const getUsers = (page = 1, perPage = 10): Promise<{ data: PaginatedResponse<User> }> => {
    return apiClient.get('/api/users/', { params: { page, per_page: perPage } });
};

export const updateUser = (id: number, userData: Partial<UserFormData>): Promise<{ data: User }> => {
    const dataToSend = { ...userData };
    if (dataToSend.password === '') {
        delete dataToSend.password;
    }
  return apiClient.put(`/api/users/${id}`, dataToSend);
};

export const deleteUser = (id: number): Promise<{ data: { message: string } }> => {
  return apiClient.delete(`/api/users/${id}`);
};

export const getRoles = (): Promise<{ data: Role[] }> => {
  return apiClient.get('/api/roles/');
};

// --- Services pour les Membres ---
// ✅ MODIFIÉ: Ajout de la pagination
export const getMembers = (page = 1, perPage = 10): Promise<{ data: PaginatedResponse<Member> }> => {
  return apiClient.get('/api/members', { params: { page, per_page: perPage } });
};

export const getMemberStats = (): Promise<{ data: MemberStats }> => {
  return apiClient.get('/api/members/stats');
};

export const createMember = (memberData: Omit<Member, 'id' | 'status'>): Promise<{ data: Member }> => {
  return apiClient.post('/api/members', memberData);
};

export const updateMember = (id: number, memberData: Partial<Member>): Promise<{ data: Member }> => {
  return apiClient.put(`/api/members/${id}`, memberData);
};

export const deleteMember = (id: number): Promise<{ data: { success: string } }> => {
  return apiClient.delete(`/api/members/${id}`);
};

// --- Services pour les Tunnels VPN ---
// ✅ MODIFIÉ: Ajout de la pagination
export const getTunnels = (page = 1, perPage = 10): Promise<{ data: PaginatedResponse<VpnTunnel> }> => {
  return apiClient.get('/api/tunnels', { params: { page, per_page: perPage } });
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

/**
 * Récupère la liste de toutes les politiques de sécurité.
 */
// ✅ MODIFIÉ: Ajout de la pagination
export const getPolicies = (page = 1, perPage = 10): Promise<{ data: PaginatedResponse<SecurityPolicy> }> => {
  return apiClient.get('/api/policies', { params: { page, per_page: perPage } });
};

/**
 * Récupère les détails complets d'une seule politique, y compris ses règles.
 */
export const getPolicy = (id: number): Promise<{ data: SecurityPolicy }> => {
  return apiClient.get(`/api/policies/${id}`);
};

/**
 * Crée une nouvelle politique de sécurité avec ses règles en UNE SEULE requête.
 */
export const createPolicy = (policyData: {
    nom: string;
    description?: string;
    rules: Omit<FlowRule, 'id' | 'policy_id'>[]
}): Promise<{ data: SecurityPolicy }> => {
  return apiClient.post('/api/policies', policyData);
};

/**
 * Met à jour une politique de sécurité existante.
 */
export const updatePolicy = (id: number, policyData: {
    nom: string;
    description?: string;
    rules: Omit<FlowRule, 'id' | 'policy_id'>[]
}): Promise<{ data: SecurityPolicy }> => {
  return apiClient.put(`/api/policies/${id}`, policyData);
};

/**
 * Supprime une politique de sécurité.
 */
export const deletePolicy = (id: number): Promise<{ data: { message: string } }> => {
  return apiClient.delete(`/api/policies/${id}`);
};

// ✅ MODIFIÉ: Ajout de la pagination
export const getAuditLogs = (page = 1, perPage = 20): Promise<{ data: PaginatedResponse<AuditLog> }> => {
  return apiClient.get('/api/audit-logs', { params: { page, per_page: perPage } });
};