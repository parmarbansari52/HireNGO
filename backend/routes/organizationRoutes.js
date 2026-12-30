import { Router } from 'express';
import { getOrganization, getOrganizationFilters, listOrganizations } from '../controllers/organizationController.js';

const router = Router();
router.get('/filters', getOrganizationFilters);
router.get('/', listOrganizations);
router.get('/:id', getOrganization);

export default router;
