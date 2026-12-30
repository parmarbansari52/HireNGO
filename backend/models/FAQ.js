import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema({
  question: { type: String, required: true, trim: true, maxlength: 300 },
  answer: { type: String, required: true, trim: true, maxlength: 5000 },
  category: { type: String, trim: true, default: 'General' },
  sortOrder: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true, index: true }
}, { timestamps: true });

export default mongoose.models.FAQ || mongoose.model('FAQ', faqSchema);
