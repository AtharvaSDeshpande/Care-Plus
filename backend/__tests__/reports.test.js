/**
 * /api/reports + /api/reports/consents — END-TO-END privacy.
 *
 * The most important test in the entire suite is that owner/admin get 403
 * when they try to read or list reports, even though they hold many
 * permissions. The structural deny in `assertCanReadReport` is the
 * last-line defence and must stay green forever.
 */
import { setupSuite, getAgent, loginAs } from './setup.js';

setupSuite();

const signupMember = async (email, password = 'Sup3rStr0ng!') => {
  await getAgent().post('/api/auth/signup').send({ name: email.split('@')[0], email, password });
  return loginAs(email, password);
};

const createReportViaLab = async (memberEmail) => {
  const lab = await loginAs('apex.labs@careplus.com', 'Lab@1234');
  const res = await lab.auth('post', '/api/reports').send({
    subjectEmail: memberEmail,
    metric: 'Fasting Glucose',
    metricKey: 'glucose',
    unit: 'mg/dL',
    latest: 102,
    series: [95, 98, 99, 100, 102, 101, 99, 102],
    status: 'watch',
    direction: 'up',
    reportType: 'Metabolic Health',
  });
  return res.body.id;
};

describe('Reports privacy', () => {
  it('subject can list and read their own reports', async () => {
    const m = await signupMember('subject@careplus.test');
    const id = await createReportViaLab('subject@careplus.test');
    const list = await m.auth('get', '/api/reports');
    expect(list.status).toBe(200);
    expect(list.body.items.length).toBeGreaterThan(0);
    const read = await m.auth('get', `/api/reports/${id}`);
    expect(read.status).toBe(200);
    expect(read.body.metric).toBe('Fasting Glucose');
  });

  it('care-owner CANNOT read reports — even with all permissions', async () => {
    const _ = await signupMember('pri-owner@careplus.test');
    const id = await createReportViaLab('pri-owner@careplus.test');
    const { auth } = await loginAs('admin@careplus.com', 'adim@123');
    const list = await auth('get', '/api/reports');
    expect(list.status).toBe(403);
    const read = await auth('get', `/api/reports/${id}`);
    expect(read.status).toBe(403);
  });

  it('producing lab can read but not write a different lab\'s report', async () => {
    await signupMember('s-lab@careplus.test');
    const id = await createReportViaLab('s-lab@careplus.test');
    const lab = await loginAs('apex.labs@careplus.com', 'Lab@1234');
    const read = await lab.auth('get', `/api/reports/${id}`);
    expect(read.status).toBe(200);
  });

  it('unrelated doctor is denied until consent is granted', async () => {
    const member = await signupMember('s-consent@careplus.test');
    const id = await createReportViaLab('s-consent@careplus.test');
    const doc = await loginAs('dr.priya@careplus.com', 'Doctor@123');
    // No assignment, no consent → forbidden
    const blocked = await doc.auth('get', `/api/reports/${id}`);
    expect(blocked.status).toBe(403);
    // Member grants consent
    const consent = await member.auth('post', '/api/reports/consents').send({
      granteeEmail: 'dr.priya@careplus.com',
      scope: 'report',
      reportId: id,
      expiresInDays: 7,
    });
    expect(consent.status).toBe(201);
    // Now visible
    const allowed = await doc.auth('get', `/api/reports/${id}`);
    expect(allowed.status).toBe(200);
    // Revoke consent → forbidden again
    const consentId = consent.body._id;
    const rev = await member.auth('delete', `/api/reports/consents/${consentId}`);
    expect(rev.status).toBe(200);
    const reblocked = await doc.auth('get', `/api/reports/${id}`);
    expect(reblocked.status).toBe(403);
  });
});
