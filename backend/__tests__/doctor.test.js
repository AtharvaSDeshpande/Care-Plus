/**
 * /api/doctor/* — doctor portal.
 *
 * Validates "today's schedule", patient list scoped to the doctor's own
 * assignments, and consent-respecting per-patient reports.
 */
import { setupSuite, getAgent, loginAs } from './setup.js';
import mongoose from 'mongoose';
import { User, Doctor, Booking, Report, ReportConsent } from '../src/models/index.js';

setupSuite();

const signupMember = async (email, password = 'Sup3rStr0ng!') => {
  await getAgent().post('/api/auth/signup').send({ name: email.split('@')[0], email, password });
  return loginAs(email, password);
};

const seedAssignedBooking = async (memberEmail, when) => {
  const subject = await User.findOne({ email: memberEmail });
  const doctorUser = await User.findOne({ email: 'dr.priya@careplus.com' });
  const doctor = await Doctor.findOne({ user: doctorUser._id });
  return Booking.create({
    subject: subject._id,
    assignedDoctor: doctor._id,
    visitType: 'clinic',
    service: 'Endocrinology consult',
    serviceKind: 'doctor',
    fee: 699,
    scheduledFor: when,
    timeSlot: '10:00',
    confirmationId: 'TEST' + Math.random().toString(16).slice(2, 8).toUpperCase(),
  });
};

describe('Doctor portal', () => {
  it("today's schedule includes only assigned bookings for today", async () => {
    await signupMember('pt1@careplus.test');
    await signupMember('pt2@careplus.test');
    const today = new Date();
    today.setHours(10, 0, 0, 0);
    const yesterday = new Date(today.getTime() - 24 * 3600 * 1000);
    await seedAssignedBooking('pt1@careplus.test', today);
    await seedAssignedBooking('pt2@careplus.test', yesterday);

    const doc = await loginAs('dr.priya@careplus.com', 'Doctor@123');
    const tres = await doc.auth('get', '/api/doctor/appointments/today');
    expect(tres.status).toBe(200);
    expect(tres.body.items.length).toBe(1);
    expect(tres.body.items[0].subject.email).toBe('pt1@careplus.test');

    const pres = await doc.auth('get', '/api/doctor/appointments/past');
    expect(pres.body.items.some((a) => a.subject?.email === 'pt2@careplus.test')).toBe(true);
  });

  it('patient list is exactly the doctor\'s panel', async () => {
    await signupMember('pl1@careplus.test');
    await signupMember('pl2@careplus.test');
    const t = new Date();
    await seedAssignedBooking('pl1@careplus.test', t);
    await seedAssignedBooking('pl2@careplus.test', t);
    const doc = await loginAs('dr.priya@careplus.com', 'Doctor@123');
    const res = await doc.auth('get', '/api/doctor/patients');
    expect(res.status).toBe(200);
    const emails = res.body.items.map((p) => p.email).sort();
    expect(emails).toEqual(['pl1@careplus.test', 'pl2@careplus.test']);
  });

  it('per-patient view returns only consented/assigned reports', async () => {
    await signupMember('pv@careplus.test');
    const t = new Date();
    await seedAssignedBooking('pv@careplus.test', t);
    const subject = await User.findOne({ email: 'pv@careplus.test' });
    const doctorUser = await User.findOne({ email: 'dr.priya@careplus.com' });
    const doctor = await Doctor.findOne({ user: doctorUser._id });
    // One report assigned to this doctor (visible) + one unassigned (not visible)
    await Report.create({ subject: subject._id, assignedDoctor: doctor._id, metric: 'Glucose', metricKey: 'glucose', latest: 95 });
    await Report.create({ subject: subject._id, metric: 'LDL', metricKey: 'ldl', latest: 110 });

    const doc = await loginAs('dr.priya@careplus.com', 'Doctor@123');
    const res = await doc.auth('get', `/api/doctor/patients/${subject._id}`);
    expect(res.status).toBe(200);
    const metrics = res.body.reports.map((r) => r.metric);
    expect(metrics).toContain('Glucose');
    expect(metrics).not.toContain('LDL');

    // Subject grants all-scope consent → LDL now visible
    const member = await loginAs('pv@careplus.test', 'Sup3rStr0ng!');
    await member.auth('post', '/api/reports/consents').send({
      granteeEmail: 'dr.priya@careplus.com',
      scope: 'all',
      expiresInDays: 30,
    });
    const res2 = await doc.auth('get', `/api/doctor/patients/${subject._id}`);
    const metrics2 = res2.body.reports.map((r) => r.metric);
    expect(metrics2).toEqual(expect.arrayContaining(['Glucose', 'LDL']));
  });

  it('appending clinical notes timestamps + appends, never overwrites', async () => {
    await signupMember('notes-pt@careplus.test');
    const t = new Date();
    const booking = await seedAssignedBooking('notes-pt@careplus.test', t);
    const doc = await loginAs('dr.priya@careplus.com', 'Doctor@123');
    const r1 = await doc.auth('post', `/api/doctor/bookings/${booking._id}/notes`).send({
      notes: 'First entry',
    });
    expect(r1.status).toBe(200);
    const r2 = await doc.auth('post', `/api/doctor/bookings/${booking._id}/notes`).send({
      notes: 'Second entry',
      status: 'completed',
    });
    expect(r2.body.notes).toMatch(/First entry/);
    expect(r2.body.notes).toMatch(/Second entry/);
    expect(r2.body.status).toBe('completed');
  });
});
