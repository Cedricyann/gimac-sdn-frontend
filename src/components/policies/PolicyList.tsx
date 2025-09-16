import { useState, useEffect } from 'react';
import { SecurityPolicy } from '../../types/models';
import * as apiService from '../../services/apiServices';
import CreatePolicyModal from './CreatePolicyModal';
import { ShieldCheckIcon } from '@heroicons/react/24/solid';

const PolicyList = () => {
  const [policies, setPolicies] = useState<SecurityPolicy[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchPolicies = async () => {
    setIsLoading(true);
    try {
      const response = await apiService.getPolicies();
      setPolicies(response.data);
    } catch (error) {
      console.error("Erreur lors de la récupération des politiques", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPolicies();
  }, []);

  const handleCreationSuccess = () => {
    fetchPolicies(); // Rafraîchir la liste
  };

  return (
    <div>
      <div className="flex items-center justify-between border-b-2 border-slate-200 pb-6 mb-8 dark:border-slate-700">
        <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">Politiques de Sécurité</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Gérez les ensembles de règles qui protègent vos tunnels.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5"
        >
          <ShieldCheckIcon className="h-5 w-5" />
          Créer une Politique
        </button>
      </div>
      
      {/* Ici viendra le tableau des politiques */}
      <div className="p-8 text-center bg-white rounded-lg shadow-md dark:bg-slate-800">
        <p className="text-slate-500 dark:text-slate-400">
          {isLoading ? "Chargement des politiques..." : `Total de ${policies.length} politiques chargées.`}
        </p>
      </div>

      <CreatePolicyModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={handleCreationSuccess} 
      />
    </div>
  );
};

export default PolicyList;