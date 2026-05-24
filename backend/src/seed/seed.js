import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Permission, Role, User, Doctor, Lab, Nurse, Quiz, JournalPost } from '../models/index.js';
import { PERMISSIONS } from './permissions.js';
import { ROLES } from './roles.js';

/**
 * Idempotent seed. Safe to run on every startup — `upsert` patterns mean
 * we won't duplicate, and we never overwrite a user once it exists.
 */
const seedPermissions = async () => {
  const ops = PERMISSIONS.map((p) => ({
    updateOne: { filter: { code: p.code }, update: { $set: p }, upsert: true },
  }));
  await Permission.bulkWrite(ops);
  return Permission.find();
};

const seedRoles = async (allPermissions) => {
  const byCode = new Map(allPermissions.map((p) => [p.code, p._id]));
  for (const r of ROLES) {
    const permissionIds = r.permissions.map((code) => {
      const id = byCode.get(code);
      if (!id) throw new Error(`Seed role "${r.name}" references unknown permission "${code}"`);
      return id;
    });
    await Role.updateOne(
      { name: r.name },
      {
        $set: {
          name: r.name,
          description: r.description,
          permissions: permissionIds,
          isSystem: r.isSystem,
        },
      },
      { upsert: true }
    );
  }
  return Role.find();
};

const seedOwner = async () => {
  const ownerRole = await Role.findOne({ name: 'care-owner' });
  if (!ownerRole) throw new Error('care-owner role missing — seed roles first');

  let owner = await User.findOne({ email: env.seedOwner.email.toLowerCase() });
  if (owner) {
    console.log(`[seed] owner ${owner.email} already exists — skipping`);
    return owner;
  }
  owner = new User({
    email: env.seedOwner.email,
    name: 'Care Owner',
    role: ownerRole._id,
    tier: 'none',
  });
  await owner.setPassword(env.seedOwner.password);
  await owner.save();
  console.log(`[seed] created owner ${owner.email}`);
  return owner;
};

const seedSampleProvider = async () => {
  // One sample of each provider/staff role so the directory isn't empty and
  // every role can be smoke-tested locally without manual admin work.
  const doctorRole = await Role.findOne({ name: 'care-doctor' });
  const labRole = await Role.findOne({ name: 'care-lab' });
  const nurseRole = await Role.findOne({ name: 'care-nurse' });
  const receptionRole = await Role.findOne({ name: 'care-receptionist' });
  const moderatorRole = await Role.findOne({ name: 'care-moderator' });

  // Doctor
  let docUser = await User.findOne({ email: 'dr.priya@careplus.com' });
  if (!docUser) {
    docUser = new User({
      email: 'dr.priya@careplus.com',
      name: 'Dr. Priya Sharma',
      role: doctorRole._id,
      tier: 'none',
      providerType: 'doctor',
      providerModel: 'Doctor',
    });
    await docUser.setPassword('Doctor@123');
    await docUser.save();
    const doctor = await Doctor.create({
      user: docUser._id,
      specialty: 'Endocrinology',
      licenseNumber: 'KMC-2018-PS-001',
      experienceYears: 12,
      rating: 4.9,
      languages: ['English', 'Hindi', 'Kannada'],
      consultFee: 699,
      hospital: 'CarePlus Clinic · Indiranagar',
    });
    docUser.providerProfile = doctor._id;
    await docUser.save();
    console.log('[seed] doctor    → dr.priya@careplus.com / Doctor@123');
  }

  // Lab
  let labUser = await User.findOne({ email: 'apex.labs@careplus.com' });
  if (!labUser) {
    labUser = new User({
      email: 'apex.labs@careplus.com',
      name: 'Apex Path Labs',
      role: labRole._id,
      tier: 'none',
      providerType: 'lab',
      providerModel: 'Lab',
    });
    await labUser.setPassword('Lab@1234');
    await labUser.save();
    const lab = await Lab.create({
      user: labUser._id,
      name: 'Apex Path Labs',
      accreditationNumber: 'NABL-APX-2021',
      city: 'Bengaluru',
      services: ['phlebotomy', 'imaging', 'pcr'],
    });
    labUser.providerProfile = lab._id;
    await labUser.save();
    console.log('[seed] lab       → apex.labs@careplus.com / Lab@1234');
  }

  // Nurse
  let nurseUser = await User.findOne({ email: 'nurse.lalitha@careplus.com' });
  if (!nurseUser) {
    nurseUser = new User({
      email: 'nurse.lalitha@careplus.com',
      name: 'Lalitha N.',
      role: nurseRole._id,
      tier: 'none',
      providerType: 'nurse',
      providerModel: 'Nurse',
    });
    await nurseUser.setPassword('Nurse@123');
    await nurseUser.save();
    const nurse = await Nurse.create({
      user: nurseUser._id,
      certification: 'BSc Nursing',
      specialization: 'elderly',
      experienceYears: 8,
      languages: ['English', 'Tamil', 'Hindi'],
      serviceCity: 'Bengaluru',
    });
    nurseUser.providerProfile = nurse._id;
    await nurseUser.save();
    console.log('[seed] nurse     → nurse.lalitha@careplus.com / Nurse@123');
  }

  // Receptionist
  const recUser = await User.findOne({ email: 'reception@careplus.com' });
  if (!recUser) {
    const u = new User({
      email: 'reception@careplus.com',
      name: 'Front Desk',
      role: receptionRole._id,
      tier: 'none',
    });
    await u.setPassword('Recep@123');
    await u.save();
    console.log('[seed] reception → reception@careplus.com / Recep@123');
  }

  // Moderator
  const modUser = await User.findOne({ email: 'moderator@careplus.com' });
  if (!modUser) {
    const u = new User({
      email: 'moderator@careplus.com',
      name: 'Editorial Mod',
      role: moderatorRole._id,
      tier: 'none',
    });
    await u.setPassword('Mod@1234');
    await u.save();
    console.log('[seed] moderator → moderator@careplus.com / Mod@1234');
  }
};

