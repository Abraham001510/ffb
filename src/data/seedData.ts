import type {
  ExamQuestion,
  Examination,
  LearningResource,
  MentorProfile,
  PlatformSettings,
  TutorProfile,
} from '../types';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_ffb_students_1797291663595.jpg';
export const FOUNDER_IMAGE_PATH = '/src/assets/images/founder_abraham_portrait_1797291663044.jpg';
export const TUTOR_STEM_IMAGE_PATH = '/src/assets/images/tutor_avatar_stem_1797291662750.jpg';
export const TUTOR_CS_IMAGE_PATH = '/src/assets/images/tutor_avatar_cs_1797291661817.jpg';
export const MENTOR_LEADER_IMAGE_PATH = '/src/assets/images/mentor_avatar_leader_1797291663651.jpg';
export const RESOURCES_BANNER_PATH = '/src/assets/images/learning_resources_banner_1797291664831.jpg';

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  founderName: 'Abraham Otunubi',
  founderTitle: 'Founder, Foyinshola Future Builders',
  founderIdentity:
    'Computer Engineering Undergraduate | Technology Enthusiast | Academic Tutor | Education Advocate',
  founderInstitution: 'Federal University of Technology, Minna, Nigeria',
  founderDiscipline: 'Computer Engineering',
  founderBio: `Abraham Otunubi is a Computer Engineering undergraduate at the Federal University of Technology, Minna, Nigeria, and the founder of Foyinshola Future Builders.
His passion for education, technology and community development is rooted in his belief that every student deserves an opportunity to excel, regardless of their background or access to resources.

During his academic journey, Abraham developed a strong interest in sharing knowledge and helping other students understand challenging academic concepts. While in his first year at university, he supported fellow students through academic tutoring and collaborative learning, contributing to an environment where students could learn from one another and improve their academic performance.

His commitment to educational development extends beyond the university environment, including tutoring secondary school students preparing for major examinations.

As a Computer Engineering student with an interest in software development and emerging technologies, Abraham recognises the potential of technology to solve educational challenges and expand access to learning opportunities.

This vision inspired the establishment of Foyinshola Future Builders: an initiative designed to connect students with academic support, qualified tutors, relevant learning resources and mentorship.

Through FFB, he hopes to contribute to a future where students are not limited by the absence of resources, guidance or opportunities.`,
  founderQuote: 'Everyone is a Scholar, and No One Should Be Left Behind.',
  founderPhotoUrl: FOUNDER_IMAGE_PATH,
  founderLinkedIn: 'https://www.linkedin.com/in/abraham-otunubi-557179345',
  founderEmail: 'foyinsholafuturebuilders@gmail.com',
  heroHeadline: 'Your Potential Deserves the Right Support.',
  heroSubtext:
    'Access quality tutoring, learning resources, academic assessments and mentorship designed to help you learn better, grow stronger and achieve more.',
  missionStatement:
    'To make quality academic support, learning resources and mentorship accessible to students, empowering them to achieve their educational potential.',
  visionStatement:
    'To build a future where every student, regardless of background or financial circumstances, has access to the knowledge, guidance, resources and opportunities needed to succeed.',
  contactEmail: 'foyinsholafuturebuilders@gmail.com',
  announcementBanner: '',
  paymentGatewayConfigured: false,
  testimonials: [
    {
      id: 'sample-1',
      authorName: 'Sample Student Placeholder',
      roleOrSchool: 'Secondary School Candidate (WAEC / UTME)',
      quote:
        'Sample placeholder testimonial: Replace with verified student feedback once the first cohort completes their academic support sessions.',
      isSamplePlaceholder: true,
    },
    {
      id: 'sample-2',
      authorName: 'Sample Undergraduate Placeholder',
      roleOrSchool: '100-Level Engineering Student',
      quote:
        'Sample placeholder testimonial: Administrators can edit or replace this entry directly from the Website Content Management panel.',
      isSamplePlaceholder: true,
    },
    {
      id: 'sample-3',
      authorName: 'Sample Parent / Mentor Placeholder',
      roleOrSchool: 'Academic Community Partner',
      quote:
        'Sample placeholder testimonial: Genuine student and parent reflections will be published here after administrative verification.',
      isSamplePlaceholder: true,
    },
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'How can students request academic help on FFB?',
      answer:
        'Create a student account, open your dashboard, and submit an Academic Help Request specifying your subject, topic, educational level, and preferred learning format. Administrators review every request and match you with an approved tutor.',
    },
    {
      id: 'faq-2',
      question: 'How does one-on-one tutoring work?',
      answer:
        'Browse verified tutors in the Find a Tutor directory, inspect their qualifications and published availability, and submit a booking request. Free sessions can be booked immediately; paid sessions remain inactive until the payment gateway is verified by FFB administration.',
    },
    {
      id: 'faq-3',
      question: 'How do I apply to become a tutor or mentor?',
      answer:
        'Visit the Become a Tutor or Become a Mentor page, sign in, and submit your academic or professional background. All applications remain pending until reviewed and approved by an FFB administrator.',
    },
    {
      id: 'faq-4',
      question: 'How do I access learning resources and past questions?',
      answer:
        'Open the Learning Resources library to search and filter study notes, lecture materials, and past questions by subject, educational level, and format. You can preview documents directly and bookmark your favourites.',
    },
    {
      id: 'faq-5',
      question: 'How does CBT Practice work?',
      answer:
        'Select any published Secondary (WAEC/NECO/UTME) or University practice examination, complete the timed multiple-choice assessment, and review instant scoring along with step-by-step explanations for every answer.',
    },
    {
      id: 'faq-6',
      question: 'How can I apply for mentorship?',
      answer:
        'Visit the Mentorship page, review approved mentors and their areas of expertise, and submit a mentorship request outlining your academic and personal development goals.',
    },
  ],
  updatedBy: 'system-default',
};

