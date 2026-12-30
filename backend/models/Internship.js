import mongoose from 'mongoose';

const internshipSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  summary: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  location: { type: String, required: true, trim: true },
  city: { type: String, trim: true },
  jobType: { type: mongoose.Schema.Types.ObjectId, ref: 'JobType' },
  creditAvailable: { type: Boolean, default: false, index: true },
  stipendAmount: { type: Number, min: 0, default: 0 },
  stipendCurrency: { type: String, default: 'USD', uppercase: true, trim: true },
  durationMonths: { type: Number, required: true, min: 1, max: 36 },
  causes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Cause' }],
  sdgCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SDGCategory' }],
  applicationUrl: String,
  status: { type: String, enum: ['draft', 'open', 'closed', 'archived'], default: 'open', index: true }
}, { timestamps: true });

internshipSchema.index({ title: 'text', summary: 'text', description: 'text' });

export default mongoose.models.Internship || mongoose.model('Internship', internshipSchema);
