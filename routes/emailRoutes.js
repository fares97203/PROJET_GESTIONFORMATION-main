const express = require('express');
const router = express.Router();
const emailController = require('../controllers/emailController');

router.post('/send-welcome', emailController.sendWelcomeEmail);
router.post('/send-formation-confirmation', emailController.sendFormationConfirmation);

module.exports = router;
