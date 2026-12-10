import { Router } from 'express';
import { createDeployment, listDeployments, updateDeployment } from '../controllers/deploymentController.js';
import { validate } from '../middleware/validate.js';
import { createDeploymentSchema, updateDeploymentSchema } from '../schemas/validation.js';

const router = Router();

router.route('/').get(listDeployments).post(validate(createDeploymentSchema), createDeployment);
router.patch('/:id', validate(updateDeploymentSchema), updateDeployment);

export default router;
