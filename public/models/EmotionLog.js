const mongoose = require('mongoose');

const EmotionLogSchema = new mongoose.Schema({
  emotion: String,
  suggestedTasks: [String],
  timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('EmotionLog', EmotionLogSchema);
