import { Router } from 'express';
import { internshipController } from '../controllers/internshipController.js';

const router = Router();
router.get('/filters', internshipController.filters);
router.get('/', internshipController.list);
router.get('/:id', internshipController.detail);

export default router;
