import type {
  HelpRequestStatus,
  LearningResource,
  TutorProfile,
} from '../types';

export const BOOTSTRAP_ADMIN_EMAIL = 'otunubiabraham@gmail.com';

export function isBootstrapAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === BOOTSTRAP_ADMIN_EMAIL);
}

export function canTransitionHelpStatus(
  currentStatus: HelpRequestStatus,
  nextStatus: HelpRequestStatus,
  actorRole: 'student' | 'tutor' | 'admin'
): boolean {
  if (actorRole === 'admin') {
    return true;
  }
  if (currentStatus === 'Completed' || currentStatus === 'Cancelled') {
    return false;
  }
  if (actorRole === 'student') {
    return nextStatus === 'Cancelled' || nextStatus === 'In Progress';
  }
  if (actorRole === 'tutor') {
    return nextStatus === 'In Progress' || nextStatus === 'Completed';
  }
  return false;
}

export function canAcceptPaidBookings(paymentGatewayConfigured: boolean): boolean {
  return paymentGatewayConfigured === true;
}

export interface TutorFilterCriteria {
  query: string;
  subject: string;
  educationLevel: string;
  institution: string;
  sessionFormat: string;
}

export function filterTutors(
  tutors: TutorProfile[],
  criteria: TutorFilterCriteria
): TutorProfile[] {
  const q = criteria.query.trim().toLowerCase();
  const subj = criteria.subject.trim().toLowerCase();
  const level = criteria.educationLevel.trim().toLowerCase();
  const inst = criteria.institution.trim().toLowerCase();
  const format = criteria.sessionFormat.trim().toLowerCase();

  return tutors.filter((tutor) => {
    if (tutor.status !== 'approved') return false;
    if (q) {
      const haystack = [
        tutor.fullName,
        tutor.bio,
        tutor.institution,
        tutor.qualifications,
        ...tutor.subjects,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (subj && subj !== 'all') {
      const hasSubject = tutor.subjects.some((s) => s.toLowerCase().includes(subj));
      if (!hasSubject) return false;
    }
    if (level && level !== 'all') {
      const hasLevel = tutor.educationLevels.some((l) => l.toLowerCase().includes(level));
      if (!hasLevel) return false;
    }
    if (inst && inst !== 'all') {
      if (!tutor.institution.toLowerCase().includes(inst)) return false;
    }
    if (format && format !== 'all') {
      if (!tutor.sessionFormat.toLowerCase().includes(format)) return false;
    }
    return true;
  });
}

export interface ResourceFilterCriteria {
  query: string;
  subject: string;
  educationLevel: string;
  resourceType: string;
}

export function filterResources(
  resources: LearningResource[],
  criteria: ResourceFilterCriteria
): LearningResource[] {
  const q = criteria.query.trim().toLowerCase();
  const subj = criteria.subject.trim().toLowerCase();
  const level = criteria.educationLevel.trim().toLowerCase();
  const rType = criteria.resourceType.trim().toLowerCase();

  return resources.filter((res) => {
    if (!res.isPublished) return false;
    if (q) {
      const haystack = [
        res.title,
        res.subject,
        res.course,
        res.topic,
        res.institution,
        res.summary,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (subj && subj !== 'all') {
      if (res.subject.toLowerCase() !== subj) return false;
    }
    if (level && level !== 'all') {
      if (res.educationLevel.toLowerCase() !== level) return false;
    }
    if (rType && rType !== 'all') {
      if (res.resourceType.toLowerCase() !== rType) return false;
    }
    return true;
  });
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validateHelpRequestInput(input: {
  subject: string;
  topic: string;
  educationLevel: string;
  description: string;
}): string | null {
  if (input.subject.trim().length < 2) {
    return 'Please select or enter the subject or course name.';
  }
  if (input.topic.trim().length < 2) {
    return 'Please describe the topic or area of difficulty.';
  }
  if (input.educationLevel.trim().length < 2) {
    return 'Please select your educational level.';
  }
  if (input.description.trim().length < 10) {
    return 'Please provide at least 10 characters explaining what you need help with.';
  }
  return null;
}

export function validateContactInput(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): string | null {
  if (input.name.trim().length < 2) {
    return 'Please enter your full name (at least 2 characters).';
  }
  if (!validateEmail(input.email)) {
    return 'Please enter a valid email address.';
  }
  if (input.subject.trim().length < 2) {
    return 'Please enter a subject for your message.';
  }
  if (input.message.trim().length < 10) {
    return 'Please write a message of at least 10 characters.';
  }
  return null;
}

export function parseCsvList(input: string, maxItems = 12): string[] {
  return input
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, maxItems);
}

export function sanitizeExternalUrl(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatTimestamp(value: unknown): string {
  if (!value) return 'Just now';
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const date = (value as { toDate: () => Date }).toDate();
    return date.toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  if (value instanceof Date) {
    return value.toLocaleDateString('en-NG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return 'Recent';
}
