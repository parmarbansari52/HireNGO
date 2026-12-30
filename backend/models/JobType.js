import mongoose from 'mongoose';

const jobTypeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: String,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.models.JobType || mongoose.model('JobType', jobTypeSchema);
