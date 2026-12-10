import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';

let mongo;
let incidentId;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

after(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('health endpoint returns a successful response', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.data.status, 'ok');
});

test('incident creation validates input and persists valid records', async () => {
  const invalid = await request(app).post('/api/incidents').send({ title: 'x' });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.success, false);

  const created = await request(app).post('/api/incidents').send({
    title: 'API response delay',
    service: 'Payments API',
    severity: 'P1',
    status: 'open',
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.data.title, 'API response delay');
  incidentId = created.body.data._id;

  const listed = await request(app).get('/api/incidents?severity=P1');
  assert.equal(listed.status, 200);
  assert.equal(listed.body.data.length, 1);
});

test('incident can be partially updated and deleted; invalid IDs are handled', async () => {
  const updated = await request(app).patch(`/api/incidents/${incidentId}`).send({ status: 'investigating' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.status, 'investigating');

  const invalidId = await request(app).get('/api/incidents/not-an-object-id');
  assert.equal(invalidId.status, 400);

  const deleted = await request(app).delete(`/api/incidents/${incidentId}`);
  assert.equal(deleted.status, 200);
  assert.equal(deleted.body.data.deleted, true);

  const missing = await request(app).get(`/api/incidents/${incidentId}`);
  assert.equal(missing.status, 404);
});

test('deployment creation and dashboard summary work together', async () => {
  await request(app).post('/api/incidents').send({
    title: 'Queue processing delay',
    service: 'Job Worker',
    severity: 'P2',
    status: 'open',
  }).expect(201);

  const created = await request(app).post('/api/deployments').send({
    service: 'Identity Service',
    version: 'v1.2.0',
    environment: 'staging',
    status: 'succeeded',
  });
  assert.equal(created.status, 201);

  const updated = await request(app).patch(`/api/deployments/${created.body.data._id}`).send({ status: 'failed' });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.status, 'failed');

  const summary = await request(app).get('/api/dashboard/summary');
  assert.equal(summary.status, 200);
  assert.equal(summary.body.data.open, 1);
  assert.equal(summary.body.data.latestDeployments.length, 1);
});

test('unknown routes return a consistent 404 response', async () => {
  const response = await request(app).get('/api/not-a-route');
  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});

function expectValidationError(response, label) {
  assert.equal(response.status, 400, `${label}: expected 400`);
  assert.equal(response.body.success, false, `${label}: expected success false`);
  assert.equal(response.body.error.message, 'Please check the submitted fields.', `${label}: expected validation message`);
  assert.equal(Array.isArray(response.body.error.details), true, `${label}: expected details array`);
  assert.equal(response.body.error.details.length > 0, true, `${label}: expected at least one detail`);
}

test('create rejects empty body and missing required fields', async () => {
  const cases = [
    { body: {}, label: 'empty body' },
    { body: { service: 'Payments API' }, label: 'missing title' },
    { body: { title: 'API response delay' }, label: 'missing service' },
  ];
  for (const { body, label } of cases) {
    const response = await request(app).post('/api/incidents').send(body);
    expectValidationError(response, label);
  }
});

test('create rejects title length and whitespace violations', async () => {
  const cases = [
    { body: { title: 'ab', service: 'Payments API' }, label: 'title shorter than 3' },
    { body: { title: '   ', service: 'Payments API' }, label: 'title whitespace-only' },
    { body: { title: 'a'.repeat(101), service: 'Payments API' }, label: 'title longer than 100' },
  ];
  for (const { body, label } of cases) {
    const response = await request(app).post('/api/incidents').send(body);
    expectValidationError(response, label);
  }
});

test('create rejects service length violations', async () => {
  const cases = [
    { body: { title: 'Valid Title', service: 's' }, label: 'service shorter than 2' },
    { body: { title: 'Valid Title', service: 'a'.repeat(61) }, label: 'service longer than 60' },
  ];
  for (const { body, label } of cases) {
    const response = await request(app).post('/api/incidents').send(body);
    expectValidationError(response, label);
  }
});

test('create rejects invalid enum values', async () => {
  const cases = [
    { body: { title: 'Valid Title', service: 'Payments API', severity: 'P9' }, label: 'invalid severity' },
    { body: { title: 'Valid Title', service: 'Payments API', status: 'closed' }, label: 'invalid status' },
  ];
  for (const { body, label } of cases) {
    const response = await request(app).post('/api/incidents').send(body);
    expectValidationError(response, label);
  }
});

test('create rejects wrong field types', async () => {
  const cases = [
    { body: { title: 123, service: 'Payments API' }, label: 'title as number' },
    { body: { title: {}, service: 'Payments API' }, label: 'title as object' },
  ];
  for (const { body, label } of cases) {
    const response = await request(app).post('/api/incidents').send(body);
    expectValidationError(response, label);
  }
});

test('create rejects over-long description and assignee', async () => {
  const cases = [
    { body: { title: 'Valid Title', service: 'Payments API', description: 'a'.repeat(1001) }, label: 'description longer than 1000' },
    { body: { title: 'Valid Title', service: 'Payments API', assignee: 'a'.repeat(81) }, label: 'assignee longer than 80' },
  ];
  for (const { body, label } of cases) {
    const response = await request(app).post('/api/incidents').send(body);
    expectValidationError(response, label);
  }
});

