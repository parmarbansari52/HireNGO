import Fellowship from '../models/Fellowship.js';
import { createOpportunityController } from './opportunityController.js';

export const fellowshipController = createOpportunityController(Fellowship);
