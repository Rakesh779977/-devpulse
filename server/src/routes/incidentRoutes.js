import { Router } from 'express';
import {
  createIncident,
  deleteIncident,
  getIncident,
  listIncidents,
  updateIncident,
} from '../controllers/incidentController.js';
import { validate } from '../middleware/validate.js';
import { createIncidentSchema, updateIncidentSchema } from '../schemas/validation.js';

const router = Router();

router.route('/').get(listIncidents).post(validate(createIncidentSchema), createIncident);
router.route('/:id').get(getIncident).patch(validate(updateIncidentSchema), updateIncident).delete(deleteIncident);

export default router;