test('create applies defaults and accepts boundary lengths', async () => {
  const created = await request(app).post('/api/incidents').send({
    title: 'Exactly three',
    service: 'Payments API',
  });
  assert.equal(created.status, 201, 'valid create with defaults expected 201');
  assert.equal(created.body.data.severity, 'P2', 'default severity should be P2');
  assert.equal(created.body.data.status, 'open', 'default status should be open');
  assert.equal(created.body.data.assignee, 'Unassigned', 'default assignee should be Unassigned');
  assert.equal(created.body.data.description, '', 'default description should be empty string');

  const boundary100 = await request(app).post('/api/incidents').send({
    title: 'a'.repeat(100),
    service: 'Payments API',
  });
  assert.equal(boundary100.status, 201, 'title exactly 100 chars expected 201');
});

test('get incident returns existing record', async () => {
  const created = await request(app).post('/api/incidents').send({
    title: 'Retrievable incident',
    service: 'Checkout API',
    severity: 'P0',
    status: 'open',
  });
  assert.equal(created.status, 201);

  const fetched = await request(app).get(`/api/incidents/${created.body.data._id}`);
  assert.equal(fetched.status, 200, 'GET existing incident expected 200');
  assert.equal(fetched.body.data.title, 'Retrievable incident');
  assert.equal(fetched.body.data.service, 'Checkout API');
});

test('update rejects invalid input and leaves stored record unchanged', async () => {
  const created = await request(app).post('/api/incidents').send({
    title: 'Original title',
    service: 'Checkout API',
    severity: 'P2',
    status: 'open',
  });
  assert.equal(created.status, 201);
  const id = created.body.data._id;

  const cases = [
    { body: { severity: 'P9' }, label: 'invalid severity on update' },
    { body: { status: 'closed' }, label: 'invalid status on update' },
    { body: { title: 'ab' }, label: 'too-short title on update' },
    { body: { title: 'a'.repeat(101) }, label: 'over-long title on update' },
  ];
  for (const { body, label } of cases) {
    const response = await request(app).patch(`/api/incidents/${id}`).send(body);
    expectValidationError(response, label);
  }

  const unchanged = await request(app).get(`/api/incidents/${id}`);
  assert.equal(unchanged.status, 200);
  assert.equal(unchanged.body.data.title, 'Original title', 'record should be unchanged after failed updates');
  assert.equal(unchanged.body.data.severity, 'P2', 'record should be unchanged after failed updates');
  assert.equal(unchanged.body.data.status, 'open', 'record should be unchanged after failed updates');
});

test('update with empty body applies defaults instead of rejecting', async () => {
  // Because updateIncidentSchema is createIncidentSchema.partial() with defaults on
  // severity ('P2'), status ('open'), description ('') and assignee ('Unassigned'),
  // parsing `{}` yields a non-empty object with defaults applied, so the empty-update
  // refine never triggers and the request succeeds.
  const created = await request(app).post('/api/incidents').send({
    title: 'Original title',
    service: 'Checkout API',
    severity: 'P0',
    status: 'investigating',
    assignee: 'Alice',
  });
  assert.equal(created.status, 201);
  const id = created.body.data._id;

  const response = await request(app).patch(`/api/incidents/${id}`).send({});
  assert.equal(response.status, 200, 'PATCH empty body expected 200 (defaults applied)');
  assert.equal(response.body.success, true);

  const updated = await request(app).get(`/api/incidents/${id}`);
  assert.equal(updated.status, 200);
  assert.equal(updated.body.data.severity, 'P2', 'default severity applied on empty update');
  assert.equal(updated.body.data.status, 'open', 'default status applied on empty update');
  assert.equal(updated.body.data.description, '', 'default description applied on empty update');
  assert.equal(updated.body.data.assignee, 'Unassigned', 'default assignee applied on empty update');
});

test('patch rejects invalid id', async () => {
  const response = await request(app).patch('/api/incidents/not-an-object-id').send({ status: 'investigating' });
  assert.equal(response.status, 400, 'PATCH malformed id expected 400');
  assert.equal(response.body.success, false);
});

test('delete rejects invalid id', async () => {
  const response = await request(app).delete('/api/incidents/not-an-object-id');
  assert.equal(response.status, 400, 'DELETE malformed id expected 400');
  assert.equal(response.body.success, false);
});

test('get incident returns 404 for valid nonexistent id', async () => {
  const missingId = new mongoose.Types.ObjectId().toString();
  const response = await request(app).get(`/api/incidents/${missingId}`);
  assert.equal(response.status, 404, 'GET valid nonexistent id expected 404');
  assert.equal(response.body.success, false);
  assert.equal(response.body.error.message, 'Incident not found.');
});

test('patch incident returns 404 for valid nonexistent id', async () => {
  const missingId = new mongoose.Types.ObjectId().toString();
  const response = await request(app).patch(`/api/incidents/${missingId}`).send({ status: 'investigating' });
  assert.equal(response.status, 404, 'PATCH valid nonexistent id expected 404');
  assert.equal(response.body.success, false);
  assert.equal(response.body.error.message, 'Incident not found.');
});

test('delete incident returns 404 for valid nonexistent id', async () => {
  const missingId = new mongoose.Types.ObjectId().toString();
  const response = await request(app).delete(`/api/incidents/${missingId}`);
  assert.equal(response.status, 404, 'DELETE valid nonexistent id expected 404');
  assert.equal(response.body.success, false);
  assert.equal(response.body.error.message, 'Incident not found.');
});

test('double delete returns 404', async () => {
  const created = await request(app).post('/api/incidents').send({
    title: 'To be deleted twice',
    service: 'Checkout API',
  });
  assert.equal(created.status, 201);
  const id = created.body.data._id;

  const first = await request(app).delete(`/api/incidents/${id}`);
  assert.equal(first.status, 200, 'first delete expected 200');
  assert.equal(first.body.data.deleted, true);

  const second = await request(app).delete(`/api/incidents/${id}`);
  assert.equal(second.status, 404, 'second delete expected 404');
  assert.equal(second.body.success, false);
});
