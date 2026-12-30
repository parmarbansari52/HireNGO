import mongoose from 'mongoose';

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
  subject: { type: String, required: true, trim: true, minlength: 3, maxlength: 150 },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
  status: { type: String, enum: ['new', 'reviewed', 'resolved'], default: 'new', index: true }
}, { timestamps: true });

contactMessageSchema.index({ email: 1, createdAt: -1 });

export default mongoose.models.ContactMessage || mongoose.model('ContactMessage', contactMessageSchema);
