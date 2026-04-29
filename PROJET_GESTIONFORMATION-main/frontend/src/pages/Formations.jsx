import React, { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/Dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/Table";
import { Plus, Pencil, Trash2, Search, Users, User } from "lucide-react";
import { getFormations, createFormation, updateFormation, deleteFormation, getDomaines, getFormateurs, getParticipants, updateFormationParticipants } from "../services/api";
import { useAuth } from "../contexts/AuthContext";

export default function Formations() {
  const { userRole } = useAuth();
  const [formations, setFormations] = useState([]);
  const [domaines, setDomaines] = useState([]);
  const [formateurs, setFormateurs] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    titre: "",
    annee: new Date().getFullYear(),
    duree: 1,
    budget: 0,
    domaine: null,
    formateur: null,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  // State for participants modal
  const [participantsModalOpen, setParticipantsModalOpen] = useState(false);
  const [selectedFormation, setSelectedFormation] = useState(null);
  const [allParticipants, setAllParticipants] = useState([]);
  const [selectedParticipantIds, setSelectedParticipantIds] = useState([]);
  const [loadingParticipants, setLoadingParticipants] = useState(false);
  const [savingParticipants, setSavingParticipants] = useState(false);
  const [participantSearch, setParticipantSearch] = useState("");
  // Helper to get a nice color based on formateur ID (for visual variety)
  const getFormateurColor = (id) => {
    const colors = [
      "bg-blue-100 text-blue-800",
      "bg-green-100 text-green-800",
      "bg-purple-100 text-purple-800",
      "bg-amber-100 text-amber-800",
      "bg-rose-100 text-rose-800",
      "bg-indigo-100 text-indigo-800",
      "bg-teal-100 text-teal-800",
      "bg-cyan-100 text-cyan-800",
    ];
    return colors[id % colors.length];
  };

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    const [f, d, fo] = await Promise.all([getFormations(), getDomaines(), getFormateurs()]);
    setFormations(f.data);
    setDomaines(d.data);
    setFormateurs(fo.data);
  };
const filteredParticipants = allParticipants.filter(p =>
  `${p.nom} ${p.prenom}`.toLowerCase().includes(participantSearch.toLowerCase())
);
  const isFormValid = form.titre?.trim() !== "" && form.annee && form.duree > 0 && form.budget >= 0 && form.domaine && form.formateur;

  const validateField = (field, value) => {
    let error = "";
    if (field === "titre" && (!value || value.trim() === "")) error = "Titre obligatoire";
    if (field === "annee" && (!value || value < 2000 || value > 2030)) error = "Année entre 2000 et 2030";
    if (field === "duree" && (!value || value < 1)) error = "Durée minimale 1 jour";
    if (field === "budget" && (value === undefined || value < 0)) error = "Budget ≥ 0";
    if (field === "domaine" && !value) error = "Domaine obligatoire";
    if (field === "formateur" && !value) error = "Formateur obligatoire";
    setErrors(prev => ({ ...prev, [field]: error }));
    return error === "";
  };

  const handleFieldChange = (field, value) => {
    setForm({ ...form, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: "" });
  };

  const handleSubmit = async () => {
    if (!validateField("titre", form.titre)) return;
    if (!validateField("annee", form.annee)) return;
    if (!validateField("duree", form.duree)) return;
    if (!validateField("budget", form.budget)) return;
    if (!validateField("domaine", form.domaine)) return;
    if (!validateField("formateur", form.formateur)) return;

    setSubmitting(true);
    const payload = {
      titre: form.titre,
      annee: parseInt(form.annee, 10),
      duree: parseInt(form.duree, 10),
      budget: parseFloat(form.budget),
      domaine: form.domaine ? { id: parseInt(form.domaine) } : null,
      formateur: form.formateur ? { id: parseInt(form.formateur) } : null,
    };
    try {
      if (editing) await updateFormation(editing.id, payload);
      else await createFormation(payload);
      setOpen(false);
      setEditing(null);
      setForm({ titre: "", annee: new Date().getFullYear(), duree: 1, budget: 0, domaine: null, formateur: null });
      setErrors({});
      loadAll();
    } catch (err) {
      alert("Erreur : " + (err.response?.data?.message || "Vérifiez les données"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteFormation(id);
      loadAll();
    } catch (error) {
      alert("Impossible de supprimer cette formation.");
    }
  };

  const openParticipantsModal = async (formation) => {
    setSelectedFormation(formation);
    setParticipantsModalOpen(true);
    setLoadingParticipants(true);
    try {
      const res = await getParticipants();
      const all = res.data;
      setAllParticipants(all);
      const existingIds = formation.participants?.map(p => p.id) || [];
      setSelectedParticipantIds(existingIds);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingParticipants(false);
    }
  };

  const toggleParticipant = (participantId) => {
    setSelectedParticipantIds(prev =>
      prev.includes(participantId)
        ? prev.filter(id => id !== participantId)
        : [...prev, participantId]
    );
  };

  const saveParticipants = async () => {
    if (!selectedFormation) return;
    setSavingParticipants(true);
    try {
      await updateFormationParticipants(selectedFormation.id, selectedParticipantIds);
      loadAll();
      setParticipantsModalOpen(false);
      setSelectedFormation(null);
    } catch (err) {
      alert("Erreur lors de la mise à jour des participants");
    } finally {
      setSavingParticipants(false);
    }
  };

  const filtered = formations
  .filter(f => f.titre.toLowerCase().includes(search.toLowerCase()))
  .sort((a, b) => b.annee - a.annee); // descending order (newest first)
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div><h1 className="text-3xl font-bold">Formations</h1><p className="text-slate-500">Gérer le catalogue des formations</p></div>
        {(userRole === "admin" || userRole === "simple") && (
          <Button onClick={() => { setEditing(null); setForm({ titre: "", annee: new Date().getFullYear(), duree: 1, budget: 0, domaine: null, formateur: null }); setErrors({}); setOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" /> Nouvelle formation
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Rechercher..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titre</TableHead>
                <TableHead>Année</TableHead>
                <TableHead>Durée</TableHead>
                <TableHead>Budget</TableHead>
                <TableHead>Domaine</TableHead>
                <TableHead>Formateur</TableHead>
                <TableHead>Participants</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(f => {
                const participantCount = f.participants?.length || 0;
                const formateur = f.formateur;
                const formateurName = formateur ? `${formateur.nom} ${formateur.prenom}` : null;
                const colorClass = formateur ? getFormateurColor(formateur.id) : "bg-gray-100 text-gray-500";

                return (
                  <TableRow key={f.id}>
                    <TableCell className="font-medium">{f.titre}</TableCell>
                    <TableCell>{f.annee}</TableCell>
                    <TableCell>{f.duree} j</TableCell>
                    <TableCell>{f.budget} DT</TableCell>
                    <TableCell>{f.domaine?.libelle}</TableCell>
                    <TableCell>
                      {formateur ? (
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-500" />
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
                            {formateurName}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-sm">Non assigné</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => openParticipantsModal(f)}
                        className="flex items-center gap-2 px-2 py-1 bg-blue-50 hover:bg-blue-100 rounded-full transition-colors"
                      >
                        <Users className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-semibold text-blue-700">{participantCount}</span>
                      </button>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => { setEditing(f); setForm({ titre: f.titre, annee: f.annee, duree: f.duree, budget: f.budget, domaine: f.domaine?.id, formateur: f.formateur?.id }); setErrors({}); setOpen(true); }}><Pencil className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(f.id)}><Trash2 className="w-4 h-4" /></Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Modal Add/Edit – unchanged, includes required formateur */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader><DialogTitle>{editing ? "Modifier" : "Ajouter"} une formation</DialogTitle></DialogHeader>
        <DialogContent className="space-y-4">
          <div><Label><span className="text-red-500">*</span> Titre</Label>
            <Input value={form.titre} onChange={e => handleFieldChange("titre", e.target.value)} onBlur={e => validateField("titre", e.target.value)} className={errors.titre ? "border-red-500" : ""} />
            {errors.titre && <p className="text-red-500 text-xs mt-1">{errors.titre}</p>}
          </div>
          <div><Label><span className="text-red-500">*</span> Année</Label>
            <Input type="number" value={form.annee} onChange={e => handleFieldChange("annee", e.target.value)} onBlur={e => validateField("annee", e.target.value)} className={errors.annee ? "border-red-500" : ""} />
            {errors.annee && <p className="text-red-500 text-xs mt-1">{errors.annee}</p>}
          </div>
          <div><Label><span className="text-red-500">*</span> Durée (jours)</Label>
            <Input type="number" value={form.duree} onChange={e => handleFieldChange("duree", e.target.value)} onBlur={e => validateField("duree", e.target.value)} className={errors.duree ? "border-red-500" : ""} />
            {errors.duree && <p className="text-red-500 text-xs mt-1">{errors.duree}</p>}
          </div>
          <div><Label><span className="text-red-500">*</span> Budget (DT)</Label>
            <Input type="number" step="0.01" value={form.budget} onChange={e => handleFieldChange("budget", e.target.value)} onBlur={e => validateField("budget", e.target.value)} className={errors.budget ? "border-red-500" : ""} />
            {errors.budget && <p className="text-red-500 text-xs mt-1">{errors.budget}</p>}
          </div>
          <div><Label><span className="text-red-500">*</span> Domaine</Label>
            <select className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ${errors.domaine ? "border-red-500" : ""}`}
              value={form.domaine || ""} onChange={e => handleFieldChange("domaine", e.target.value ? parseInt(e.target.value) : null)} onBlur={() => validateField("domaine", form.domaine)}>
              <option value="">Choisir un domaine</option>{domaines.map(d => <option key={d.id} value={d.id}>{d.libelle}</option>)}
            </select>{errors.domaine && <p className="text-red-500 text-xs mt-1">{errors.domaine}</p>}
          </div>
          <div><Label><span className="text-red-500">*</span> Formateur</Label>
            <select className={`flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ${errors.formateur ? "border-red-500" : ""}`}
              value={form.formateur || ""} onChange={e => handleFieldChange("formateur", e.target.value ? parseInt(e.target.value) : null)} onBlur={() => validateField("formateur", form.formateur)}>
              <option value="">Choisir un formateur</option>{formateurs.map(f => <option key={f.id} value={f.id}>{f.nom} {f.prenom}</option>)}
            </select>{errors.formateur && <p className="text-red-500 text-xs mt-1">{errors.formateur}</p>}
          </div>
          <Button onClick={handleSubmit} disabled={submitting || !isFormValid}>{submitting ? "En cours..." : "Enregistrer"}</Button>
        </DialogContent>
      </Dialog>

      {/* Participants modal – unchanged */}
      {/* Modal for managing participants of a formation - Modern & Scrollable */}
<Dialog open={participantsModalOpen} onOpenChange={setParticipantsModalOpen}>
  <DialogHeader className="px-6 pt-6 pb-2">
    <DialogTitle className="text-xl font-bold">
      Gérer les participants
    </DialogTitle>
    <p className="text-sm text-gray-500 mt-1">
      Formation : <span className="font-medium text-gray-700">{selectedFormation?.titre}</span>
    </p>
  </DialogHeader>
  <DialogContent className="max-w-2xl p-0 flex flex-col h-[80vh] sm:h-auto sm:max-h-[80vh]">
    {loadingParticipants ? (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    ) : (
      <>
        {/* Search input (sticky) */}
        <div className="sticky top-0 bg-white z-10 px-6 pt-4 pb-2 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un participant..."
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={participantSearch}
              onChange={(e) => setParticipantSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Scrollable participant list */}
        <div className="overflow-y-auto flex-1 px-6 py-3">
          {filteredParticipants.length === 0 ? (
            <p className="text-center text-gray-500 py-8">Aucun participant trouvé</p>
          ) : (
            <div className="space-y-2">
              {filteredParticipants.map((p) => (
                <label
                  key={p.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedParticipantIds.includes(p.id)}
                    onChange={() => toggleParticipant(p.id)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-800">
                      {p.nom} {p.prenom}
                    </p>
                    <p className="text-sm text-gray-500">{p.email}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Footer with action buttons (sticky) */}
        <div className="sticky bottom-0 bg-white border-t px-6 py-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setParticipantsModalOpen(false)}>
            Annuler
          </Button>
          <Button onClick={saveParticipants} disabled={savingParticipants}>
            {savingParticipants ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </div>
      </>
    )}
  </DialogContent>
</Dialog>
    </div>
  );
}