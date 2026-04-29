// services/emailService.js
import api from './api';

// Service d'envoi d'email
export const sendFormationConfirmationEmail = async (participant, formation, formateur) => {
  try {
    const emailData = {
      to: participant.email,
      subject: `Confirmation d'inscription - ${formation.titre}`,
      template: 'formation-confirmation',
      data: {
        participant_nom: `${participant.prenom} ${participant.nom}`,
        formation_titre: formation.titre,
        formation_date: new Date(formation.date_debut).toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }),
        formation_date_fin: new Date(formation.date_fin).toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }),
        formation_duree: formation.duree,
        formation_lieu: formation.lieu || 'En ligne',
        formateur_nom: formateur ? `${formateur.prenom} ${formateur.nom}` : 'À déterminer',
        formateur_email: formateur?.email || 'Non défini',
        lien_calendrier: generateCalendarLink(participant, formation)
      }
    };
    
    const response = await api.post('/emails/send-formation-confirmation', emailData);
    return response.data;
  } catch (error) {
    console.error("Erreur lors de l'envoi de l'email:", error);
    throw error;
  }
};

// Générer un lien Google Calendar
const generateCalendarLink = (participant, formation) => {
  const startDate = new Date(formation.date_debut);
  const endDate = new Date(formation.date_fin);
  
  const event = {
    title: formation.titre,
    description: `Formation organisée par Formation Exceptionnelle\n\nFormateur: ${formation.formateur_nom || 'À déterminer'}\nLieu: ${formation.lieu || 'En ligne'}`,
    location: formation.lieu || 'En ligne',
    start: startDate.toISOString().replace(/-|:|\.\d+/g, ''),
    end: endDate.toISOString().replace(/-|:|\.\d+/g, '')
  };
  
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${event.start}/${event.end}&details=${encodeURIComponent(event.description)}&location=${encodeURIComponent(event.location)}`;
};

// Envoyer un email de bienvenue au nouveau participant
export const sendWelcomeEmail = async (participant) => {
  try {
    const emailData = {
      to: participant.email,
      subject: `Bienvenue dans notre plateforme de formation`,
      template: 'welcome',
      data: {
        participant_nom: `${participant.prenom} ${participant.nom}`,
        lien_connexion: `${window.location.origin}/login`
      }
    };
    
    const response = await api.post('/emails/send-welcome', emailData);
    return response.data;
  } catch (error) {
    console.error("Erreur lors de l'envoi de l'email de bienvenue:", error);
    throw error;
  }
};