export const SAMPLE_TUTOR_PLACEHOLDERS: TutorProfile[] = [
  {
    id: 'sample-tutor-stem',
    userId: 'sample-tutor-stem',
    fullName: 'Sample STEM Tutor Placeholder',
    photoUrl: TUTOR_STEM_IMAGE_PATH,
    bio: 'Illustrative tutor profile placeholder showing how approved Mathematics and Physics tutors appear once verified by an administrator.',
    qualifications: 'Sample Placeholder · B.Sc / M.Sc Mathematics & Physics',
    institution: 'Nigerian University Network',
    subjects: ['Mathematics', 'Further Mathematics', 'Physics'],
    educationLevels: ['Secondary (SSCE/JAMB)', 'University (100L-200L)'],
    experience: 'Placeholder profile pending verified tutor onboarding',
    availabilitySummary: 'Weekdays 4:00 PM - 7:00 PM WAT (Sample)',
    sessionFormat: 'Online 1-on-1 & Small Group',
    isPaid: false,
    rating: 0,
    reviewCount: 0,
    status: 'approved',
    isSamplePlaceholder: true,
  },
  {
    id: 'sample-tutor-cs',
    userId: 'sample-tutor-cs',
    fullName: 'Sample Engineering Tutor Placeholder',
    photoUrl: TUTOR_CS_IMAGE_PATH,
    bio: 'Illustrative tutor profile placeholder demonstrating how Computer Engineering, Programming, and Digital Logic tutors present their expertise.',
    qualifications: 'Sample Placeholder · B.Eng Computer Engineering',
    institution: 'FUT Minna & Partner Campuses',
    subjects: ['Computer Engineering', 'Programming', 'Digital Logic', 'Calculus'],
    educationLevels: ['University (100L-200L)', 'University (300L-400L)'],
    experience: 'Placeholder profile pending verified tutor onboarding',
    availabilitySummary: 'Saturdays 10:00 AM - 2:00 PM WAT (Sample)',
    sessionFormat: 'Online Interactive Session',
    isPaid: false,
    rating: 0,
    reviewCount: 0,
    status: 'approved',
    isSamplePlaceholder: true,
  },
];

