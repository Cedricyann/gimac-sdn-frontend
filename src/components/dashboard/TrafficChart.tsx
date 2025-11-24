// src/components/dashboard/TrafficChart.tsx

import { useState, useEffect, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { getSdnFlowStats } from '../../services/apiServices';
import { FlowStatsData } from '../../types/models';
import { isAxiosError } from 'axios';
import { AuthorizationErrorModal } from '../shared/AuthorizationErrorModal'; // (Chemin à ajuster si besoin)

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const REFRESH_INTERVAL = 5000;

interface TrafficChartProps {
  onTrafficUpdate?: (totalRate: number) => void;
}
export const TrafficChart = ({ onTrafficUpdate }: TrafficChartProps) => {
  const [chartData, setChartData] = useState<any>({ labels: [], datasets: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const previousStatsRef = useRef<FlowStatsData>({});
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getSdnFlowStats();
        const currentStats = response.data;
        const previousStats = previousStatsRef.current;
        
        const trafficRate: Record<string, number> = {};
        let totalNetworkTraffic = 0;
        for (const key in currentStats) {
          const byteDiff = (currentStats[key] || 0) - (previousStats[key] || 0);
          
          // ✅ MODIFICATION 1: Calcul du débit en octets par seconde (o/s)
          // On utilise directement la différence d'octets divisée par le temps en secondes.
          const rate = Math.max(0, byteDiff / (REFRESH_INTERVAL / 1000));
          trafficRate[key] = rate;
          totalNetworkTraffic += rate;
        }
        if (onTrafficUpdate) {
          onTrafficUpdate(totalNetworkTraffic);
        }

        const now = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        setChartData((prevData: any) => {
          const newLabels = [...(prevData.labels || []), now].slice(-15);
          let datasets = prevData.datasets || [];
          const colors = [
            { bg: 'rgba(59, 130, 246, 0.2)', border: 'rgba(59, 130, 246, 1)' },
            { bg: 'rgba(16, 185, 129, 0.2)', border: 'rgba(16, 185, 129, 1)' },
            { bg: 'rgba(239, 68, 68, 0.2)', border: 'rgba(239, 68, 68, 1)' },
            { bg: 'rgba(168, 85, 247, 0.2)', border: 'rgba(168, 85, 247, 1)' },
          ];

          Object.keys(trafficRate).forEach((switchName) => {
            let dataset = datasets.find((ds: any) => ds.label === switchName);
            
            if (!dataset) {
              const colorIndex = datasets.length % colors.length;
              dataset = {
                label: switchName,
                data: Array(newLabels.length - 1).fill(0),
                fill: true,
                backgroundColor: colors[colorIndex].bg,
                borderColor: colors[colorIndex].border,
                tension: 0.4,
              };
              datasets.push(dataset);
            }
            
            // On arrondit la valeur pour l'affichage
            dataset.data = [...dataset.data, trafficRate[switchName].toFixed(2)].slice(-15);
          });
          return { labels: newLabels, datasets };
        });

        previousStatsRef.current = currentStats;
        if (error) setError(null);

      } catch (err) {
       if (isAxiosError(err) && err.response?.status === 403) {
          setError(null);
          setAuthModalOpen(true); // Ouvrir le modal d'erreur
        } else {
          setError("Erreur de chargement des données de trafic.");
        }
      } finally {
        if (isLoading) setIsLoading(false);
      }
    };

    const interval = setInterval(fetchData, REFRESH_INTERVAL);
    fetchData();
    
    return () => clearInterval(interval);
  }, [error, isLoading]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'top' as const, labels: { color: '#94a3b8' } } },
    scales: { 
      y: { 
        beginAtZero: true, 
        // ✅ MODIFICATION 2: Mise à jour de l'unité sur l'axe Y en "o/s"
        ticks: { color: '#94a3b8', callback: (value: any) => `${value} o/s` } 
      },
      x: {
        ticks: { color: '#94a3b8' }
      }
    }
  };

  if (isLoading) return <div className="flex h-full items-center justify-center text-sm text-slate-500">Chargement du graphique...</div>;
  if (error) return <div className="flex h-full items-center justify-center text-sm text-red-500">{error}</div>;

  return (
    <>
      <Line options={options} data={chartData} />
      {/* ✅ NOUVEAU: Rendu du modal d'erreur */}
      <AuthorizationErrorModal
        isOpen={isAuthModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </>
  );
};