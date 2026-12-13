import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app';
import { connectDb, disconnectDb } from '../src/config/db';

let mongo: MongoMemoryServer;
const app = createApp();

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDb(mongo.getUri());
}, 60_000);

afterAll(async () => {
  await disconnectDb();
  if (mongo) {
    await mongo.stop();
  }
});

describe('QA Pro API', () => {
  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /qualiopi/indicators returns 33 indicators', async () => {
    const res = await request(app).get('/qualiopi/indicators');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(33);
  });

  it('POST /qualiopi/audits-site creates a 48h audit request', async () => {
    const res = await request(app).post('/qualiopi/audits-site').send({
      organizationName: 'CFA Test',
      websiteUrl: 'https://cfa-test.fr',
      email: 'dir@cfa-test.fr',
      rgpdConsent: true,
    });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('pending');
    expect(res.body.dueAt).toBeDefined();
  });

  it('POST /staffing-requests validates and stores a lead', async () => {
    const res = await request(app).post('/staffing-requests').send({
      companyName: 'Acme IT',
      contactName: 'Jean Dupont',
      email: 'jean@acme.fr',
      roleNeeded: 'automation_engineer',
      skills: ['Playwright'],
      duration: '6to12m',
      startDate: 'Immédiat',
      mode: 'hybrid',
      context: 'Renfort automatisation E2E sur notre portail client.',
      rgpdConsent: true,
    });
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('new');
  });
});
