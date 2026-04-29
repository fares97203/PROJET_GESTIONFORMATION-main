import React, { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Select } from "../components/ui/Select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/Dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/Table";
import { Badge } from "../components/ui/Badge";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { getFormateurs, createFormateur, updateFormateur, deleteFormateur, getEmployeurs } from "../services/api";
import { useAuth } from "../contexts/AuthContext";

export default function Formateurs() {
  const { userRole } = useAuth();
  const [formateurs, setFormateurs] = useState([]);
  const [employeurs, setEmployeurs] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ nom: "", prenom: "", email: "", tel: "", type: "interne", employeur: null });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => { loadAll(); }, []);

  const loadAll = async () => {
    const [f, e] = await Promise.all([getFormateurs(), getEmployeurs()]);
    setFormateurs(f.data);
    setEmployeurs(e.data);
  };

  // Requis : nom, prenom, type, tel (obligatoire)
  const isFormValid = form.nom?.trim() !== "" && form.prenom?.trim() !== "" && form.type !== "" && form.tel?.trim() !== "";

  const validateField = (field, value) => {
    let error = "";
    if (field === "nom" && (!value || value.trim() === "")) error = "Nom obligatoire";
    if (field === "prenom" && (!value || value.trim() === "")) error = "Prénom obligatoire";
    if (field === "type" && !value) error = "Type obligatoire";
    if (field === "tel" && (!value || value.trim() === "")) error = "Téléphone obligatoire";
    if (field === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = "Email invalide";
    if (field === "tel" && value && !/^[0-9+\-\s]{8,}$/.test(value)) error = "Téléphone invalide (min 8 chiffres)";
    setErrors(prev => ({ ...prev, [field]: error }));
    return error === "";
  };

  const handleFieldChange = (field, value) => {
    setForm({ ...form, [field]: value });
    if (errors[field]) setErrors({ ...errors, [field]: "" });
  };

  const handleSubmit = async () => {
    if (!validateField("nom", form.nom)) return;
    if (!validateField("prenom", form.prenom)) return;
    if (!validateField("type", form.type)) return;
    if (!validateField("tel", form.tel)) return;
    if (form.email && !validateField("email", form.email)) return;

    setSubmitting(true);
    const payload = { ...form, employeur: form.employeur ? { id: parseInt(form.employeur) } : null };
    try {
      if (editing) await updateFormateur(editing.id, payload);
      else await createFormateur(payload);
      setOpen(false);
      loadAll();
      setForm({ nom: "", prenom: "", email: "", tel: "", type: "interne", employeur: null });
      setErrors({});
    } catch (err) {
      alert("Erreur : " + (err.response?.data?.message || "Vérifiez les données"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteFormateur(id);
      loadAll();
    } catch (error) {
      alert("Impossible de supprimer ce formateur.");
    }
  };

  const filtered = formateurs.filter(f => `${f.nom} ${f.prenom}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div><h1 className="text-3xl font-bold">Formateurs</h1><p className="text-slate-500">Gérer les intervenants</p></div>
        {(userRole === "admin" || userRole === "simple") && (
          <Button onClick={() => { setEditing(null); setForm({ nom: "", prenom: "", email: "", tel: "", type: "interne", employeur: null }); setErrors({}); setOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" /> Nouveau formateur
          </Button>
        )}
      </div>

      <Card>
        <CardHeader><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><Input placeholder="Rechercher..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} /></div></CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Nom complet</TableHead><TableHead>Email</TableHead><TableHead>Téléphone</TableHead><TableHead>Type</TableHead><TableHead>Employeur</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>
              {filtered.map(f => (
                <TableRow key={f.id}>
                  <TableCell className="font-medium">{f.nom} {f.prenom}</TableCell>
                  <TableCell>{f.email}</TableCell>
                  <TableCell>{f.tel}</TableCell>
                  <TableCell><Badge variant={f.type === "interne" ? "default" : "secondary"}>{f.type}</Badge></TableCell>
                  <TableCell>{f.employeur?.nomEmployeur || "-"}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => { setEditing(f); setForm({ nom: f.nom, prenom: f.prenom, email: f.email, tel: f.tel, type: f.type, employeur: f.employeur?.id || null }); setErrors({}); setOpen(true); }}><Pencil className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(f.id)}><Trash2 className="w-4 h-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader><DialogTitle>{editing ? "Modifier" : "Ajouter"} un formateur</DialogTitle></DialogHeader>
        <DialogContent className="space-y-4">
          <div><Label><span className="text-red-500">*</span> Nom</Label>
            <Input value={form.nom} onChange={e => handleFieldChange("nom", e.target.value)} onBlur={e => validateField("nom", e.target.value)} className={errors.nom ? "border-red-500" : ""} />
            {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
          </div>
          <div><Label><span className="text-red-500">*</span> Prénom</Label>
            <Input value={form.prenom} onChange={e => handleFieldChange("prenom", e.target.value)} onBlur={e => validateField("prenom", e.target.value)} className={errors.prenom ? "border-red-500" : ""} />
            {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom}</p>}
          </div>
          <div><Label>Email</Label>
            <Input type="email" value={form.email} onChange={e => handleFieldChange("email", e.target.value)} onBlur={e => validateField("email", e.target.value)} className={errors.email ? "border-red-500" : ""} />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
          </div>
          <div><Label><span className="text-red-500">*</span> Téléphone</Label>
            <Input value={form.tel} onChange={e => handleFieldChange("tel", e.target.value)} onBlur={e => validateField("tel", e.target.value)} className={errors.tel ? "border-red-500" : ""} />
            {errors.tel && <p className="text-red-500 text-xs mt-1">{errors.tel}</p>}
          </div>
          <div><Label><span className="text-red-500">*</span> Type</Label>
            <Select value={form.type} onChange={e => handleFieldChange("type", e.target.value)} onBlur={() => validateField("type", form.type)} className={errors.type ? "border-red-500" : ""}>
              <option value="interne">Interne</option><option value="externe">Externe</option>
            </Select>
            {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
          </div>
          {form.type === "externe" && (
            <div><Label>Employeur</Label>
              <Select value={form.employeur || ""} onChange={e => handleFieldChange("employeur", e.target.value)}>
                <option value="">Choisir</option>{employeurs.map(e => <option key={e.id} value={e.id}>{e.nomEmployeur}</option>)}
              </Select>
            </div>
          )}
          <Button onClick={handleSubmit} disabled={submitting || !isFormValid}>{submitting ? "En cours..." : "Enregistrer"}</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}