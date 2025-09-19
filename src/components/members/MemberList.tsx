// src/components/members/MemberList.tsx

import { useState, useEffect } from 'react';
import { Member, MemberStats } from '../../types/models';
import * as apiService from '../../services/apiServices';
import CreateMemberModal from './CreateMemberModal';
import EditMemberModal from './EditMemberModal'; // ✅ Importation de la modale d'édition
import ConfirmationModal from '../common/ConfirmationModal'; // ✅ Importation de la modale de suppression
import { 
    UserGroupIcon, UsersIcon, CheckCircleIcon, XCircleIcon, PlusIcon,
    PencilIcon, TrashIcon
} from '@heroicons/react/24/outline';

const StatCard = ({ title, value, ...props }: any) => (
    // ... (votre composant StatCard existant)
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

  // ✅ ÉTATS POUR GÉRER TOUTES LES MODALES
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [membersResponse, statsResponse] = await Promise.all([
        apiService.getMembers(),
        apiService.getMemberStats()
      ]);
      setMembers(membersResponse.data);
      setStats(statsResponse.data);
      setError(null);
    } catch (err) {
      setError("Impossible de charger les données des membres.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ✅ GESTIONNAIRES POUR LES NOUVELLES MODALES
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
      fetchData(); // Rafraîchir la liste
    } catch (err) {
      setError("Erreur lors de la suppression du membre.");
      setDeleteModalOpen(false);
    }
  };

  const handleSuccess = () => {
    fetchData();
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
      </div>

      {/* Rendu conditionnel des modales */}
      <CreateMemberModal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} onSuccess={handleSuccess} />
      <EditMemberModal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} onSuccess={handleSuccess} member={selectedMember} />
      <ConfirmationModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={confirmDelete}
        title="Confirmer la suppression"
        message={`Êtes-vous sûr de vouloir supprimer définitivement le membre "${selectedMember?.nom}" ? Cette action est irréversible.`}
      />
    </div>
  );
};

export default MemberList;