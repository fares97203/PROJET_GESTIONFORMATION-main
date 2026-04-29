exports.sendWelcomeEmail = async (req, res) => {
  const { to, subject, participant } = req.body;
  
  console.log("========== EMAIL SIMULÉ ==========");
  console.log("À:", to);
  console.log("Sujet:", subject);
  console.log("Participant:", participant?.prenom, participant?.nom);
  console.log("==================================");
  
  res.status(200).json({ 
    success: true, 
    message: 'Email simulé avec succès' 
  });
};

exports.sendFormationConfirmation = async (req, res) => {
  const { to, subject, participant, formation } = req.body;
  
  console.log("========== EMAIL CONFIRMATION SIMULÉ ==========");
  console.log("À:", to);
  console.log("Sujet:", subject);
  console.log("Formation:", formation?.titre);
  console.log("Participant:", participant?.prenom, participant?.nom);
  console.log("===============================================");
  
  res.status(200).json({ 
    success: true, 
    message: 'Email de confirmation simulé' 
  });
};