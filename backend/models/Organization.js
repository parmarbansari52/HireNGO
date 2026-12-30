import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: String,
  organizationType: { type: String, trim: true },
  website: String,
  logoUrl: String,
  location: String,
  contactEmail: { type: String, lowercase: true, trim: true },
  causes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Cause' }],
  sdgCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SDGCategory' }],
  foundedYear: { type: Number, min: 1800, max: new Date().getFullYear() },
  isPublished: { type: Boolean, default: true, index: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

organizationSchema.index({ name: 'text', description: 'text' });

export default mongoose.models.Organization || mongoose.model('Organization', organizationSchema);
