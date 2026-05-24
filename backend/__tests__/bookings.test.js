/**
 * /api/bookings + /api/reception/* — member booking + receptionist coordination.
 *
 * Includes: the receptionist projection MUST NOT leak `notes` (doctor's
 * clinical notes are private). This is the critical privacy guarantee for
 * the front-desk role.
 */
import { setupSuite, getAgent, loginAs } from './setup.js';

setupSuite();

const signupMember = async (email, password = 'Sup3rStr0ng!') => {
  await getAgent().post('/api/auth/signup').send({ name: email.split('@')[0], email, password });
  return loginAs(email, password);
};

describe('Member bookings', () => {
  it('creates and lists their own booking', async () => {
    const m = await signupMember('booker@careplus.test');
    const create = await m.auth('post', '/api/bookings').send({
      visitType: 'online',
      service: 'GP video consult',
      serviceKind: 'service',
      fee: 299,
      scheduledFor: new Date(Date.now() + 86400000).toISOString(),
      timeSlot: '10:00',
    });
    expect(create.status).toBe(201);
    expect(create.body.confirmationId).toMatch(/^[A-F0-9]{8}$/);
    const list = await m.auth('get', '/api/bookings');
    expect(list.status).toBe(200);
    expect(list.body.items.length).toBe(1);
  });
});

describe('Receptionist projection', () => {
  it('lists today\'s bookings WITHOUT notes', async () => {
    const m = await signupMember('priv-book@careplus.test');
    const create = await m.auth('post', '/api/bookings').send({
      visitType: 'clinic',
      service: 'GP consult',
      serviceKind: 'doctor',
      fee: 499,
      clinicName: 'CarePlus · Indiranagar',
      scheduledFor: new Date().toISOString(),
      timeSlot: '15:00',
      notes: 'PRIVATE clinical note from member',
    });
    expect(create.status).toBe(201);

    const rec = await loginAs('reception@careplus.com', 'Recep@123');
    const res = await rec.auth('get', '/api/reception/today');
    expect(res.status).toBe(200);
    const found = res.body.items.find((b) => b.confirmationId === create.body.confirmationId);
    expect(found).toBeTruthy();
    expect(found.notes).toBeUndefined();
  });

  it('lets reception book on behalf of a member', async () => {
    await signupMember('onbehalf@careplus.test');
    const rec = await loginAs('reception@careplus.com', 'Recep@123');
    const res = await rec.auth('post', '/api/reception/bookings').send({
      memberEmail: 'onbehalf@careplus.test',
      visitType: 'clinic',
      service: 'Walk-in consult',
      serviceKind: 'doctor',
      fee: 399,
      clinicName: 'CarePlus · Indiranagar',
      scheduledFor: new Date(Date.now() + 3600000).toISOString(),
      timeSlot: '14:00',
    });
    expect(res.status).toBe(201);
    expect(res.body.subject.email).toBe('onbehalf@careplus.test');
  });

  it('check-in moves status from scheduled to in-progress', async () => {
    const m = await signupMember('checkin@careplus.test');
    const create = await m.auth('post', '/api/bookings').send({
      visitType: 'clinic',
      service: 'GP consult',
      serviceKind: 'doctor',
      fee: 499,
      scheduledFor: new Date(Date.now() + 60_000).toISOString(),
      timeSlot: '11:00',
    });
    const rec = await loginAs('reception@careplus.com', 'Recep@123');
    const res = await rec.auth('post', `/api/reception/bookings/${create.body.confirmationId ? create.body.id : ''}/check-in`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('in-progress');
  });

  it('owner is forbidden from reading bookings', async () => {
    const { auth } = await loginAs('admin@careplus.com', 'adim@123');
    const r = await auth('get', '/api/bookings');
    expect(r.status).toBe(403);
  });
});
