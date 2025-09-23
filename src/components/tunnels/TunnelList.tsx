import { useState, useEffect, useCallback } from 'react';
import CreateTunnelModal from './CreateTunnelModal';
import EditTunnelModal from './EditTunnelModal';
import ConfirmationModal from '../common/ConfirmationModal';
import { VpnTunnel, PaginatedResponse } from '../../types/models'; // ✅ MODIFIÉ: Ajout de PaginatedResponse
import * as apiService from '../../services/apiServices';
import { PaginationControls } from '../shared/PaginationControls'; // ✅ NOUVEAU: Import du composant de pagination
import { PencilIcon, TrashIcon } from '@heroicons/react/24/solid';
import { PlusIcon } from '@heroicons/react/24/outline';

const TunnelList = () => {
  const [tunnels, setTunnels] = useState<VpnTunnel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ NOUVEAU: États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const ITEMS_PER_PAGE = 10;

  // --- États pour les modales ---
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedTunnel, setSelectedTunnel] = useState<VpnTunnel | null>(null);

  // --- ✅ MODIFIÉ: Récupération des tunnels avec pagination ---
  const fetchTunnels = useCallback(async (page: number) => {
    setIsLoading(true);
    try {
      const response = await apiService.getTunnels(page, ITEMS_PER_PAGE);
      
      // ✅ CORRECTION: Utiliser response.data.items et mettre à jour l'état de la pagination
      const tunnelData: PaginatedResponse<VpnTunnel> = response.data;
      setTunnels(tunnelData.items);
      setCurrentPage(tunnelData.current_page);
      setTotalPages(tunnelData.total_pages);
      setTotalItems(tunnelData.total_items);

      setError(null);
    } catch (err) {
      setError("Impossible de charger les tunnels.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTunnels(currentPage);
  }, [currentPage, fetchTunnels]);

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
      // ✅ MODIFIÉ: Rafraîchir la page actuelle (avec gestion de page vide)
      if (tunnels.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchTunnels(currentPage);
      }
    } catch (err) {
      setError("Erreur lors de la suppression du tunnel.");
      setDeleteModalOpen(false);
    }
  };

  const handleSuccess = () => {
    // ✅ MODIFIÉ: Rafraîchir la page actuelle
    fetchTunnels(currentPage);
  };

  // ✅ NOUVEAU: Gestionnaire pour le changement de page
  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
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
          <PlusIcon className="h-5 w-5" />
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
                  <button onClick={() => handleEditClick(tunnel)} className="action-btn action-edit mr-2 rounded-lg bg-yellow-100 p-2 text-yellow-600 transition hover:bg-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-400 dark:hover:bg-yellow-900">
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
        
        {/* ✅ NOUVEAU: Ajout des contrôles de pagination */}
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          totalItems={totalItems}
          itemsPerPage={ITEMS_PER_PAGE}
        />
      </div>

      <CreateTunnelModal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} onSuccess={handleSuccess} />
      {selectedTunnel && <EditTunnelModal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} onSuccess={handleSuccess} tunnel={selectedTunnel} />}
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