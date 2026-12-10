import mongoose from 'mongoose';
import Deployment from '../models/Deployment.js';

export const listDeployments = async (req, res) => {
  const filter = {};
  const { environment = '', status = '' } = req.query;

  if (['development', 'staging', 'production'].includes(environment)) {
    filter.environment = environment;
  }
  if (['in-progress', 'succeeded', 'failed', 'rolled-back'].includes(status)) {
    filter.status = status;
  }

  const deployments = await Deployment.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  res.json({ success: true, data: deployments });
};

export const createDeployment = async (req, res) => {
  const deployment = await Deployment.create(req.body);
  res.status(201).json({ success: true, data: deployment });
};

export const updateDeployment = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    const error = new Error('The supplied deployment ID is invalid.');
    error.statusCode = 400;
    throw error;
  }

  const deployment = await Deployment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!deployment) {
    const error = new Error('Deployment not found.');
    error.statusCode = 404;
    throw error;
  }
  res.json({ success: true, data: deployment });
};
