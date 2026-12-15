import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { DEFAULT_PLATFORM_SETTINGS } from '../data/seedData';
import type {
  BookingStatus,
  CommunityComment,
  CommunityPost,
  CommunityReport,
  ContactMessage,
  DirectMessage,
  ExamQuestion,
  Examination,
  ExaminationAttempt,
  HelpRequest,
  HelpRequestStatus,
  LearningResource,
  MentorApplication,
  MentorProfile,
  MentorshipRequest,
  MentorshipStatus,
  PlatformNotification,
  PlatformSettings,
  ResourceBookmark,
  TutorApplication,
  TutorAvailabilitySlot,
  TutorProfile,
  TutoringBooking,
  UserProfile,
} from '../types';

const SETTINGS_DOC_ID = 'main';

export async function fetchPlatformSettings(): Promise<PlatformSettings> {
  const path = `platformSettings/${SETTINGS_DOC_ID}`;
  try {
    const snap = await getDoc(doc(db, 'platformSettings', SETTINGS_DOC_ID));
    if (snap.exists()) {
      return { ...DEFAULT_PLATFORM_SETTINGS, ...(snap.data() as Partial<PlatformSettings>) };
    }
    return DEFAULT_PLATFORM_SETTINGS;
  } catch {
    return DEFAULT_PLATFORM_SETTINGS;
  }
}

