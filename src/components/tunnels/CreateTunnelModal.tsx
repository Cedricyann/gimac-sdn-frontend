import { useState, useEffect } from 'react';
import { Member, SecurityPolicy } from '../../types/models';
import * as apiService from '../../services/apiServices';
import { isAxiosError } from 'axios';
import { InformationCircleIcon, MapPinIcon, ShieldCheckIcon, XMarkIcon, LinkIcon } from '@heroicons/react/24/outline';

interface CreateTunnelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onAuthError: () => void;
}

const CreateTunnelModal = ({ isOpen, onClose, onSuccess, onAuthError }: CreateTunnelModalProps) => {
  // États du formulaire
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [srcMemberId, setSrcMemberId] = useState<number | ''>('');
  const [dstMemberId, setDstMemberId] = useState<number | ''>('');
  const [policyId, setPolicyId] = useState<number | ''>('');
  const [tunnelType, setTunnelType] = useState('FLOW_BASED'); // 'FLOW_BASED' ou 'VXLAN'
  const [vni, setVni] = useState<number | ''>('');
  const [protocol, setProtocol] = useState('ANY');
  const [sourcePort, setSourcePort] = useState<number | ''>('');
  const [destPort, setDestPort] = useState<number | ''>('');

  const [members, setMembers] = useState<Member[]>([]);
  const [policies, setPolicies] = useState<SecurityPolicy[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const fetchData = async () => {
        setIsLoading(true);
        try {
          // ✅ CORRECTION APPLIQUÉE ICI
          // On demande toutes les entrées pour les dropdowns en mettant une limite très haute.
          const membersResponse = await apiService.getMembers(1, 9999);
          // On extrait le tableau .items de la réponse paginée
          setMembers(membersResponse.data.items);
          
          const policiesResponse = await apiService.getPolicies(1, 9999);
          // On extrait le tableau .items de la réponse paginée
          setPolicies(policiesResponse.data.items);

        } catch (err) {
          setError("Erreur lors de la récupération des données.");
        }
        setIsLoading(false);
      };
      fetchData();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const srcMember = members.find(m => m.id === srcMemberId);
    const dstMember = members.find(m => m.id === dstMemberId);

    if (!nom || !srcMember || !dstMember) {
      setError("Les champs obligatoires (Nom, Source, Destination) doivent être remplis.");
      return;
    }
    if (tunnelType === 'VXLAN' && (!vni || Number(vni) <= 0)) {
      setError("Un VNI (numéro positif) est requis pour un tunnel de type VXLAN.");
      return;
    }
    if (srcMember.id === dstMember.id) {
        setError("Le membre source et le membre destination ne peuvent pas être identiques.");
        return;
    }
    
    setIsLoading(true);
    setError(null);
    try {
      const tunnelData = {
        nom,
        description,
        ipSource: srcMember.ip_simulee, // Le backend attend les IPs
        ipDest: dstMember.ip_simulee,
        protocol,
        sourcePort: sourcePort === '' ? null : Number(sourcePort),
        destPort: destPort === '' ? null : Number(destPort),
        policy_id: policyId === '' ? null : Number(policyId),
        tunnel_type: tunnelType,
        vni: tunnelType === 'VXLAN' ? Number(vni) : null
      };
      await apiService.createTunnel(tunnelData);
      onSuccess();
      handleClose();
    } catch (err: any) {
      if (isAxiosError(err) && err.response?.status === 403) {
        setError(null); // Ne pas afficher l'erreur dans ce modal
        handleClose(); // Fermer ce modal
        onAuthError(); // Appeler le parent pour ouvrir le modal d'erreur
      } else {
        setError(err.response?.data?.error || "Une erreur est survenue.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setNom('');
    setDescription('');
    setSrcMemberId('');
    setDstMemberId('');
    setPolicyId('');
    setProtocol('ANY');
    setSourcePort('');
    setDestPort('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/50 p-5 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl rounded-2xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-700/80 dark:bg-slate-800">
        <button onClick={handleClose} className="absolute top-6 right-6 rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-700">
          <XMarkIcon className="h-6 w-6" />
        </button>
        <div className="border-b border-slate-200 bg-slate-50/50 p-8 dark:border-slate-700/80 dark:bg-slate-900/50">
          <h2 className="flex items-center gap-3 text-2xl font-bold text-slate-800 dark:text-slate-100">
            <LinkIcon className="h-7 w-7 text-blue-600 dark:text-blue-500" />
            Créer un nouveau tunnel
          </h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Configurez les paramètres de votre nouveau tunnel VPN.</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="max-h-[calc(80vh-200px)] overflow-y-auto p-8">
            {/* Informations Générales */}
            <div className="mb-8">
              <h3 className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-3 text-lg font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                  <InformationCircleIcon className="h-6 w-6 text-blue-600 dark:text-blue-500" />
                  Informations Générales
              </h3>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                      <label htmlFor="tunnelName" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">Nom du Tunnel <span className="text-red-500">*</span></label>
                      <input type="text" id="tunnelName" value={nom} onChange={(e) => setNom(e.target.value)} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" required />
                  </div>
                  <div>
                      <label htmlFor="description" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">Description</label>
                      <input type="text" id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" />
                  </div>
              </div>
            </div>
                {/* Points de Terminaison */}
              <div className="mb-8">
                <h3 className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-3 text-lg font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                  <MapPinIcon className="h-6 w-6 text-blue-600 dark:text-blue-500" />
                  Points de Terminaison
                </h3>
                 <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                      <label htmlFor="srcMember" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">Membre Source <span className="text-red-500">*</span></label>
                      <select id="srcMember" value={srcMemberId} onChange={(e) => setSrcMemberId(Number(e.target.value))} className="w-full cursor-pointer rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" required>
                          <option value="" disabled>Sélectionner...</option>
                          {members.map(member => <option key={member.id} value={member.id}>{member.nom} ({member.ip_simulee})</option>)}
                      </select>
                  </div>
                  <div>
                      <label htmlFor="dstMember" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">Membre Destination <span className="text-red-500">*</span></label>
                      <select id="dstMember" value={dstMemberId} onChange={(e) => setDstMemberId(Number(e.target.value))} className="w-full cursor-pointer rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" required>
                          <option value="" disabled>Sélectionner...</option>
                          {members.map(member => <option key={member.id} value={member.id}>{member.nom} ({member.ip_simulee})</option>)}
                      </select>
                  </div>
              </div>
            </div>
            {/* Sécurité et Flux */}
            <div>
              <h3 className="mb-5 flex items-center gap-3 border-b border-slate-200 pb-3 text-lg font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                  <ShieldCheckIcon className="h-6 w-6 text-blue-600 dark:text-blue-500" />
                  Sécurité et Flux (Optionnel)
              </h3>
               {/* ✅ NOUVEAUX CHAMPS DANS LE FORMULAIRE */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                      <label htmlFor="tunnelType" className="mb-2 block text-sm font-semibold">Type de Tunnel</label>
                      <select id="tunnelType" value={tunnelType} onChange={(e) => setTunnelType(e.target.value)} className="w-full cursor-pointer rounded-lg ...">
                          <option value="FLOW_BASED">Simple (Basé sur les flux)</option>
                          <option value="VXLAN">VXLAN (Overlay)</option>
                      </select>
                  </div>

                  {/* Champ VNI qui n'apparaît que si le type VXLAN est sélectionné */}
                  {tunnelType === 'VXLAN' && (
                    <div>
                        <label htmlFor="vni" className="mb-2 block text-sm font-semibold">VNI (VXLAN ID) <span className="text-red-500">*</span></label>
                        <input type="number" id="vni" value={vni} onChange={(e) => setVni(e.target.value ? Number(e.target.value) : '')} className="w-full rounded-lg ..." required />
                    </div>
                  )}
                </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                      <label htmlFor="securityPolicy" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-200">Politique de Sécurité</label>
                      <select id="securityPolicy" value={policyId} onChange={(e) => setPolicyId(e.target.value ? Number(e.target.value) : '')} className="w-full cursor-pointer rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                          <option value="">Aucune</option>
                          {policies.map(policy => <option key={policy.id} value={policy.id}>{policy.nom}</option>)}
                      </select>
                  </div>
                   <div>
                      <label htmlFor="protocol" className="mb-2 block text-sm font-semibold">Protocole</label>
                      <select id="protocol" value={protocol} onChange={(e) => setProtocol(e.target.value)} className="w-full cursor-pointer rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900">
                          <option value="ANY">ANY</option>
                          <option value="TCP">TCP</option>
                          <option value="UDP">UDP</option>
                          <option value="ICMP">ICMP</option>
                      </select>
                  </div>
                  <div>
                      <label htmlFor="sourcePort" className="mb-2 block text-sm font-semibold">Port Source</label>
                      <input type="number" id="sourcePort" value={sourcePort} onChange={(e) => setSourcePort(e.target.value ? Number(e.target.value) : '')} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900" />
                  </div>
                  <div>
                      <label htmlFor="destPort" className="mb-2 block text-sm font-semibold">Port Destination</label>
                      <input type="number" id="destPort" value={destPort} onChange={(e) => setDestPort(e.target.value ? Number(e.target.value) : '')} className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 p-3 text-sm transition-colors focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900" />
                  </div>
              </div>
            </div>
            {error && <p className="mt-4 text-center text-sm text-red-500">{error}</p>}
          </div>
          <div className="flex justify-end gap-4 border-t border-slate-200 bg-slate-50/50 p-6 dark:border-slate-700/80 dark:bg-slate-900/50">
            <button type="button" onClick={handleClose} className="rounded-lg bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-100 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600">Annuler</button>
            <button type="submit" disabled={isLoading} className="rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50">
              {isLoading ? 'Création...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTunnelModal;