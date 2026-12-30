import mongoose from 'mongoose';

const fellowshipSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  summary: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  location: { type: String, required: true, trim: true },
  durationMonths: { type: Number, required: true, min: 1, max: 60 },
  stipendAmount: { type: Number, min: 0, default: 0 },
  stipendCurrency: { type: String, default: 'USD', uppercase: true, trim: true },
  sdgCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SDGCategory' }],
  applicationUrl: String,
  deadline: Date,
  status: { type: String, enum: ['draft', 'open', 'closed', 'archived'], default: 'open', index: true }
}, { timestamps: true });

fellowshipSchema.index({ title: 'text', summary: 'text', description: 'text' });

export default mongoose.models.Fellowship || mongoose.model('Fellowship', fellowshipSchema);
