import { Router } from 'express';
import { fellowshipController } from '../controllers/fellowshipController.js';

const router = Router();
router.get('/filters', fellowshipController.filters);
router.get('/', fellowshipController.list);
router.get('/:id', fellowshipController.detail);

export default router;
