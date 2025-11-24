// src/components/policies/CreatePolicyModal.tsx

import { useState } from 'react';
import * as apiService from '../../services/apiServices';
import { isAxiosError } from 'axios';
import { FlowRule } from '../../types/models';
import { XMarkIcon, ShieldCheckIcon, DocumentPlusIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

// Le type pour une nouvelle règle dans le state du formulaire
type RuleFormData = Omit<FlowRule, 'id' | 'policy_id'>;

interface CreatePolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onAuthError: () => void;
}

const CreatePolicyModal = ({ isOpen, onClose, onSuccess, onAuthError }: CreatePolicyModalProps) => {
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [rules, setRules] = useState<RuleFormData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRuleChange = (index: number, field: keyof RuleFormData, value: string) => {
    const updatedRules = [...rules];
    updatedRules[index] = { ...updatedRules[index], [field]: value };
    setRules(updatedRules);
  };

  const addRule = () => {
    setRules([...rules, { action: 'ALLOW', protocol: 'ANY', sourcePort: '*', destPort: '*' }]);
  };

  const removeRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  /**
   * ✅ LOGIQUE DE SOUMISSION CORRIGÉE
   * Envoie toutes les données en une seule fois.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom || rules.length === 0) {
      setError("Le nom de la politique et au moins une règle sont requis.");
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      // Préparation du payload complet pour l'API
      const policyData = {
        nom,
        description,
        rules: rules.map(rule => ({
          ...rule,
          sourcePort: rule.sourcePort.trim() === '' ? '*' : rule.sourcePort,
          destPort: rule.destPort.trim() === '' ? '*' : rule.destPort,
        }))
      };
      
      await apiService.createPolicy(policyData);
      
      onSuccess(); // Rafraîchit la liste dans le composant parent
      handleClose();

    } catch (err: any) {
      if (isAxiosError(err) && err.response?.status === 403) {
        setError(null);
        handleClose(); // Fermer ce modal
        onAuthError(); // Ouvrir le modal d'erreur
      } else {
        setError(err.response?.data?.error || "Une erreur est survenue lors de la création.");
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleClose = () => {
    setNom('');
    setDescription('');
    setRules([]);
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-slate-800">
        <button onClick={handleClose} className="absolute top-6 right-6 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-700">
          <XMarkIcon className="h-6 w-6" />
        </button>
        <div className="border-b border-slate-200 bg-slate-50/50 p-8 dark:border-slate-700/80 dark:bg-slate-900/50">
          <h2 className="flex items-center gap-3 text-2xl font-bold text-slate-800 dark:text-slate-100">
            <ShieldCheckIcon className="h-7 w-7 text-blue-600 dark:text-blue-500" />
            Créer une nouvelle politique
          </h2>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="max-h-[calc(80vh-200px)] overflow-y-auto p-8 space-y-6">
            <div className="space-y-4">
              <label htmlFor="policyName" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">Nom de la Politique <span className="text-red-500">*</span></label>
              <input type="text" id="policyName" value={nom} onChange={(e) => setNom(e.target.value)} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900" placeholder="Ex: Politique Serveurs Web" required />
              
              <label htmlFor="policyDescription" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">Description (Optionnel)</label>
              <input type="text" id="policyDescription" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900" placeholder="Ex: Autorise le trafic HTTPS" />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900/50">
              <div className="flex items-center justify-between pb-4">
                <h3 className="flex items-center gap-3 text-lg font-bold text-slate-700 dark:text-slate-200">
                  <DocumentPlusIcon className="h-6 w-6 text-blue-600 dark:text-blue-500" />
                  Règles de flux
                </h3>
                <button type="button" onClick={addRule} className="flex items-center gap-2 rounded-lg bg-gradient-to-br from-green-600 to-teal-500 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5">
                  <PlusIcon className="h-5 w-5" />
                  Ajouter
                </button>
              </div>
              <div className="flex flex-col gap-4">
                {rules.map((rule, index) => (
                  <div key={index} className="grid grid-cols-[1fr,1fr,1fr,1fr,auto] items-end gap-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                    {/* Action */}
                    <div>
                      <label className="text-xs font-semibold uppercase text-slate-500">Action</label>
                      <select value={rule.action} onChange={(e) => handleRuleChange(index, 'action', e.target.value)} className="mt-1 block w-full cursor-pointer rounded-md border-slate-200 bg-slate-50 p-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700">
                        <option value="ALLOW">Autoriser</option>
                        <option value="DENY">Refuser</option>
                      </select>
                    </div>
                    {/* Protocole */}
                    <div>
                      <label className="text-xs font-semibold uppercase text-slate-500">Protocole</label>
                      <select value={rule.protocol} onChange={(e) => handleRuleChange(index, 'protocol', e.target.value)} className="mt-1 block w-full cursor-pointer rounded-md border-slate-200 bg-slate-50 p-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700">
                        <option>ANY</option><option>TCP</option><option>UDP</option><option>ICMP</option>
                      </select>
                    </div>
                    {/* ✅ CHAMP CORRIGÉ: Port Source */}
                    <div>
                      <label className="text-xs font-semibold uppercase text-slate-500">Port Source</label>
                      <input type="text" value={rule.sourcePort} onChange={(e) => handleRuleChange(index, 'sourcePort', e.target.value)} placeholder="*" className="mt-1 block w-full rounded-md border-slate-200 bg-slate-50 p-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700" />
                    </div>
                    {/* ✅ CHAMP CORRIGÉ: Port Destination */}
                    <div>
                      <label className="text-xs font-semibold uppercase text-slate-500">Port Destination</label>
                      <input type="text" value={rule.destPort} onChange={(e) => handleRuleChange(index, 'destPort', e.target.value)} placeholder="*" className="mt-1 block w-full rounded-md border-slate-200 bg-slate-50 p-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700" />
                    </div>
                    {/* Bouton Supprimer */}
                    <button type="button" onClick={() => removeRule(index)} className="rounded-lg bg-red-100 p-2 text-red-600 transition hover:bg-red-200 dark:bg-red-900/50 dark:text-red-400 dark:hover:bg-red-900">
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            {error && <p className="mt-4 text-center text-sm text-red-500">{error}</p>}
          </div>
          <div className="flex justify-end gap-4 border-t border-slate-200 bg-slate-50/50 p-6 dark:border-slate-700/80 dark:bg-slate-900/50">
            <button type="button" onClick={handleClose} className="rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600">Annuler</button>
            <button type="submit" disabled={isLoading || !nom || rules.length === 0} className="... (classes du bouton de sauvegarde)">
              {isLoading ? 'Sauvegarde...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePolicyModal;