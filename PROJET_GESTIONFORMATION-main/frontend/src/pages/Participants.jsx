import React, { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Select } from "../components/ui/Select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/Dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/Table";
import { Plus, Pencil, Trash2, Search, GraduationCap, Mail, CheckCircle, AlertCircle } from "lucide-react";
import { getParticipants, createParticipant, updateParticipant, deleteParticipant, getStructures, getProfils, getFormations } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { sendFormationConfirmationEmail, sendWelcomeEmail } from "../services/emailService";

export default function Participants() {
  const { userRole } = useAuth();
  const [participants, setParticipants] = useState([]);
  const [structures, setStructures] = useState([]);
  const [profils, setProfils] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nom: "", prenom: "", email: "", tel: "", structure: null, profil: null });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");
  
  // États pour l'envoi d'email
  const [sendEmail, setSendEmail] = useState(true);
  const [emailStatus, setEmailStatus] = useState(null);
  const [selectedFormation, setSelectedFormation] = useState(null);
  const [formationsList, setFormationsList] = useState([]);
  const [showFormationSelect, setShowFormationSelect] = useState(false);

  const [formationsModalOpen, setFormationsModalOpen] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [participantFormations, setParticipantFormations] = useState([]);
  const [loadingFormations, setLoadingFormations] = useState(false);
  const [allFormations, setAllFormations] = useState([]);

  useEffect(() => { loadAll(); }, []);

  useEffect(() => {
    // Charger les formations pour le sélecteur
    const loadFormations = async () => {
      const f = await getFormations();
      setFormationsList(f.data);
    };
    loadFormations();
  }, []);

  const loadAll = async () => {
    const [p, s, pr, f] = await Promise.all([getParticipants(), getStructures(), getProfils(), getFormations()]);
    setParticipants(p.data);
    setStructures(s.data);
    setProfils(pr.data);
    setAllFormations(f.data);
  };

  // Requis : nom, prenom, tel (obligatoire)
  const isFormValid = form.nom?.trim() !== "" && form.prenom?.trim() !== "" && form.tel?.trim() !== "";

  const validateField = (field, value) => {
    let error = "";
    if (field === "nom" && (!value || value.trim() === "")) error = "Nom obligatoire";
    if (field === "prenom" && (!value || value.trim() === "")) error = "Prénom obligatoire";
    if (field === "tel" && (!value || value.trim() === "")) error = "Téléphone obligatoire";
    if (field === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = "Email invalide";
    if (field === "tel" && value && !/^[0-9+\-\s]{8,}$/.test(value)) error = "Téléphone invalide (min 8 chiffres)";
    setErrors(prev => ({ ...prev, [field]: error }));
    return error === "";
  };

  const handleFieldChange = (field, value) => {
    setForm({ ...form, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: "" });
    // Réinitialiser le statut d'email quand l'email change
    if (field === "email") setEmailStatus(null);
  };

  // Fonction pour envoyer l'email de confirmation
  const sendConfirmationEmail = async (participant, formation) => {
    try {
      // Récupérer le formateur de la formation
      const formateurResponse = await api.get(`/formations/${formation.id}/formateur`);
      const formateur = formateurResponse.data;
      
      await sendFormationConfirmationEmail(participant, formation, formateur);
      return { success: true, message: "Email de confirmation envoyé avec succès" };
    } catch (error) {
      console.error("Erreur envoi email:", error);
      return { success: false, message: "L'email n'a pas pu être envoyé mais le participant a bien été ajouté" };
    }
  };

  const handleSubmit = async () => {
    if (!validateField("nom", form.nom)) return;
    if (!validateField("prenom", form.prenom)) return;
    if (!validateField("tel", form.tel)) return;
    if (form.email && !validateField("email", form.email)) return;

    setSubmitting(true);
    setEmailStatus(null);
    
    const payload = { 
      ...form, 
      structure: form.structure ? { id: parseInt(form.structure) } : null, 
      profil: form.profil ? { id: parseInt(form.profil) } : null 
    };
    
    try {
      let newParticipant;
      if (editing) {
        await updateParticipant(editing.id, payload);
        newParticipant = { ...editing, ...payload };
      } else {
        const response = await createParticipant(payload);
        newParticipant = response.data;
        
        // Envoyer l'email de bienvenue si l'option est cochée et si l'email existe
        if (sendEmail && newParticipant.email && form.email) {
          try {
            await sendWelcomeEmail(newParticipant);
            setEmailStatus({ success: true, message: "Email de bienvenue envoyé avec succès" });
          } catch (emailError) {
            setEmailStatus({ success: false, message: "L'email de bienvenue n'a pas pu être envoyé" });
          }
        }
        
        // Si une formation est sélectionnée, ajouter le participant et envoyer l'email de confirmation
        if (selectedFormation && !editing) {
          try {
            // Ajouter le participant à la formation
            await api.post(`/formations/${selectedFormation}/participants`, {
              participantId: newParticipant.id
            });
            
            // Envoyer l'email de confirmation de formation
            const formation = formationsList.find(f => f.id === parseInt(selectedFormation));
            if (formation && sendEmail && newParticipant.email) {
              const emailResult = await sendConfirmationEmail(newParticipant, formation);
              if (!emailStatus) setEmailStatus(emailResult);
            }
          } catch (error) {
            console.error("Erreur lors de l'ajout à la formation:", error);
          }
        }
      }
      
      setOpen(false);
      loadAll();
      resetForm();
      
      // Afficher un message de succès
      if (emailStatus?.success) {
        alert("Participant ajouté avec succès ! " + emailStatus.message);
      } else {
        alert("Participant ajouté avec succès !");
      }
      
    } catch (err) {
      alert("Erreur : " + (err.response?.data?.message || "Vérifiez les données"));
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({ nom: "", prenom: "", email: "", tel: "", structure: null, profil: null });
    setErrors({});
    setSelectedFormation(null);
    setShowFormationSelect(false);
    setEmailStatus(null);
    setSendEmail(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce participant ?")) {
      try {
        await deleteParticipant(id);
        loadAll();
      } catch (error) {
        alert("Impossible de supprimer ce participant.");
      }
    }
  };

  const getFormationsForParticipant = (participantId) => {
    return allFormations.filter(formation =>
      formation.participants?.some(p => p.id === participantId)
    );
  };

  const openFormationsModal = (participant) => {
    setSelectedParticipant(participant);
    setFormationsModalOpen(true);
    setLoadingFormations(true);
    setTimeout(() => {
      const formations = getFormationsForParticipant(participant.id);
      setParticipantFormations(formations);
      setLoadingFormations(false);
    }, 100);
  };

  const filtered = participants
    .filter(p => `${p.nom} ${p.prenom}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.nom.localeCompare(b.nom));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Participants</h1>
          <p className="text-slate-500">Gérer les stagiaires</p>
        </div>
        {(userRole === "admin" || userRole === "simple") && (
          <Button onClick={() => { 
            setEditing(null); 
            resetForm(); 
            setOpen(true); 
          }}>
            <Plus className="w-4 h-4 mr-2" /> Nouveau participant
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Rechercher..." 
              className="pl-10" 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nom complet</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Téléphone</TableHead>
                <TableHead>Structure</TableHead>
                <TableHead>Profil</TableHead>
                <TableHead>Formations</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(p => {
                const formationCount = getFormationsForParticipant(p.id).length;
                return (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">{p.nom} {p.prenom}</TableCell>
                    <TableCell>{p.email || "-"}</TableCell>
                    <TableCell>{p.tel}</TableCell>
                    <TableCell>{p.structure?.libelle || "-"}</TableCell>
                    <TableCell>{p.profil?.libelle || "-"}</TableCell>
                    <TableCell>
                      <button 
                        onClick={() => openFormationsModal(p)} 
                        className="flex items-center gap-2 px-2 py-1 bg-green-50 hover:bg-green-100 rounded-full transition-colors"
                      >
                        <GraduationCap className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-semibold text-green-700">{formationCount}</span>
                      </button>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => { 
                        setEditing(p); 
                        setForm({ 
                          nom: p.nom, 
                          prenom: p.prenom, 
                          email: p.email || "", 
                          tel: p.tel, 
                          structure: p.structure?.id || null, 
                          profil: p.profil?.id || null 
                        }); 
                        setErrors({}); 
                        setOpen(true); 
                      }}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(p.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialogue d'ajout/modification de participant */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader>
          <DialogTitle>{editing ? "Modifier" : "Ajouter"} un participant</DialogTitle>
        </DialogHeader>
        <DialogContent className="space-y-4 max-h-[90vh] overflow-y-auto">
          <div>
            <Label><span className="text-red-500">*</span> Nom</Label>
            <Input 
              value={form.nom} 
              onChange={e => handleFieldChange("nom", e.target.value)} 
              onBlur={e => validateField("nom", e.target.value)} 
              className={errors.nom ? "border-red-500" : ""} 
            />
            {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
          </div>
          
          <div>
            <Label><span className="text-red-500">*</span> Prénom</Label>
            <Input 
              value={form.prenom} 
              onChange={e => handleFieldChange("prenom", e.target.value)} 
              onBlur={e => validateField("prenom", e.target.value)} 
              className={errors.prenom ? "border-red-500" : ""} 
            />
            {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom}</p>}
          </div>
          
          <div>
            <Label>Email</Label>
            <Input 
              type="email" 
              value={form.email} 
              onChange={e => handleFieldChange("email", e.target.value)} 
              onBlur={e => validateField("email", e.target.value)} 
              className={errors.email ? "border-red-500" : ""} 
              placeholder="exemple@email.com"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>
          
          <div>
            <Label><span className="text-red-500">*</span> Téléphone</Label>
            <Input 
              value={form.tel} 
              onChange={e => handleFieldChange("tel", e.target.value)} 
              onBlur={e => validateField("tel", e.target.value)} 
              className={errors.tel ? "border-red-500" : ""} 
              placeholder="ex: 12345678"
            />
            {errors.tel && <p className="text-red-500 text-xs mt-1">{errors.tel}</p>}
          </div>
          
          <div>
            <Label>Structure</Label>
            <Select value={form.structure || ""} onChange={e => setForm({...form, structure: e.target.value})}>
              <option value="">Choisir</option>
              {structures.map(s => <option key={s.id} value={s.id}>{s.libelle}</option>)}
            </Select>
          </div>
          
          <div>
            <Label>Profil</Label>
            <Select value={form.profil || ""} onChange={e => setForm({...form, profil: e.target.value})}>
              <option value="">Choisir</option>
              {profils.map(p => <option key={p.id} value={p.id}>{p.libelle}</option>)}
            </Select>
          </div>

          {/* Option d'inscription à une formation (uniquement pour les nouveaux participants) */}
          {!editing && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Inscrire à une formation</Label>
                <button
                  type="button"
                  onClick={() => setShowFormationSelect(!showFormationSelect)}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  {showFormationSelect ? "Masquer" : "Afficher"}
                </button>
              </div>
              {showFormationSelect && (
                <Select value={selectedFormation || ""} onChange={e => setSelectedFormation(e.target.value)}>
                  <option value="">Aucune formation</option>
                  {formationsList.map(f => (
                    <option key={f.id} value={f.id}>
                      {f.titre} ({f.annee})
                    </option>
                  ))}
                </Select>
              )}
            </div>
          )}

          {/* Option d'envoi d'email */}
          {form.email && !editing && (
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <Mail className="w-5 h-5 text-blue-600" />
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-700">Envoyer une confirmation par email</p>
                <p className="text-xs text-slate-500">Le participant recevra un email de bienvenue</p>
              </div>
              <button
                type="button"
                onClick={() => setSendEmail(!sendEmail)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  sendEmail ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    sendEmail ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          )}

          {/* Statut d'envoi d'email */}
          {emailStatus && (
            <div className={`p-3 rounded-lg flex items-center gap-2 ${
              emailStatus.success ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'
            }`}>
              {emailStatus.success ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span className="text-sm">{emailStatus.message}</span>
            </div>
          )}

          <Button onClick={handleSubmit} disabled={submitting || !isFormValid}>
            {submitting ? "En cours..." : "Enregistrer"}
          </Button>
        </DialogContent>
      </Dialog>

      {/* Dialogue des formations du participant */}
      <Dialog open={formationsModalOpen} onOpenChange={setFormationsModalOpen}>
        <DialogHeader>
          <DialogTitle>
            Formations suivies par {selectedParticipant?.nom} {selectedParticipant?.prenom}
          </DialogTitle>
        </DialogHeader>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] flex flex-col p-0">
          {loadingFormations ? (
            <div className="flex justify-center items-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              <div className="overflow-y-auto flex-1 px-6 py-4">
                {participantFormations.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">
                    Ce participant n'est inscrit à aucune formation.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {participantFormations.map((formation) => (
                      <div
                        key={formation.id}
                        className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                      >
                        <h4 className="font-semibold text-gray-800">{formation.titre}</h4>
                        <div className="flex flex-wrap gap-3 mt-2 text-sm text-gray-600">
                          <span className="inline-flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            {formation.annee}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {formation.duree} jour{formation.duree > 1 ? 's' : ''}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
                            </svg>
                            {formation.domaine?.libelle || 'Sans domaine'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="border-t px-6 py-4 flex justify-end">
                <Button variant="outline" onClick={() => setFormationsModalOpen(false)}>
                  Fermer
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}