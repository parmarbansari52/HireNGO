import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true, index: true },
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true },
  status: {
    type: String,
    enum: ['submitted', 'under-review', 'shortlisted', 'interview', 'rejected', 'hired'],
    default: 'submitted',
    index: true
  },
  resumeUrl: String,
  coverLetter: String,
  notes: String
}, { timestamps: true });

applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

export default mongoose.models.Application || mongoose.model('Application', applicationSchema);
