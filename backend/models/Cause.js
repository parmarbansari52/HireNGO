import mongoose from 'mongoose';

const causeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: String,
  icon: String,
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.models.Cause || mongoose.model('Cause', causeSchema);
