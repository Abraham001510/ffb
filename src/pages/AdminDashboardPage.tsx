import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  FileCheck2,
  FolderPlus,
  LayoutDashboard,
  Mail,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import {
  adminApproveMentorApplication,
  adminApproveTutorApplication,
  adminAssignTutorToRequest,
  adminHideOrResolveCommunityPost,
  adminListAllBookings,
  adminListAllExaminations,
  adminListAllHelpRequests,
  adminListAllResources,
  adminListAllTutors,
  adminListCommunityReports,
  adminListContactMessages,
  adminListExamAttempts,
  adminListMentorApplications,
  adminListTutorApplications,
  adminListUsers,
  adminMarkContactMessageReviewed,
  adminRejectMentorApplication,
  adminRejectTutorApplication,
  adminUpdateUserRoleAndStatus,
  createExaminationWithQuestions,
  createLearningResource,
  deleteLearningResource,
  savePlatformSettings,
  toggleExaminationPublished,
  updateTutorStatusOrDetails,
} from '../lib/firestoreService';
import { EDUCATION_LEVEL_OPTIONS, SUBJECT_OPTIONS } from '../data/seedData';
import { formatTimestamp } from '../utils/platformLogic';
import type {
  CommunityReport,
  ContactMessage,
  DifficultyLevel,
  ExamQuestion,
  Examination,
  ExaminationAttempt,
  HelpRequest,
  HelpRequestStatus,
  LearningResource,
  MentorApplication,
  PlatformSettings,
  ResourceType,
  TutorApplication,
  TutorProfile,
  TutoringBooking,
  UserProfile,
  UserRole,
} from '../types';

type AdminTab =
  | 'overview'
  | 'applications'
  | 'requests'
  | 'users'
  | 'content'
  | 'cms'
  | 'moderation';

const HELP_STATUS_OPTIONS: HelpRequestStatus[] = [
  'Submitted',
  'Under Review',
  'Tutor Assigned',
  'Awaiting Confirmation',
  'In Progress',
  'Completed',
  'Cancelled',
];

const RESOURCE_TYPES: ResourceType[] = [
  'PDF Notes',
  'Lecture Material',
  'Study Guide',
  'Past Questions',
  'Revision Material',
  'Educational Video',
  'External Link',
];

