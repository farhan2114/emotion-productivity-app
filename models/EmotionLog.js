const mongoose = require('mongoose');

const EmotionLogSchema = new mongoose.Schema({
  emotion: {
    type: String,
    required: true,
  },
  suggestedTasks: [String],
}, {
  timestamps: true  // ✅ This adds createdAt and updatedAt automatically
});

module.exports = mongoose.model('EmotionLog', EmotionLogSchema);