export const SAMPLE_MENTOR_PLACEHOLDERS: MentorProfile[] = [
  {
    id: 'sample-mentor-leader',
    userId: 'sample-mentor-leader',
    fullName: 'Sample Mentor Placeholder',
    photoUrl: MENTOR_LEADER_IMAGE_PATH,
    professionalBackground: 'Sample Placeholder · Technology & Academic Leadership',
    expertise: ['Career Planning', 'Engineering Pathways', 'Scholarship Preparation'],
    bio: 'Illustrative mentor profile placeholder. Approved real mentors will appear here automatically once their applications are verified by FFB administrators.',
    availability: 'Bi-weekly Mentorship Check-ins (Sample)',
    mentorshipInterests: ['University Readiness', 'STEM Careers', 'Study Discipline'],
    status: 'approved',
    isSamplePlaceholder: true,
  },
];

export const BASELINE_LEARNING_RESOURCES: LearningResource[] = [
  {
    id: 'res-mth101-calculus',
    title: 'MTH 101: Differential & Integral Calculus Study Guide',
    subject: 'Mathematics',
    course: 'MTH 101',
    educationLevel: 'University (100L-200L)',
    institution: 'Federal University of Technology, Minna',
    topic: 'Limits, Differentiation & Integration',
    resourceType: 'Study Guide',
    summary:
      'Structured lecture summary covering limits, first-principles differentiation, chain/product rules, and definite integrals with worked university exam exercises.',
    contentPreview: `MTH 101 — DIFFERENTIAL & INTEGRAL CALCULUS DIGEST

1. LIMITS AND CONTINUITY
A function f(x) is continuous at x = a if:
- f(a) is defined
- lim(x -> a) f(x) exists
- lim(x -> a) f(x) = f(a)

Key Standard Limit:
lim(x -> 0) [sin(x) / x] = 1  (when x is in radians)

2. DIFFERENTIATION RULES
- Power Rule: d/dx [x^n] = n * x^(n - 1)
- Product Rule: d/dx [u * v] = u * dv/dx + v * du/dx
- Quotient Rule: d/dx [u / v] = (v * du/dx - u * dv/dx) / v^2
- Chain Rule: dy/dx = (dy/du) * (du/dx)

Worked Example:
Find dy/dx for y = (3x^2 + 1)^4.
Let u = 3x^2 + 1, so du/dx = 6x and y = u^4.
dy/dx = 4u^3 * 6x = 24x(3x^2 + 1)^3.

3. FUNDAMENTAL THEOREM OF CALCULUS
If F'(x) = f(x) on [a, b], then:
Integral from a to b of f(x) dx = F(b) - F(a).`,
    externalUrl: '',
    downloadPermitted: true,
    uploadedById: 'ffb-editorial',
    uploadedByName: 'FFB Academic Team',
    isPublished: true,
  },
  {
    id: 'res-waec-physics-mechanics',
    title: 'WAEC & UTME Physics: Mechanics, Waves & Electricity Handbook',
    subject: 'Physics',
    course: 'SSCE / JAMB Physics',
    educationLevel: 'Secondary (SSCE/JAMB)',
    institution: 'Nigerian Secondary Curriculum',
    topic: 'Equations of Motion, Ohm Law & Wave Optics',
    resourceType: 'Revision Material',
    summary:
      'Concise secondary school examination revision sheet compiling kinematics equations, projectile formulas, Ohm law circuits, and solved WAEC past-question patterns.',
    contentPreview: `WAEC / UTME PHYSICS REVISION NOTES

1. UNIFORMLY ACCELERATED LINEAR MOTION
- v = u + at
- s = ut + (1/2)at^2
- v^2 = u^2 + 2as

2. PROJECTILE MOTION
- Time of flight: T = (2u sin theta) / g
- Maximum height: H = (u^2 sin^2 theta) / (2g)
- Horizontal range: R = (u^2 sin 2theta) / g

3. CURRENT ELECTRICITY
- Ohm's Law: V = I * R
- Series resistors: R_total = R1 + R2 + ...
- Parallel resistors: 1/R_total = 1/R1 + 1/R2 + ...
- Electrical Power: P = I * V = I^2 * R = V^2 / R`,
    externalUrl: '',
    downloadPermitted: true,
    uploadedById: 'ffb-editorial',
    uploadedByName: 'FFB Academic Team',
    isPublished: true,
  },
  {
    id: 'res-cpe211-digital-logic',
    title: 'CPE 211: Boolean Algebra & Digital Logic Gates Lecture Notes',
    subject: 'Computer Engineering',
    course: 'CPE 211',
    educationLevel: 'University (100L-200L)',
    institution: 'Federal University of Technology, Minna',
    topic: 'Logic Gates, De Morgan Laws & Karnaugh Maps',
    resourceType: 'Lecture Material',
    summary:
      'Foundational computer engineering notes explaining truth tables, universal gates (NAND/NOR), De Morgan theorems, and combinational circuit simplification.',
    contentPreview: `CPE 211 — DIGITAL LOGIC FUNDAMENTALS

1. BASIC GATES & TRUTH BEHAVIOR
- AND (A . B): Output 1 only when all inputs are 1.
- OR (A + B): Output 1 when at least one input is 1.
- NOT (A'): Inverts input logic level.
- XOR (A ^ B): Output 1 when inputs differ.

2. DE MORGAN'S THEOREMS
- (A + B)' = A' . B'
- (A . B)' = A' + B'

3. UNIVERSAL GATES
Both NAND and NOR are functionally complete—any Boolean expression can be implemented using only NAND gates or only NOR gates.`,
    externalUrl: '',
    downloadPermitted: true,
    uploadedById: 'ffb-editorial',
    uploadedByName: 'FFB Academic Team',
    isPublished: true,
  },
  {
    id: 'res-ssce-chemistry-stoich',
    title: 'SSCE Chemistry: Stoichiometry & Chemical Equilibrium Past Questions',
    subject: 'Chemistry',
    course: 'SSCE Chemistry',
    educationLevel: 'Secondary (SSCE/JAMB)',
    institution: 'Nigerian Secondary Curriculum',
    topic: 'Mole Concept, Molarity & Le Chatelier Principle',
    resourceType: 'Past Questions',
    summary:
      'Practice problem set with step-by-step mole calculations, empirical formula derivations, and equilibrium shift analyses for SSCE and UTME candidates.',
    contentPreview: `SSCE CHEMISTRY — STOICHIOMETRY WORKBOOK

1. KEY MOLE FORMULAS
- n = mass (g) / molar mass (g/mol)
- n = Concentration (mol/dm^3) * Volume (dm^3)
- At STP, 1 mole of an ideal gas occupies 22.4 dm^3.

2. PRACTICE PROBLEM
Calculate the mass of NaOH required to prepare 250 cm^3 of 0.2 mol/dm^3 solution (Na=23, O=16, H=1).
Solution:
Molar mass of NaOH = 23 + 16 + 1 = 40 g/mol.
Volume = 250 / 1000 = 0.25 dm^3.
Moles = 0.2 * 0.25 = 0.05 mol.
Mass = 0.05 * 40 = 2.0 g.`,
    externalUrl: '',
    downloadPermitted: true,
    uploadedById: 'ffb-editorial',
    uploadedByName: 'FFB Academic Team',
    isPublished: true,
  },
  {
    id: 'res-english-comprehension',
    title: 'Use of English: Lexis, Structure & Academic Writing Guide',
    subject: 'English Language',
    course: 'GST 101 / UTME English',
    educationLevel: 'Secondary (SSCE/JAMB)',
    institution: 'General Academic Curriculum',
    topic: 'Concord, Clauses & Summary Techniques',
    resourceType: 'PDF Notes',
    summary:
      'Practical guide to subject-verb concord, idiomatic usage, register selection, and structured paragraph writing for secondary and first-year university students.',
    contentPreview: `USE OF ENGLISH — CONCORD & STRUCTURE

1. SUBJECT-VERB CONCORD RULES
- Indefinite pronouns (each, everyone, everybody, neither, either) take singular verbs.
  Example: "Everyone in the hall is prepared."
- With "neither...nor" and "either...or", the verb agrees with the nearest noun/pronoun.
- Phrases such as "along with", "as well as", and "together with" do not make a singular subject plural.

2. ACADEMIC WRITING STRUCTURE
Every strong academic paragraph states a clear topic sentence, supports it with evidence or worked reasoning, and connects back to the central question.`,
    externalUrl: '',
    downloadPermitted: true,
    uploadedById: 'ffb-editorial',
    uploadedByName: 'FFB Academic Team',
    isPublished: true,
  },
];