export async function savePlatformSettings(
  settings: PlatformSettings,
  adminUid: string
): Promise<void> {
  const path = `platformSettings/${SETTINGS_DOC_ID}`;
  try {
    await setDoc(doc(db, 'platformSettings', SETTINGS_DOC_ID), {
      founderName: settings.founderName,
      founderTitle: settings.founderTitle,
      founderIdentity: settings.founderIdentity,
      founderInstitution: settings.founderInstitution,
      founderDiscipline: settings.founderDiscipline,
      founderBio: settings.founderBio,
      founderQuote: settings.founderQuote,
      founderPhotoUrl: settings.founderPhotoUrl,
      founderLinkedIn: settings.founderLinkedIn,
      founderEmail: settings.founderEmail,
      heroHeadline: settings.heroHeadline,
      heroSubtext: settings.heroSubtext,
      missionStatement: settings.missionStatement,
      visionStatement: settings.visionStatement,
      contactEmail: settings.contactEmail,
      announcementBanner: settings.announcementBanner,
      paymentGatewayConfigured: settings.paymentGatewayConfigured,
      testimonials: settings.testimonials.slice(0, 12),
      faqs: settings.faqs.slice(0, 20),
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createUserProfile(profile: Omit<UserProfile, 'createdAt' | 'updatedAt'>): Promise<void> {
  const path = `users/${profile.uid}`;
  try {
    await setDoc(doc(db, 'users', profile.uid), {
      uid: profile.uid,
      fullName: profile.fullName,
      email: profile.email,
      phone: profile.phone || '',
      country: profile.country || 'Nigeria',
      state: profile.state || '',
      institution: profile.institution || '',
      educationLevel: profile.educationLevel || '',
      department: profile.department || '',
      academicInterests: profile.academicInterests.slice(0, 12),
      role: profile.role,
      status: 'active',
      photoUrl: profile.photoUrl || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateOwnUserProfile(
  uid: string,
  updates: Partial<
    Pick<
      UserProfile,
      | 'fullName'
      | 'phone'
      | 'country'
      | 'state'
      | 'institution'
      | 'educationLevel'
      | 'department'
      | 'academicInterests'
      | 'photoUrl'
    >
  >
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminListUsers(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateUserRoleAndStatus(
  uid: string,
  role: UserProfile['role'],
  status: UserProfile['status']
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      role,
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// Tutors & Availability
// ---------------------------------------------------------
export async function listApprovedTutors(): Promise<TutorProfile[]> {
  const path = 'tutors';
  try {
    const q = query(collection(db, 'tutors'), where('status', '==', 'approved'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<TutorProfile, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListAllTutors(): Promise<TutorProfile[]> {
  const path = 'tutors';
  try {
    const snap = await getDocs(query(collection(db, 'tutors'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<TutorProfile, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateTutorStatusOrDetails(
  tutorId: string,
  updates: Partial<TutorProfile>
): Promise<void> {
  const path = `tutors/${tutorId}`;
  try {
    await updateDoc(doc(db, 'tutors', tutorId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listTutorAvailability(tutorId?: string): Promise<TutorAvailabilitySlot[]> {
  const path = 'tutorAvailability';
  try {
    const q = tutorId
      ? query(collection(db, 'tutorAvailability'), where('tutorId', '==', tutorId), limit(50))
      : query(collection(db, 'tutorAvailability'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<TutorAvailabilitySlot, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createTutorAvailabilitySlot(
  slot: Omit<TutorAvailabilitySlot, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = 'tutorAvailability';
  try {
    await addDoc(collection(db, 'tutorAvailability'), {
      ...slot,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteTutorAvailabilitySlot(slotId: string): Promise<void> {
  const path = `tutorAvailability/${slotId}`;
  try {
    await deleteDoc(doc(db, 'tutorAvailability', slotId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------
// Tutor Applications
// ---------------------------------------------------------
export async function submitTutorApplication(
  app: Omit<TutorApplication, 'id' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = 'tutorApplications';
  try {
    await addDoc(collection(db, 'tutorApplications'), {
      ...app,
      status: 'pending',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listMyTutorApplications(uid: string): Promise<TutorApplication[]> {
  const path = 'tutorApplications';
  try {
    const q = query(collection(db, 'tutorApplications'), where('userId', '==', uid), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<TutorApplication, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListTutorApplications(): Promise<TutorApplication[]> {
  const path = 'tutorApplications';
  try {
    const snap = await getDocs(query(collection(db, 'tutorApplications'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<TutorApplication, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminApproveTutorApplication(
  application: TutorApplication,
  adminNotes = 'Approved by FFB Administration'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'tutorApplications', application.id), {
      status: 'approved',
      adminNotes,
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'tutors', application.userId), {
      userId: application.userId,
      fullName: application.fullName,
      photoUrl: '',
      bio: application.bio,
      qualifications: application.educationBackground,
      institution: application.institution,
      subjects: application.subjectsTaught.slice(0, 15),
      educationLevels: ['Secondary (SSCE/JAMB)', 'University (100L-200L)'],
      experience: application.experience || 'Verified FFB Tutor',
      availabilitySummary: 'Check booking schedule',
      sessionFormat: 'Online 1-on-1',
      isPaid: false,
      rating: 0,
      reviewCount: 0,
      status: 'approved',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'users', application.userId), {
      role: 'tutor',
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      userId: application.userId,
      title: 'Tutor Application Approved',
      message: 'Your FFB Tutor application has been approved. Your profile is now live in Find a Tutor.',
      category: 'Tutor Application',
      linkPath: '/tutor-dashboard',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `tutorApplications/${application.id}`);
  }
}

export async function adminRejectTutorApplication(
  application: TutorApplication,
  adminNotes: string
): Promise<void> {
  const path = `tutorApplications/${application.id}`;
  try {
    await updateDoc(doc(db, 'tutorApplications', application.id), {
      status: 'rejected',
      adminNotes: adminNotes || 'Application was not approved at this time.',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// Mentors & Mentor Applications
// ---------------------------------------------------------
export async function listApprovedMentors(): Promise<MentorProfile[]> {
  const path = 'mentors';
  try {
    const q = query(collection(db, 'mentors'), where('status', '==', 'approved'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<MentorProfile, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function submitMentorApplication(
  app: Omit<MentorApplication, 'id' | 'status' | 'adminNotes' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = 'mentorApplications';
  try {
    await addDoc(collection(db, 'mentorApplications'), {
      ...app,
      status: 'pending',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminListMentorApplications(): Promise<MentorApplication[]> {
  const path = 'mentorApplications';
  try {
    const snap = await getDocs(query(collection(db, 'mentorApplications'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<MentorApplication, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminApproveMentorApplication(
  application: MentorApplication,
  adminNotes = 'Approved by FFB Administration'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'mentorApplications', application.id), {
      status: 'approved',
      adminNotes,
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'mentors', application.userId), {
      userId: application.userId,
      fullName: application.fullName,
      photoUrl: '',
      professionalBackground: application.professionalBackground,
      expertise: application.expertise.slice(0, 12),
      bio: application.bio,
      availability: 'Flexible Mentorship Hours',
      mentorshipInterests: application.mentorshipInterests.slice(0, 12),
      status: 'approved',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'users', application.userId), {
      role: 'mentor',
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      userId: application.userId,
      title: 'Mentor Application Approved',
      message: 'Welcome as an official FFB Mentor. Your profile is now visible in Mentorship.',
      category: 'Mentorship',
      linkPath: '/mentor-dashboard',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `mentorApplications/${application.id}`);
  }
}

export async function adminRejectMentorApplication(
  application: MentorApplication,
  adminNotes: string
): Promise<void> {
  const path = `mentorApplications/${application.id}`;
  try {
    await updateDoc(doc(db, 'mentorApplications', application.id), {
      status: 'rejected',
      adminNotes: adminNotes || 'Application was not approved at this time.',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// Academic Help Requests
// ---------------------------------------------------------
export async function createHelpRequest(
  req: Omit<
    HelpRequest,
    'id' | 'status' | 'assignedTutorId' | 'assignedTutorName' | 'adminNotes' | 'createdAt' | 'updatedAt'
  >
): Promise<void> {
  const path = 'helpRequests';
  try {
    await addDoc(collection(db, 'helpRequests'), {
      ...req,
      status: 'Submitted',
      assignedTutorId: '',
      assignedTutorName: '',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listStudentHelpRequests(studentId: string): Promise<HelpRequest[]> {
  const path = 'helpRequests';
  try {
    const q = query(collection(db, 'helpRequests'), where('studentId', '==', studentId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<HelpRequest, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listTutorAssignedHelpRequests(tutorId: string): Promise<HelpRequest[]> {
  const path = 'helpRequests';
  try {
    const q = query(collection(db, 'helpRequests'), where('assignedTutorId', '==', tutorId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<HelpRequest, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListAllHelpRequests(): Promise<HelpRequest[]> {
  const path = 'helpRequests';
  try {
    const snap = await getDocs(query(collection(db, 'helpRequests'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<HelpRequest, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateHelpRequestStatus(
  requestId: string,
  status: HelpRequestStatus
): Promise<void> {
  const path = `helpRequests/${requestId}`;
  try {
    await updateDoc(doc(db, 'helpRequests', requestId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminAssignTutorToRequest(
  request: HelpRequest,
  tutor: TutorProfile,
  status: HelpRequestStatus = 'Tutor Assigned',
  adminNotes = ''
): Promise<void> {
  const path = `helpRequests/${request.id}`;
  try {
    await updateDoc(doc(db, 'helpRequests', request.id), {
      assignedTutorId: tutor.userId,
      assignedTutorName: tutor.fullName,
      status,
      adminNotes,
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      userId: request.studentId,
      title: 'Tutor Assigned to Your Request',
      message: `${tutor.fullName} has been assigned to help with "${request.subject}: ${request.topic}".`,
      category: 'Help Request',
      linkPath: '/dashboard',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// One-on-One Tutoring Bookings
// ---------------------------------------------------------
export async function createTutoringBooking(
  booking: Omit<TutoringBooking, 'id' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = 'tutoringBookings';
  try {
    await addDoc(collection(db, 'tutoringBookings'), {
      ...booking,
      status: 'Pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listStudentBookings(studentId: string): Promise<TutoringBooking[]> {
  const path = 'tutoringBookings';
  try {
    const q = query(collection(db, 'tutoringBookings'), where('studentId', '==', studentId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<TutoringBooking, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listTutorBookings(tutorId: string): Promise<TutoringBooking[]> {
  const path = 'tutoringBookings';
  try {
    const q = query(collection(db, 'tutoringBookings'), where('tutorId', '==', tutorId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<TutoringBooking, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListAllBookings(): Promise<TutoringBooking[]> {
  const path = 'tutoringBookings';
  try {
    const snap = await getDocs(query(collection(db, 'tutoringBookings'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<TutoringBooking, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus
): Promise<void> {
  const path = `tutoringBookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'tutoringBookings', bookingId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// Mentorship Requests
// ---------------------------------------------------------
export async function createMentorshipRequest(
  req: Omit<MentorshipRequest, 'id' | 'status' | 'mentorResponse' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = 'mentorshipRequests';
  try {
    await addDoc(collection(db, 'mentorshipRequests'), {
      ...req,
      status: 'Pending',
      mentorResponse: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listStudentMentorshipRequests(studentId: string): Promise<MentorshipRequest[]> {
  const path = 'mentorshipRequests';
  try {
    const q = query(collection(db, 'mentorshipRequests'), where('studentId', '==', studentId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<MentorshipRequest, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listMentorIncomingRequests(mentorId: string): Promise<MentorshipRequest[]> {
  const path = 'mentorshipRequests';
  try {
    const q = query(collection(db, 'mentorshipRequests'), where('mentorId', '==', mentorId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<MentorshipRequest, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateMentorshipRequest(
  reqId: string,
  status: MentorshipStatus,
  mentorResponse: string
): Promise<void> {
  const path = `mentorshipRequests/${reqId}`;
  try {
    await updateDoc(doc(db, 'mentorshipRequests', reqId), {
      status,
      mentorResponse,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------
// Learning Resources & Bookmarks
// ---------------------------------------------------------
export async function listPublishedResources(): Promise<LearningResource[]> {
  const path = 'learningResources';
  try {
    const q = query(
      collection(db, 'learningResources'),
      where('isPublished', '==', true),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<LearningResource, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListAllResources(): Promise<LearningResource[]> {
  const path = 'learningResources';
  try {
    const snap = await getDocs(query(collection(db, 'learningResources'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<LearningResource, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createLearningResource(
  resource: Omit<LearningResource, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = 'learningResources';
  try {
    await addDoc(collection(db, 'learningResources'), {
      ...resource,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteLearningResource(resourceId: string): Promise<void> {
  const path = `learningResources/${resourceId}`;
  try {
    await deleteDoc(doc(db, 'learningResources', resourceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listUserBookmarks(userId: string): Promise<ResourceBookmark[]> {
  const path = 'resourceBookmarks';
  try {
    const q = query(collection(db, 'resourceBookmarks'), where('userId', '==', userId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<ResourceBookmark, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertResourceBookmark(
  userId: string,
  resourceId: string,
  resourceTitle: string,
  isFavorite: boolean
): Promise<void> {
  const bookmarkId = `${userId}_${resourceId}`;
  const path = `resourceBookmarks/${bookmarkId}`;
  try {
    const existing = await getDoc(doc(db, 'resourceBookmarks', bookmarkId));
    if (existing.exists()) {
      await updateDoc(doc(db, 'resourceBookmarks', bookmarkId), {
        isFavorite,
        lastAccessedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'resourceBookmarks', bookmarkId), {
        userId,
        resourceId,
        resourceTitle,
        isFavorite,
        lastAccessedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ---------------------------------------------------------
// CBT Examinations & Attempts
// ---------------------------------------------------------
export async function listPublishedExaminations(): Promise<Examination[]> {
  const path = 'examinations';
  try {
    const q = query(collection(db, 'examinations'), where('isPublished', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<Examination, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListAllExaminations(): Promise<Examination[]> {
  const path = 'examinations';
  try {
    const snap = await getDocs(query(collection(db, 'examinations'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<Examination, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listExamQuestions(examId: string): Promise<ExamQuestion[]> {
  const path = `examinations/${examId}/questions`;
  try {
    const q = query(
      collection(db, 'examinations', examId, 'questions'),
      orderBy('orderIndex', 'asc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<ExamQuestion, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createExaminationWithQuestions(
  exam: Omit<Examination, 'id' | 'questionCount' | 'createdAt' | 'updatedAt'>,
  questions: Omit<ExamQuestion, 'id' | 'createdAt'>[]
): Promise<string> {
  const path = 'examinations';
  try {
    const examRef = await addDoc(collection(db, 'examinations'), {
      ...exam,
      questionCount: questions.length,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      await addDoc(collection(db, 'examinations', examRef.id, 'questions'), {
        questionText: q.questionText,
        options: q.options.slice(0, 5),
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        difficulty: q.difficulty,
        orderIndex: i,
        createdAt: serverTimestamp(),
      });
    }
    return examRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleExaminationPublished(examId: string, isPublished: boolean): Promise<void> {
  const path = `examinations/${examId}`;
  try {
    await updateDoc(doc(db, 'examinations', examId), {
      isPublished,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordExaminationAttempt(
  attempt: Omit<ExaminationAttempt, 'id' | 'createdAt'>
): Promise<void> {
  const path = 'examinationAttempts';
  try {
    await addDoc(collection(db, 'examinationAttempts'), {
      ...attempt,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listUserExamAttempts(userId: string): Promise<ExaminationAttempt[]> {
  const path = 'examinationAttempts';
  try {
    const q = query(collection(db, 'examinationAttempts'), where('userId', '==', userId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<ExaminationAttempt, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListExamAttempts(): Promise<ExaminationAttempt[]> {
  const path = 'examinationAttempts';
  try {
    const snap = await getDocs(query(collection(db, 'examinationAttempts'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<ExaminationAttempt, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------------------------------------------------------
// Learning Community
// ---------------------------------------------------------
export async function listCommunityPosts(): Promise<CommunityPost[]> {
  const path = 'communityPosts';
  try {
    const q = query(collection(db, 'communityPosts'), where('isHidden', '==', false), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<CommunityPost, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCommunityPost(
  post: Omit<CommunityPost, 'id' | 'replyCount' | 'reportCount' | 'isHidden' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = 'communityPosts';
  try {
    await addDoc(collection(db, 'communityPosts'), {
      ...post,
      replyCount: 0,
      reportCount: 0,
      isHidden: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listPostComments(postId: string): Promise<CommunityComment[]> {
  const path = `communityPosts/${postId}/comments`;
  try {
    const q = query(
      collection(db, 'communityPosts', postId, 'comments'),
      where('isHidden', '==', false),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<CommunityComment, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addPostComment(
  post: CommunityPost,
  authorId: string,
  authorName: string,
  body: string
): Promise<void> {
  const path = `communityPosts/${post.id}/comments`;
  try {
    await addDoc(collection(db, 'communityPosts', post.id, 'comments'), {
      authorId,
      authorName,
      body,
      isHidden: false,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'communityPosts', post.id), {
      replyCount: (post.replyCount || 0) + 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function reportCommunityPost(
  postId: string,
  reporterId: string,
  reason: string
): Promise<void> {
  const path = 'communityReports';
  try {
    await addDoc(collection(db, 'communityReports'), {
      postId,
      reporterId,
      reason,
      status: 'open',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminListCommunityReports(): Promise<CommunityReport[]> {
  const path = 'communityReports';
  try {
    const snap = await getDocs(query(collection(db, 'communityReports'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<CommunityReport, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminHideOrResolveCommunityPost(
  postId: string,
  isHidden: boolean,
  reportId?: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'communityPosts', postId), {
      isHidden,
      updatedAt: serverTimestamp(),
    });
    if (reportId) {
      await updateDoc(doc(db, 'communityReports', reportId), {
        status: 'resolved',
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `communityPosts/${postId}`);
  }
}

// ---------------------------------------------------------
// Messaging, Notifications & Contact
// ---------------------------------------------------------
export async function listUserMessages(userId: string): Promise<DirectMessage[]> {
  const path = 'messages';
  try {
    const sentSnap = await getDocs(
      query(collection(db, 'messages'), where('senderId', '==', userId), limit(50))
    );
    const recvSnap = await getDocs(
      query(collection(db, 'messages'), where('recipientId', '==', userId), limit(50))
    );
    const map = new Map<string, DirectMessage>();
    sentSnap.docs.forEach((d) => map.set(d.id, { ...(d.data() as Omit<DirectMessage, 'id'>), id: d.id }));
    recvSnap.docs.forEach((d) => map.set(d.id, { ...(d.data() as Omit<DirectMessage, 'id'>), id: d.id }));
    return Array.from(map.values());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function sendDirectMessage(
  msg: Omit<DirectMessage, 'id' | 'isRead' | 'createdAt'>
): Promise<void> {
  const path = 'messages';
  try {
    await addDoc(collection(db, 'messages'), {
      ...msg,
      isRead: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markMessageRead(messageId: string): Promise<void> {
  const path = `messages/${messageId}`;
  try {
    await updateDoc(doc(db, 'messages', messageId), {
      isRead: true,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listUserNotifications(userId: string): Promise<PlatformNotification[]> {
  const path = 'notifications';
  try {
    const q = query(collection(db, 'notifications'), where('userId', '==', userId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Omit<PlatformNotification, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createNotification(
  notif: Omit<PlatformNotification, 'id' | 'isRead' | 'createdAt'>
): Promise<void> {
  const path = 'notifications';
  try {
    await addDoc(collection(db, 'notifications'), {
      ...notif,
      isRead: false,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markNotificationRead(notifId: string): Promise<void> {
  const path = `notifications/${notifId}`;
  try {
    await updateDoc(doc(db, 'notifications', notifId), {
      isRead: true,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitContactMessage(
  msg: Omit<ContactMessage, 'id' | 'status' | 'createdAt'>
): Promise<void> {
  const path = 'contactMessages';
  try {
    await addDoc(collection(db, 'contactMessages'), {
      ...msg,
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminListContactMessages(): Promise<ContactMessage[]> {
  const path = 'contactMessages';
  try {
    const snap = await getDocs(query(collection(db, 'contactMessages'), limit(100)));
    return snap.docs.map((d) => ({ ...(d.data() as Omit<ContactMessage, 'id'>), id: d.id }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminMarkContactMessageReviewed(msgId: string): Promise<void> {
  const path = `contactMessages/${msgId}`;
  try {
    await updateDoc(doc(db, 'contactMessages', msgId), {
      status: 'reviewed',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
