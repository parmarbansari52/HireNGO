import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  organization: { type: String, required: true },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  jobType: { type: mongoose.Schema.Types.ObjectId, ref: 'JobType' },
  causes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Cause' }],
  sdgCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SDGCategory' }],
  location: { type: String, required: true },
  city: { type: String, trim: true },
  category: { type: String, required: true },
  employmentType: { type: String, required: true },
  experience: { type: String, required: true },
  status: { type: String, enum: ['draft', 'open', 'closed', 'archived'], default: 'open', index: true },
  salary: String,
  applicationUrl: String,
  summary: String,
  description: String,
  responsibilities: [String],
  qualifications: [String],
  featured: { type: Boolean, default: false },
  postedLabel: { type: String, default: 'Recently posted' },
  logoColor: String
}, { timestamps: true });

export default mongoose.models.Job || mongoose.model('Job', jobSchema);
