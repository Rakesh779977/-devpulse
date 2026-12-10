import mongoose from 'mongoose';
import Incident from '../models/Incident.js';

function ensureValidId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('The supplied incident ID is invalid.');
    error.statusCode = 400;
    throw error;
  }
}

export const listIncidents = async (req, res) => {
  const { q = '', status = '', severity = '' } = req.query;
  const filter = {};

  if (status && ['open', 'investigating', 'resolved'].includes(status)) {
    filter.status = status;
  }
  if (severity && ['P0', 'P1', 'P2', 'P3'].includes(severity)) {
    filter.severity = severity;
  }
  const searchTerm = typeof q === 'string' ? q.trim() : '';
  if (searchTerm) {
    const escaped = searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { service: { $regex: escaped, $options: 'i' } },
      { assignee: { $regex: escaped, $options: 'i' } },
    ];
  }

  const incidents = await Incident.find(filter).sort({ updatedAt: -1 }).limit(100).lean();
  res.json({ success: true, data: incidents });
};

export const getIncident = async (req, res) => {
  ensureValidId(req.params.id);
  const incident = await Incident.findById(req.params.id).lean();
  if (!incident) {
    const error = new Error('Incident not found.');
    error.statusCode = 404;
    throw error;
  }
  res.json({ success: true, data: incident });
};

export const createIncident = async (req, res) => {
  const incident = await Incident.create(req.body);
  res.status(201).json({ success: true, data: incident });
};

export const updateIncident = async (req, res) => {
  ensureValidId(req.params.id);
  const incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!incident) {
    const error = new Error('Incident not found.');
    error.statusCode = 404;
    throw error;
  }
  res.json({ success: true, data: incident });
};

export const deleteIncident = async (req, res) => {
  ensureValidId(req.params.id);
  const incident = await Incident.findByIdAndDelete(req.params.id);
  if (!incident) {
    const error = new Error('Incident not found.');
    error.statusCode = 404;
    throw error;
  }
  res.json({ success: true, data: { id: incident._id, deleted: true } });
};
