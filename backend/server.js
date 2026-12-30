import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import jobRoutes from './routes/jobRoutes.js';
import internshipRoutes from './routes/internshipRoutes.js';
import fellowshipRoutes from './routes/fellowshipRoutes.js';
import organizationRoutes from './routes/organizationRoutes.js';
import faqRoutes from './routes/faqRoutes.js';
import contactRoutes from './routes/contactRoutes.js';

const app = express();
app.use(cors());
app.use(express.json());
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/jobs', jobRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/fellowships', fellowshipRoutes);
app.use('/api/ngos', organizationRoutes);
app.use('/api/faqs', faqRoutes);
app.use('/api/contact', contactRoutes);

const port = Number(process.env.PORT) || 5000;
connectDB().finally(() => {
  app.listen(port, () => {
    console.log(`HireNGO API listening on http://localhost:${port}`);
  });
});
