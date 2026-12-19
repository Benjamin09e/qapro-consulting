import fs from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app';
import { connectDb, disconnectDb } from '../src/config/db';
import { ApplicationModel, MessageModel, UserModel } from '../src/models';
import { uploadDir } from '../src/middleware/upload';

let mongo: MongoMemoryServer;
const app = createApp();
let adminCookie = '';
let publishedJobId = '';
let draftJobId = '';

const VALID_PDF = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n', 'ascii');
const FAKE_PDF = Buffer.from('NOT A REAL PDF FILE', 'ascii');

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await connectDb(mongo.getUri());

  const passwordHash = await bcrypt.hash('TestAdmin123!', 10);
  await UserModel.create({
    email: 'admin@test.fr',
    passwordHash,
    name: 'Admin Test',
    role: 'admin',
  });
}, 60_000);

afterAll(async () => {
  await disconnectDb();
  if (mongo) {
    await mongo.stop();
  }
});

describe('QA Pro API — Public, Auth, Security & Admin', () => {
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

  it('POST /qualiopi/audits-site creates a 48h audit and rejects javascript: URLs', async () => {
    const okRes = await request(app).post('/qualiopi/audits-site').send({
      organizationName: 'CFA Test',
      websiteUrl: 'https://cfa-test.fr',
      email: 'dir@cfa-test.fr',
      rgpdConsent: true,
    });
    expect(okRes.status).toBe(201);
    expect(okRes.body.status).toBe('pending');
    expect(okRes.body.dueAt).toBeDefined();

    const badRes = await request(app).post('/qualiopi/audits-site').send({
      organizationName: 'CFA Bad',
      websiteUrl: 'javascript:alert(1)',
      email: 'dir@cfa-test.fr',
      rgpdConsent: true,
    });
    expect(badRes.status).toBe(400);
  });

  it('POST /qualiopi/self-assessment computes NA-safe score and enforces RGPD with email', async () => {
    const badRes = await request(app).post('/qualiopi/self-assessment').send({
      email: 'qualite@cfa.fr',
      answers: { '1': 'yes' },
    });
    expect(badRes.status).toBe(400);

    const okRes = await request(app).post('/qualiopi/self-assessment').send({
      organizationName: 'OF Demo',
      email: 'qualite@cfa.fr',
      rgpdConsent: true,
      answers: { '1': 'yes', '13': 'na' },
    });
    expect(okRes.status).toBe(201);
    expect(okRes.body.overallScore).toBe(100);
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

  it('POST /contact stores message and blocks honeypot spam', async () => {
    const spamRes = await request(app).post('/contact').send({
      profile: 'company',
      fullName: 'Bot',
      email: 'bot@spam.fr',
      subject: 'Spam',
      message: 'Un message de spam suffisamment long.',
      website: 'https://spam.example',
      rgpdConsent: true,
    });
    expect(spamRes.status).toBe(400);

    const okRes = await request(app).post('/contact').send({
      profile: 'company',
      fullName: 'Claire Martin',
      email: 'claire@acme.fr',
      subject: 'Besoin QA',
      message: 'Bonjour, nous recherchons un lead QA pour 6 mois.',
      rgpdConsent: true,
    });
    expect(okRes.status).toBe(201);
  });

  it('Auth flow sets HttpOnly cookie, checks /auth/me, and rejects unauthorized /admin', async () => {
    const unauthRes = await request(app).get('/admin/dashboard');
    expect(unauthRes.status).toBe(401);

    const wrongPass = await request(app).post('/auth/login').send({
      email: 'admin@test.fr',
      password: 'WrongPassword1!',
    });
    expect(wrongPass.status).toBe(401);

    const loginRes = await request(app).post('/auth/login').send({
      email: 'admin@test.fr',
      password: 'TestAdmin123!',
    });
    expect(loginRes.status).toBe(200);
    const setCookies = loginRes.headers['set-cookie'];
    expect(setCookies).toBeDefined();
    const rawCookie = Array.isArray(setCookies) ? setCookies[0] : setCookies;
    expect(rawCookie).toContain('qapro_admin_token=');
    expect(rawCookie).toContain('HttpOnly');
    adminCookie = String(rawCookie).split(';')[0] ?? '';

    const meRes = await request(app).get('/auth/me').set('Cookie', adminCookie);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('admin@test.fr');
  });

  it('Admin jobs CRUD enforces tjmMax >= tjmMin and GET /jobs escapes regex safely', async () => {
    const badTjm = await request(app)
      .post('/admin/jobs')
      .set('Cookie', adminCookie)
      .send({
        title: 'QA Bad TJM',
        description: 'Description de mission suffisamment longue.',
        skills: ['Playwright'],
        duration: '6to12m',
        location: 'Paris',
        mode: 'hybrid',
        tjmMin: 750,
        tjmMax: 500,
      });
    expect(badTjm.status).toBe(400);

    const created = await request(app)
      .post('/admin/jobs')
      .set('Cookie', adminCookie)
      .send({
        title: 'Lead QA Automation [Paris]',
        description: 'Mission d’automatisation Playwright sur un portail SaaS critique.',
        skills: ['Playwright', 'TypeScript'],
        duration: '6to12m',
        location: 'Paris [La Défense]',
        mode: 'hybrid',
        tjmMin: 550,
        tjmMax: 680,
        status: 'published',
      });
    expect(created.status).toBe(201);
    publishedJobId = created.body._id;

    const createdDraft = await request(app)
      .post('/admin/jobs')
      .set('Cookie', adminCookie)
      .send({
        title: 'Offre Brouillon QA',
        description: 'Description brouillon suffisamment longue pour validation.',
        skills: ['ISTQB'],
        duration: '3to6m',
        location: 'Lyon',
        mode: 'remote',
        tjmMin: 500,
        tjmMax: 600,
        status: 'draft',
      });
    expect(createdDraft.status).toBe(201);
    draftJobId = createdDraft.body._id;

    // Regex metacharacters must not crash or throw 500
    const regexSearch = await request(app).get('/jobs').query({ location: '[La' });
    expect(regexSearch.status).toBe(200);
    expect(regexSearch.body.items).toHaveLength(1);
  });

  it('Job applications validate PDF magic bytes, allow empty TJM, download CV, CSV export & RGPD delete', async () => {
    const beforeFiles = new Set(await fs.readdir(uploadDir));

    // Reject fake PDF and clean up uploaded file
    const fakeRes = await request(app)
      .post(`/jobs/${publishedJobId}/applications`)
      .field('fullName', 'Fake Candidate')
      .field('email', 'fake@example.fr')
      .field('rgpdConsent', 'true')
      .attach('cv', FAKE_PDF, { filename: 'fake.pdf', contentType: 'application/pdf' });
    expect(fakeRes.status).toBe(400);

    // Reject draft job
    const draftRes = await request(app)
      .post(`/jobs/${draftJobId}/applications`)
      .field('fullName', 'Draft Candidate')
      .field('email', 'draft@example.fr')
      .field('rgpdConsent', 'true')
      .attach('cv', VALID_PDF, { filename: 'cv.pdf', contentType: 'application/pdf' });
    expect(draftRes.status).toBe(404);

    // Invalid ObjectId returns 400 (CastError handled)
    const badIdRes = await request(app)
      .post('/jobs/not-an-object-id/applications')
      .field('fullName', 'Invalid Id')
      .field('email', 'bad@example.fr')
      .field('rgpdConsent', 'true')
      .attach('cv', VALID_PDF, { filename: 'cv.pdf', contentType: 'application/pdf' });
    expect(badIdRes.status).toBe(400);

    // No orphan files left from rejected requests
    const afterRejectFiles = await fs.readdir(uploadDir);
    const leaked = afterRejectFiles.filter((f) => !beforeFiles.has(f));
    expect(leaked).toHaveLength(0);

    // Valid application with empty optional tjmExpected & CSV injection payload in name
    const okApp = await request(app)
      .post(`/jobs/${publishedJobId}/applications`)
      .field('fullName', '=HYPERLINK("http://evil")')
      .field('email', 'alice@example.fr')
      .field('tjmExpected', '')
      .field('rgpdConsent', 'true')
      .attach('cv', VALID_PDF, { filename: 'alice-cv.pdf', contentType: 'application/pdf' });
    expect(okApp.status).toBe(201);
    const appId = okApp.body.id as string;

    const appDoc = await ApplicationModel.findById(appId).lean();
    expect(appDoc?.cvPath).toBeDefined();

    // Admin downloads CV via cookie
    const cvRes = await request(app)
      .get(`/admin/applications/${appId}/cv`)
      .set('Cookie', adminCookie);
    expect(cvRes.status).toBe(200);
    expect(cvRes.headers['content-type']).toContain('application/pdf');

    // CSV export neutralizes formula injection
    const csvRes = await request(app)
      .get('/admin/export/applications')
      .set('Cookie', adminCookie);
    expect(csvRes.status).toBe(200);
    expect(csvRes.text).toContain(`"'=HYPERLINK(""http://evil"")"`);

    // Delete application also removes CV file on disk
    const delRes = await request(app)
      .delete(`/admin/applications/${appId}`)
      .set('Cookie', adminCookie);
    expect(delRes.status).toBe(200);
    await expect(fs.access(appDoc!.cvPath)).rejects.toThrow();
  });

  it('POST /profiles and GET/DELETE /admin/profiles work end-to-end', async () => {
    const createRes = await request(app)
      .post('/profiles')
      .field('fullName', 'Marc Consultant')
      .field('email', 'marc@qa.fr')
      .field('role', 'test_lead')
      .field('skills', 'Playwright,ISTQB')
      .field('location', 'Paris')
      .field('mode', 'remote')
      .field('tjmExpected', '')
      .field('rgpdConsent', 'true');
    expect(createRes.status).toBe(201);

    const listRes = await request(app).get('/admin/profiles').set('Cookie', adminCookie);
    expect(listRes.status).toBe(200);
    expect(listRes.body).toHaveLength(1);

    const delRes = await request(app)
      .delete(`/admin/profiles/${createRes.body.id}`)
      .set('Cookie', adminCookie);
    expect(delRes.status).toBe(200);
  });

  it('POST /admin/rgpd/purge removes expired records and keeps recent ones', async () => {
    const oldDate = new Date();
    oldDate.setMonth(oldDate.getMonth() - 15);
    await MessageModel.collection.insertOne({
      profile: 'company',
      fullName: 'Ancien Contact',
      email: 'old@example.fr',
      subject: 'Vieux message',
      message: 'Message datant de plus de 12 mois.',
      status: 'archived',
      rgpdConsentAt: oldDate,
      createdAt: oldDate,
      updatedAt: oldDate,
    });

    const purgeRes = await request(app)
      .post('/admin/rgpd/purge')
      .set('Cookie', adminCookie);
    expect(purgeRes.status).toBe(200);
    expect(purgeRes.body.purged.messages).toBeGreaterThanOrEqual(1);

    // Recent contact message from earlier test should still exist
    const remaining = await MessageModel.countDocuments({ email: 'claire@acme.fr' });
    expect(remaining).toBe(1);
  });

  it('POST /auth/logout clears the admin cookie', async () => {
    const res = await request(app).post('/auth/logout').set('Cookie', adminCookie);
    expect(res.status).toBe(200);
    const setCookies = res.headers['set-cookie'];
    const rawCookie = Array.isArray(setCookies) ? setCookies[0] : setCookies;
    expect(rawCookie).toContain('qapro_admin_token=;');
  });
});
