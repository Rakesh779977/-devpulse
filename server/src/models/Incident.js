import mongoose from 'mongoose';

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: '',
    },
    service: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    severity: {
      type: String,
      enum: ['P0', 'P1', 'P2', 'P3'],
      default: 'P2',
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'investigating', 'resolved'],
      default: 'open',
      required: true,
    },
    assignee: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'Unassigned',
    },
  },
  { timestamps: true }
);

incidentSchema.index({ status: 1, severity: 1, updatedAt: -1 });

export default mongoose.model('Incident', incidentSchema);
