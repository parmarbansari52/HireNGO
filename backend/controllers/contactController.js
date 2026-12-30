import mongoose from 'mongoose';
import ContactMessage from '../models/ContactMessage.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const getText = (value) => typeof value === 'string' ? value.trim() : '';

export async function submitContactMessage(req, res) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Your message could not be saved because the database is unavailable. Please try again later.' });
  }

  const name = getText(req.body?.name);
  const email = getText(req.body?.email).toLowerCase();
  const subject = getText(req.body?.subject);
  const message = getText(req.body?.message);
  const errors = {};

  if (name.length < 2 || name.length > 100) errors.name = 'Name must be between 2 and 100 characters.';
  if (email.length > 254 || !emailPattern.test(email)) errors.email = 'Enter a valid email address.';
  if (subject.length < 3 || subject.length > 150) errors.subject = 'Subject must be between 3 and 150 characters.';
  if (message.length < 10 || message.length > 5000) errors.message = 'Message must be between 10 and 5000 characters.';
  if (Object.keys(errors).length) return res.status(400).json({ message: 'Please correct the highlighted fields.', errors });

  try {
    const savedMessage = await ContactMessage.create({ name, email, subject, message });
    res.status(201).json({
      message: 'Thanks for contacting HireNGO. Your message has been received.',
      id: savedMessage._id
    });
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return res.status(400).json({ message: 'The contact message did not pass validation.', errors: error.errors });
    }
    res.status(500).json({ message: 'Unable to save your message. Please try again.' });
  }
}