const seedQuizzes = async () => {
  const existing = await Quiz.countDocuments();
  if (existing > 0) return;
  const owner = await User.findOne({ email: env.seedOwner.email.toLowerCase() });
  await Quiz.create([
    {
      code: 'q-2026-05-20',
      publishDate: new Date('2026-05-20'),
      title: 'Glucose & the Indian breakfast plate',
      category: 'Diabetes',
      coverEmoji: '🍳',
      createdBy: owner?._id,
      questions: [
        {
          prompt: 'Which Indian breakfast spikes blood sugar the least?',
          options: [
            'Plain dosa with sambar',
            'Aloo paratha with white butter',
            'Vegetable poha + 1 boiled egg',
            'White bread upma',
          ],
          correctIndex: 2,
          explainer:
            'Poha is low-GI, and the egg adds protein + fat which blunt the glucose spike.',
        },
        {
          prompt: 'A 10-minute walk after dinner does what to your blood sugar?',
          options: ['Raises it', 'No effect', 'Lowers spikes 12–17%', 'Only matters for diabetics'],
          correctIndex: 2,
          explainer: 'Post-meal walking is one of the most studied cheap metabolic interventions.',
        },
      ],
    },
    {
      code: 'q-2026-05-19',
      publishDate: new Date('2026-05-19'),
      title: 'Sleep & the cortisol curve',
      category: 'Sleep',
      coverEmoji: '🌙',
      createdBy: owner?._id,
      questions: [
        {
          prompt: 'Cortisol should be highest when?',
          options: ['Before bed', '3 AM', '30 min after waking', '4 PM dip'],
          correctIndex: 2,
          explainer: 'Healthy cortisol peaks 30 min after waking.',
        },
      ],
    },
  ]);
  console.log('[seed] seeded 2 sample quizzes');
};

const seedJournal = async () => {
  const existing = await JournalPost.countDocuments();
  if (existing > 0) return;
  const owner = await User.findOne({ email: env.seedOwner.email.toLowerCase() });
  await JournalPost.create([
    {
      slug: 'wedding-week-glucose-bounce-back',
      title:
        'Why your fasting glucose climbs after a wedding week (and how to bounce back in 7 days)',
      category: 'Diabetes',
      excerpt:
        "A 4-day Indian wedding is essentially a metabolic stress test. Here's the recovery protocol I give every CarePlus member.",
      readMinutes: 4,
      coverEmoji: '🍬',
      author: {
        name: 'Dr. Priya Sharma',
        credential: 'MD Endocrinology · AIIMS Delhi',
        avatar: 'PS',
        color: '#00796b',
      },
      tags: ['glucose', 'wedding', 'metabolic'],
      content: [
        "If you've ever tested your fasting glucose the Monday after a 4-day Indian wedding, you've probably watched a number climb to 105–115 mg/dL. Don't panic. This is reversible within 7 days.",
        "The 7-day CarePlus reset I prescribe: cut all added sugar for a week, walk 10 minutes after every meal, eat dinner before 8 PM, and sleep 7+ hours.",
      ],
      createdBy: owner?._id,
    },
  ]);
  console.log('[seed] seeded 1 sample journal post');
};

export const runSeed = async () => {
  const perms = await seedPermissions();
  await seedRoles(perms);
  await seedOwner();
  await seedSampleProvider();
  await seedQuizzes();
  await seedJournal();
};

// Allow `npm run seed` to run this file directly.
const isDirectExecution = import.meta.url === `file://${process.argv[1]}`;
if (isDirectExecution) {
  (async () => {
    try {
      await connectDB();
      await runSeed();
      console.log('[seed] done');
    } catch (err) {
      console.error('[seed] failed', err);
      process.exitCode = 1;
    } finally {
      await disconnectDB();
    }
  })();
}
