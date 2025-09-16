import { useState, useEffect } from 'react';
import CreateTunnelModal from './CreateTunnelModal';
import EditTunnelModal from './EditTunnelModal';
import ConfirmationModal from '../common/ConfirmationModal'; // Import de la modale de confirmation
import { VpnTunnel } from '../../types/models';
import * as apiService from '../../services/apiServices';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/solid';

const TunnelList = () => {
  const [tunnels, setTunnels] = useState<VpnTunnel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // --- États pour les modales ---
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false); // << NOUVEL ÉTAT
  const [selectedTunnel, setSelectedTunnel] = useState<VpnTunnel | null>(null);

  // --- Récupération des tunnels ---
  const fetchTunnels = async () => {
    setIsLoading(true);
    try {
      const response = await apiService.getTunnels();
      setTunnels(response.data);
      setError(null);
    } catch (err) {
      setError("Impossible de charger les tunnels.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTunnels();
  }, []);

  // --- Gestionnaires d'événements ---
  const handleEditClick = (tunnel: VpnTunnel) => {
    setSelectedTunnel(tunnel);
    setEditModalOpen(true);
  };
  
  const handleDeleteClick = (tunnel: VpnTunnel) => {
    setSelectedTunnel(tunnel);
    setDeleteModalOpen(true);
  };
  
  const confirmDelete = async () => {
    if (!selectedTunnel) return;
    try {
      await apiService.deleteTunnel(selectedTunnel.id);
      setDeleteModalOpen(false);
      fetchTunnels(); // Rafraîchir la liste
    } catch (err) {
      setError("Erreur lors de la suppression du tunnel.");
      setDeleteModalOpen(false);
    }
  };

  const handleSuccess = () => {
    fetchTunnels(); // Rafraîchir la liste après une création ou modification réussie
  };

  const StatusBadge = ({ status }: { status: string }) => {
    const baseClasses = "status-badge inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold";
    const statusClasses = {
      ACTIVE: "status-active bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300",
      INACTIVE: "status-inactive bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300",
      PENDING: "status-pending bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300",
    };
    const dotClasses = {
      ACTIVE: "dot-active bg-green-500",
      INACTIVE: "dot-inactive bg-red-500",
      PENDING: "dot-pending bg-yellow-500",
    };
    return (
      <span className={`${baseClasses} ${statusClasses[status as keyof typeof statusClasses]}`}>
        <span className={`status-dot h-2 w-2 rounded-full ${dotClasses[status as keyof typeof dotClasses]}`}></span>
        {status}
      </span>
    );
  };
  
  return (
    <div>
      <div className="page-header flex items-center justify-between border-b-2 border-slate-200 pb-6 mb-8 dark:border-slate-700">
        <div>
            <h1 className="page-title text-3xl font-bold">Gestion des Tunnels VPN</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Créez, visualisez et gérez tous vos tunnels.</p>
        </div>
        <button onClick={() => setCreateModalOpen(true)} className="btn-primary flex items-center gap-2 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5">
          <svg width="20" height="20" fill="currentColor" viewBox="0 0 16 16"><path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/></svg>
          Créer un Tunnel
        </button>
      </div>

      <div className="table-container overflow-hidden rounded-lg border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-800">
        <table className="tunnels-table w-full">
          <thead className="bg-slate-50 dark:bg-slate-900/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Nom / Statut</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Source</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Destination</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Politique</th>
              <th className="px-6 py-4 text-right text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {isLoading && <tr><td colSpan={5} className="p-8 text-center text-slate-500">Chargement des tunnels...</td></tr>}
            {error && <tr><td colSpan={5} className="p-8 text-center text-red-500">{error}</td></tr>}
            {!isLoading && tunnels.map(tunnel => (
              <tr key={tunnel.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                <td className="px-6 py-4">
                  <div className="font-bold text-slate-800 dark:text-slate-100">{tunnel.nom}</div>
                  <StatusBadge status={tunnel.status} />
                </td>
                <td className="px-6 py-4 font-mono text-sm text-blue-600 dark:text-blue-400">{tunnel.source.ip_simulee}</td>
                <td className="px-6 py-4 font-mono text-sm text-blue-600 dark:text-blue-400">{tunnel.destination.ip_simulee}</td>
                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{tunnel.policy_id ? `Policy #${tunnel.policy_id}` : 'Aucune'}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleEditClick(tunnel)} className="action-btn action-edit mr-2 rounded-lg bg-green-100 p-2 text-green-600 transition hover:bg-green-200 dark:bg-green-900/50 dark:text-green-400 dark:hover:bg-green-900">
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDeleteClick(tunnel)} className="action-btn action-delete rounded-lg bg-red-100 p-2 text-red-600 transition hover:bg-red-200 dark:bg-red-900/50 dark:text-red-400 dark:hover:bg-red-900">
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <CreateTunnelModal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} onSuccess={handleSuccess} />
      <EditTunnelModal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} onSuccess={handleSuccess} tunnel={selectedTunnel} />
      <ConfirmationModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer définitivement le tunnel "${selectedTunnel?.nom}" ? Cette action est irréversible.`}
      />
    </div>
  );
};

export default TunnelList;