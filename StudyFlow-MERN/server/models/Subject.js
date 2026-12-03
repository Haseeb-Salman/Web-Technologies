import mongoose from 'mongoose';

const subjectSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 70 },
  color: { type: String, default: '#6c63ff' },
  weeklyGoal: { type: Number, default: 5, min: 1, max: 60 }
}, { timestamps: true });

subjectSchema.index({ user: 1, name: 1 }, { unique: true });
export default mongoose.model('Subject', subjectSchema);
