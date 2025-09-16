// src/types/models.ts

/**
 * Modèle pour un Membre du réseau.
 * Correspond au modèle `Member` du backend.
 */
export interface Member {
  id: number;
  nom: string;
  code: string;
  ip_simulee: string | null;
}

/**
 * Modèle pour une Règle de flux associée à une politique de sécurité.
 * Correspond au modèle `FlowRule` du backend.
 */
export interface FlowRule {
  id: number;
  action: 'ALLOW' | 'DENY';
  protocol: 'TCP' | 'UDP' | 'ICMP';
  port: number;
  policy_id: number;
}

/**
 * Modèle pour une Politique de Sécurité.
 * Correspond au modèle `SecurityPolicy` du backend.
 */
export interface SecurityPolicy {
  id: number;
  nom: string;
  rules?: FlowRule[]; // Les règles sont incluses lors de la récupération détaillée.
}

/**
 * Modèle pour un Tunnel VPN.
 * Correspond au modèle `VpnTunnel` du backend.
 */
export interface VpnTunnel {
  id: number;
  nom: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  source: Member; // Objet Membre imbriqué
  destination: Member; // Objet Membre imbriqué
  policy_id: number | null;
}

/**
 * Modèle pour un Utilisateur.
 * Correspond au modèle `User` du backend.
 */
export interface User {
  id: number;
  username: string;
  role: string | null;
}

/**
 * Modèle pour un Rôle.
 * Correspond au modèle `Role` du backend.
 */
export interface Role {
  id: number;
  name: string;
}

/**
 * Modèle pour un Log d'Audit.
 * Correspond au modèle `AuditLog` du backend.
 */
export interface AuditLog {
  id: number;
  timestamp: string; // Format ISO
  user: string; // Nom de l'utilisateur
  action: string;
  details: string | null;
  ip_address: string | null;
  resource_type: string | null;
  resource_id: number | null;
}