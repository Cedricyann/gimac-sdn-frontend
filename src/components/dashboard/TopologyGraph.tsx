// src/components/dashboard/TopologyGraph.tsx

import { useState, useEffect } from 'react';
import { ReactFlow, Background, Controls, useReactFlow, ReactFlowProvider, BackgroundVariant } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { getSdnTopology } from '../../services/apiServices';
import { isAxiosError } from 'axios';
import { AuthorizationErrorModal } from '../shared/AuthorizationErrorModal'; // (Chemin à ajuster si besoin)
import { SdnNode, SdnEdge } from '../../types/models';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline'; // Pour un meilleur affichage d'erreur

const TopologyGraphContent = () => {
  const [nodes, setNodes] = useState<SdnNode[]>([]);
  const [edges, setEdges] = useState<SdnEdge[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { fitView } = useReactFlow();
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const fetchTopology = async () => {
      setIsLoading(true);
      try {
        const response = await getSdnTopology();
        setNodes(response.data.nodes);
        setEdges(response.data.edges);
        setError(null);
        
        // La vue s'ajustera automatiquement grâce à fitView prop sur ReactFlow
        setTimeout(() => {
          fitView({ padding: 0.1, duration: 800 });
        }, 100);

      } catch (err) {
       if (isAxiosError(err) && err.response?.status === 403) {
          setError(null);
          setAuthModalOpen(true); // Ouvrir le modal d'erreur
          setNodes([]); // Vider les données
        } else {
          setError("Erreur de chargement de la topologie.");
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchTopology();
  }, [fitView]);

  if (isLoading) {
    return <div className="flex h-full items-center justify-center text-sm text-slate-500">Chargement de la topologie...</div>;
  }

  if (error) {
    return (
        <div className="flex flex-col h-full items-center justify-center text-sm text-red-500">
            <ExclamationTriangleIcon className="h-8 w-8 mb-2" />
            <span>{error}</span>
        </div>
    );
  }
  
  if (nodes.length === 0) {
     return <div className="flex h-full items-center justify-center text-sm text-slate-500">Aucun commutateur actif détecté.</div>;
  }

 return (
    <>
      <ReactFlow 
        nodes={nodes} 
        edges={edges}
        fitView
        fitViewOptions={{ padding: 0.1 }}
        minZoom={0.2}
        maxZoom={4}
      >
        <Background 
          className="dark:invert"
          color="#aaa" 
          gap={16} 
          variant={BackgroundVariant.Dots} 
        />
        <Controls 
          position="top-left"
        />
      </ReactFlow>
      
      {/* ✅ NOUVEAU: Rendu du modal d'erreur */}
      <AuthorizationErrorModal
        isOpen={isAuthModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </>
  );
};

export const TopologyGraph = () => {
  return (
    <ReactFlowProvider>
      <TopologyGraphContent />
    </ReactFlowProvider>
  );
};