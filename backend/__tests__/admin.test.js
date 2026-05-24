/**
 * Admin provisioning + audit log access.
 */
import { setupSuite, loginAs } from './setup.js';

setupSuite();

describe('Admin provider provisioning', () => {
  let ownerAuth;
  beforeEach(async () => {
    ({ auth: ownerAuth } = await loginAs('admin@careplus.com', 'adim@123'));
  });

  it('creates a doctor user + linked Doctor profile in one call', async () => {
    const res = await ownerAuth('post', '/api/admin/doctors').send({
      name: 'Dr. Test',
      email: 'dr.test1@careplus.test',
      password: 'Doctor@123',
      specialty: 'Pulmonology',
      licenseNumber: 'LIC-TEST-1',
      experienceYears: 8,
      consultFee: 599,
      hospital: 'Test Hospital',
      languages: ['English'],
    });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('dr.test1@careplus.test');
    expect(res.body.doctor.specialty).toBe('Pulmonology');

    // Newly created doctor can log in and hit the doctor portal
    const docLogin = await loginAs('dr.test1@careplus.test', 'Doctor@123');
    expect(docLogin.user.role).toBe('care-doctor');
    const summary = await docLogin.auth('get', '/api/doctor/summary');
    expect(summary.status).toBe(200);
  });

  it('creates a nurse user + Nurse profile', async () => {
    const res = await ownerAuth('post', '/api/admin/nurses').send({
      name: 'Test Nurse',
      email: 'nurse.test1@careplus.test',
      password: 'Nurse@123x',
      certification: 'BSc Nursing',
      specialization: 'elderly',
      experienceYears: 4,
      languages: ['English'],
      serviceCity: 'Bengaluru',
    });
    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('nurse.test1@careplus.test');
  });

  it('creates a lab user + Lab profile', async () => {
    const res = await ownerAuth('post', '/api/admin/labs').send({
      name: 'Test Labs',
      email: 'lab.test1@careplus.test',
      password: 'Lab@1234x',
      accreditationNumber: 'NABL-TEST',
      city: 'Bengaluru',
      services: ['phlebotomy'],
    });
    expect(res.status).toBe(201);
  });

  it('blocks non-admin from provisioning', async () => {
    const doc = await loginAs('dr.priya@careplus.com', 'Doctor@123');
    const res = await doc.auth('post', '/api/admin/doctors').send({
      name: 'X', email: 'x@careplus.test', password: 'Sup3rStr0ng!',
      specialty: 'Y', licenseNumber: 'LIC-X',
    });
    expect(res.status).toBe(403);
  });
});

describe('Audit log', () => {
  it('records the login event and is readable by owner', async () => {
    await loginAs('admin@careplus.com', 'adim@123');
    const { auth } = await loginAs('admin@careplus.com', 'adim@123');
    const res = await auth('get', '/api/admin/audit').query({ action: 'auth.login' });
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
    const sample = res.body.items[0];
    expect(sample.action).toBe('auth.login');
    expect(['allow', 'deny']).toContain(sample.outcome);
  });
});