export function AdminDashboardPage() {
  const { authReady, firebaseUser, profile, isAdmin, settings, refreshSettings } = useAuth();
  const { navigate } = useRouter();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Core Admin Data
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [tutors, setTutors] = useState<TutorProfile[]>([]);
  const [tutorApps, setTutorApps] = useState<TutorApplication[]>([]);
  const [mentorApps, setMentorApps] = useState<MentorApplication[]>([]);
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([]);
  const [bookings, setBookings] = useState<TutoringBooking[]>([]);
  const [resources, setResources] = useState<LearningResource[]>([]);
  const [exams, setExams] = useState<Examination[]>([]);
  const [attempts, setAttempts] = useState<ExaminationAttempt[]>([]);
  const [reports, setReports] = useState<CommunityReport[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);

  // Application review notes
  const [appNotes, setAppNotes] = useState<Record<string, string>>({});

  // Help request assignment state
  const [assignTutorId, setAssignTutorId] = useState<Record<string, string>>({});
  const [assignStatus, setAssignStatus] = useState<Record<string, HelpRequestStatus>>({});
  const [assignAdminNotes, setAssignAdminNotes] = useState<Record<string, string>>({});

  // User search & filter
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | UserRole>('all');

  // New Resource Form
  const [resTitle, setResTitle] = useState('');
  const [resSubject, setResSubject] = useState(SUBJECT_OPTIONS[0]);
  const [resCourse, setResCourse] = useState('');
  const [resLevel, setResLevel] = useState(EDUCATION_LEVEL_OPTIONS[1]);
  const [resInstitution, setResInstitution] = useState('');
  const [resTopic, setResTopic] = useState('');
  const [resType, setResType] = useState<ResourceType>('Study Guide');
  const [resSummary, setResSummary] = useState('');
  const [resPreview, setResPreview] = useState('');
  const [resExternalUrl, setResExternalUrl] = useState('');
  const [resDownloadable, setResDownloadable] = useState(true);

  // New CBT Exam Builder
  const [examTitle, setExamTitle] = useState('');
  const [examSubject, setExamSubject] = useState(SUBJECT_OPTIONS[0]);
  const [examTopic, setExamTopic] = useState('');
  const [examLevel, setExamLevel] = useState(EDUCATION_LEVEL_OPTIONS[1]);
  const [examDifficulty, setExamDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [examDuration, setExamDuration] = useState(15);
  const [examPassing, setExamPassing] = useState(60);
  const [examQuestions, setExamQuestions] = useState<Omit<ExamQuestion, 'id' | 'createdAt'>[]>([]);
  const [qText, setQText] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrectIndex, setQCorrectIndex] = useState(0);
  const [qExplanation, setQExplanation] = useState('');
  const [bulkJson, setBulkJson] = useState('');

  // CMS Form state
  const [cmsDraft, setCmsDraft] = useState<PlatformSettings>(settings);

  useEffect(() => {
    setCmsDraft(settings);
  }, [settings]);

  const loadAllAdminData = useCallback(async () => {
    if (!firebaseUser?.emailVerified || !isAdmin) return;
    setLoading(true);
    try {
      const [
        uList,
        tList,
        taList,
        maList,
        hrList,
        bkList,
        resList,
        exList,
        attList,
        repList,
        msgList,
      ] = await Promise.all([
        adminListUsers().catch(() => []),
        adminListAllTutors().catch(() => []),
        adminListTutorApplications().catch(() => []),
        adminListMentorApplications().catch(() => []),
        adminListAllHelpRequests().catch(() => []),
        adminListAllBookings().catch(() => []),
        adminListAllResources().catch(() => []),
        adminListAllExaminations().catch(() => []),
        adminListExamAttempts().catch(() => []),
        adminListCommunityReports().catch(() => []),
        adminListContactMessages().catch(() => []),
      ]);
      setUsers(uList);
      setTutors(tList);
      setTutorApps(taList);
      setMentorApps(maList);
      setHelpRequests(hrList);
      setBookings(bkList);
      setResources(resList);
      setExams(exList);
      setAttempts(attList);
      setReports(repList);
      setContactMessages(msgList);
    } finally {
      setLoading(false);
    }
  }, [firebaseUser?.emailVerified, isAdmin]);

  useEffect(() => {
    if (authReady && firebaseUser?.emailVerified && isAdmin) {
      void loadAllAdminData();
    }
  }, [authReady, firebaseUser?.emailVerified, isAdmin, loadAllAdminData]);

  const approvedTutors = useMemo(
    () => tutors.filter((t) => t.status === 'approved'),
    [tutors]
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.institution.toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, userRoleFilter]);

  if (!authReady) return null;

  if (!firebaseUser?.emailVerified || !isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <ShieldCheck className="w-10 h-10 text-[#0B1F3A] mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-[#0B1F3A]">Administrator Access Required</h1>
          <p className="mt-3 text-sm text-slate-600">
            This management console is restricted to authorized Foyinshola Future Builders
            administrators.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-4 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2 border border-slate-300 text-sm font-semibold rounded-lg"
            >
              Return Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const notify = (type: 'success' | 'error', text: string) => {
    setBanner({ type, text });
  };

  const pendingTutorApps = tutorApps.filter((a) => a.status === 'pending');
  const pendingMentorApps = mentorApps.filter((a) => a.status === 'pending');
  const openReports = reports.filter((r) => r.status === 'open');
  const unreadContacts = contactMessages.filter((m) => m.status === 'new');

  // Handlers
  const handleAddSingleQuestion = () => {
    if (!qText.trim() || !qOptA.trim() || !qOptB.trim() || !qOptC.trim() || !qOptD.trim()) {
      notify('error', 'Please complete the question text and all four answer options.');
      return;
    }
    setExamQuestions((prev) => [
      ...prev,
      {
        questionText: qText.trim(),
        options: [qOptA.trim(), qOptB.trim(), qOptC.trim(), qOptD.trim()],
        correctIndex: qCorrectIndex,
        explanation: qExplanation.trim() || 'Reviewed by FFB academic team.',
        difficulty: examDifficulty,
        orderIndex: prev.length,
      },
    ]);
    setQText('');
    setQOptA('');
    setQOptB('');
    setQOptC('');
    setQOptD('');
    setQExplanation('');
    setQCorrectIndex(0);
    notify('success', 'Question added to exam draft.');
  };

  const handleParseBulkJson = () => {
    try {
      const parsed = JSON.parse(bulkJson);
      if (!Array.isArray(parsed)) {
        notify('error', 'Bulk JSON must be an array of question objects.');
        return;
      }
      const valid: Omit<ExamQuestion, 'id' | 'createdAt'>[] = [];
      for (const item of parsed) {
        if (
          typeof item.questionText === 'string' &&
          Array.isArray(item.options) &&
          item.options.length >= 2 &&
          typeof item.correctIndex === 'number'
        ) {
          valid.push({
            questionText: item.questionText.trim(),
            options: item.options.map((o: unknown) => String(o).trim()).slice(0, 5),
            correctIndex: item.correctIndex,
            explanation: String(item.explanation || 'Explanation provided by FFB Admin.').trim(),
            difficulty: (item.difficulty as DifficultyLevel) || examDifficulty,
            orderIndex: examQuestions.length + valid.length,
          });
        }
      }
      if (valid.length === 0) {
        notify('error', 'No valid question objects found in JSON.');
        return;
      }
      setExamQuestions((prev) => [...prev, ...valid]);
      setBulkJson('');
      notify('success', `Imported ${valid.length} question(s) into exam draft.`);
    } catch {
      notify('error', 'Invalid JSON format. Check brackets and quotes.');
    }
  };

  const handlePublishExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim() || examQuestions.length === 0) {
      notify('error', 'Provide an exam title and at least 1 question before saving.');
      return;
    }
    try {
      await createExaminationWithQuestions(
        {
          title: examTitle.trim(),
          subject: examSubject,
          topic: examTopic.trim() || examSubject,
          educationLevel: examLevel,
          difficulty: examDifficulty,
          durationMinutes: Number(examDuration) || 15,
          passingScore: Number(examPassing) || 60,
          isPublished: true,
          createdById: firebaseUser.uid,
        },
        examQuestions
      );
      setExamTitle('');
      setExamTopic('');
      setExamQuestions([]);
      await loadAllAdminData();
      notify('success', 'Examination created and published to CBT Practice.');
    } catch {
      notify('error', 'Failed to publish examination.');
    }
  };

  const handleCreateResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resTitle.trim() || !resSummary.trim()) {
      notify('error', 'Please provide a resource title and summary.');
      return;
    }
    try {
      await createLearningResource({
        title: resTitle.trim(),
        subject: resSubject,
        course: resCourse.trim() || resSubject,
        educationLevel: resLevel,
        institution: resInstitution.trim() || 'Foyinshola Future Builders',
        topic: resTopic.trim() || resSubject,
        resourceType: resType,
        summary: resSummary.trim(),
        contentPreview: resPreview.trim() || resSummary.trim(),
        externalUrl: resExternalUrl.trim(),
        downloadPermitted: resDownloadable,
        uploadedById: firebaseUser.uid,
        uploadedByName: profile?.fullName || 'FFB Admin',
        isPublished: true,
      });
      setResTitle('');
      setResCourse('');
      setResInstitution('');
      setResTopic('');
      setResSummary('');
      setResPreview('');
      setResExternalUrl('');
      await loadAllAdminData();
      notify('success', 'Learning resource published to library.');
    } catch {
      notify('error', 'Failed to create learning resource.');
    }
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await savePlatformSettings(cmsDraft, firebaseUser.uid);
      await refreshSettings();
      notify('success', 'Website content and founder profile saved successfully.');
    } catch {
      notify('error', 'Failed to save platform settings.');
    }
  };

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    {
      id: 'applications',
      label: `Applications (${pendingTutorApps.length + pendingMentorApps.length})`,
      icon: UserCheck,
    },
    { id: 'requests', label: `Help & Bookings (${helpRequests.length})`, icon: BookOpen },
    { id: 'users', label: `Users & Tutors (${users.length})`, icon: Users },
    { id: 'content', label: 'Resources & CBT', icon: FileCheck2 },
    { id: 'cms', label: 'Website & Founder CMS', icon: Settings },
    {
      id: 'moderation',
      label: `Moderation & Inbox (${openReports.length + unreadContacts.length})`,
      icon: Mail,
    },
  ];

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="bg-[#0B1F3A] text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E5B84B]">
              Foyinshola Future Builders · Administration
            </p>
            <h1 className="text-2xl font-bold mt-1">Platform Management Console</h1>
            <p className="text-xs text-slate-300 mt-1">
              Signed in as {profile?.fullName || firebaseUser.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void loadAllAdminData()}
              className="px-4 py-2 bg-[#13325C] text-white text-xs font-semibold rounded-lg border border-slate-600 hover:bg-[#1A4276]"
            >
              {loading ? 'Refreshing...' : 'Refresh Data'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="px-4 py-2 bg-[#E5B84B] text-[#0B1F3A] text-xs font-bold rounded-lg"
            >
              View Public Site
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors ${
                  active
                    ? 'bg-[#0B1F3A] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {banner && (
          <div
            className={`p-3.5 rounded-lg border text-sm flex items-center justify-between ${
              banner.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <span>{banner.text}</span>
            <button type="button" onClick={() => setBanner(null)} aria-label="Dismiss notice">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {[
                { label: 'Registered Users', val: users.length },
                { label: 'Approved Tutors', val: approvedTutors.length },
                {
                  label: 'Pending Apps',
                  val: pendingTutorApps.length + pendingMentorApps.length,
                },
                { label: 'Help Requests', val: helpRequests.length },
                { label: 'Tutoring Bookings', val: bookings.length },
                { label: 'Learning Resources', val: resources.length },
                { label: 'Published CBT Exams', val: exams.filter((e) => e.isPublished).length },
                { label: 'CBT Attempts', val: attempts.length },
                { label: 'Open Reports', val: openReports.length },
                { label: 'New Inquiries', val: unreadContacts.length },
              ].map((m) => (
                <div key={m.label} className="bg-white border border-slate-200 rounded-xl p-4">
                  <p className="text-xs text-slate-500">{m.label}</p>
                  <p className="mt-1 font-mono-tabular text-2xl font-bold text-[#0B1F3A]">
                    {m.val}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-lg font-bold text-[#0B1F3A] mb-3">
                  Action Queue
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-center justify-between py-2 border-b border-slate-100">
                    <span>Tutor applications awaiting review</span>
                    <button
                      type="button"
                      onClick={() => setTab('applications')}
                      className="font-mono-tabular font-bold text-[#9A6F04] hover:underline"
                    >
                      {pendingTutorApps.length} pending
                    </button>
                  </li>
                  <li className="flex items-center justify-between py-2 border-b border-slate-100">
                    <span>Mentor applications awaiting review</span>
                    <button
                      type="button"
                      onClick={() => setTab('applications')}
                      className="font-mono-tabular font-bold text-[#9A6F04] hover:underline"
                    >
                      {pendingMentorApps.length} pending
                    </button>
                  </li>
                  <li className="flex items-center justify-between py-2 border-b border-slate-100">
                    <span>Unassigned academic help requests</span>
                    <button
                      type="button"
                      onClick={() => setTab('requests')}
                      className="font-mono-tabular font-bold text-[#0B1F3A] hover:underline"
                    >
                      {helpRequests.filter((r) => !r.assignedTutorId).length} unassigned
                    </button>
                  </li>
                  <li className="flex items-center justify-between py-2">
                    <span>Payment gateway verification status</span>
                    <button
                      type="button"
                      onClick={() => setTab('cms')}
                      className="font-semibold text-[#0B1F3A] hover:underline"
                    >
                      {settings.paymentGatewayConfigured ? 'Configured' : 'Inactive (Free Only)'}
                    </button>
                  </li>
                </ul>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-lg font-bold text-[#0B1F3A] mb-3">
                  Recent CBT Examination Activity
                </h2>
                {attempts.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No student CBT attempts recorded in Firestore yet.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {attempts.slice(0, 5).map((att) => (
                      <div
                        key={att.id}
                        className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-between text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#0B1F3A]">{att.examTitle}</p>
                          <p className="text-xs text-slate-500">
                            {att.userName} · {att.subject}
                          </p>
                        </div>
                        <span className="font-mono-tabular font-bold text-[#0B1F3A]">
                          {att.scorePercent}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: APPLICATIONS */}
        {tab === 'applications' && (
          <div className="space-y-8">
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A] mb-4">
                Tutor Applications ({tutorApps.length})
              </h2>
              {tutorApps.length === 0 ? (
                <p className="text-sm text-slate-600">No tutor applications submitted yet.</p>
              ) : (
                <div className="space-y-4">
                  {tutorApps.map((app) => (
                    <div key={app.id} className="p-5 rounded-xl border border-slate-200 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-[#0B1F3A]">{app.fullName}</h3>
                          <p className="text-xs text-slate-500">
                            {app.email} · {app.institution} · {app.educationBackground}
                          </p>
                        </div>
                        <span className="text-xs font-semibold uppercase text-[#9A6F04]">
                          {app.status}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#0B1F3A]">
                        Subjects: {app.subjectsTaught.join(', ')}
                      </p>
                      <p className="text-sm text-slate-600">{app.bio}</p>
                      {app.status === 'pending' && (
                        <div className="pt-2 flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={appNotes[app.id] || ''}
                            onChange={(e) =>
                              setAppNotes((p) => ({ ...p, [app.id]: e.target.value }))
                            }
                            placeholder="Optional administrative review note..."
                            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              void adminApproveTutorApplication(
                                app,
                                appNotes[app.id] || 'Approved by FFB Administration'
                              )
                                .then(loadAllAdminData)
                                .then(() => notify('success', `Approved ${app.fullName} as Tutor.`))
                            }
                            className="inline-flex items-center justify-center gap-1 px-4 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve Tutor
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void adminRejectTutorApplication(
                                app,
                                appNotes[app.id] || 'Application declined after review.'
                              )
                                .then(loadAllAdminData)
                                .then(() => notify('success', `Rejected ${app.fullName}.`))
                            }
                            className="inline-flex items-center justify-center gap-1 px-4 py-2 border border-red-300 text-red-700 text-xs font-semibold rounded-lg"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A] mb-4">
                Mentor Applications ({mentorApps.length})
              </h2>
              {mentorApps.length === 0 ? (
                <p className="text-sm text-slate-600">No mentor applications submitted yet.</p>
              ) : (
                <div className="space-y-4">
                  {mentorApps.map((app) => (
                    <div key={app.id} className="p-5 rounded-xl border border-slate-200 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h3 className="font-semibold text-[#0B1F3A]">{app.fullName}</h3>
                          <p className="text-xs text-slate-500">
                            {app.email} · {app.professionalBackground}
                          </p>
                        </div>
                        <span className="text-xs font-semibold uppercase text-[#9A6F04]">
                          {app.status}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#0B1F3A]">
                        Expertise: {app.expertise.join(', ')}
                      </p>
                      <p className="text-sm text-slate-600">{app.bio}</p>
                      {app.status === 'pending' && (
                        <div className="pt-2 flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={appNotes[app.id] || ''}
                            onChange={(e) =>
                              setAppNotes((p) => ({ ...p, [app.id]: e.target.value }))
                            }
                            placeholder="Optional administrative review note..."
                            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              void adminApproveMentorApplication(
                                app,
                                appNotes[app.id] || 'Approved by FFB Administration'
                              )
                                .then(loadAllAdminData)
                                .then(() => notify('success', `Approved ${app.fullName} as Mentor.`))
                            }
                            className="inline-flex items-center justify-center gap-1 px-4 py-2 bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                          >
                            <Check className="w-3.5 h-3.5" /> Approve Mentor
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void adminRejectMentorApplication(
                                app,
                                appNotes[app.id] || 'Application declined after review.'
                              )
                                .then(loadAllAdminData)
                                .then(() => notify('success', `Rejected ${app.fullName}.`))
                            }
                            className="inline-flex items-center justify-center gap-1 px-4 py-2 border border-red-300 text-red-700 text-xs font-semibold rounded-lg"
                          >
                            <X className="w-3.5 h-3.5" /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 3: HELP REQUESTS & BOOKINGS */}
        {tab === 'requests' && (
          <div className="space-y-8">
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A] mb-4">
                Academic Help Requests ({helpRequests.length})
              </h2>
              {helpRequests.length === 0 ? (
                <p className="text-sm text-slate-600">No academic help requests submitted yet.</p>
              ) : (
                <div className="space-y-4">
                  {helpRequests.map((req) => {
                    const selectedTutorId = assignTutorId[req.id] ?? req.assignedTutorId;
                    const selectedStatus = assignStatus[req.id] ?? req.status;
                    const notesVal = assignAdminNotes[req.id] ?? req.adminNotes;
                    return (
                      <div key={req.id} className="p-5 rounded-xl border border-slate-200 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <p className="text-xs text-slate-500">
                              {req.subject} · {req.educationLevel} · Urgency: {req.urgency}
                            </p>
                            <h3 className="font-semibold text-[#0B1F3A]">
                              {req.topic} — {req.studentName}
                            </h3>
                          </div>
                          <span className="text-xs font-semibold text-[#9A6F04]">
                            {req.status}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600">{req.description}</p>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 pt-2">
                          <select
                            value={selectedTutorId}
                            onChange={(e) =>
                              setAssignTutorId((p) => ({ ...p, [req.id]: e.target.value }))
                            }
                            className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                          >
                            <option value="">Select approved tutor...</option>
                            {approvedTutors.map((t) => (
                              <option key={t.userId} value={t.userId}>
                                {t.fullName} ({t.subjects.slice(0, 2).join(', ')})
                              </option>
                            ))}
                          </select>
                          <select
                            value={selectedStatus}
                            onChange={(e) =>
                              setAssignStatus((p) => ({
                                ...p,
                                [req.id]: e.target.value as HelpRequestStatus,
                              }))
                            }
                            className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                          >
                            {HELP_STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={notesVal}
                            onChange={(e) =>
                              setAssignAdminNotes((p) => ({ ...p, [req.id]: e.target.value }))
                            }
                            placeholder="Admin note for student/tutor..."
                            className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const tutor = approvedTutors.find(
                                (t) => t.userId === selectedTutorId
                              );
                              if (!tutor) {
                                notify('error', 'Select an approved tutor to assign.');
                                return;
                              }
                              void adminAssignTutorToRequest(
                                req,
                                tutor,
                                selectedStatus === 'Submitted' ? 'Tutor Assigned' : selectedStatus,
                                notesVal
                              )
                                .then(loadAllAdminData)
                                .then(() =>
                                  notify('success', `Updated request "${req.topic}".`)
                                );
                            }}
                            className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                          >
                            Assign &amp; Update
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A] mb-4">
                All 1-on-1 Tutoring Bookings ({bookings.length})
              </h2>
              {bookings.length === 0 ? (
                <p className="text-sm text-slate-600">No tutoring bookings recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="border-b border-slate-200 text-slate-500">
                      <tr>
                        <th className="py-2 pr-4">Student</th>
                        <th className="py-2 pr-4">Tutor</th>
                        <th className="py-2 pr-4">Subject</th>
                        <th className="py-2 pr-4">Schedule</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {bookings.map((b) => (
                        <tr key={b.id}>
                          <td className="py-2.5 pr-4 font-medium text-[#0B1F3A]">{b.studentName}</td>
                          <td className="py-2.5 pr-4">{b.tutorName}</td>
                          <td className="py-2.5 pr-4">{b.subject}</td>
                          <td className="py-2.5 pr-4">
                            {b.sessionDate} · {b.sessionTime}
                          </td>
                          <td className="py-2.5 font-semibold text-[#9A6F04]">{b.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 4: USERS & TUTORS */}
        {tab === 'users' && (
          <div className="space-y-8">
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <h2 className="text-lg font-bold text-[#0B1F3A]">
                  Registered Accounts ({filteredUsers.length})
                </h2>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name, email, school..."
                    className="px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value as 'all' | UserRole)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                  >
                    <option value="all">All Roles</option>
                    <option value="student">Students</option>
                    <option value="tutor">Tutors</option>
                    <option value="mentor">Mentors</option>
                    <option value="admin">Admins</option>
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2 pr-4">User</th>
                      <th className="py-2 pr-4">Institution / Level</th>
                      <th className="py-2 pr-4">Role</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((u) => (
                      <tr key={u.uid}>
                        <td className="py-2.5 pr-4">
                          <p className="font-semibold text-[#0B1F3A]">{u.fullName}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-slate-600">
                          {u.institution || '—'} · {u.educationLevel || '—'}
                        </td>
                        <td className="py-2.5 pr-4">
                          <select
                            value={u.role}
                            onChange={(e) =>
                              void adminUpdateUserRoleAndStatus(
                                u.uid,
                                e.target.value as UserRole,
                                u.status
                              )
                                .then(loadAllAdminData)
                                .then(() => notify('success', `Updated role for ${u.fullName}.`))
                            }
                            className="px-2 py-1 border border-slate-300 rounded text-xs bg-white"
                          >
                            <option value="student">student</option>
                            <option value="tutor">tutor</option>
                            <option value="mentor">mentor</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="py-2.5">
                          <button
                            type="button"
                            onClick={() =>
                              void adminUpdateUserRoleAndStatus(
                                u.uid,
                                u.role,
                                u.status === 'active' ? 'suspended' : 'active'
                              )
                                .then(loadAllAdminData)
                                .then(() => notify('success', `Updated status for ${u.fullName}.`))
                            }
                            className={`px-2.5 py-1 rounded text-xs font-semibold ${
                              u.status === 'active'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-red-50 text-red-800 border border-red-200'
                            }`}
                          >
                            {u.status}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A] mb-4">
                Directory Tutors ({tutors.length})
              </h2>
              {tutors.length === 0 ? (
                <p className="text-sm text-slate-600">
                  No verified tutors published yet. Approve a tutor application to add one.
                </p>
              ) : (
                <div className="space-y-3">
                  {tutors.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-semibold text-[#0B1F3A]">{t.fullName}</p>
                        <p className="text-xs text-slate-500">
                          {t.institution} · {t.subjects.join(', ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void updateTutorStatusOrDetails(t.id, {
                            status: t.status === 'approved' ? 'suspended' : 'approved',
                          })
                            .then(loadAllAdminData)
                            .then(() => notify('success', `Updated tutor listing for ${t.fullName}.`))
                        }
                        className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold"
                      >
                        {t.status === 'approved' ? 'Suspend Listing' : 'Re-approve Listing'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 5: RESOURCES & CBT */}
        {tab === 'content' && (
          <div className="space-y-8">
            {/* Resource Upload */}
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A] mb-4 flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-[#9A6F04]" />
                <span>Publish Learning Resource</span>
              </h2>
              <form onSubmit={handleCreateResource} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    value={resTitle}
                    onChange={(e) => setResTitle(e.target.value)}
                    placeholder="Resource Title (e.g., PHY 101 Kinematics)"
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                  <select
                    value={resSubject}
                    onChange={(e) => setResSubject(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {SUBJECT_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    value={resLevel}
                    onChange={(e) => setResLevel(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {EDUCATION_LEVEL_OPTIONS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    value={resCourse}
                    onChange={(e) => setResCourse(e.target.value)}
                    placeholder="Course Code (e.g., MTH 101)"
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <input
                    type="text"
                    value={resTopic}
                    onChange={(e) => setResTopic(e.target.value)}
                    placeholder="Topic"
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <select
                    value={resType}
                    onChange={(e) => setResType(e.target.value as ResourceType)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {RESOURCE_TYPES.map((rt) => (
                      <option key={rt} value={rt}>
                        {rt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    value={resInstitution}
                    onChange={(e) => setResInstitution(e.target.value)}
                    placeholder="Institution (optional)"
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <input
                    type="url"
                    value={resExternalUrl}
                    onChange={(e) => setResExternalUrl(e.target.value)}
                    placeholder="External Resource / PDF URL (optional)"
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>

                <textarea
                  rows={2}
                  value={resSummary}
                  onChange={(e) => setResSummary(e.target.value)}
                  placeholder="Short description of this material..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />

                <textarea
                  rows={4}
                  value={resPreview}
                  onChange={(e) => setResPreview(e.target.value)}
                  placeholder="Full study notes or revision content preview..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />

                <div className="flex items-center justify-between">
                  <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={resDownloadable}
                      onChange={(e) => setResDownloadable(e.target.checked)}
                    />
                    <span>Allow students to download study notes</span>
                  </label>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
                  >
                    Publish Resource
                  </button>
                </div>
              </form>

              {resources.length > 0 && (
                <div className="mt-6 pt-6 border-t border-slate-200 space-y-2">
                  <h3 className="text-sm font-semibold text-[#0B1F3A] mb-2">
                    Firestore Published Resources ({resources.length})
                  </h3>
                  {resources.map((r) => (
                    <div
                      key={r.id}
                      className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-between text-sm"
                    >
                      <div>
                        <span className="font-semibold text-[#0B1F3A]">{r.title}</span>
                        <span className="text-xs text-slate-500 ml-2">
                          · {r.subject} · {r.resourceType}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void deleteLearningResource(r.id)
                            .then(loadAllAdminData)
                            .then(() => notify('success', 'Resource deleted.'))
                        }
                        aria-label="Delete learning resource"
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* CBT Examination Builder */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-[#0B1F3A]">
                  Create CBT Examination (Interactive + Bulk JSON)
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Add multiple-choice questions individually or paste a JSON array of questions.
                </p>
              </div>

              <form onSubmit={handlePublishExam} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="text"
                    value={examTitle}
                    onChange={(e) => setExamTitle(e.target.value)}
                    placeholder="Exam Title (e.g., JAMB Chemistry Mock)"
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                  <select
                    value={examSubject}
                    onChange={(e) => setExamSubject(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {SUBJECT_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <select
                    value={examLevel}
                    onChange={(e) => setExamLevel(e.target.value)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    {EDUCATION_LEVEL_OPTIONS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <input
                    type="text"
                    value={examTopic}
                    onChange={(e) => setExamTopic(e.target.value)}
                    placeholder="Topic"
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <select
                    value={examDifficulty}
                    onChange={(e) => setExamDifficulty(e.target.value as DifficultyLevel)}
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="Foundation">Foundation</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={examDuration}
                    onChange={(e) => setExamDuration(Number(e.target.value))}
                    placeholder="Minutes"
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={examPassing}
                    onChange={(e) => setExamPassing(Number(e.target.value))}
                    placeholder="Pass %"
                    className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>

                {/* Single Question Adder */}
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0B1F3A]">
                    Add Question to Draft ({examQuestions.length} added)
                  </p>
                  <input
                    type="text"
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    placeholder="Question prompt..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={qOptA}
                      onChange={(e) => setQOptA(e.target.value)}
                      placeholder="Option A"
                      className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={qOptB}
                      onChange={(e) => setQOptB(e.target.value)}
                      placeholder="Option B"
                      className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={qOptC}
                      onChange={(e) => setQOptC(e.target.value)}
                      placeholder="Option C"
                      className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={qOptD}
                      onChange={(e) => setQOptD(e.target.value)}
                      placeholder="Option D"
                      className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select
                      value={qCorrectIndex}
                      onChange={(e) => setQCorrectIndex(Number(e.target.value))}
                      className="px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                    >
                      <option value={0}>Correct Answer: A</option>
                      <option value={1}>Correct Answer: B</option>
                      <option value={2}>Correct Answer: C</option>
                      <option value={3}>Correct Answer: D</option>
                    </select>
                    <input
                      type="text"
                      value={qExplanation}
                      onChange={(e) => setQExplanation(e.target.value)}
                      placeholder="Step-by-step explanation..."
                      className="sm:col-span-2 px-3 py-2 border border-slate-300 rounded-lg text-xs bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSingleQuestion}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white text-[#0B1F3A] text-xs font-semibold rounded-lg"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Question
                  </button>
                </div>

                {/* Bulk JSON Upload */}
                <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0B1F3A]">
                    Bulk JSON Question Import (Optional)
                  </p>
                  <textarea
                    rows={3}
                    value={bulkJson}
                    onChange={(e) => setBulkJson(e.target.value)}
                    placeholder='[{"questionText":"2 + 2 = ?","options":["3","4","5","6"],"correctIndex":1,"explanation":"2 + 2 equals 4."}]'
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleParseBulkJson}
                    className="px-3.5 py-1.5 border border-slate-300 bg-white text-xs font-semibold rounded-lg"
                  >
                    Import JSON Questions
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-600">
                    Questions queued in draft: <strong>{examQuestions.length}</strong>
                  </span>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
                  >
                    Publish CBT Exam
                  </button>
                </div>
              </form>

              {exams.length > 0 && (
                <div className="pt-6 border-t border-slate-200 space-y-2">
                  <h3 className="text-sm font-semibold text-[#0B1F3A] mb-2">
                    Published &amp; Draft Firestore Examinations ({exams.length})
                  </h3>
                  {exams.map((ex) => (
                    <div
                      key={ex.id}
                      className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-between text-sm"
                    >
                      <div>
                        <span className="font-semibold text-[#0B1F3A]">{ex.title}</span>
                        <span className="text-xs text-slate-500 ml-2">
                          · {ex.subject} · {ex.questionCount} questions
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          void toggleExaminationPublished(ex.id, !ex.isPublished)
                            .then(loadAllAdminData)
                            .then(() => notify('success', 'Updated exam publication status.'))
                        }
                        className="px-3 py-1 border border-slate-300 rounded text-xs font-semibold bg-white"
                      >
                        {ex.isPublished ? 'Published (Unpublish)' : 'Draft (Publish)'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* TAB 6: WEBSITE & FOUNDER CMS */}
        {tab === 'cms' && (
          <form onSubmit={handleSaveCms} className="space-y-8">
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                Founder Section &amp; Leadership Profile
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Founder Full Name
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.founderName}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, founderName: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Founder Title
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.founderTitle}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, founderTitle: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Identity Line
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.founderIdentity}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, founderIdentity: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Institution
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.founderInstitution}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, founderInstitution: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Academic Discipline
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.founderDiscipline}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, founderDiscipline: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Founder Portrait Image URL
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.founderPhotoUrl}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, founderPhotoUrl: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Founder LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={cmsDraft.founderLinkedIn}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, founderLinkedIn: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Founder Contact Email
                  </label>
                  <input
                    type="email"
                    value={cmsDraft.founderEmail}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, founderEmail: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Founder Biography
                </label>
                <textarea
                  rows={5}
                  value={cmsDraft.founderBio}
                  onChange={(e) => setCmsDraft((p) => ({ ...p, founderBio: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Guiding Philosophy Quote
                </label>
                <input
                  type="text"
                  value={cmsDraft.founderQuote}
                  onChange={(e) => setCmsDraft((p) => ({ ...p, founderQuote: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                Homepage, Mission, Announcements &amp; Payment Configuration
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={cmsDraft.heroHeadline}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, heroHeadline: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Official Contact Email
                  </label>
                  <input
                    type="email"
                    value={cmsDraft.contactEmail}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, contactEmail: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Hero Supporting Text
                </label>
                <textarea
                  rows={2}
                  value={cmsDraft.heroSubtext}
                  onChange={(e) => setCmsDraft((p) => ({ ...p, heroSubtext: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Mission Statement
                  </label>
                  <textarea
                    rows={3}
                    value={cmsDraft.missionStatement}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, missionStatement: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Vision Statement
                  </label>
                  <textarea
                    rows={3}
                    value={cmsDraft.visionStatement}
                    onChange={(e) =>
                      setCmsDraft((p) => ({ ...p, visionStatement: e.target.value }))
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Site-wide Announcement Banner (leave blank to hide)
                </label>
                <input
                  type="text"
                  value={cmsDraft.announcementBanner}
                  onChange={(e) =>
                    setCmsDraft((p) => ({ ...p, announcementBanner: e.target.value }))
                  }
                  placeholder="e.g., Registration open for UTME intensive revision clinics."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-[#0B1F3A] font-medium">
                <input
                  type="checkbox"
                  checked={cmsDraft.paymentGatewayConfigured}
                  onChange={(e) =>
                    setCmsDraft((p) => ({
                      ...p,
                      paymentGatewayConfigured: e.target.checked,
                    }))
                  }
                />
                <span>
                  Paid tutoring gateway verified &amp; active (uncheck to keep bookings free-only)
                </span>
              </label>
            </section>

            {/* Editable Testimonials */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#0B1F3A]">Testimonials Editor</h2>
                <button
                  type="button"
                  onClick={() =>
                    setCmsDraft((p) => ({
                      ...p,
                      testimonials: [
                        ...p.testimonials,
                        {
                          id: `t-${Date.now()}`,
                          authorName: '',
                          roleOrSchool: '',
                          quote: '',
                          isSamplePlaceholder: false,
                        },
                      ],
                    }))
                  }
                  className="px-3 py-1.5 border border-slate-300 text-xs font-semibold rounded-lg"
                >
                  Add Testimonial
                </button>
              </div>
              <div className="space-y-3">
                {cmsDraft.testimonials.map((t, idx) => (
                  <div key={t.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={t.authorName}
                        onChange={(e) => {
                          const list = [...cmsDraft.testimonials];
                          list[idx] = { ...t, authorName: e.target.value };
                          setCmsDraft((p) => ({ ...p, testimonials: list }));
                        }}
                        placeholder="Author Name"
                        className="px-3 py-1.5 border border-slate-300 rounded text-xs bg-white"
                      />
                      <input
                        type="text"
                        value={t.roleOrSchool}
                        onChange={(e) => {
                          const list = [...cmsDraft.testimonials];
                          list[idx] = { ...t, roleOrSchool: e.target.value };
                          setCmsDraft((p) => ({ ...p, testimonials: list }));
                        }}
                        placeholder="School or Level"
                        className="px-3 py-1.5 border border-slate-300 rounded text-xs bg-white"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={t.quote}
                      onChange={(e) => {
                        const list = [...cmsDraft.testimonials];
                        list[idx] = { ...t, quote: e.target.value };
                        setCmsDraft((p) => ({ ...p, testimonials: list }));
                      }}
                      placeholder="Quote..."
                      className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    />
                    <div className="flex items-center justify-between text-xs">
                      <label className="inline-flex items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={t.isSamplePlaceholder}
                          onChange={(e) => {
                            const list = [...cmsDraft.testimonials];
                            list[idx] = { ...t, isSamplePlaceholder: e.target.checked };
                            setCmsDraft((p) => ({ ...p, testimonials: list }));
                          }}
                        />
                        <span>Mark as Sample Placeholder</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setCmsDraft((p) => ({
                            ...p,
                            testimonials: p.testimonials.filter((item) => item.id !== t.id),
                          }))
                        }
                        className="text-red-700 font-semibold"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Editable FAQs */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#0B1F3A]">Frequently Asked Questions</h2>
                <button
                  type="button"
                  onClick={() =>
                    setCmsDraft((p) => ({
                      ...p,
                      faqs: [
                        ...p.faqs,
                        { id: `faq-${Date.now()}`, question: '', answer: '' },
                      ],
                    }))
                  }
                  className="px-3 py-1.5 border border-slate-300 text-xs font-semibold rounded-lg"
                >
                  Add FAQ
                </button>
              </div>
              <div className="space-y-3">
                {cmsDraft.faqs.map((faq, idx) => (
                  <div key={faq.id} className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => {
                        const list = [...cmsDraft.faqs];
                        list[idx] = { ...faq, question: e.target.value };
                        setCmsDraft((p) => ({ ...p, faqs: list }));
                      }}
                      placeholder="Question"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs bg-white font-medium"
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const list = [...cmsDraft.faqs];
                        list[idx] = { ...faq, answer: e.target.value };
                        setCmsDraft((p) => ({ ...p, faqs: list }));
                      }}
                      placeholder="Answer"
                      className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCmsDraft((p) => ({
                          ...p,
                          faqs: p.faqs.filter((item) => item.id !== faq.id),
                        }))
                      }
                      className="text-xs text-red-700 font-semibold"
                    >
                      Remove FAQ
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-3 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C]"
              >
                Save Website &amp; Founder Settings
              </button>
            </div>
          </form>
        )}

        {/* TAB 7: MODERATION & CONTACT INBOX */}
        {tab === 'moderation' && (
          <div className="space-y-8">
            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A] mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[#9A6F04]" />
                <span>Community Content Reports ({reports.length})</span>
              </h2>
              {reports.length === 0 ? (
                <p className="text-sm text-slate-600">No community moderation reports filed.</p>
              ) : (
                <div className="space-y-3">
                  {reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-xs text-slate-500">
                          Post ID: {rep.postId} · Status: {rep.status}
                        </p>
                        <p className="text-sm font-medium text-[#0B1F3A] mt-0.5">{rep.reason}</p>
                      </div>
                      {rep.status === 'open' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void adminHideOrResolveCommunityPost(rep.postId, true, rep.id)
                                .then(loadAllAdminData)
                                .then(() => notify('success', 'Post hidden and report resolved.'))
                            }
                            className="px-3 py-1.5 bg-red-700 text-white text-xs font-semibold rounded-lg"
                          >
                            Hide Post
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void adminHideOrResolveCommunityPost(rep.postId, false, rep.id)
                                .then(loadAllAdminData)
                                .then(() => notify('success', 'Report dismissed; post kept visible.'))
                            }
                            className="px-3 py-1.5 border border-slate-300 text-xs font-semibold rounded-lg"
                          >
                            Keep Post
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <h2 className="text-lg font-bold text-[#0B1F3A] mb-4">
                Contact &amp; Partnership Inquiries ({contactMessages.length})
              </h2>
              {contactMessages.length === 0 ? (
                <p className="text-sm text-slate-600">No contact inquiries received yet.</p>
              ) : (
                <div className="space-y-3">
                  {contactMessages.map((msg) => (
                    <div key={msg.id} className="p-4 rounded-xl border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-[#0B1F3A]">
                            {msg.subject} — {msg.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {msg.email} · {formatTimestamp(msg.createdAt)}
                          </p>
                        </div>
                        {msg.status === 'new' ? (
                          <button
                            type="button"
                            onClick={() =>
                              void adminMarkContactMessageReviewed(msg.id)
                                .then(loadAllAdminData)
                                .then(() => notify('success', 'Inquiry marked as reviewed.'))
                            }
                            className="px-3 py-1.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                          >
                            Mark Reviewed
                          </button>
                        ) : (
                          <span className="text-xs font-semibold text-emerald-700">Reviewed</span>
                        )}
                      </div>
                      <p className="text-sm text-slate-700">{msg.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
