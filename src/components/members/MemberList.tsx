import { useState, useEffect, useCallback } from 'react';
import { Member, MemberStats, PaginatedResponse } from '../../types/models'; // ✅ MODIFIÉ: Ajout de PaginatedResponse
import * as apiService from '../../services/apiServices';
import CreateMemberModal from './CreateMemberModal';
import EditMemberModal from './EditMemberModal';
import { isAxiosError } from 'axios';
import { AuthorizationErrorModal } from '../shared/AuthorizationErrorModal';
import ConfirmationModal from '../common/ConfirmationModal';
import { PaginationControls } from '../shared/PaginationControls'; // ✅ NOUVEAU: Import du composant de pagination
import { 
    PlusIcon,
    PencilIcon, TrashIcon
} from '@heroicons/react/24/outline';

const StatCard = ({ title, value }: { title: string, value: string | number }) => (
    <div className="stat-card rounded-2xl border border-slate-200 bg-white p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800">
        <div className="stat-header flex items-center justify-between">
            <span className="stat-title text-sm font-semibold uppercase text-slate-500 dark:text-slate-400">{title}</span>
        </div>
        <p className="stat-value mt-4 text-4xl font-extrabold text-slate-800 dark:text-slate-100">{value}</p>
    </div>
);

const MemberList = () => {
  const [members, setMembers] = useState<Member[]>([]);
  const [stats, setStats] = useState<MemberStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ NOUVEAU: États pour la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const ITEMS_PER_PAGE = 10;

  // États pour gérer toutes les modales
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);

  // ✅ MODIFIÉ: La fonction fetchData gère maintenant la pagination
  const fetchData = useCallback(async (page: number) => {
    setIsLoading(true);
    try {
      const [membersResponse, statsResponse] = await Promise.all([
        apiService.getMembers(page, ITEMS_PER_PAGE), // On passe la page et la limite
        apiService.getMemberStats()
      ]);
      
      // ✅ CORRECTION: On utilise .items pour le tableau et on met à jour l'état de la pagination
      const membersData: PaginatedResponse<Member> = membersResponse.data;
      setMembers(membersData.items);
      setCurrentPage(membersData.current_page);
      setTotalPages(membersData.total_pages);
      setTotalItems(membersData.total_items);

      setStats(statsResponse.data);
      setError(null);
    } catch (err) {
     if (isAxiosError(err) && err.response?.status === 403) {
        setError(null);
        setAuthModalOpen(true);
        setMembers([]); // Vider les données
        setStats(null);
        setTotalPages(0);
      } else {
        setError("Impossible de charger les données des membres.");
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage, fetchData]);

  const handleEditClick = (member: Member) => {
    setSelectedMember(member);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (member: Member) => {
    setSelectedMember(member);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedMember) return;
    try {
      await apiService.deleteMember(selectedMember.id);
      setDeleteModalOpen(false);
      fetchData(currentPage); // Rafraîchir la page actuelle
    } catch (err) {
     if (isAxiosError(err) && err.response?.status === 403) {
        setError(null);
        setDeleteModalOpen(false); // Fermer le modal de suppression
        setAuthModalOpen(true); // Ouvrir le modal d'erreur
      } else {
        setError("Erreur lors de la suppression du membre.");
        setDeleteModalOpen(false);
      }
      setDeleteModalOpen(false);
    }
  };

  const handleSuccess = () => {
    // Après une création/modification, on rafraîchit la page actuelle
    fetchData(currentPage);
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
        <h1 className="page-title text-3xl font-extrabold text-slate-900 dark:text-white">Gestion des Membres</h1>
        <div className="page-actions">
          <button onClick={() => setCreateModalOpen(true)} className="btn-primary flex items-center gap-2 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg">
            <PlusIcon className="h-5 w-5" />
            Ajouter un membre
          </button>
        </div>
      </div>

      <div className="stats-grid mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Membres" value={stats?.totalMembers ?? '...'} />
        <StatCard title="Membres Actifs" value={stats?.activeMembers ?? '...'} />
        <StatCard title="Nouveaux cette semaine" value={stats?.newThisWeek ?? '...'} />
        <StatCard title="Membres Inactifs" value={stats?.inactiveMembers ?? '...'} />
      </div>

      <div className="members-table-container overflow-hidden rounded-lg border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-800">
        <table className="members-table w-full">
          <thead className="bg-slate-50 dark:bg-slate-900/50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Nom</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Code</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Adresse IP</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Date d'adhésion</th>
              <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Statut</th>
              <th className="px-6 py-4 text-right text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
            {isLoading && <tr><td colSpan={6} className="p-8 text-center text-slate-500">Chargement...</td></tr>}
            {error && <tr><td colSpan={6} className="p-8 text-center text-red-500">{error}</td></tr>}
            {!isLoading && members.map(member => (
              <tr key={member.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-100">{member.nom}</td>
                <td className="px-6 py-4 font-mono text-sm text-slate-500 dark:text-slate-400">{member.code}</td>
                <td className="px-6 py-4 font-mono text-sm text-blue-600 dark:text-blue-400">{member.ip_simulee}</td>
                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-300">{new Date(member.joinDate).toLocaleDateString('fr-FR')}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${member.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-slate-100 text-slate-800 dark:bg-slate-600 dark:text-slate-300'}`}>
                    {member.status === 'active' ? 'Actif' : 'Inactif'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleEditClick(member)} className="mr-2 rounded-lg bg-yellow-100 p-2 text-yellow-600 transition hover:bg-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-400 dark:hover:bg-yellow-900"><PencilIcon className="h-4 w-4" /></button>
                  <button onClick={() => handleDeleteClick(member)} className="rounded-lg bg-red-100 p-2 text-red-600 transition hover:bg-red-200 dark:bg-red-900/50 dark:text-red-400 dark:hover:bg-red-900"><TrashIcon className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {/* ✅ NOUVEAU: Ajout des contrôles de pagination sous le tableau */}
        <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            totalItems={totalItems}
            itemsPerPage={ITEMS_PER_PAGE}
        />
      </div>

      {/* Rendu conditionnel des modales */}
      <CreateMemberModal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} onSuccess={handleSuccess} onAuthError={() => setAuthModalOpen(true)} />
      {selectedMember && <EditMemberModal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} onSuccess={handleSuccess} member={selectedMember}  onAuthError={() => setAuthModalOpen(true)}/>}
      <ConfirmationModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer définitivement le membre "${selectedMember?.nom}" ? Cette action est irréversible.`}
      />
      <AuthorizationErrorModal
        isOpen={isAuthModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
};

export default MemberList;