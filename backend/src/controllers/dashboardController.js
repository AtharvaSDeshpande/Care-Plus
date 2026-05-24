/**
 * Member dashboards.
 *
 * These endpoints synthesise per-user signals (vitals, insights, fitness,
 * diet, family, emergency) from a deterministic seed derived from the
 * user's id. In production each domain would back onto its own ETL +
 * wearable sync; for the MVP we return realistic shapes so the frontend
 * is fully wired.
 *
 * Privacy: ops roles (care-owner / care-admin) are forbidden — they should
 * never see a member's vitals.
 */
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { OPS_ROLES } from '../services/reportAccess.js';

const denyOps = (req) => {
  if (OPS_ROLES.has(req.role.name)) {
    throw ApiError.forbidden('Operations roles cannot view member dashboards.');
  }
};

const intHash = (str) => {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
};
const seeded = (uid, salt) => intHash(`${uid}:${salt}`);
const rangeFor = (uid, salt, low, high) => low + (seeded(uid, salt) % (high - low + 1));

export const getProfile = asyncHandler(async (req, res) => {
  denyOps(req);
  res.json({
    id: req.user._id,
    name: req.user.name,
    initials: req.user.name
      .split(' ')
      .map((s) => s[0])
      .slice(0, 2)
      .join('')
      .toUpperCase(),
    plan: req.user.tier === 'individual' ? 'CarePlus Pulse' : req.user.tier === 'family' ? 'CarePlus Constellation' : 'CarePlus Spark',
    city: req.user.city,
    memberSince: req.user.createdAt?.toISOString().slice(0, 7),
    nextSync: new Date(Date.now() + 1000 * 60 * 60 * 6).toISOString(),
  });
});

export const getVitals = asyncHandler(async (req, res) => {
  denyOps(req);
  const uid = req.user._id.toString();
  res.json({
    asOf: new Date().toISOString(),
    readiness: rangeFor(uid, 'r', 72, 94),
    heartRate: rangeFor(uid, 'hr', 58, 74),
    hrv: rangeFor(uid, 'hrv', 42, 78),
    spo2: rangeFor(uid, 'spo2', 96, 99),
    sleepHours: 6.2 + (seeded(uid, 'sl') % 22) / 10,
    steps: 4200 + (seeded(uid, 'st') % 8200),
    hydration: rangeFor(uid, 'hy', 60, 95),
    stress: rangeFor(uid, 'sx', 18, 62),
  });
});

export const getHealthScore = asyncHandler(async (req, res) => {
  denyOps(req);
  const uid = req.user._id.toString();
  const score = rangeFor(uid, 'sc', 74, 92);
  const delta = (seeded(uid, 'd') % 11) - 4;
  res.json({
    score,
    delta,
    band: score >= 85 ? 'Resilient' : score >= 75 ? 'Stable' : score >= 65 ? 'Watch' : 'Action',
    drivers: [
      { label: 'Sleep consistency', impact: '+6' },
      { label: 'VO₂ trend', impact: '+3' },
      { label: 'Evening cortisol', impact: '-2' },
    ],
  });
});

const BODY_SYSTEMS = [
  { key: 'cardio', name: 'Cardiovascular', icon: 'FavoriteRounded' },
  { key: 'metabolic', name: 'Metabolic', icon: 'BoltRounded' },
  { key: 'neuro', name: 'Neurological', icon: 'PsychologyRounded' },
  { key: 'respiratory', name: 'Respiratory', icon: 'AirRounded' },
  { key: 'immune', name: 'Immune', icon: 'ShieldRounded' },
  { key: 'musculo', name: 'Musculoskeletal', icon: 'AccessibilityNewRounded' },
  { key: 'sleep', name: 'Sleep & Recovery', icon: 'BedtimeRounded' },
  { key: 'gut', name: 'Gut & Nutrition', icon: 'RestaurantRounded' },
];

export const getBodySystems = asyncHandler(async (req, res) => {
  denyOps(req);
  const uid = req.user._id.toString();
  res.json(
    BODY_SYSTEMS.map((s, i) => {
      const score = 58 + (seeded(uid, `bs-${i}`) % 39);
      const state =
        score >= 85 ? 'optimal' : score >= 72 ? 'monitoring' : score >= 62 ? 'watch' : 'attention';
      return {
        ...s,
        score,
        state,
        summary:
          state === 'optimal'
            ? 'All markers trending in custody band.'
            : 'Minor signal drift — CarePlus is watching.',
        lastReviewed: new Date().toISOString(),
      };
    })
  );
});

