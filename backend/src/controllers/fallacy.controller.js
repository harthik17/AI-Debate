/**
 * Fallacy Controller (`/api/fallacies`)
 * -----------------------------------------------------------
 * - `analyzeText`: public endpoint powering the landing-page demo (hybrid NLP + Gemini feedback)
 * - `getFallacyLibrary`: reads fallacy definitions & examples directly from MongoDB (`Fallacy` model)
 */
const Fallacy = require('../models/Fallacy.model');
const fallacyDetector = require('../ai/fallacy.detector');
const geminiService = require('../ai/gemini.service');

// Analyze text for fallacies
const analyzeText = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Text is required for analysis' });
    }

    if (text.length > 2000) {
      return res.status(400).json({ error: 'Text too long. Maximum 2000 characters.' });
    }

    const startTime = Date.now();
    const result = await fallacyDetector.detect(text);
    const processingTime = Date.now() - startTime;

    // Increment detection counters in MongoDB (non-blocking)
    if (result.hasFallacy && result.fallacies.length > 0) {
      const types = result.fallacies.map((f) => f.type);
      Fallacy.updateMany({ type: { $in: types } }, { $inc: { detectionCount: 1 } }).catch(() => {});
    }

    const confidenceScore = result.hasFallacy
      ? Math.max(20, 100 - (result.fallacies.length * 15))
      : 85 + Math.floor(Math.random() * 15);

    let aiExplanation = null;
    if (result.hasFallacy && result.fallacies.length > 0) {
      const explanationResult = await geminiService.explainFallacy(
        result.fallacies[0].name,
        text
      );
      aiExplanation = explanationResult.explanation;
    }

    res.json({
      success: true,
      analysis: {
        text,
        hasFallacy: result.hasFallacy,
        fallacies: result.fallacies,
        confidenceScore,
        overallConfidence: result.overallConfidence,
        aiExplanation,
        processingTime,
        recommendation: result.hasFallacy
          ? 'Your argument contains logical fallacies. Consider strengthening it with evidence-based reasoning.'
          : 'Your argument appears logically sound. Keep building on this foundation!',
      },
    });
  } catch (error) {
    console.error('Fallacy analysis error:', error);
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
};

// Get fallacy library from MongoDB
const getFallacyLibrary = async (req, res) => {
  try {
    const docs = await Fallacy.find().sort({ name: 1 }).lean();
    const fallacies = docs.map((f) => ({
      type: f.type,
      name: f.name,
      category: f.category,
      description: f.description,
      shortDescription: f.shortDescription,
      example: f.example,
      correctedExample: f.correctedExample,
      severity: f.severity,
      color: f.color,
      icon: f.icon,
      detectionCount: f.detectionCount || 0,
    }));

    res.json({ success: true, fallacies, total: fallacies.length });
  } catch (error) {
    console.error('Get fallacy library error:', error);
    res.status(500).json({ error: 'Failed to get fallacy library' });
  }
};

module.exports = { analyzeText, getFallacyLibrary };