export interface BuiltInExamBundle {
  exam: Examination;
  questions: ExamQuestion[];
}

export const BUILTIN_CBT_EXAMS: BuiltInExamBundle[] = [
  {
    exam: {
      id: 'cbt-math-utme-calculus',
      title: 'JAMB / WAEC Mathematics: Algebra & Calculus Foundations',
      subject: 'Mathematics',
      topic: 'Quadratic Equations, Indices & Differentiation',
      educationLevel: 'Secondary (SSCE/JAMB)',
      difficulty: 'Intermediate',
      durationMinutes: 15,
      passingScore: 60,
      questionCount: 6,
      isPublished: true,
      createdById: 'ffb-editorial',
      isBuiltIn: true,
    },
    questions: [
      {
        id: 'm1',
        questionText: 'If y = 3x^2 - 4x + 7, what is dy/dx?',
        options: ['6x - 4', '3x - 4', '6x + 7', 'x^3 - 2x^2'],
        correctIndex: 0,
        explanation:
          'Differentiating term by term using the power rule: d/dx(3x^2) = 6x, d/dx(-4x) = -4, and d/dx(7) = 0. Thus dy/dx = 6x - 4.',
        difficulty: 'Foundation',
        orderIndex: 0,
      },
      {
        id: 'm2',
        questionText: 'Solve for x if 2^(x + 1) = 32.',
        options: ['3', '4', '5', '6'],
        correctIndex: 1,
        explanation:
          'Write 32 as 2^5. Therefore 2^(x + 1) = 2^5, which implies x + 1 = 5, so x = 4.',
        difficulty: 'Foundation',
        orderIndex: 1,
      },
      {
        id: 'm3',
        questionText: 'What is the sum of the roots of the quadratic equation 2x^2 - 7x + 3 = 0?',
        options: ['-7/2', '3/2', '7/2', '7'],
        correctIndex: 2,
        explanation:
          'For ax^2 + bx + c = 0, the sum of roots is -b/a. Here a = 2 and b = -7, so -(-7)/2 = 7/2.',
        difficulty: 'Intermediate',
        orderIndex: 2,
      },
      {
        id: 'm4',
        questionText: 'Evaluate the definite integral of 2x dx from x = 1 to x = 3.',
        options: ['4', '6', '8', '10'],
        correctIndex: 2,
        explanation:
          'The antiderivative of 2x is x^2. Evaluating from 1 to 3 gives 3^2 - 1^2 = 9 - 1 = 8.',
        difficulty: 'Intermediate',
        orderIndex: 3,
      },
      {
        id: 'm5',
        questionText: 'If log10(x) = 2, what is the value of x?',
        options: ['20', '100', '1000', '2'],
        correctIndex: 1,
        explanation: 'By definition of base-10 logarithms, log10(x) = 2 means x = 10^2 = 100.',
        difficulty: 'Foundation',
        orderIndex: 4,
      },
      {
        id: 'm6',
        questionText: 'At the turning point of a smooth curve y = f(x), which condition always holds?',
        options: ['dy/dx = 1', 'dy/dx = 0', 'y = 0', 'x = 0'],
        correctIndex: 1,
        explanation:
          'Turning points (local maxima or minima) occur where the gradient of the tangent is zero, i.e., dy/dx = 0.',
        difficulty: 'Intermediate',
        orderIndex: 5,
      },
    ],
  },
  {
    exam: {
      id: 'cbt-physics-ssce-core',
      title: 'WAEC / NECO Physics: Mechanics & Electricity',
      subject: 'Physics',
      topic: 'Kinematics, Force & DC Circuits',
      educationLevel: 'Secondary (SSCE/JAMB)',
      difficulty: 'Intermediate',
      durationMinutes: 12,
      passingScore: 60,
      questionCount: 5,
      isPublished: true,
      createdById: 'ffb-editorial',
      isBuiltIn: true,
    },
    questions: [
      {
        id: 'p1',
        questionText:
          'A car starts from rest and accelerates uniformly at 4 m/s^2 for 5 seconds. What is its final velocity?',
        options: ['15 m/s', '20 m/s', '25 m/s', '9 m/s'],
        correctIndex: 1,
        explanation: 'Using v = u + at with u = 0, a = 4 m/s^2, t = 5 s gives v = 0 + 4(5) = 20 m/s.',
        difficulty: 'Foundation',
        orderIndex: 0,
      },
      {
        id: 'p2',
        questionText:
          'Two resistors of 6 ohms and 3 ohms are connected in parallel. What is their combined resistance?',
        options: ['9 ohms', '4.5 ohms', '2 ohms', '1.5 ohms'],
        correctIndex: 2,
        explanation: '1/R = 1/6 + 1/3 = 3/6 = 1/2, therefore R = 2 ohms.',
        difficulty: 'Intermediate',
        orderIndex: 1,
      },
      {
        id: 'p3',
        questionText: 'Which of the following is a vector quantity?',
        options: ['Mass', 'Speed', 'Work', 'Momentum'],
        correctIndex: 3,
        explanation:
          'Momentum (mass times velocity) has both magnitude and direction, making it a vector quantity.',
        difficulty: 'Foundation',
        orderIndex: 2,
      },
      {
        id: 'p4',
        questionText: 'What is the SI unit of electrical potential difference?',
        options: ['Ampere', 'Volt', 'Coulomb', 'Joule'],
        correctIndex: 1,
        explanation: 'Potential difference (voltage) is measured in Volts (V).',
        difficulty: 'Foundation',
        orderIndex: 3,
      },
      {
        id: 'p5',
        questionText:
          'A wave has a frequency of 50 Hz and a wavelength of 0.4 m. Calculate its speed.',
        options: ['125 m/s', '20 m/s', '50.4 m/s', '12.5 m/s'],
        correctIndex: 1,
        explanation: 'Wave speed v = f * lambda = 50 * 0.4 = 20 m/s.',
        difficulty: 'Foundation',
        orderIndex: 4,
      },
    ],
  },
  {
    exam: {
      id: 'cbt-cpe-university-logic',
      title: 'University 100L–200L: Computer Engineering & Digital Logic',
      subject: 'Computer Engineering',
      topic: 'Number Systems, Boolean Algebra & Algorithms',
      educationLevel: 'University (100L-200L)',
      difficulty: 'Advanced',
      durationMinutes: 15,
      passingScore: 60,
      questionCount: 5,
      isPublished: true,
      createdById: 'ffb-editorial',
      isBuiltIn: true,
    },
    questions: [
      {
        id: 'c1',
        questionText: 'Convert the binary number 101101 to decimal (base 10).',
        options: ['43', '45', '47', '53'],
        correctIndex: 1,
        explanation: '1*32 + 0*16 + 1*8 + 1*4 + 0*2 + 1*1 = 32 + 8 + 4 + 1 = 45.',
        difficulty: 'Foundation',
        orderIndex: 0,
      },
      {
        id: 'c2',
        questionText: "According to De Morgan's theorem, (A + B)' simplifies to:",
        options: ["A' + B'", "A' . B'", 'A . B', "(A . B)'"],
        correctIndex: 1,
        explanation:
          "De Morgan's theorem states that the complement of a sum equals the product of the complements: (A + B)' = A' . B'.",
        difficulty: 'Intermediate',
        orderIndex: 1,
      },
      {
        id: 'c3',
        questionText: 'What is the time complexity of binary search on a sorted array of n elements?',
        options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
        correctIndex: 1,
        explanation:
          'Binary search halves the search interval at each comparison step, yielding O(log n) worst-case time complexity.',
        difficulty: 'Intermediate',
        orderIndex: 2,
      },
      {
        id: 'c4',
        questionText: 'How many unique output rows appear in the truth table of a 3-input logic gate?',
        options: ['6', '8', '9', '16'],
        correctIndex: 1,
        explanation: 'A system with n binary inputs has 2^n possible input combinations; for n = 3, 2^3 = 8.',
        difficulty: 'Foundation',
        orderIndex: 3,
      },
      {
        id: 'c5',
        questionText: 'Which pair of logic gates are each individually universal?',
        options: ['AND and OR', 'XOR and XNOR', 'NAND and NOR', 'NOT and AND'],
        correctIndex: 2,
        explanation:
          'Both NAND and NOR gates can construct NOT, AND, OR, and any arbitrary combinational logic function.',
        difficulty: 'Intermediate',
        orderIndex: 4,
      },
    ],
  },
  {
    exam: {
      id: 'cbt-english-utme',
      title: 'WAEC / UTME Use of English: Grammar & Concord',
      subject: 'English Language',
      topic: 'Subject-Verb Agreement & Sentence Structure',
      educationLevel: 'Secondary (SSCE/JAMB)',
      difficulty: 'Foundation',
      durationMinutes: 10,
      passingScore: 60,
      questionCount: 5,
      isPublished: true,
      createdById: 'ffb-editorial',
      isBuiltIn: true,
    },
    questions: [
      {
        id: 'e1',
        questionText: 'Choose the correct option: Neither the principal nor the teachers _____ in the office.',
        options: ['is', 'was', 'are', 'has been'],
        correctIndex: 2,
        explanation:
          'With "neither...nor", the verb agrees with the nearer subject ("the teachers", plural), so "are" is correct.',
        difficulty: 'Foundation',
        orderIndex: 0,
      },
      {
        id: 'e2',
        questionText: 'Everyone in the study group _____ required to submit the practice assignment.',
        options: ['are', 'were', 'is', 'have been'],
        correctIndex: 2,
        explanation: 'Indefinite pronouns like "everyone" take a singular verb ("is").',
        difficulty: 'Foundation',
        orderIndex: 1,
      },
      {
        id: 'e3',
        questionText: 'Select the word nearest in meaning to "diligent":',
        options: ['Negligent', 'Industrious', 'Hesitant', 'Fragile'],
        correctIndex: 1,
        explanation: '"Diligent" means showing steady, careful, and hard-working effort—synonymous with "industrious".',
        difficulty: 'Foundation',
        orderIndex: 2,
      },
      {
        id: 'e4',
        questionText: 'The tutor, together with her students, _____ preparing for the mathematics Olympiad.',
        options: ['are', 'were', 'is', 'have'],
        correctIndex: 2,
        explanation:
          'Phrases introduced by "together with" do not alter the number of the singular main subject ("The tutor").',
        difficulty: 'Intermediate',
        orderIndex: 3,
      },
      {
        id: 'e5',
        questionText: 'Choose the correctly punctuated sentence:',
        options: [
          'Its important to review your notes daily.',
          "It's important to review your notes daily.",
          "Its' important to review your notes daily.",
          'It is important; to review your notes daily.',
        ],
        correctIndex: 1,
        explanation: '"It\'s" is the contraction for "It is", whereas "its" is possessive.',
        difficulty: 'Foundation',
        orderIndex: 4,
      },
    ],
  },
];

export const SUBJECT_OPTIONS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'English Language',
  'Computer Engineering',
  'Computer Science',
  'Economics',
  'Further Mathematics',
  'General Studies',
];

export const EDUCATION_LEVEL_OPTIONS = [
  'Secondary (JSS 1-3)',
  'Secondary (SSCE/JAMB)',
  'University (100L-200L)',
  'University (300L-400L)',
  'Postgraduate / Professional',
];

export const NIGERIA_STATES = [
  'FCT Abuja',
  'Lagos',
  'Niger',
  'Ogun',
  'Oyo',
  'Rivers',
  'Kaduna',
  'Kano',
  'Enugu',
  'Anambra',
  'Kwara',
  'Ondo',
  'Edo',
  'Osun',
  'Ekiti',
  'Cross River',
  'Other / International',
];
