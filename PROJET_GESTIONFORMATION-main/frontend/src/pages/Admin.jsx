import React, { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/Tabs";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/Table";
import { Badge } from "../components/ui/Badge";
import { Plus, Trash2, Pencil } from "lucide-react";
import {
  getDomaines, createDomaine, updateDomaine, deleteDomaine,
  getStructures, createStructure, updateStructure, deleteStructure,
  getProfils, createProfil, updateProfil, deleteProfil,
  getEmployeurs, createEmployeur, deleteEmployeur,
  getUtilisateurs, deleteUtilisateur,
  createUtilisateur
} from "../services/api";

export default function Admin() {
  const [domaines, setDomaines] = useState([]);
  const [structures, setStructures] = useState([]);
  const [profils, setProfils] = useState([]);
  const [employeurs, setEmployeurs] = useState([]);
  const [utilisateurs, setUtilisateurs] = useState([]);

  const [newDomaine, setNewDomaine] = useState("");
  const [newStructure, setNewStructure] = useState("");
  const [newProfil, setNewProfil] = useState("");
  const [newEmployeur, setNewEmployeur] = useState("");
  const [newUser, setNewUser] = useState({ login: "", password: "", roleId: 1 });
  const [editingId, setEditingId] = useState(null);
  const [editVal, setEditVal] = useState("");
  const [userMsg, setUserMsg] = useState("");

  const [passwordStrength, setPasswordStrength] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    digit: false,
  });
  const [passwordTouched, setPasswordTouched] = useState(false);

  // Track active tab
  const [activeTab, setActiveTab] = useState("utilisateurs");

  useEffect(() => { loadAll(); }, []);

  // Reset user form every time active tab becomes "utilisateurs"
  useEffect(() => {
    if (activeTab === "utilisateurs") {
      setNewUser({ login: "", password: "", roleId: 1 });
      setPasswordStrength({ length: false, uppercase: false, lowercase: false, digit: false });
      setPasswordTouched(false);
      setUserMsg("");
    }
  }, [activeTab]);

  const loadAll = async () => {
    const [d, s, p, e, u] = await Promise.all([
      getDomaines(), getStructures(), getProfils(), getEmployeurs(), getUtilisateurs()
    ]);
    setDomaines(d.data);
    setStructures(s.data);
    setProfils(p.data);
    setEmployeurs(e.data);
    setUtilisateurs(u.data);
  };

  const validatePassword = (pwd) => {
    return {
      length: pwd.length >= 8,
      uppercase: /[A-Z]/.test(pwd),
      lowercase: /[a-z]/.test(pwd),
      digit: /\d/.test(pwd),
    };
  };

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setNewUser({ ...newUser, password: newPassword });
    setPasswordStrength(validatePassword(newPassword));
    setPasswordTouched(true);
  };

  const isPasswordValid = () => {
    const { length, uppercase, lowercase, digit } = passwordStrength;
    return length && uppercase && lowercase && digit;
  };

  const isFormValid = newUser.login.trim() !== "" && newUser.password !== "" && isPasswordValid();

  const handleCreateUser = async () => {
    if (!isFormValid) return;
    try {
      const payload = {
        login: newUser.login,
        password: newUser.password,
        role: { id: newUser.roleId }
      };
      await createUtilisateur(payload);
      setUserMsg("Utilisateur créé avec succès");
      setNewUser({ login: "", password: "", roleId: 1 });
      setPasswordStrength({ length: false, uppercase: false, lowercase: false, digit: false });
      setPasswordTouched(false);
      loadAll();
      setTimeout(() => setUserMsg(""), 3000);
    } catch (error) {
      const message = error.response?.data?.message || "Erreur lors de la création";
      setUserMsg(message);
      setTimeout(() => setUserMsg(""), 3000);
    }
  };

  const handleDeleteUser = async (id) => { try { await deleteUtilisateur(id); loadAll(); } catch (e) { alert("Impossible de supprimer cet utilisateur."); } };

  // CRUD for tables (unchanged)
  const handleCreateDomaine = async () => { if (!newDomaine) return; await createDomaine({ libelle: newDomaine }); setNewDomaine(""); loadAll(); };
  const handleUpdateDomaine = async (id) => { await updateDomaine(id, { libelle: editVal }); setEditingId(null); loadAll(); };
  const handleDeleteDomaine = async (id) => { try { await deleteDomaine(id); loadAll(); } catch (e) { alert("Impossible de supprimer : utilisé dans des formations."); } };

  const handleCreateStructure = async () => { if (!newStructure) return; await createStructure({ libelle: newStructure }); setNewStructure(""); loadAll(); };
  const handleUpdateStructure = async (id) => { await updateStructure(id, { libelle: editVal }); setEditingId(null); loadAll(); };
  const handleDeleteStructure = async (id) => { try { await deleteStructure(id); loadAll(); } catch (e) { alert("Impossible de supprimer : utilisé par des participants."); } };

  const handleCreateProfil = async () => { if (!newProfil) return; await createProfil({ libelle: newProfil }); setNewProfil(""); loadAll(); };
  const handleUpdateProfil = async (id) => { await updateProfil(id, { libelle: editVal }); setEditingId(null); loadAll(); };
  const handleDeleteProfil = async (id) => { try { await deleteProfil(id); loadAll(); } catch (e) { alert("Impossible de supprimer : utilisé par des participants."); } };

  const handleCreateEmployeur = async () => { if (!newEmployeur) return; await createEmployeur({ nomEmployeur: newEmployeur }); setNewEmployeur(""); loadAll(); };
  const handleDeleteEmployeur = async (id) => { try { await deleteEmployeur(id); loadAll(); } catch (e) { alert("Impossible de supprimer : utilisé par des formateurs."); } };

  const renderTable = (items, label, onUpdate, onDelete) => (
    <Table>
      <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Libellé</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
      <TableBody>
        {items.map(item => (
          <TableRow key={item.id}>
            <TableCell>{item.id}</TableCell>
            <TableCell>
              {editingId === item.id ? <Input value={editVal} onChange={e => setEditVal(e.target.value)} className="w-full" /> : (item.libelle || item.nomEmployeur)}
            </TableCell>
            <TableCell className="text-right space-x-2">
              {editingId === item.id ? <Button size="sm" onClick={() => onUpdate(item.id)}>Sauvegarder</Button> : <Button variant="ghost" size="icon" onClick={() => { setEditingId(item.id); setEditVal(item.libelle || item.nomEmployeur); }}><Pencil className="w-4 h-4" /></Button>}
              <Button variant="ghost" size="icon" onClick={() => onDelete(item.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold">Administration</h1><p className="text-slate-500">Gestion des référentiels et utilisateurs</p></div>
      <Tabs defaultValue="utilisateurs" onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="domaines">Domaines</TabsTrigger>
          <TabsTrigger value="structures">Structures</TabsTrigger>
          <TabsTrigger value="profils">Profils</TabsTrigger>
          <TabsTrigger value="employeurs">Employeurs</TabsTrigger>
          <TabsTrigger value="utilisateurs">Utilisateurs</TabsTrigger>
        </TabsList>

        <TabsContent value="domaines">
          <Card><CardHeader><CardTitle>Domaines</CardTitle><div className="flex gap-2"><Input placeholder="Nouveau domaine" value={newDomaine} onChange={e => setNewDomaine(e.target.value)} className="flex-1" /><Button onClick={handleCreateDomaine}><Plus className="w-4 h-4 mr-1" /> Ajouter</Button></div></CardHeader><CardContent>{renderTable(domaines, "domaine", handleUpdateDomaine, handleDeleteDomaine)}</CardContent></Card>
        </TabsContent>
        <TabsContent value="structures">
          <Card><CardHeader><CardTitle>Structures</CardTitle><div className="flex gap-2"><Input placeholder="Nouvelle structure" value={newStructure} onChange={e => setNewStructure(e.target.value)} className="flex-1" /><Button onClick={handleCreateStructure}><Plus className="w-4 h-4 mr-1" /> Ajouter</Button></div></CardHeader><CardContent>{renderTable(structures, "structure", handleUpdateStructure, handleDeleteStructure)}</CardContent></Card>
        </TabsContent>
        <TabsContent value="profils">
          <Card><CardHeader><CardTitle>Profils</CardTitle><div className="flex gap-2"><Input placeholder="Nouveau profil" value={newProfil} onChange={e => setNewProfil(e.target.value)} className="flex-1" /><Button onClick={handleCreateProfil}><Plus className="w-4 h-4 mr-1" /> Ajouter</Button></div></CardHeader><CardContent>{renderTable(profils, "profil", handleUpdateProfil, handleDeleteProfil)}</CardContent></Card>
        </TabsContent>
        <TabsContent value="employeurs">
          <Card><CardHeader><CardTitle>Employeurs</CardTitle><div className="flex gap-2"><Input placeholder="Nouvel employeur" value={newEmployeur} onChange={e => setNewEmployeur(e.target.value)} className="flex-1" /><Button onClick={handleCreateEmployeur}><Plus className="w-4 h-4 mr-1" /> Ajouter</Button></div></CardHeader><CardContent>
            <Table><TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Nom</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
            <TableBody>{employeurs.map(e => (<TableRow key={e.id}><TableCell>{e.id}</TableCell><TableCell>{e.nomEmployeur}</TableCell><TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => handleDeleteEmployeur(e.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button></TableCell></TableRow>))}</TableBody></Table>
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="utilisateurs">
          <Card>
            <CardHeader>
              <CardTitle>Utilisateurs</CardTitle>
              <div className="flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    placeholder="Login"
                    value={newUser.login}
                    onChange={e => setNewUser({...newUser, login: e.target.value})}
                    className="flex-1"
                    autoComplete="off"
                  />
                  <Input
                    type="password"
                    placeholder="Mot de passe"
                    value={newUser.password}
                    onChange={handlePasswordChange}
                    onBlur={() => setPasswordTouched(true)}
                    className="flex-1"
                    autoComplete="new-password"
                  />
                  <select
                    className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                    value={newUser.roleId}
                    onChange={e => setNewUser({...newUser, roleId: parseInt(e.target.value)})}
                  >
                    <option value="1">SIMPLE</option>
                    <option value="2">RESPONSABLE</option>
                    <option value="3">ADMIN</option>
                  </select>
                  <Button onClick={handleCreateUser} disabled={!isFormValid}>
                    <Plus className="w-4 h-4 mr-1" /> Ajouter
                  </Button>
                </div>

                {passwordTouched && newUser.password !== "" && (
                  <div className="text-sm space-y-1 p-2 bg-gray-50 rounded-md border">
                    <p className="font-medium">Le mot de passe doit contenir :</p>
                    <ul className="list-none space-y-1">
                      <li className={passwordStrength.length ? "text-green-600" : "text-red-500"}>
                        {passwordStrength.length ? "✓" : "✗"} Au moins 8 caractères
                      </li>
                      <li className={passwordStrength.uppercase ? "text-green-600" : "text-red-500"}>
                        {passwordStrength.uppercase ? "✓" : "✗"} Au moins une majuscule (A-Z)
                      </li>
                      <li className={passwordStrength.lowercase ? "text-green-600" : "text-red-500"}>
                        {passwordStrength.lowercase ? "✓" : "✗"} Au moins une minuscule (a-z)
                      </li>
                      <li className={passwordStrength.digit ? "text-green-600" : "text-red-500"}>
                        {passwordStrength.digit ? "✓" : "✗"} Au moins un chiffre (0-9)
                      </li>
                    </ul>
                  </div>
                )}

                {userMsg && (
                  <p className="text-sm" style={{ color: userMsg.includes("succès") ? "green" : "red" }}>
                    {userMsg}
                  </p>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Login</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {utilisateurs.map(u => (
                    <TableRow key={u.id}>
                      <TableCell>{u.login}</TableCell>
                      <TableCell><Badge variant="outline">{u.role?.nom}</Badge></TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteUser(u.id)}>
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {utilisateurs.length === 0 && (
                    <TableRow><TableCell colSpan={3} className="text-center">Aucun utilisateur</TableCell></TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}