import Internship from '../models/Internship.js';
import { createOpportunityController } from './opportunityController.js';

export const internshipController = createOpportunityController(Internship, { creditFilter: true });
