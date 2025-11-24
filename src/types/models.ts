// src/types/models.ts

/**
 * Modèle pour un Membre du réseau.
 */
export interface Member {
  id: number;
  nom: string;
  code: string;
  ip_simulee: string | null;
  status: 'active' | 'inactive';
  joinDate: string; // Format ISO string
}

/**
 * Modèle pour les statistiques des membres.
 */
export interface MemberStats {
  totalMembers: number;
  activeMembers: number;
  inactiveMembers: number;
  newThisWeek: number;
}

/**
 * ✅ NOUVEAU: Modèle pour les statistiques du tableau de bord.
 * Ce type correspond exactement à la réponse JSON de l'endpoint /api/dashboard/stats.
 */
export interface DashboardStats {
  activeTunnels: number;
  onlineSwitches: number;
  aggregateTraffic: number;
  activeAlerts: number;
}

/**
 * ✅ NOUVEAU: Type générique pour une réponse paginée de l'API.
 * T est le type des éléments dans la liste (ex: Member, VpnTunnel).
 */
export interface PaginatedResponse<T> {
  items: T[];
  total_items: number;
  total_pages: number;
  current_page: number;
}


/**
 * Modèle pour une Règle de flux.
 */
export interface FlowRule {
  id: number;
  policy_id: number;
  action: 'ALLOW' | 'DENY'; // Le backend attend ces valeurs
  protocol: 'TCP' | 'UDP' | 'ICMP' | 'ANY';
  sourcePort: string;
  destPort: string;
}

/**
 * Modèle pour une Politique de Sécurité.
 */
export interface SecurityPolicy {
  id: number;
  nom: string;
  description: string | null;
  tunnelsCount: number;
  created: string; // Format ISO string
  rules?: FlowRule[];
}

/**
 * Modèle pour un Tunnel VPN.
 */
export interface VpnTunnel {
  id: number;
  nom: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  description: string | null;
  tunnel_type: 'FLOW_BASED' | 'VXLAN' | string; // Type de tunnel
  vni: number | null; // VXLAN Network Identifier
  protocol: string;
  sourcePort: number | null;
  destPort: number | null;
  created: string;
  source: Member;
  destination: Member;
  policy_id: number | null;
}

/**
 * Modèle pour un Utilisateur.
 */
export interface User {
  id: number;
  username: string;
  role: string | null;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone_number: string | null;
  avatar_url: string | null;
  preferences: Record<string, any>;
  two_factor_enabled: boolean;
  date_created?: string;
  last_login?: string | null;
}

/**
 * Modèle pour un Rôle.
 */
export interface Role {
  id: number;
  name: string;
}

/**
 * Type pour la création/mise à jour d'un utilisateur.
 */
export type UserFormData = {
  username: string;
  password?: string;
  role_name: string;
};

/**
 * Modèle pour un Log d'Audit.
 */
export interface AuditLog {
  id: number;
  timestamp: string; // Format ISO string, ex: "2025-09-18T10:35:31"
  user: string; // Nom de l'utilisateur qui a effectué l'action
  action: string; // L'action brute, ex: "LOGIN_SUCCESS", "CREATE_MEMBER"
  details: string | null;
  ip_address: string | null;
  resource_type: string | null; // ex: "USER", "TUNNEL", "POLICY"
  resource_id: number | null;
}
// ✅ NOUVEAUX MODÈLES POUR LES DONNÉES SDN

// Pour React Flow
export interface SdnNode {
  id: string;
  position: { x: number; y: number };
  data: { label: string };
}

// Pour React Flow
export interface SdnEdge {
  id: string;
  source: string;
  target: string;
}

export interface TopologyData {
  nodes: SdnNode[];
  edges: SdnEdge[];
}

// Pour Chart.js
export type FlowStatsData = Record<string, number>; // ex: { "Switch 00:01": 12345, ... }