export const getInsights = asyncHandler(async (req, res) => {
  denyOps(req);
  res.json({
    weeklySummary: {
      band: 'Healthy',
      delta: 4,
      hint: 'You moved from "Stable" to "Healthy" this week. Most of the gain came from sleep.',
    },
    insights: [
      {
        key: 'sleep',
        headline: 'Your sleep is winning the week',
        body: 'You averaged 7h 32m for 5 nights in a row.',
        impact: '+6',
        tone: 'positive',
        icon: 'BedtimeRounded',
      },
      {
        key: 'glucose',
        headline: 'Skip the 9 PM samosa',
        body: 'Late-night carbs are nudging your fasting glucose up by 8%.',
        impact: '−8%',
        tone: 'warn',
        icon: 'RestaurantRounded',
      },
    ],
    achievements: [
      { id: 'a1', label: '7-day sleep streak', emoji: '🌙', earnedAt: '2026-05-18' },
      { id: 'a2', label: 'Hydration boss', emoji: '💧', earnedAt: '2026-05-15' },
    ],
    weeklyGoals: [
      { id: 'g1', label: 'Sleep 7h+ on 5 nights', progress: 80 },
      { id: 'g2', label: 'Walk 8,000 steps daily', progress: 55 },
      { id: 'g3', label: 'Hydration above 80%', progress: 92 },
    ],
  });
});

export const getStreak = asyncHandler(async (req, res) => {
  denyOps(req);
  const uid = req.user._id.toString();
  res.json({
    currentStreak: 5 + (seeded(uid, 'streak') % 30),
    longestStreak: 41,
    freezesAvailable: req.user.tier === 'free' ? 0 : 2,
    weeklyMinutes: rangeFor(uid, 'wm', 6, 25),
    weeklyTarget: 25,
    level: 4,
    levelName: 'Wellness Hunter',
    xp: 1240,
    xpToNext: 260,
    nextLevelXp: 1500,
    todayCompleted: false,
    recentBadges: [
      { id: 'b1', name: 'Diabetes 101', emoji: '🩸', earnedAt: '2026-05-18' },
      { id: 'b2', name: 'Sleep Scholar', emoji: '🌙', earnedAt: '2026-05-15' },
    ],
    weeklyLeaderboard: [
      { id: 'l1', name: 'Aanya M.', xp: 480, you: false, rank: 1 },
      { id: 'l4', name: 'You', xp: 320, you: true, rank: 4 },
    ],
  });
});

export const getForgePlan = asyncHandler(async (req, res) => {
  denyOps(req);
  res.json({
    programName: 'Care Forge · Build Strong, Build Slow',
    week: 3,
    totalWeeks: 8,
    coach: 'Coach Maya · ACE certified',
    weeklyTarget: 5,
    weeklyDone: 3,
    streakDays: 9,
    todayWorkout: {
      name: 'Lower body strength · Tuesday',
      minutes: 28,
      intensity: 'Moderate',
      coachNote: 'Sleep was 7h 12m — perfect window for lower-body work.',
      blocks: [
        { name: 'Dynamic warm-up flow', minutes: 5, reps: 'Flow', kind: 'warmup' },
        { name: 'Goblet squat', minutes: 8, reps: '4 sets × 10', kind: 'strength' },
        { name: 'Walking lunges', minutes: 6, reps: '3 × 12/side', kind: 'strength' },
        { name: 'Cool-down stretch', minutes: 5, reps: 'Flow', kind: 'cooldown' },
      ],
    },
    weekPlan: [
      { day: 'Mon', focus: 'Lower strength', minutes: 28, status: 'done' },
      { day: 'Tue', focus: 'Mobility & core', minutes: 18, status: 'done' },
      { day: 'Wed', focus: 'Rest', minutes: 0, status: 'rest' },
      { day: 'Thu', focus: 'Upper push', minutes: 32, status: 'done' },
      { day: 'Fri', focus: 'Cardio + core', minutes: 25, status: 'today' },
      { day: 'Sat', focus: 'Long walk', minutes: 45, status: 'pending' },
      { day: 'Sun', focus: 'Rest', minutes: 0, status: 'rest' },
    ],
    aiInsights: [
      { tone: 'positive', text: 'Average power output is up 14% vs week 1.' },
      { tone: 'warn', text: "You're skipping the cool-down 60% of the time." },
    ],
    progress: {
      weeklyMinutes: 95,
      weeklyTargetMinutes: 150,
      caloriesBurned: 1840,
      personalBests: [{ metric: 'Goblet squat', value: '12 kg × 10', improvedBy: '+2 kg' }],
    },
  });
});

export const getPlateLog = asyncHandler(async (req, res) => {
  denyOps(req);
  res.json({
    today: {
      date: new Date().toISOString().slice(0, 10),
      caloriesEaten: 1640,
      caloriesTarget: 2100,
      meals: [
        {
          id: 'm1',
          label: 'Breakfast · 8:30 AM',
          items: [
            { name: 'Vegetable poha', portion: '1 bowl', calories: 280, protein: 6, carbs: 42, fat: 8 },
            { name: 'Filter coffee with milk', portion: '1 cup', calories: 90, protein: 3, carbs: 9, fat: 4 },
          ],
        },
        {
          id: 'm2',
          label: 'Lunch · 1:15 PM',
          items: [
            { name: 'Brown rice', portion: '1 cup', calories: 215, protein: 5, carbs: 45, fat: 2 },
            { name: 'Rajma curry', portion: '1 cup', calories: 220, protein: 14, carbs: 30, fat: 5 },
          ],
        },
      ],
      macros: {
        protein: { eaten: 63, target: 110, unit: 'g' },
        carbs: { eaten: 227, target: 240, unit: 'g' },
        fat: { eaten: 53, target: 70, unit: 'g' },
        fibre: { eaten: 22, target: 30, unit: 'g' },
      },
      hydration: { glasses: 6, target: 8 },
    },
    weekly: { avgCalories: 1880, avgProtein: 68, proteinAdherenceDays: 3, streakDays: 9 },
    aiInsights: [
      { tone: 'positive', text: 'Your fibre intake is up 22% this week.' },
      { tone: 'warn', text: 'Protein has been under target 4 of 7 days.' },
    ],
    suggestionsForTomorrow: [
      { meal: 'Breakfast', suggestion: '2 boiled eggs + 1 banana + ragi malt', why: 'Adds 18g protein' },
    ],
  });
});

