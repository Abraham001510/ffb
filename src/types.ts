export type UserRole = 'student' | 'tutor' | 'mentor' | 'admin';
export type AccountStatus = 'active' | 'suspended';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  state: string;
  institution: string;
  educationLevel: string;
  department: string;
  academicInterests: string[];
  role: UserRole;
  status: AccountStatus;
  photoUrl: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TutorProfile {
  id: string;
  userId: string;
  fullName: string;
  photoUrl: string;
  bio: string;
  qualifications: string;
  institution: string;
  subjects: string[];
  educationLevels: string[];
  experience: string;
  availabilitySummary: string;
  sessionFormat: string;
  isPaid: boolean;
  rating: number;
  reviewCount: number;
  status: 'approved' | 'suspended';
  isSamplePlaceholder?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TutorAvailabilitySlot {
  id: string;
  tutorId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  sessionFormat: string;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TutorApplication {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  educationBackground: string;
  institution: string;
  expertise: string;
  subjectsTaught: string[];
  experience: string;
  bio: string;
  documentNote: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MentorProfile {
  id: string;
  userId: string;
  fullName: string;
  photoUrl: string;
  professionalBackground: string;
  expertise: string[];
  bio: string;
  availability: string;
  mentorshipInterests: string[];
  status: 'approved' | 'suspended';
  isSamplePlaceholder?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MentorApplication {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  professionalBackground: string;
  expertise: string[];
  mentorshipInterests: string[];
  bio: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type HelpRequestStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Tutor Assigned'
  | 'Awaiting Confirmation'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type HelpRequestUrgency = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface HelpRequest {
  id: string;
  studentId: string;
  studentName: string;
  subject: string;
  topic: string;
  educationLevel: string;
  institution: string;
  description: string;
  preferredMethod: string;
  urgency: HelpRequestUrgency;
  preferredDate: string;
  supportingMaterialNote: string;
  status: HelpRequestStatus;
  assignedTutorId: string;
  assignedTutorName: string;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BookingStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Declined';

export interface TutoringBooking {
  id: string;
  studentId: string;
  studentName: string;
  tutorId: string;
  tutorName: string;
  subject: string;
  sessionDate: string;
  sessionTime: string;
  sessionFormat: string;
  sessionType: 'free' | 'paid';
  notes: string;
  status: BookingStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type MentorshipStatus = 'Pending' | 'Accepted' | 'Completed' | 'Declined';

export interface MentorshipRequest {
  id: string;
  studentId: string;
  studentName: string;
  mentorId: string;
  mentorName: string;
  goals: string;
  educationLevel: string;
  status: MentorshipStatus;
  mentorResponse: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ResourceType =
  | 'PDF Notes'
  | 'Lecture Material'
  | 'Study Guide'
  | 'Past Questions'
  | 'Revision Material'
  | 'Educational Video'
  | 'External Link';

export interface LearningResource {
  id: string;
  title: string;
  subject: string;
  course: string;
  educationLevel: string;
  institution: string;
  topic: string;
  resourceType: ResourceType;
  summary: string;
  contentPreview: string;
  externalUrl: string;
  downloadPermitted: boolean;
  uploadedById: string;
  uploadedByName: string;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ResourceBookmark {
  id: string;
  userId: string;
  resourceId: string;
  resourceTitle: string;
  isFavorite: boolean;
  lastAccessedAt?: unknown;
  createdAt?: unknown;
}

export type DifficultyLevel = 'Foundation' | 'Intermediate' | 'Advanced';

export interface Examination {
  id: string;
  title: string;
  subject: string;
  topic: string;
  educationLevel: string;
  difficulty: DifficultyLevel;
  durationMinutes: number;
  passingScore: number;
  questionCount: number;
  isPublished: boolean;
  createdById: string;
  isBuiltIn?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ExamQuestion {
  id: string;
  questionText: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: DifficultyLevel;
  orderIndex: number;
  createdAt?: unknown;
}

export interface ExaminationAttempt {
  id: string;
  userId: string;
  userName: string;
  examId: string;
  examTitle: string;
  subject: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  scorePercent: number;
  passed: boolean;
  timeSpentSeconds: number;
  createdAt?: unknown;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  subject: string;
  category: 'Discussion' | 'Q&A' | 'Study Group' | 'Announcement';
  title: string;
  body: string;
  replyCount: number;
  reportCount: number;
  isHidden: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommunityComment {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  isHidden: boolean;
  createdAt?: unknown;
}

export interface CommunityReport {
  id: string;
  postId: string;
  reporterId: string;
  reason: string;
  status: 'open' | 'resolved';
  createdAt?: unknown;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  contextType: string;
  contextId: string;
  body: string;
  isRead: boolean;
  createdAt?: unknown;
}

export interface PlatformNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: string;
  linkPath: string;
  isRead: boolean;
  createdAt?: unknown;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  roleOrSchool: string;
  quote: string;
  isSamplePlaceholder: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface PlatformSettings {
  founderName: string;
  founderTitle: string;
  founderIdentity: string;
  founderInstitution: string;
  founderDiscipline: string;
  founderBio: string;
  founderQuote: string;
  founderPhotoUrl: string;
  founderLinkedIn: string;
  founderEmail: string;
  heroHeadline: string;
  heroSubtext: string;
  missionStatement: string;
  visionStatement: string;
  contactEmail: string;
  announcementBanner: string;
  paymentGatewayConfigured: boolean;
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  updatedBy: string;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'reviewed';
  createdAt?: unknown;
}
