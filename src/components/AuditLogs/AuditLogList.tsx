import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { AuditLog } from '../../types/models';
import { getAuditLogs } from '../../services/apiServices';
import { AuditLogTable } from './AuditLogTable';
import { LogDetailModal } from './LogDetailModal';
import { AuditLogStats } from './AuditLogStats';
import { AuditLogFilters, LogFilters } from './AuditLogFilters';

export const AuditLogList = () => {
  const [allLogs, setAllLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // État pour les filtres
  const [filters, setFilters] = useState<LogFilters>({
    searchTerm: '', action: '', resource: ''
  });

  // États pour le modal
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getAuditLogs();
      setAllLogs(response.data);
      setError(null);
    } catch (err) {
      setError("Erreur lors de la récupération des journaux.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleResetFilters = () => {
    setFilters({ searchTerm: '', action: '', resource: '' });
  };
  
  // Applique les filtres sur la liste des logs
  const filteredLogs = useMemo(() => {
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

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Journaux d'Activité</h1>
        <p className="mt-1 text-slate-500 dark:text-slate-400">Suivez toutes les actions importantes effectuées sur la plateforme.</p>
      </div>

      {/* Statistiques */}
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
        <AuditLogTable logs={filteredLogs} onViewDetails={handleViewDetails} />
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