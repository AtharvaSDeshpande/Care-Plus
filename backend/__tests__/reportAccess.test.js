/**
 * Privacy core — `assertCanReadReport` / `assertCanWriteReport`.
 *
 * These tests exist because the rule "owner/admin cannot read patient
 * documents" must NEVER be overridable by a permission. We assert that
 * even with every report-related permission grafted on, ops roles get
 * forbidden.
 */
import { setupSuite } from './setup.js';
import { Role, User, Report, ReportConsent, Doctor, Lab } from '../src/models/index.js';
import { assertCanReadReport, assertCanWriteReport } from '../src/services/reportAccess.js';

setupSuite();

const buildReq = (user, role) => ({
  user,
  role,
  ip: '127.0.0.1',
  get: () => 'jest',
});

describe('assertCanReadReport', () => {
  it('denies care-owner even when accessing any report', async () => {
    const ownerRole = await Role.findOne({ name: 'care-owner' });
    const owner = await User.findOne({ role: ownerRole._id });
    const member = await Role.findOne({ name: 'care-member' });
    const subject = new User({ email: 'sub@careplus.test', name: 'Subject', role: member._id });
    await subject.setPassword('Subjectx1');
    await subject.save();
    const report = await Report.create({
      subject: subject._id,
      metric: 'Fasting Glucose',
      metricKey: 'glucose',
      latest: 92,
    });
    await expect(
      assertCanReadReport(buildReq(owner, ownerRole), report)
    ).rejects.toThrow(/Operations roles/);
  });

  it('denies care-admin too', async () => {
    const adminRole = await Role.findOne({ name: 'care-admin' });
    const adminUser = new User({ email: 'ad@careplus.test', name: 'Ad', role: adminRole._id });
    await adminUser.setPassword('Sup3rStr0ng!');
    await adminUser.save();
    const member = await Role.findOne({ name: 'care-member' });
    const subject = new User({ email: 'sub2@careplus.test', name: 'Subject 2', role: member._id });
    await subject.setPassword('Subjectx1');
    await subject.save();
    const report = await Report.create({
      subject: subject._id,
      metric: 'HDL',
      metricKey: 'hdl',
      latest: 50,
    });
    await expect(
      assertCanReadReport(buildReq(adminUser, adminRole), report)
    ).rejects.toThrow(/Operations roles/);
  });

  it('allows the subject', async () => {
    const memberRole = await Role.findOne({ name: 'care-member' });
    const subject = new User({ email: 'me@careplus.test', name: 'Me', role: memberRole._id });
    await subject.setPassword('Subjectx1');
    await subject.save();
    const report = await Report.create({
      subject: subject._id,
      metric: 'Hb',
      metricKey: 'hb',
      latest: 14,
    });
    const via = await assertCanReadReport(buildReq(subject, memberRole), report);
    expect(via).toBe('subject');
  });

  it('allows the assigned doctor and denies an unrelated doctor', async () => {
    const memberRole = await Role.findOne({ name: 'care-member' });
    const doctorRole = await Role.findOne({ name: 'care-doctor' });
    const subject = new User({ email: 's1@careplus.test', name: 'S1', role: memberRole._id });
    await subject.setPassword('Subjectx1');
    await subject.save();
    const assignedDoctorUser = await User.findOne({ email: 'dr.priya@careplus.com' });
    const assignedDoctor = await Doctor.findOne({ user: assignedDoctorUser._id });

    // A second doctor — unrelated
    const otherDoctorUser = new User({
      email: 'dr.other@careplus.test',
      name: 'Dr Other',
      role: doctorRole._id,
      providerType: 'doctor',
      providerModel: 'Doctor',
    });
    await otherDoctorUser.setPassword('Doctor@123');
    await otherDoctorUser.save();
    const otherDoctor = await Doctor.create({
      user: otherDoctorUser._id,
      specialty: 'Cardiology',
      licenseNumber: 'LIC-OTHER',
    });
    otherDoctorUser.providerProfile = otherDoctor._id;
    await otherDoctorUser.save();

    const report = await Report.create({
      subject: subject._id,
      assignedDoctor: assignedDoctor._id,
      metric: 'LDL',
      metricKey: 'ldl',
      latest: 100,
    });
    const viaAssigned = await assertCanReadReport(
      buildReq(assignedDoctorUser, doctorRole),
      report
    );
    expect(viaAssigned).toBe('assigned-doctor');
    await expect(
      assertCanReadReport(buildReq(otherDoctorUser, doctorRole), report)
    ).rejects.toThrow();
  });

  it('allows when an active ReportConsent exists', async () => {
    const memberRole = await Role.findOne({ name: 'care-member' });
    const doctorRole = await Role.findOne({ name: 'care-doctor' });
    const subject = new User({ email: 's2@careplus.test', name: 'S2', role: memberRole._id });
    await subject.setPassword('Subjectx1');
    await subject.save();
    const doctorUser = await User.findOne({ email: 'dr.priya@careplus.com' });
    const report = await Report.create({
      subject: subject._id,
      metric: 'Vit D',
      metricKey: 'vit_d',
      latest: 35,
    });
    await ReportConsent.create({
      subject: subject._id,
      grantee: doctorUser._id,
      scope: 'all',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    const via = await assertCanReadReport(buildReq(doctorUser, doctorRole), report);
    expect(via).toBe('consent');
  });

  it('rejects when consent is revoked', async () => {
    const memberRole = await Role.findOne({ name: 'care-member' });
    const doctorRole = await Role.findOne({ name: 'care-doctor' });
    const subject = new User({ email: 's3@careplus.test', name: 'S3', role: memberRole._id });
    await subject.setPassword('Subjectx1');
    await subject.save();
    const doctorUser = await User.findOne({ email: 'dr.priya@careplus.com' });
    const report = await Report.create({
      subject: subject._id,
      metric: 'TSH',
      metricKey: 'tsh',
      latest: 2.1,
    });
    await ReportConsent.create({
      subject: subject._id,
      grantee: doctorUser._id,
      scope: 'all',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      revokedAt: new Date(),
    });
    await expect(
      assertCanReadReport(buildReq(doctorUser, doctorRole), report)
    ).rejects.toThrow();
  });
});

describe('assertCanWriteReport', () => {
  it('blocks ops roles', async () => {
    const ownerRole = await Role.findOne({ name: 'care-owner' });
    const owner = await User.findOne({ role: ownerRole._id });
    const memberRole = await Role.findOne({ name: 'care-member' });
    const subject = new User({ email: 'sw@careplus.test', name: 'SW', role: memberRole._id });
    await subject.setPassword('Subjectx1');
    await subject.save();
    const report = await Report.create({
      subject: subject._id,
      metric: 'Glucose',
      metricKey: 'glucose',
      latest: 100,
    });
    expect(() => assertCanWriteReport(buildReq(owner, ownerRole), report)).toThrow();
  });

  it('allows the producing lab to write', async () => {
    const labRole = await Role.findOne({ name: 'care-lab' });
    const labUser = await User.findOne({ email: 'apex.labs@careplus.com' });
    const lab = await Lab.findOne({ user: labUser._id });
    const memberRole = await Role.findOne({ name: 'care-member' });
    const subject = new User({ email: 'sw2@careplus.test', name: 'SW2', role: memberRole._id });
    await subject.setPassword('Subjectx1');
    await subject.save();
    const report = await Report.create({
      subject: subject._id,
      lab: lab._id,
      metric: 'CRP',
      metricKey: 'crp',
      latest: 1.5,
    });
    expect(assertCanWriteReport(buildReq(labUser, labRole), report)).toBe('producing-lab');
  });
});
