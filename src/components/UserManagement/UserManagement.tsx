import React, { useState, useEffect, useCallback } from 'react';
// ✅ MODIFIÉ: Importez PaginatedResponse
import { User, Role, UserFormData, PaginatedResponse } from '../../types/models';
import { getUsers, getRoles, createUser, updateUser, deleteUser } from '../../services/apiServices';
import { UsersTable } from './UsersTable';
import { isAxiosError } from 'axios';
import { UserFormModal } from './UserFormModal';
import { AuthorizationErrorModal } from '../shared/AuthorizationErrorModal';
import { ConfirmDeleteModal } from './ConfirmDeleteModal';
// ✅ NOUVEAU: Importez le composant de pagination
import { PaginationControls } from '../shared/PaginationControls';
import { PlusIcon } from '@heroicons/react/24/outline'; // Assurez-vous d'avoir une icône PlusIcon

export const UserManagement = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ NOUVEAU: États pour la pagination des utilisateurs
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const ITEMS_PER_PAGE = 10;

  // États pour les modals
  const [isFormModalOpen, setFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  
  // États pour l'utilisateur sélectionné
  const [userToEdit, setUserToEdit] = useState<User | null>(null);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  // ✅ MODIFIÉ: La fonction fetch gère maintenant la pagination pour les utilisateurs
  const fetchUsersAndRoles = useCallback(async (page: number) => {
    setIsLoading(true);
    try {
      // Les rôles n'ont généralement pas besoin de pagination, on les charge une seule fois
      const [usersResponse, rolesResponse] = await Promise.all([
        getUsers(page, ITEMS_PER_PAGE), 
        getRoles()
      ]);

      // ✅ CORRECTION: Extrayez .items et mettez à jour l'état de la pagination
      const usersData: PaginatedResponse<User> = usersResponse.data;
      setUsers(usersData.items);
      setCurrentPage(usersData.current_page);
      setTotalPages(usersData.total_pages);
      setTotalItems(usersData.total_items);
      
      setRoles(rolesResponse.data);
      setError(null);
    } catch (err) {
     if (isAxiosError(err) && err.response?.status === 403) {
        setError(null); // On n'affiche pas l'erreur générique
        setAuthModalOpen(true); // On ouvre notre nouveau modal
        setUsers([]); // On vide les données car l'utilisateur n'a pas le droit de les voir
        setTotalPages(0);
        setTotalItems(0);
      } else {
        // Pour toutes les autres erreurs (ex: 500, 404, réseau), on garde l'ancien comportement
        setError("Erreur lors de la récupération des données. Veuillez réessayer.");
        console.error(err);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsersAndRoles(currentPage);
  }, [currentPage, fetchUsersAndRoles]);

  // --- Gestionnaires d'événements ---

  const handleOpenCreateModal = () => {
    setUserToEdit(null);
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (user: User) => {
    setUserToEdit(user);
    setFormModalOpen(true);
  };

  const handleOpenDeleteModal = (user: User) => {
    setUserToDelete(user);
    setDeleteModalOpen(true);
  };

  const handleCloseModals = () => {
    setFormModalOpen(false);
    setDeleteModalOpen(false);
    setUserToEdit(null);
    setUserToDelete(null);
    setAuthModalOpen(false);
  };

  const handleSaveUser = async (data: UserFormData, userId: number | null) => {
    setIsLoading(true);
    try {
      if (userId) {
        await updateUser(userId, data);
      } else {
        await createUser(data);
      }
      // ✅ MODIFIÉ: Rafraîchit la page actuelle
      await fetchUsersAndRoles(currentPage);
      handleCloseModals();
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 403) {
        console.error("Erreur 403 - Action non autorisée:", err);
        // On ferme le modal de formulaire (qui était ouvert)
        handleCloseModals(); 
        // Et on ouvre le modal d'erreur d'autorisation
        setAuthModalOpen(true); 
        setError(null); // On efface l'erreur générique
      } else {
        // Pour toutes les autres erreurs (500, 400, etc.)
        console.error("Erreur lors de l'enregistrement:", err);
        // On garde une erreur générique (qui s'affiche en haut)
        // Vous pourriez vouloir afficher cette erreur dans le modal, mais c'est plus complexe
        setError("L'enregistrement a échoué. Veuillez réessayer.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    setIsLoading(true);
    try {
      await deleteUser(userToDelete.id);
      // ✅ MODIFIÉ: Rafraîchit la page actuelle (avec une logique pour revenir en arrière si la page est vide)
      if (users.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        await fetchUsersAndRoles(currentPage);
      }
      handleCloseModals();
    } catch (err) {
      console.error("Erreur lors de la suppression:", err);
      setError("La suppression a échoué.");
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ NOUVEAU: Gestionnaire pour le changement de page
  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* En-tête de la page */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Gestion des Utilisateurs</h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">Créez, modifiez et gérez les accès des utilisateurs.</p>
        </div>
        <button 
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-600 rounded-xl shadow-md hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/50 transition-all"
        >
            <PlusIcon className="h-5 w-5" />
            Ajouter un utilisateur
        </button>
      </div>
      
      {/* Contenu principal */}
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-md dark:border-slate-700 dark:bg-slate-800">
        {isLoading && <p className="p-8 text-center text-slate-500">Chargement des utilisateurs...</p>}
        {error && <p className="p-8 text-center text-red-500">{error}</p>}
        {!isLoading && !error && (
          <UsersTable users={users} onEdit={handleOpenEditModal} onDelete={handleOpenDeleteModal} />
        )}

        {/* ✅ NOUVEAU: Ajout des contrôles de pagination */}
        <PaginationControls
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          totalItems={totalItems}
          itemsPerPage={ITEMS_PER_PAGE}
        />
      </div>

      {/* Modals */}
      <UserFormModal
        isOpen={isFormModalOpen}
        onClose={handleCloseModals}
        onSave={handleSaveUser}
        userToEdit={userToEdit}
        roles={roles}
        isLoading={isLoading}
      />
      <ConfirmDeleteModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseModals}
        onConfirm={handleConfirmDelete}
        isLoading={isLoading}
        itemName={userToDelete?.username || ''}
      />
      <AuthorizationErrorModal
        isOpen={isAuthModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
};