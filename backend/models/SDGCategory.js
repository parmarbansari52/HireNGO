import mongoose from 'mongoose';

const sdgCategorySchema = new mongoose.Schema({
  sdgNumber: { type: Number, required: true, unique: true, min: 1, max: 17 },
  name: { type: String, required: true, trim: true },
  description: String,
  color: String,
  icon: String
}, { timestamps: true });

export default mongoose.models.SDGCategory || mongoose.model('SDGCategory', sdgCategorySchema);
