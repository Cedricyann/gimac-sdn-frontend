import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AuditLog } from '../../types/models';
import { getAuditLogs } from '../../services/apiServices';
import { AuditLogTable } from './AuditLogTable';
import { LogDetailModal } from './LogDetailModal';
import { AuditLogStats } from './AuditLogStats';
import { AuditLogFilters, LogFilters } from './AuditLogFilters';
import { PaginationControls } from '../shared/PaginationControls'; // ✅ NOUVEAU: Import du composant de pagination

export const AuditLogList = () => {
  const [allLogs, setAllLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ NOUVEAU: États pour gérer la pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const ITEMS_PER_PAGE = 20; // Correspond au per_page du backend

  // État pour les filtres
  const [filters, setFilters] = useState<LogFilters>({
    searchTerm: '', action: '', resource: ''
  });

  // États pour le modal
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  // ✅ MODIFIÉ: fetchLogs prend maintenant la page en argument
  const fetchLogs = useCallback(async (page: number) => {
    setIsLoading(true);
    try {
      // ✅ MODIFIÉ: On passe la page et le nombre d'éléments par page à l'API
      const response = await getAuditLogs(page, ITEMS_PER_PAGE);
      
      // ✅ CORRECTION: On utilise response.data.items pour mettre à jour l'état
      setAllLogs(response.data.items);
      
      // ✅ NOUVEAU: On met à jour les informations de pagination
      setCurrentPage(response.data.current_page);
      setTotalPages(response.data.total_pages);
      setTotalItems(response.data.total_items);

      setError(null);
    } catch (err) {
      setError("Erreur lors de la récupération des journaux.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []); // La dépendance est retirée car la page est passée en argument

  useEffect(() => {
    // ✅ MODIFIÉ: On appelle fetchLogs avec la page actuelle
    fetchLogs(currentPage);
  }, [fetchLogs, currentPage]); // Dépend de currentPage pour re-fetch lors du changement de page

  const handleResetFilters = () => {
    setFilters({ searchTerm: '', action: '', resource: '' });
  };
  
  // Applique les filtres sur la liste des logs de la page actuelle
  const filteredLogs = useMemo(() => {
    // Le filtrage se fait maintenant côté client sur les données de la page actuelle
    // Pour un filtrage sur TOUTES les données, il faudrait l'implémenter côté backend
    return allLogs.filter(log => {
        const searchTerm = filters.searchTerm.toLowerCase();
        const searchMatch = !searchTerm ||
            log.user?.toLowerCase().includes(searchTerm) ||
            log.action?.toLowerCase().includes(searchTerm) ||
            log.details?.toLowerCase().includes(searchTerm) ||
            log.ip_address?.toLowerCase().includes(searchTerm);

        const actionMatch = !filters.action || log.action.includes(filters.action);
        const resourceMatch = !filters.resource || log.resource_type === filters.resource;

        return searchMatch && actionMatch && resourceMatch;
    });
  }, [allLogs, filters]);


  const handleViewDetails = (log: AuditLog) => {
    setSelectedLog(log);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedLog(null);
  };

  // ✅ NOUVEAU: Gestionnaire pour le changement de page
  const handlePageChange = (newPage: number) => {
    if (newPage > 0 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Journaux d'Activité</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Suivez toutes les actions importantes effectuées sur la plateforme.</p>
      </div>

      {/* Statistiques (basées sur les logs de la page actuelle, pourrait être adapté) */}
      {!isLoading && <AuditLogStats logs={allLogs} />}
      
      {/* Filtres */}
      <AuditLogFilters 
        filters={filters}
        onFilterChange={setFilters}
        onReset={handleResetFilters}
      />
      
      {/* Contenu principal */}
      {isLoading && <p>Chargement des journaux...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!isLoading && !error && (
        <>
          <AuditLogTable logs={filteredLogs} onViewDetails={handleViewDetails} />
          {/* ✅ NOUVEAU: Ajout des contrôles de pagination */}
          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            totalItems={totalItems}
            itemsPerPage={ITEMS_PER_PAGE}
          />
        </>
      )}
      
      {/* Modal */}
      <LogDetailModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        log={selectedLog}
      />
    </div>
  );
};