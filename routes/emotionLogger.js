const express = require('express');
const router = express.Router();
const taskSuggestions = require('../data/tasks');
const EmotionLog = require('../models/EmotionLog');

// POST /api/emotion
router.post('/', async (req, res) => {
  const { emotion } = req.body;

  if (!emotion) {
    return res.status(400).json({ error: 'Emotion not provided' });
  }

  try {
    const normalizedEmotion = emotion.toLowerCase();
    console.log('Received Emotion:', normalizedEmotion);

    // Get suggestions
    const suggestions = taskSuggestions[normalizedEmotion] || [
      "Take a deep breath and focus.",
      "Consider a small break.",
      "Try a mindfulness activity."
    ];

    // Save to DB
    const log = new EmotionLog({
      emotion: normalizedEmotion,
      suggestedTasks: suggestions
    });
    await log.save();

    // Respond
    return res.status(200).json({
      emotion: normalizedEmotion,
      suggestedTasks: suggestions
    });
  } catch (err) {
    console.error('Error saving emotion log:', err.message);
    return res.status(500).json({ error: 'Failed to save emotion log' });
  }
});
router.get('/logs', async (req, res) => {
  try {
    const logs = await EmotionLog.find().sort({ timestamp: -1 }).limit(20); // latest 20
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch emotion logs' });
  }
});
// GET /api/emotion/history
router.get('/history', async (req, res) => {
  try {
    const logs = await EmotionLog.find().sort({ timestamp: -1 }).limit(20);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch emotion history' });
  }
});
// DELETE /api/emotion/logs/clear
router.delete('/logs/clear', async (req, res) => {
  try {
    await EmotionLog.deleteMany({});
    res.status(200).json({ message: 'All emotion logs cleared' });
  } catch (err) {
    console.error('Error clearing emotion logs:', err.message);
    res.status(500).json({ error: 'Failed to clear emotion logs' });
  }
});

module.exports = router;