export const getFamilyHub = asyncHandler(async (req, res) => {
  denyOps(req);
  if (req.user.tier !== 'family') {
    throw ApiError.forbidden('Family Hub requires the Constellation tier.');
  }
  res.json({
    members: [
      { id: 'me', name: req.user.name, relation: 'You', score: 87, band: 'Healthy', color: '#00796b', nextEvent: 'No actions due' },
      { id: 'spouse', name: 'Rahul M.', relation: 'Spouse · 34 yrs', score: 79, band: 'Stable', color: '#5e35b1', nextEvent: 'Cardio panel in 6 days' },
      { id: 'kid', name: 'Aanya M.', relation: 'Daughter · 8 yrs', score: 92, band: 'Healthy', color: '#ec407a', nextEvent: 'Booster vaccine in 12 days' },
      { id: 'parent', name: 'Mr. Sharma', relation: 'Father · 67 yrs', score: 71, band: 'Watch · BP', color: '#f59f00', nextEvent: 'Home BP check today' },
    ],
    constellationQuest: {
      name: 'This week: 50,000 family steps',
      progress: 32140,
      target: 50000,
      endsAt: '2026-05-26',
      rewardXP: 500,
      leaderboard: [
        { id: 'k', name: 'Aanya', steps: 11250, emoji: '🥇' },
        { id: 'me', name: 'You', steps: 9850, emoji: '🥈' },
      ],
    },
    familyForesight: {
      headline: 'Two preventable risks across the family this quarter',
      items: [
        {
          who: 'Mr. Sharma',
          risk: 'BP volatility',
          likelihood: 0.62,
          window: 'Next 90 days',
          mitigation: 'Add 2× home BP checks/week',
        },
      ],
    },
    parentCare: {
      caregiverName: 'Ms. Lalitha · CarePlus Care Manager',
      whatsapp: '+91 80 4960 0099',
      nextHomeVisit: '2026-05-27',
      lastVisitSummary: 'BP 138/86 · medication compliance 6/7',
    },
    emergencyQR: {
      id: `CAREPLUS-${req.user._id.toString().slice(-6).toUpperCase()}`,
      coversMembers: 4,
      includes: ['Blood group', 'Allergies', 'Medications', 'Emergency contacts'],
    },
  });
});

export const getEmergency = asyncHandler(async (req, res) => {
  denyOps(req);
  res.json({
    sosNumber: '+91 80 4960 0099',
    ambulance: '108',
    nearestHospitals: [
      { id: 'h1', name: 'Manipal Hospital · Whitefield', distanceKm: 2.4, etaMinutes: 9, beds: 'ICU available', phone: '+91 80 2502 4444' },
      { id: 'h2', name: 'Apollo Hospital · Bannerghatta', distanceKm: 8.6, etaMinutes: 22, beds: '4 ICU beds', phone: '+91 80 2630 4050' },
    ],
    familyContacts: [
      { id: 'f1', name: 'Spouse', relation: 'Spouse', phone: '+91 98765 12345' },
      { id: 'f3', name: 'Family doctor', relation: 'Doctor', phone: '+91 98765 11122' },
    ],
    firstAidTips: [
      { title: 'Chest pain or pressure', body: 'Sit down, chew an aspirin, call 108.' },
      { title: 'Severe bleeding', body: 'Apply firm pressure, elevate, call for help.' },
    ],
  });
});

export const getSettings = asyncHandler(async (req, res) => {
  res.json({
    profile: {
      city: req.user.city,
      phone: req.user.phone,
      email: req.user.email,
      language: 'English',
    },
    notifications: { bookingReminders: true, weeklyDigest: true, familyAlerts: true, marketing: false },
    privacy: { shareWithFamily: true, anonymisedResearch: false, twoFactor: true },
    plan: {
      name: req.user.tier === 'individual' ? 'Pulse' : req.user.tier === 'family' ? 'Constellation' : 'Spark',
      renewsOn: '2026-08-12',
      members: req.user.tier === 'family' ? 4 : 1,
    },
  });
});

export const updateSubscription = asyncHandler(async (req, res) => {
  const next = req.body?.tier;
  if (!['free', 'individual', 'family'].includes(next)) {
    throw ApiError.badRequest('tier must be free, individual or family');
  }
  req.user.tier = next;
  await req.user.save();
  res.json({ tier: next });
});
