import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ========== Domaines ==========
export const getDomaines = () => api.get("/domaines");
export const createDomaine = (data) => api.post("/domaines", data);
export const updateDomaine = (id, data) => api.put(`/domaines/${id}`, data);
export const deleteDomaine = (id) => api.delete(`/domaines/${id}`);

// ========== Structures ==========
export const getStructures = () => api.get("/structures");
export const createStructure = (data) => api.post("/structures", data);
export const updateStructure = (id, data) => api.put(`/structures/${id}`, data);
export const deleteStructure = (id) => api.delete(`/structures/${id}`);

// ========== Profils ==========
export const getProfils = () => api.get("/profils");
export const createProfil = (data) => api.post("/profils", data);
export const updateProfil = (id, data) => api.put(`/profils/${id}`, data);
export const deleteProfil = (id) => api.delete(`/profils/${id}`);

// ========== Employeurs ==========
export const getEmployeurs = () => api.get("/employeurs");
export const createEmployeur = (data) => api.post("/employeurs", data);
export const deleteEmployeur = (id) => api.delete(`/employeurs/${id}`);

// ========== Utilisateurs ==========
export const getUtilisateurs = () => api.get("/utilisateurs");
export const createUtilisateur = (data) => api.post("/utilisateurs", data);
export const deleteUtilisateur = (id) => api.delete(`/utilisateurs/${id}`);

// ========== Formations ==========
export const getFormations = () => api.get("/formations");
export const createFormation = (data) => api.post("/formations", data);
export const updateFormation = (id, data) => api.put(`/formations/${id}`, data);
export const deleteFormation = (id) => api.delete(`/formations/${id}`);
export const updateFormationParticipants = (formationId, participantIds) =>
  api.put(`/formations/${formationId}/participants`, participantIds);

// ========== Formateurs ==========
export const getFormateurs = () => api.get("/formateurs");
export const createFormateur = (data) => api.post("/formateurs", data);
export const updateFormateur = (id, data) => api.put(`/formateurs/${id}`, data);
export const deleteFormateur = (id) => api.delete(`/formateurs/${id}`);

// ========== Participants ==========
export const getParticipants = () => api.get("/participants");
export const createParticipant = (data) => api.post("/participants", data);
export const updateParticipant = (id, data) => api.put(`/participants/${id}`, data);
export const deleteParticipant = (id) => api.delete(`/participants/${id}`);
export const updateParticipantFormations = (participantId, formationIds) =>
  api.put(`/participants/${participantId}/formations`, formationIds);
export const getFormationsByParticipant = (participantId) =>
  api.get(`/participants/${participantId}/formations`);

// ========== Statistiques ==========
export const getStatParDomaine = () => api.get("/statistiques/par-domaine");
export const getStatParAnnee = () => api.get("/statistiques/par-annee");
export const getStatBudget = () => api.get("/statistiques/budget-par-annee");

// ========== Auth ==========
export const login = (credentials) => api.post("/auth/login", credentials);
export const register = (userData) => api.post("/auth/register", userData);

export default api;