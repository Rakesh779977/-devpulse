import mongoose from 'mongoose';

const deploymentSchema = new mongoose.Schema(
  {
    service: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    version: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
    environment: {
      type: String,
      enum: ['development', 'staging', 'production'],
      required: true,
    },
    status: {
      type: String,
      enum: ['in-progress', 'succeeded', 'failed', 'rolled-back'],
      default: 'in-progress',
      required: true,
    },
    deployedBy: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'Engineering team',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
  },
  { timestamps: true }
);

deploymentSchema.index({ createdAt: -1, environment: 1, status: 1 });

export default mongoose.model('Deployment', deploymentSchema);
