// src/components/dashboard/TrafficChart.tsx

import { useState, useEffect, useRef } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { getSdnFlowStats } from '../../services/apiServices';
import { FlowStatsData } from '../../types/models';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

// Intervalle de rafraîchissement en millisecondes
const REFRESH_INTERVAL = 5000;

export const TrafficChart = () => {
  const [chartData, setChartData] = useState<any>({ labels: [], datasets: [] });
  const [error, setError] = useState<string | null>(null);
  const previousStatsRef = useRef<FlowStatsData>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getSdnFlowStats();
        const currentStats = response.data;
        const previousStats = previousStatsRef.current;
        
        // Calcul du débit en Mbits par seconde (Mbps)
        const trafficRate: Record<string, number> = {};
        for (const key in currentStats) {
          const byteDiff = (currentStats[key] || 0) - (previousStats[key] || 0);
          // Convertir la différence d'octets en Mbits et diviser par l'intervalle en secondes
          trafficRate[key] = Math.max(0, (byteDiff * 8) / (1024 * 1024) / (REFRESH_INTERVAL / 1000));
        }

        const now = new Date().toLocaleTimeString('fr-FR');

        setChartData((prevData: any) => {
          const newLabels = [...(prevData.labels || []), now].slice(-15); // Garder 15 points
          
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
                data: Array(newLabels.length - 1).fill(0), // Remplir de zéros
                fill: true,
                backgroundColor: colors[colorIndex].bg,
                borderColor: colors[colorIndex].border,
                tension: 0.4,
              };
              datasets.push(dataset);
            }
            dataset.data = [...dataset.data, trafficRate[switchName].toFixed(2)].slice(-15);
          });
          return { labels: newLabels, datasets };
        });

        previousStatsRef.current = currentStats;
        if (error) setError(null);
      } catch (err) {
        setError("Erreur de chargement du trafic");
      }
    };

    const interval = setInterval(fetchData, REFRESH_INTERVAL);
    fetchData(); // Appel initial
    
    return () => clearInterval(interval);
  }, [error]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'top' as const, labels: { color: '#94a3b8' } } },
    scales: { 
      y: { 
        beginAtZero: true, 
        ticks: { color: '#94a3b8', callback: (value: any) => `${value} Mbps` } 
      },
      x: {
        ticks: { color: '#94a3b8' }
      }
    }
  };

  if (error) return <div className="flex h-full items-center justify-center text-sm text-red-500">{error}</div>;

  return <Line options={options} data={chartData} />;
};