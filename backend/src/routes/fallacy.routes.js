/**
 * Fallacy Routes (`/api/fallacies`)
 * Public endpoints for the landing-page demo and learning library.
 */
const express = require('express');
const router = express.Router();
const { analyzeText, getFallacyLibrary } = require('../controllers/fallacy.controller');

router.post('/analyze', analyzeText); // Public for live demo
router.get('/library', getFallacyLibrary);

module.exports = router;
