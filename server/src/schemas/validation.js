import { z } from 'zod';

const optionalText = (max) => z.string().trim().max(max).optional();

export const createIncidentSchema = z.object({
  title: z.string().trim().min(3, 'Title must contain at least 3 characters.').max(100),
  description: optionalText(1000).default(''),
  service: z.string().trim().min(2, 'Service name is required.').max(60),
  severity: z.enum(['P0', 'P1', 'P2', 'P3']).default('P2'),
  status: z.enum(['open', 'investigating', 'resolved']).default('open'),
  assignee: optionalText(80).default('Unassigned'),
});

export const updateIncidentSchema = createIncidentSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  'Provide at least one field to update.'
);

export const createDeploymentSchema = z.object({
  service: z.string().trim().min(2, 'Service name is required.').max(60),
  version: z.string().trim().min(1, 'Version is required.').max(40),
  environment: z.enum(['development', 'staging', 'production']),
  status: z.enum(['in-progress', 'succeeded', 'failed', 'rolled-back']).default('in-progress'),
  deployedBy: optionalText(80).default('Engineering team'),
  notes: optionalText(500).default(''),
});

export const updateDeploymentSchema = z.object({
  status: z.enum(['in-progress', 'succeeded', 'failed', 'rolled-back']),
});
