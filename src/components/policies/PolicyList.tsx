import { useState, useEffect, useCallback } from 'react';
import { SecurityPolicy, PaginatedResponse } from '../../types/models'; // ✅ MODIFIÉ: Ajout de PaginatedResponse
import * as apiService from '../../services/apiServices';
import CreatePolicyModal from './CreatePolicyModal';
import EditPolicyModal from './EditPolicyModal';
import { isAxiosError } from 'axios';
import { AuthorizationErrorModal } from '../shared/AuthorizationErrorModal';
import ConfirmationModal from '../common/ConfirmationModal';
import { PaginationControls } from '../shared/PaginationControls'; // ✅ NOUVEAU: Import du composant de pagination
import { ShieldCheckIcon, PencilIcon, TrashIcon, LinkIcon, PlusIcon } from '@heroicons/react/24/outline';

const PolicyList = () => {
  const [policies, setPolicies] = useState<SecurityPolicy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ NOUVEAU: États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const ITEMS_PER_PAGE = 10;

  // États pour les modales
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<SecurityPolicy | null>(null);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);

  // ✅ MODIFIÉ: La fonction fetchPolicies gère maintenant la pagination
  const fetchPolicies = useCallback(async (page: number) => {
    setIsLoading(true);
    try {
      const response = await apiService.getPolicies(page, ITEMS_PER_PAGE);
      
      // ✅ CORRECTION: On utilise .items et on met à jour l'état de la pagination
      const policyData: PaginatedResponse<SecurityPolicy> = response.data;
      setPolicies(policyData.items);
      setCurrentPage(policyData.current_page);
      setTotalPages(policyData.total_pages);
      setTotalItems(policyData.total_items);

      setError(null);
    } catch (error) {
     if (isAxiosError(error) && error.response?.status === 403) {
        setError(null);
        setAuthModalOpen(true);
        setPolicies([]); // Vider les données
        setTotalPages(0);
      } else {
        setError("Erreur lors de la récupération des politiques");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPolicies(currentPage);
  }, [currentPage, fetchPolicies]);

  const handleSuccess = () => {
    // Rafraîchit la page actuelle après une action réussie
    fetchPolicies(currentPage);
  };

  const handleEditClick = (policy: SecurityPolicy) => {
    setSelectedPolicy(policy);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (policy: SecurityPolicy) => {
    setSelectedPolicy(policy);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedPolicy) return;
    try {
      await apiService.deletePolicy(selectedPolicy.id);
      setDeleteModalOpen(false);
      // Si la dernière page devient vide après suppression, on retourne à la page précédente
      if (policies.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        fetchPolicies(currentPage);
      }
    } catch (err: any) {
      if (isAxiosError(err) && err.response?.status === 403) {
        setError(null);
        setDeleteModalOpen(false); // Fermer le modal de suppression
        setAuthModalOpen(true); // Ouvrir le modal d'erreur
      } else {
        setError(err.response?.data?.error || "Erreur lors de la suppression.");
        setDeleteModalOpen(false);
      }
  
    }
  };

  // ✅ NOUVEAU: Gestionnaire pour le changement de page
  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div>
      <div className="page-header mb-8 flex items-center justify-between border-b-2 border-slate-200 pb-6 dark:border-slate-700">
        <h1 className="page-title text-3xl font-extrabold text-slate-900 dark:text-white">Politiques de Sécurité</h1>
        <button onClick={() => setCreateModalOpen(true)} className="btn-primary flex items-center gap-2 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg">
          <PlusIcon className="h-5 w-5" />
          Créer une Politique
        </button>
      </div>
      
      <div className="table-container overflow-hidden rounded-lg border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-800">
        <table className="policies-table w-full">
          <thead className="bg-slate-50 dark:bg-slate-900/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Nom</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Description</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Tunnels Associés</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Date de Création</th>
              <th className="px-6 py-4 text-right text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {isLoading && <tr><td colSpan={5} className="p-8 text-center text-slate-500">Chargement...</td></tr>}
            {error && <tr><td colSpan={5} className="p-8 text-center text-red-500">{error}</td></tr>}
            {!isLoading && policies.map(policy => (
              <tr key={policy.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-100">{policy.nom}</td>
                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{policy.description || 'N/A'}</td>
                <td className="px-6 py-4">
                  <span className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
                    <LinkIcon className="h-4 w-4"/>
                    {policy.tunnelsCount}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400">{new Date(policy.created).toLocaleDateString('fr-FR')}</td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleEditClick(policy)} className="mr-2 rounded-lg bg-yellow-100 p-2 text-yellow-600 transition hover:bg-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-400 dark:hover:bg-yellow-900"><PencilIcon className="h-4 w-4" /></button>
                  <button onClick={() => handleDeleteClick(policy)} className="rounded-lg bg-red-100 p-2 text-red-600 transition hover:bg-red-200 dark:bg-red-900/50 dark:text-red-400 dark:hover:bg-red-900"><TrashIcon className="h-4 w-4" /></button>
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

      <CreatePolicyModal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} onSuccess={handleSuccess} onAuthError={() => setAuthModalOpen(true)} />
      {selectedPolicy && <EditPolicyModal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} onSuccess={handleSuccess} policy={selectedPolicy} onAuthError={() => setAuthModalOpen(true)} />}
      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer la politique "${selectedPolicy?.nom}" ? Cette action est irréversible.`}
      />
      <AuthorizationErrorModal
        isOpen={isAuthModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
};

export default PolicyList;