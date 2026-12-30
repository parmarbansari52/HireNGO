import { Router } from 'express';
import { getJobs, getJobById, getJobFilters } from '../controllers/jobController.js';

const router = Router();
router.get('/', getJobs);
router.get('/filters', getJobFilters);
router.get('/:id', getJobById);

export default router;
