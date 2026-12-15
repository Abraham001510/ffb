import test from 'node:test';
import assert from 'node:assert/strict';
import { formatTimerSeconds, gradeCbtAttempt, shuffleQuestions } from './cbtEngine';
import {
  canAcceptPaidBookings,
  canTransitionHelpStatus,
  filterResources,
  filterTutors,
  isBootstrapAdminEmail,
  sanitizeExternalUrl,
  validateContactInput,
  validateHelpRequestInput,
} from './platformLogic';
import type { ExamQuestion, LearningResource, TutorProfile } from '../types';

const sampleQuestions: ExamQuestion[] = [
  {
    id: 'q1',
    questionText: 'What is the derivative of x^2?',
    options: ['x', '2x', 'x^2', '2'],
    correctIndex: 1,
    explanation: 'Using the power rule, d/dx(x^n) = nx^(n-1), so 2x.',
    difficulty: 'Foundation',
    orderIndex: 0,
  },
  {
    id: 'q2',
    questionText: 'What is the SI unit of electric current?',
    options: ['Volt', 'Ohm', 'Ampere', 'Watt'],
    correctIndex: 2,
    explanation: 'Electric current is measured in Amperes (A).',
    difficulty: 'Foundation',
    orderIndex: 1,
  },
  {
    id: 'q3',
    questionText: 'Which gate outputs 1 only when both inputs are 1?',
    options: ['OR', 'XOR', 'AND', 'NAND'],
    correctIndex: 2,
    explanation: 'An AND gate requires all inputs to be HIGH (1) to output 1.',
    difficulty: 'Intermediate',
    orderIndex: 2,
  },
];

test('gradeCbtAttempt accurately tallies correct, incorrect, unanswered, and pass state', () => {
  const result = gradeCbtAttempt(
    sampleQuestions,
    { q1: 1, q2: 0, q3: null },
    50
  );
  assert.equal(result.totalQuestions, 3);
  assert.equal(result.correctCount, 1);
  assert.equal(result.incorrectCount, 1);
  assert.equal(result.unansweredCount, 1);
  assert.equal(result.scorePercent, 33);
  assert.equal(result.passed, false);

  const passResult = gradeCbtAttempt(
    sampleQuestions,
    { q1: 1, q2: 2, q3: 2 },
    60
  );
  assert.equal(passResult.scorePercent, 100);
  assert.equal(passResult.passed, true);
});

test('shuffleQuestions preserves all questions deterministically for a seed', () => {
  const s1 = shuffleQuestions(sampleQuestions, 42);
  const s2 = shuffleQuestions(sampleQuestions, 42);
  assert.deepEqual(
    s1.map((q) => q.id),
    s2.map((q) => q.id)
  );
  assert.equal(s1.length, sampleQuestions.length);
});

test('formatTimerSeconds formats mm:ss accurately and clamps negative numbers', () => {
  assert.equal(formatTimerSeconds(905), '15:05');
  assert.equal(formatTimerSeconds(0), '00:00');
  assert.equal(formatTimerSeconds(-12), '00:00');
});

test('canTransitionHelpStatus enforces terminal locking and role limits', () => {
  assert.equal(canTransitionHelpStatus('Submitted', 'Cancelled', 'student'), true);
  assert.equal(canTransitionHelpStatus('Submitted', 'Completed', 'student'), false);
  assert.equal(canTransitionHelpStatus('Completed', 'In Progress', 'tutor'), false);
  assert.equal(canTransitionHelpStatus('Tutor Assigned', 'Completed', 'tutor'), true);
  assert.equal(canTransitionHelpStatus('Completed', 'Under Review', 'admin'), true);
});

test('payment gateway guard blocks paid bookings until configured by admin', () => {
  assert.equal(canAcceptPaidBookings(false), false);
  assert.equal(canAcceptPaidBookings(true), true);
  assert.equal(isBootstrapAdminEmail('otunubiabraham@gmail.com'), true);
  assert.equal(isBootstrapAdminEmail('student@example.com'), false);
});

test('filterTutors filters approved tutors by subject and education level', () => {
  const tutors: TutorProfile[] = [
    {
      id: 't1',
      userId: 'u1',
      fullName: 'Adaeze Okonkwo',
      photoUrl: '',
      bio: 'Mathematics and physics educator.',
      qualifications: 'B.Eng',
      institution: 'FUT Minna',
      subjects: ['Mathematics', 'Physics'],
      educationLevels: ['Secondary (SSCE/JAMB)', 'University (100L-200L)'],
      experience: '3 years',
      availabilitySummary: 'Mon/Wed',
      sessionFormat: 'Online',
      isPaid: false,
      rating: 0,
      reviewCount: 0,
      status: 'approved',
    },
    {
      id: 't2',
      userId: 'u2',
      fullName: 'Suspended Tutor',
      photoUrl: '',
      bio: 'Suspended account.',
      qualifications: 'B.Sc',
      institution: 'UNILAG',
      subjects: ['Chemistry'],
      educationLevels: ['Secondary (SSCE/JAMB)'],
      experience: '1 year',
      availabilitySummary: 'Fri',
      sessionFormat: 'Online',
      isPaid: false,
      rating: 0,
      reviewCount: 0,
      status: 'suspended',
    },
  ];

  const filtered = filterTutors(tutors, {
    query: '',
    subject: 'Mathematics',
    educationLevel: 'all',
    institution: 'all',
    sessionFormat: 'all',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 't1');
});

test('filterResources filters published materials accurately', () => {
  const resources: LearningResource[] = [
    {
      id: 'r1',
      title: 'Calculus Study Guide',
      subject: 'Mathematics',
      course: 'MTH 101',
      educationLevel: 'University (100L)',
      institution: 'FUT Minna',
      topic: 'Derivatives',
      resourceType: 'Study Guide',
      summary: 'Comprehensive guide to limits and derivatives.',
      contentPreview: '',
      externalUrl: '',
      downloadPermitted: true,
      uploadedById: 'a1',
      uploadedByName: 'Admin',
      isPublished: true,
    },
    {
      id: 'r2',
      title: 'Unpublished Draft',
      subject: 'Physics',
      course: 'PHY 101',
      educationLevel: 'University (100L)',
      institution: 'FUT Minna',
      topic: 'Kinematics',
      resourceType: 'PDF Notes',
      summary: 'Draft notes.',
      contentPreview: '',
      externalUrl: '',
      downloadPermitted: true,
      uploadedById: 'a1',
      uploadedByName: 'Admin',
      isPublished: false,
    },
  ];

  const found = filterResources(resources, {
    query: 'calculus',
    subject: 'all',
    educationLevel: 'all',
    resourceType: 'all',
  });
  assert.equal(found.length, 1);
  assert.equal(found[0].id, 'r1');
});

test('form validators and URL sanitizer catch invalid inputs', () => {
  assert.ok(
    validateHelpRequestInput({
      subject: '',
      topic: 'Limits',
      educationLevel: '100L',
      description: 'Need help solving limits',
    })
  );
  assert.equal(
    validateHelpRequestInput({
      subject: 'Mathematics',
      topic: 'Limits',
      educationLevel: 'University 100L',
      description: 'Need step-by-step help with L-Hopital rule and limits.',
    }),
    null
  );
  assert.ok(
    validateContactInput({
      name: 'Bola',
      email: 'bad-email',
      subject: 'Support',
      message: 'Please help me register.',
    })
  );
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
  assert.equal(
    sanitizeExternalUrl('https://www.linkedin.com/in/abraham-otunubi-557179345'),
    'https://www.linkedin.com/in/abraham-otunubi-557179345'
  );
});
