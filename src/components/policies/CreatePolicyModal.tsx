import { useState, useEffect } from 'react';
import * as apiService from '../../services/apiServices'; // Correction de la faute de frappe 'apiServices' -> 'apiService'
import { FlowRule } from '../../types/models';
import { XMarkIcon, ShieldCheckIcon, InformationCircleIcon, DocumentPlusIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';

interface CreatePolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type NewRule = Omit<FlowRule, 'id' | 'policy_id'>;

// CORRECTION 1 : Créer un type pour les données du formulaire où 'port' peut être une chaîne de caractères
type RuleFormData = Omit<NewRule, 'port'> & {
  port: string | number;
};


const CreatePolicyModal = ({ isOpen, onClose, onSuccess }: CreatePolicyModalProps) => {
  const [nom, setNom] = useState('');
  // CORRECTION 2 : Utiliser le nouveau type pour l'état des règles
  const [rules, setRules] = useState<RuleFormData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRuleChange = (index: number, field: keyof RuleFormData, value: string) => {
    const updatedRules = [...rules];
    // TypeScript est maintenant satisfait car `value` (une string) est compatible avec le type de 'port'
    updatedRules[index] = { ...updatedRules[index], [field]: value };
    setRules(updatedRules);
  };

  const addRule = () => {
    // CORRECTION 3 : L'objet est maintenant compatible avec le type RuleFormData[]
    setRules([...rules, { action: 'ALLOW', protocol: 'TCP', port: '' }]);
  };

  const removeRule = (index: number) => {
    setRules(rules.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom || rules.length === 0) {
      setError("Le nom de la politique et au moins une règle sont requis.");
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const policyResponse = await apiService.createPolicy({ nom });
      const newPolicyId = policyResponse.data.id;

      const rulePromises = rules.map(rule => 
        apiService.addRuleToPolicy(newPolicyId, {
          action: rule.action,
          protocol: rule.protocol,
          port: Number(rule.port) // La conversion en nombre est conservée ici, ce qui est parfait.
        })
      );
      await Promise.all(rulePromises);

      onSuccess();
      handleClose();
    } catch (err: any) {
      setError(err.response?.data?.error || "Une erreur est survenue.");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleClose = () => {
    setNom('');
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
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Définissez les règles de sécurité pour cette politique.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="max-h-[calc(80vh-200px)] overflow-y-auto p-8">
            <div className="mb-8">
              <h3 className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-3 text-lg font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                <InformationCircleIcon className="h-6 w-6 text-blue-600 dark:text-blue-500" />
                Informations de la Politique
              </h3>
              <label htmlFor="policyName" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">Nom de la Politique <span className="text-red-500">*</span></label>
              <input type="text" id="policyName" value={nom} onChange={(e) => setNom(e.target.value)} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900" placeholder="Ex: Politique Serveurs Web" required />
            </div>
            <div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900/50">
                <div className="flex items-center justify-between pb-4">
                  <h3 className="flex items-center gap-3 text-lg font-bold text-slate-700 dark:text-slate-200">
                    <DocumentPlusIcon className="h-6 w-6 text-blue-600 dark:text-blue-500" />
                    Définition des Règles
                  </h3>
                  <button type="button" onClick={addRule} className="flex items-center gap-2 rounded-lg bg-gradient-to-br from-green-600 to-teal-500 px-4 py-2 text-sm font-semibold text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5">
                    <PlusIcon className="h-5 w-5" />
                    Ajouter une règle
                  </button>
                </div>
                <div className="flex flex-col gap-4">
                  {rules.length === 0 ? (
                    <p className="py-8 text-center text-sm italic text-slate-500 dark:text-slate-400">Aucune règle définie.</p>
                  ) : (
                    rules.map((rule, index) => (
                      <div key={index} className="grid grid-cols-[1fr,1fr,1fr,auto] items-end gap-4 rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                        <div>
                          <label className="text-xs font-semibold uppercase text-slate-500">Action</label>
                          <select value={rule.action} onChange={(e) => handleRuleChange(index, 'action', e.target.value)} className="mt-1 block w-full cursor-pointer rounded-md border-slate-200 bg-slate-50 p-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700">
                            <option>ALLOW</option>
                            <option>DENY</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-semibold uppercase text-slate-500">Protocole</label>
                          <select value={rule.protocol} onChange={(e) => handleRuleChange(index, 'protocol', e.target.value)} className="mt-1 block w-full cursor-pointer rounded-md border-slate-200 bg-slate-50 p-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700">
                            <option>TCP</option>
                            <option>UDP</option>
                            <option>ICMP</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-semibold uppercase text-slate-500">Port</label>
                          <input type="number" value={rule.port} onChange={(e) => handleRuleChange(index, 'port', e.target.value)} placeholder="Ex: 443" className="mt-1 block w-full rounded-md border-slate-200 bg-slate-50 p-2 text-sm focus:border-blue-500 focus:outline-none dark:border-slate-600 dark:bg-slate-700" />
                        </div>
                        <button type="button" onClick={() => removeRule(index)} className="rounded-lg bg-red-100 p-2 text-red-600 transition hover:bg-red-200 dark:bg-red-900/50 dark:text-red-400 dark:hover:bg-red-900">
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
            {error && <p className="mt-4 text-center text-sm text-red-500">{error}</p>}
          </div>
          <div className="flex justify-end gap-4 border-t border-slate-200 bg-slate-50/50 p-6 dark:border-slate-700/80 dark:bg-slate-900/50">
            <button type="button" onClick={handleClose} className="rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600">Annuler</button>
            <button type="submit" disabled={isLoading || !nom || rules.length === 0} className="flex items-center gap-2 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50">
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M2 1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H9.5a1 1 0 0 0-1 1v7.293l2.646-2.647a.5.5 0 0 1 .708.708l-3.5 3.5a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L8.5 8.293V1a1 1 0 0 0-1-1H2z"/></svg>
              {isLoading ? 'Sauvegarde...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePolicyModal;