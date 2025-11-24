// src/components/dashboard/DashboardPage.tsx

import { useState, useEffect } from 'react';
import { KpiCard } from './KpiCard';
import { getDashboardStats } from '../../services/apiServices';
import { DashboardStats } from '../../types/models';
import { LinkIcon, ServerStackIcon, ChartBarIcon, BellAlertIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { TrafficChart } from './TrafficChart';
import { TopologyGraph } from './TopologyGraph';
import { isAxiosError } from 'axios';
import { AuthorizationErrorModal } from '../shared/AuthorizationErrorModal'; // (Chemin à ajuster si besoin)


const formatBandwidth = (bytesPerSec: number): string => {
  if (bytesPerSec === 0) return '0 o/s';
  const k = 1024;
  const sizes = ['o/s', 'Ko/s', 'Mo/s', 'Go/s'];
  const i = Math.floor(Math.log(bytesPerSec) / Math.log(k));
  return parseFloat((bytesPerSec / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};
export const DashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [aggregateTraffic, setAggregateTraffic] = useState<number>(0);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await getDashboardStats();
        setStats(response.data);
      } catch (err) {
        if (isAxiosError(err) && err.response?.status === 403) {
          setError(null);
          setAuthModalOpen(true); // Ouvrir le modal d'erreur
          setStats(null); // Vider les données
        } else {
          setError("Impossible de charger les statistiques du tableau de bord.");
          console.error(err);
        }
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  // Correction logique : Affiche l'erreur seulement si le chargement est terminé
  if (error && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 rounded-lg bg-red-50 p-6 text-red-600 dark:bg-red-900/20 dark:text-red-400">
        <ExclamationTriangleIcon className="h-12 w-12" />
        <h2 className="mt-4 text-xl font-semibold">Erreur de chargement</h2>
        <p className="mt-1">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Grille des indicateurs clés (KPI) */}
      <div className="kpi-grid grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* KpiCard components remain the same... */}
        <KpiCard title="Tunnels Actifs" value={stats?.activeTunnels ?? 0} change="+3 depuis hier" isPositive={true} Icon={LinkIcon} colorClass="bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400" isLoading={isLoading} />
        <KpiCard title="Commutateurs en Ligne" value={stats?.onlineSwitches ?? 0} change="+1 depuis hier" isPositive={true} Icon={ServerStackIcon} colorClass="bg-green-100 text-green-600 dark:bg-green-900/50 dark:text-green-400" isLoading={isLoading} />
        <KpiCard title="Trafic Agrégé" value={formatBandwidth(aggregateTraffic)} change="+12% depuis hier" isPositive={true} Icon={ChartBarIcon} colorClass="bg-purple-100 text-purple-600 dark:bg-purple-900/50 dark:text-purple-400" isLoading={isLoading} />
        <KpiCard title="Alertes Actives" value={stats?.activeAlerts ?? 0} change="+1 depuis hier" isPositive={false} Icon={BellAlertIcon} colorClass="bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400" isLoading={isLoading} />
      </div>

      {/* NOUVELLE DISPOSITION : Flexbox en colonne pour les graphiques */}
      <div className="charts-container flex flex-col gap-8">
        
        {/* Topologie réseau (maintenant en haut et plus grande) */}
        <div className="chart-widget rounded-2xl bg-white p-6 shadow-md dark:bg-slate-800">
          <div className="widget-header border-b-2 border-slate-200 pb-4 dark:border-slate-700">
            <h2 className="widget-title text-xl font-bold text-slate-800 dark:text-slate-100">
              Topologie Réseau
            </h2>
          </div>
          {/* Augmentation de la hauteur pour donner plus d'espace à la topologie */}
          <div className="topology-canvas mt-6 h-96 rounded-lg bg-slate-50 dark:bg-slate-900/50">
            <TopologyGraph />
          </div>
        </div>
        
        {/* Graphique de trafic (maintenant en bas) */}
        <div className="chart-widget rounded-2xl bg-white p-6 shadow-md dark:bg-slate-800">
          <div className="widget-header border-b-2 border-slate-200 pb-4 dark:border-slate-700">
            <h2 className="widget-title text-xl font-bold text-slate-800 dark:text-slate-100">
              Trafic Réseau en Temps Réel
            </h2>
          </div>
          <div className="chart-canvas mt-6 h-72 rounded-lg bg-slate-50 p-2 dark:bg-slate-900/50">
            <TrafficChart onTrafficUpdate={setAggregateTraffic} />
          </div>
        </div>

      </div>
      <AuthorizationErrorModal
        isOpen={isAuthModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
};