const express = require('express');
const cors = require('cors');
const connectDB = require('./db');
const EmotionLog = require('./models/EmotionLog');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/emotion', require('./routes/emotion'));


// Connect to MongoDB
connectDB();

// Route: POST /api/emotion - Save emotion and respond with suggestions
app.post('/api/emotion', async (req, res) => {
  const { emotion } = req.body;

  if (!emotion) {
    return res.status(400).json({ message: 'Emotion is required' });
  }

  const suggestions = {
    happy: ['Celebrate a small win', 'Share your joy with someone'],
    sad: ['Take a break', 'Write down your thoughts'],
    angry: ['Go for a walk', 'Do some breathing exercises'],
    surprised: ['Note what surprised you', 'Talk to a friend'],
    fearful: ['Do grounding exercises', 'Listen to calming music'],
    neutral: ['Plan your next task', 'Take a short break'],
    disgusted: ['Shift your focus', 'Clean your workspace'],
  };

  const suggestedTasks = suggestions[emotion.toLowerCase()] || ['Take a moment to reflect'];

  try {
    const log = new EmotionLog({ emotion, suggestedTasks });
    await log.save();

    res.status(200).json({ emotion, suggestedTasks });
  } catch (error) {
    console.error('Error saving emotion log:', error.message);
    res.status(500).json({ message: 'Failed to save emotion log' });
  }
});

// Route: GET /api/logs - Get last 10 emotion logs
app.get('/api/logs', async (req, res) => {
  try {
    const logs = await EmotionLog.find().sort({ createdAt: -1 }).limit(10);

    res.status(200).json(logs);
  } catch (error) {
    console.error('Error fetching logs:', error.message);
    res.status(500).json({ message: 'Error fetching logs' });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
