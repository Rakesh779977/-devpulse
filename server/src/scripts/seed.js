import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import Incident from '../models/Incident.js';
import Deployment from '../models/Deployment.js';

const sampleIncidents = [
  { title: 'Checkout API latency spike', description: 'P95 latency increased after the latest payment-provider integration.', service: 'Checkout API', severity: 'P1', status: 'investigating', assignee: 'Aarav Mehta' },
  { title: 'Worker queue backlog', description: 'Background jobs are taking longer than the expected processing window.', service: 'Job Worker', severity: 'P2', status: 'open', assignee: 'Unassigned' },
  { title: 'Intermittent auth failures', description: 'A small percentage of token refresh requests are returning 503.', service: 'Identity Service', severity: 'P1', status: 'open', assignee: 'Nisha Rao' },
  { title: 'Dashboard cache invalidation', description: 'Resolved after increasing the cache key version.', service: 'Web Dashboard', severity: 'P3', status: 'resolved', assignee: 'Kabir Shah' },
];

const sampleDeployments = [
  { service: 'Checkout API', version: 'v2.8.1', environment: 'production', status: 'succeeded', deployedBy: 'Aarav Mehta', notes: 'Payment retry improvements.' },
  { service: 'Web Dashboard', version: 'v1.14.0', environment: 'production', status: 'succeeded', deployedBy: 'Nisha Rao', notes: 'Updated observability widgets.' },
  { service: 'Identity Service', version: 'v3.2.0-rc1', environment: 'staging', status: 'in-progress', deployedBy: 'Kabir Shah', notes: 'Session rotation validation.' },
  { service: 'Job Worker', version: 'v1.9.4', environment: 'development', status: 'failed', deployedBy: 'Aarav Mehta', notes: 'Health-check failed during rollout.' },
];

try {
  await connectDatabase();
  const [incidentCount, deploymentCount] = await Promise.all([
    Incident.countDocuments(),
    Deployment.countDocuments(),
  ]);

  if (incidentCount === 0) await Incident.insertMany(sampleIncidents);
  if (deploymentCount === 0) await Deployment.insertMany(sampleDeployments);

  console.log('Seed complete. Existing records were preserved.');
} catch (error) {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
