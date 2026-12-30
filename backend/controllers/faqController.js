import mongoose from 'mongoose';
import FAQ from '../models/FAQ.js';

export async function listFAQs(req, res) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'FAQs are temporarily unavailable because the database is disconnected.' });
  }
  try {
    const filter = { isPublished: true };
    if (typeof req.query.category === 'string' && req.query.category.trim()) {
      filter.category = req.query.category.trim();
    }
    const faqs = await FAQ.find(filter).sort({ sortOrder: 1, question: 1 }).lean();
    res.json({ items: faqs });
  } catch (error) {
    res.status(500).json({ message: 'Unable to retrieve FAQs.', error: error.message });
  }
}
