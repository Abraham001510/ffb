import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Calendar,
  Compass,
  FileCheck2,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Send,
  Settings,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import {
  createHelpRequest,
  createNotification,
  listPublishedResources,
  listStudentBookings,
  listStudentHelpRequests,
  listStudentMentorshipRequests,
  listUserBookmarks,
  listUserExamAttempts,
  listUserMessages,
  markMessageRead,
  markNotificationRead,
  sendDirectMessage,
  updateBookingStatus,
  updateHelpRequestStatus,
  updateOwnUserProfile,
} from '../lib/firestoreService';
import {
  BASELINE_LEARNING_RESOURCES,
  EDUCATION_LEVEL_OPTIONS,
  NIGERIA_STATES,
  SUBJECT_OPTIONS,
} from '../data/seedData';
import { formatTimestamp, parseCsvList, validateHelpRequestInput } from '../utils/platformLogic';
import type {
  DirectMessage,
  ExaminationAttempt,
  HelpRequest,
  HelpRequestUrgency,
  MentorshipRequest,
  ResourceBookmark,
  TutoringBooking,
} from '../types';

type DashboardTab =
  | 'overview'
  | 'help-requests'
  | 'tutors'
  | 'bookings'
  | 'materials'
  | 'cbt'
  | 'results'
  | 'mentorship'
  | 'messages'
  | 'settings';

export function StudentDashboardPage() {
  const {
    authReady,
    firebaseUser,
    profile,
    notifications,
    unreadCount,
    refreshProfile,
    refreshNotifications,
    logout,
  } = useAuth();
  const { navigate } = useRouter();

  const [tab, setTab] = useState<DashboardTab>('overview');
  const [loading, setLoading] = useState(true);

  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([]);
  const [bookings, setBookings] = useState<TutoringBooking[]>([]);
  const [attempts, setAttempts] = useState<ExaminationAttempt[]>([]);
  const [mentorshipReqs, setMentorshipReqs] = useState<MentorshipRequest[]>([]);
  const [bookmarks, setBookmarks] = useState<ResourceBookmark[]>([]);
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [resourceCount, setResourceCount] = useState(BASELINE_LEARNING_RESOURCES.length);

  // New Help Request Form
  const [showHelpForm, setShowHelpForm] = useState(false);
  const [hrSubject, setHrSubject] = useState('Mathematics');
  const [hrTopic, setHrTopic] = useState('');
  const [hrLevel, setHrLevel] = useState(EDUCATION_LEVEL_OPTIONS[1]);
  const [hrInstitution, setHrInstitution] = useState('');
  const [hrDescription, setHrDescription] = useState('');
  const [hrMethod, setHrMethod] = useState('One-on-One Online Session');
  const [hrUrgency, setHrUrgency] = useState<HelpRequestUrgency>('Medium');
  const [hrDate, setHrDate] = useState('');
  const [hrMaterial, setHrMaterial] = useState('');
  const [hrBusy, setHrBusy] = useState(false);
  const [hrFeedback, setHrFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Messaging state
  const [msgRecipientId, setMsgRecipientId] = useState('');
  const [msgRecipientName, setMsgRecipientName] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgBusy, setMsgBusy] = useState(false);

  // Profile Settings form
  const [pfName, setPfName] = useState('');
  const [pfPhone, setPfPhone] = useState('');
  const [pfCountry, setPfCountry] = useState('Nigeria');
  const [pfState, setPfState] = useState('Niger');
  const [pfInstitution, setPfInstitution] = useState('');
  const [pfLevel, setPfLevel] = useState('');
  const [pfDepartment, setPfDepartment] = useState('');
  const [pfInterests, setPfInterests] = useState('');
  const [pfFeedback, setPfFeedback] = useState<string | null>(null);
  const [pfBusy, setPfBusy] = useState(false);

  const loadDashboardData = async () => {
    if (!firebaseUser?.emailVerified) return;
    setLoading(true);
    try {
      const [hrs, bks, atts, mreqs, bms, msgs, remoteRes] = await Promise.all([
        listStudentHelpRequests(firebaseUser.uid).catch(() => []),
        listStudentBookings(firebaseUser.uid).catch(() => []),
        listUserExamAttempts(firebaseUser.uid).catch(() => []),
        listStudentMentorshipRequests(firebaseUser.uid).catch(() => []),
        listUserBookmarks(firebaseUser.uid).catch(() => []),
        listUserMessages(firebaseUser.uid).catch(() => []),
        listPublishedResources().catch(() => []),
      ]);
      setHelpRequests(hrs);
      setBookings(bks);
      setAttempts(atts);
      setMentorshipReqs(mreqs);
      setBookmarks(bms);
      setMessages(msgs);
      const totalRes = new Set([
        ...BASELINE_LEARNING_RESOURCES.map((r) => r.id),
        ...remoteRes.map((r) => r.id),
      ]).size;
      setResourceCount(totalRes);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile) {
      setPfName(profile.fullName);
      setPfPhone(profile.phone);
      setPfCountry(profile.country || 'Nigeria');
      setPfState(profile.state || 'Niger');
      setPfInstitution(profile.institution);
      setPfLevel(profile.educationLevel || EDUCATION_LEVEL_OPTIONS[1]);
      setPfDepartment(profile.department);
      setPfInterests((profile.academicInterests || []).join(', '));
      setHrInstitution((v) => v || profile.institution);
    }
  }, [profile]);

  useEffect(() => {
    if (authReady && firebaseUser?.emailVerified) {
      loadDashboardData();
    } else if (authReady) {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, firebaseUser?.uid]);

  if (!authReady) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="h-40 bg-white border border-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!firebaseUser?.emailVerified) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h1 className="text-2xl font-bold text-[#0B1F3A]">Student Dashboard</h1>
          <p className="mt-3 text-sm text-slate-600">
            Please log in with a verified account to submit academic help requests, track tutoring
            bookings, and view your CBT performance.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="px-5 py-2.5 border border-slate-300 text-[#0B1F3A] text-sm font-semibold rounded-lg"
            >
              Sign Up
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSubmitHelpRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setHrFeedback(null);
    const err = validateHelpRequestInput({
      subject: hrSubject,
      topic: hrTopic,
      educationLevel: hrLevel,
      description: hrDescription,
    });
    if (err) {
      setHrFeedback({ type: 'err', msg: err });
      return;
    }

    setHrBusy(true);
    try {
      await createHelpRequest({
        studentId: firebaseUser.uid,
        studentName: profile.fullName,
        subject: hrSubject,
        topic: hrTopic.trim(),
        educationLevel: hrLevel,
        institution: hrInstitution.trim(),
        description: hrDescription.trim(),
        preferredMethod: hrMethod,
        urgency: hrUrgency,
        preferredDate: hrDate,
        supportingMaterialNote: hrMaterial.trim(),
      });
      await createNotification({
        userId: firebaseUser.uid,
        title: 'Academic Help Request Submitted',
        message: `Your request on "${hrSubject}: ${hrTopic}" has been received and queued for review.`,
        category: 'Help Request',
        linkPath: '/dashboard',
      });
      setHrTopic('');
      setHrDescription('');
      setHrMaterial('');
      setShowHelpForm(false);
      setHrFeedback({
        type: 'ok',
        msg: 'Academic help request submitted! An administrator will review and match a tutor.',
      });
      await loadDashboardData();
      await refreshNotifications();
    } catch {
      setHrFeedback({ type: 'err', msg: 'Failed to submit request. Please try again.' });
    } finally {
      setHrBusy(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !msgRecipientId || !msgBody.trim()) return;
    setMsgBusy(true);
    try {
      await sendDirectMessage({
        senderId: firebaseUser.uid,
        senderName: profile.fullName,
        recipientId: msgRecipientId,
        recipientName: msgRecipientName || 'Tutor / Mentor',
        contextType: 'Academic Support',
        contextId: '',
        body: msgBody.trim(),
      });
      setMsgBody('');
      await loadDashboardData();
    } finally {
      setMsgBusy(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setPfBusy(true);
    setPfFeedback(null);
    try {
      await updateOwnUserProfile(firebaseUser.uid, {
        fullName: pfName.trim(),
        phone: pfPhone.trim(),
        country: pfCountry.trim(),
        state: pfState,
        institution: pfInstitution.trim(),
        educationLevel: pfLevel,
        department: pfDepartment.trim(),
        academicInterests: parseCsvList(pfInterests, 12),
      });
      await refreshProfile();
      setPfFeedback('Your profile settings have been saved.');
    } catch {
      setPfFeedback('Could not update profile right now.');
    } finally {
      setPfBusy(false);
    }
  };

  const pendingHelpCount = helpRequests.filter(
    (h) => !['Completed', 'Cancelled'].includes(h.status)
  ).length;
  const upcomingBookingsCount = bookings.filter(
    (b) => b.status === 'Pending' || b.status === 'Confirmed'
  ).length;
  const completedSessionsCount = bookings.filter((b) => b.status === 'Completed').length;
  const averageScore =
    attempts.length > 0
      ? `${Math.round(
          attempts.reduce((acc, a) => acc + a.scorePercent, 0) / attempts.length
        )}%`
      : 'No attempts';

  // Unique tutors from bookings and assigned help requests
  const connectedTutors = Array.from(
    new Map(
      [
        ...bookings.map((b) => [b.tutorId, { id: b.tutorId, name: b.tutorName, subject: b.subject }] as const),
        ...helpRequests
          .filter((h) => h.assignedTutorId)
          .map((h) => [h.assignedTutorId, { id: h.assignedTutorId, name: h.assignedTutorName, subject: h.subject }] as const),
      ]
    ).values()
  );

  const navItems: { id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'help-requests', label: 'My Help Requests', icon: HelpCircle },
    { id: 'tutors', label: 'My Tutors', icon: UserCheck },
    { id: 'bookings', label: 'My Bookings', icon: Calendar },
    { id: 'materials', label: 'Learning Materials', icon: BookOpen },
    { id: 'cbt', label: 'CBT Practice', icon: FileCheck2 },
    { id: 'results', label: 'My Results', icon: FileCheck2 },
    { id: 'mentorship', label: 'Mentorship', icon: Compass },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'settings', label: 'Profile Settings', icon: Settings },
  ];

  return (
    <div className="bg-[#F8FAFC] min-h-[calc(100vh-4rem)] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Banner */}
        <div className="bg-[#0B1F3A] text-white rounded-xl p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E5B84B]">
              Student Workspace · {profile?.educationLevel || 'Scholar'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold mt-1">
              Welcome back, {profile?.fullName || 'Scholar'}!
            </h1>
            <p className="mt-2 text-sm text-slate-300 max-w-2xl">
              Every consistent study session moves you forward. Request support whenever a topic
              feels unclear—everyone is a scholar, and no one should be left behind.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setTab('help-requests');
                setShowHelpForm(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#E5B84B] text-[#0B1F3A] text-sm font-bold rounded-lg hover:bg-[#d6a93d]"
            >
              <Plus className="w-4 h-4" />
              <span>Request Academic Help</span>
            </button>
            <button
              type="button"
              onClick={() => void logout().then(() => navigate('/'))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 border border-slate-500 text-white text-xs font-semibold rounded-lg hover:bg-[#15345C]"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <nav
              aria-label="Student Dashboard Navigation"
              className="bg-white border border-slate-200 rounded-xl p-2 space-y-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'cbt') {
                        navigate('/cbt');
                      } else {
                        setTab(item.id);
                      }
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-[#0B1F3A] text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {(profile?.role === 'tutor' || profile?.role === 'mentor') && (
              <button
                type="button"
                onClick={() => navigate('/tutor-dashboard')}
                className="mt-4 w-full py-2.5 px-4 border border-[#0B1F3A] text-[#0B1F3A] bg-white text-xs font-semibold rounded-lg hover:bg-slate-50"
              >
                Switch to Tutor / Mentor Workspace
              </button>
            )}
          </aside>

          {/* Main Viewport */}
          <main className="lg:col-span-9 space-y-6">
            {tab === 'overview' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Pending Help Requests</p>
                    <p className="mt-2 text-2xl font-bold font-mono-tabular text-[#0B1F3A]">
                      {pendingHelpCount}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Upcoming Tutoring Sessions</p>
                    <p className="mt-2 text-2xl font-bold font-mono-tabular text-[#0B1F3A]">
                      {upcomingBookingsCount}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Completed Sessions</p>
                    <p className="mt-2 text-2xl font-bold font-mono-tabular text-[#0B1F3A]">
                      {completedSessionsCount}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Available Learning Resources</p>
                    <p className="mt-2 text-2xl font-bold font-mono-tabular text-[#0B1F3A]">
                      {resourceCount}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">CBT Attempts</p>
                    <p className="mt-2 text-2xl font-bold font-mono-tabular text-[#0B1F3A]">
                      {attempts.length}
                    </p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <p className="text-xs text-slate-500">Learning Progress (Avg CBT)</p>
                    <p className="mt-2 text-2xl font-bold font-mono-tabular text-[#9A6F04]">
                      {averageScore}
                    </p>
                  </div>
                </div>

                {/* Notifications & Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white border border-slate-200 rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-base font-bold text-[#0B1F3A] flex items-center gap-2">
                        <Bell className="w-4 h-4 text-[#9A6F04]" />
                        <span>Notifications ({unreadCount} unread)</span>
                      </h2>
                    </div>
                    {notifications.length === 0 ? (
                      <p className="text-sm text-slate-500">No notifications yet.</p>
                    ) : (
                      <div className="space-y-3 max-h-72 overflow-y-auto">
                        {notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-3.5 rounded-lg border text-sm ${
                              n.isRead
                                ? 'bg-[#F8FAFC] border-slate-200 text-slate-600'
                                : 'bg-amber-50/40 border-amber-200 text-[#0B1F3A]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold">{n.title}</p>
                              {!n.isRead && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void markNotificationRead(n.id).then(refreshNotifications)
                                  }
                                  className="text-xs font-semibold text-[#9A6F04] hover:underline shrink-0"
                                >
                                  Mark read
                                </button>
                              )}
                            </div>
                            <p className="mt-1 text-xs">{n.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6">
                    <h2 className="text-base font-bold text-[#0B1F3A] mb-4">Recent Activity</h2>
                    {loading ? (
                      <p className="text-sm text-slate-500">Loading your records...</p>
                    ) : helpRequests.length === 0 && attempts.length === 0 && bookings.length === 0 ? (
                      <div className="text-sm text-slate-600 space-y-3">
                        <p>No recorded sessions, help requests, or CBT attempts yet.</p>
                        <button
                          type="button"
                          onClick={() => {
                            setTab('help-requests');
                            setShowHelpForm(true);
                          }}
                          className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                        >
                          Submit Your First Help Request
                        </button>
                      </div>
                    ) : (
                      <ul className="space-y-3 text-sm">
                        {helpRequests.slice(0, 3).map((h) => (
                          <li
                            key={h.id}
                            className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-between gap-2"
                          >
                            <span className="truncate">
                              Help Request: {h.subject} — {h.topic}
                            </span>
                            <span className="text-xs font-semibold text-[#9A6F04] shrink-0">
                              {h.status}
                            </span>
                          </li>
                        ))}
                        {attempts.slice(0, 3).map((a) => (
                          <li
                            key={a.id}
                            className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-between gap-2"
                          >
                            <span className="truncate">CBT: {a.examTitle}</span>
                            <span className="text-xs font-mono-tabular font-semibold text-[#0B1F3A] shrink-0">
                              {a.scorePercent}%
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </>
            )}

            {tab === 'help-requests' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-[#0B1F3A]">Academic Help Requests</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Submit challenging topics to be matched with an approved FFB tutor.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowHelpForm((s) => !s)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{showHelpForm ? 'Hide Form' : 'New Help Request'}</span>
                  </button>
                </div>

                {hrFeedback && (
                  <div
                    className={`mb-5 p-3.5 rounded-lg text-sm border ${
                      hrFeedback.type === 'err'
                        ? 'bg-red-50 border-red-200 text-red-800'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    }`}
                  >
                    {hrFeedback.msg}
                  </div>
                )}

                {showHelpForm && (
                  <form
                    onSubmit={handleSubmitHelpRequest}
                    className="mb-8 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Subject / Course
                        </label>
                        <select
                          value={hrSubject}
                          onChange={(e) => setHrSubject(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          {SUBJECT_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Topic / Area of Difficulty
                        </label>
                        <input
                          type="text"
                          value={hrTopic}
                          onChange={(e) => setHrTopic(e.target.value)}
                          placeholder="e.g., Integration by Substitution"
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Educational Level
                        </label>
                        <select
                          value={hrLevel}
                          onChange={(e) => setHrLevel(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          {EDUCATION_LEVEL_OPTIONS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Institution (Optional)
                        </label>
                        <input
                          type="text"
                          value={hrInstitution}
                          onChange={(e) => setHrInstitution(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Description of Challenge
                      </label>
                      <textarea
                        rows={3}
                        value={hrDescription}
                        onChange={(e) => setHrDescription(e.target.value)}
                        placeholder="Explain specifically what concept or problem set you are struggling with..."
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Preferred Learning Method
                        </label>
                        <select
                          value={hrMethod}
                          onChange={(e) => setHrMethod(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="One-on-One Online Session">One-on-One Online Session</option>
                          <option value="Written Worked Solutions">Written Worked Solutions</option>
                          <option value="Small Study Group">Small Study Group</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Urgency Level
                        </label>
                        <select
                          value={hrUrgency}
                          onChange={(e) => setHrUrgency(e.target.value as HelpRequestUrgency)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        >
                          <option value="Low">Low</option>
                          <option value="Medium">Medium</option>
                          <option value="High">High</option>
                          <option value="Urgent">Urgent</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Preferred Date (Optional)
                        </label>
                        <input
                          type="date"
                          value={hrDate}
                          onChange={(e) => setHrDate(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Supporting Material Reference / Link (Optional)
                      </label>
                      <input
                        type="text"
                        value={hrMaterial}
                        onChange={(e) => setHrMaterial(e.target.value)}
                        placeholder="Course handout title, textbook page, or shared document link"
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={hrBusy}
                      className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
                    >
                      {hrBusy ? 'Submitting...' : 'Submit Academic Help Request'}
                    </button>
                  </form>
                )}

                {helpRequests.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    You have not submitted any academic help requests yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {helpRequests.map((req) => (
                      <div
                        key={req.id}
                        className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-xs text-slate-500">
                            {req.subject} · {req.educationLevel} · Urgency: {req.urgency} ·{' '}
                            {formatTimestamp(req.createdAt)}
                          </p>
                          <h3 className="text-base font-semibold text-[#0B1F3A] mt-0.5">
                            {req.topic}
                          </h3>
                          <p className="text-sm text-slate-600 mt-1">{req.description}</p>
                          {req.assignedTutorName && (
                            <p className="text-xs text-[#0B1F3A] font-medium mt-2">
                              Assigned Tutor: {req.assignedTutorName}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                          <span className="text-xs font-semibold text-[#9A6F04]">
                            Status: {req.status}
                          </span>
                          {!['Completed', 'Cancelled'].includes(req.status) && (
                            <button
                              type="button"
                              onClick={() =>
                                void updateHelpRequestStatus(req.id, 'Cancelled').then(
                                  loadDashboardData
                                )
                              }
                              className="text-xs text-red-700 hover:underline font-medium"
                            >
                              Cancel Request
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'tutors' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-[#0B1F3A]">My Connected Tutors</h2>
                  <button
                    type="button"
                    onClick={() => navigate('/find-tutor')}
                    className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                  >
                    Browse Tutor Directory
                  </button>
                </div>
                {connectedTutors.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    No tutors assigned or booked yet. Request academic help or book a tutor from Find
                    a Tutor.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {connectedTutors.map((t) => (
                      <div key={t.id} className="p-4 rounded-xl border border-slate-200">
                        <h3 className="font-semibold text-[#0B1F3A]">{t.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">Subject: {t.subject}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setMsgRecipientId(t.id);
                            setMsgRecipientName(t.name);
                            setTab('messages');
                          }}
                          className="mt-3 text-xs font-semibold text-[#9A6F04] hover:underline"
                        >
                          Send Message
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'bookings' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-[#0B1F3A]">My Tutoring Bookings</h2>
                  <button
                    type="button"
                    onClick={() => navigate('/find-tutor')}
                    className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                  >
                    Book New Session
                  </button>
                </div>
                {bookings.length === 0 ? (
                  <p className="text-sm text-slate-600">No tutoring bookings yet.</p>
                ) : (
                  <div className="space-y-3">
                    {bookings.map((b) => (
                      <div
                        key={b.id}
                        className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div>
                          <p className="text-xs text-slate-500">
                            {b.subject} · {b.sessionDate} at {b.sessionTime} · {b.sessionType}
                          </p>
                          <h3 className="font-semibold text-[#0B1F3A] mt-0.5">
                            Tutor: {b.tutorName}
                          </h3>
                          {b.notes && <p className="text-xs text-slate-600 mt-1">{b.notes}</p>}
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-semibold text-[#9A6F04]">{b.status}</span>
                          {(b.status === 'Pending' || b.status === 'Confirmed') && (
                            <button
                              type="button"
                              onClick={() =>
                                void updateBookingStatus(b.id, 'Cancelled').then(loadDashboardData)
                              }
                              className="text-xs text-red-700 hover:underline font-medium"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'materials' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-[#0B1F3A]">
                    Saved &amp; Recent Learning Materials
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate('/resources')}
                    className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                  >
                    Open Resource Library
                  </button>
                </div>
                {bookmarks.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    Open or bookmark study guides in the Learning Resources library to see them here.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {bookmarks.map((bm) => (
                      <li
                        key={bm.id}
                        className="p-4 rounded-xl border border-slate-200 flex items-center justify-between"
                      >
                        <div>
                          <p className="font-semibold text-sm text-[#0B1F3A]">{bm.resourceTitle}</p>
                          <p className="text-xs text-slate-500">
                            {bm.isFavorite ? 'Saved Favourite' : 'Recently Viewed'} ·{' '}
                            {formatTimestamp(bm.lastAccessedAt)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate('/resources')}
                          className="text-xs font-semibold text-[#9A6F04] hover:underline"
                        >
                          Open Library
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {tab === 'results' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-[#0B1F3A]">My CBT Results</h2>
                  <button
                    type="button"
                    onClick={() => navigate('/cbt')}
                    className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                  >
                    Take Practice Exam
                  </button>
                </div>
                {attempts.length === 0 ? (
                  <p className="text-sm text-slate-600">No CBT examination attempts recorded yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                          <th className="py-2 pr-4">Exam</th>
                          <th className="py-2 pr-4">Subject</th>
                          <th className="py-2 pr-4 text-right">Score</th>
                          <th className="py-2 pr-4">Outcome</th>
                          <th className="py-2">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {attempts.map((a) => (
                          <tr key={a.id}>
                            <td className="py-3 pr-4 font-medium text-[#0B1F3A]">{a.examTitle}</td>
                            <td className="py-3 pr-4 text-slate-600">{a.subject}</td>
                            <td className="py-3 pr-4 text-right font-mono-tabular font-semibold">
                              {a.scorePercent}%
                            </td>
                            <td className="py-3 pr-4 text-xs font-semibold">
                              {a.passed ? 'Passed' : 'Needs Review'}
                            </td>
                            <td className="py-3 text-xs text-slate-500">
                              {formatTimestamp(a.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {tab === 'mentorship' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-[#0B1F3A]">My Mentorship Requests</h2>
                  <button
                    type="button"
                    onClick={() => navigate('/mentorship')}
                    className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                  >
                    Find a Mentor
                  </button>
                </div>
                {mentorshipReqs.length === 0 ? (
                  <p className="text-sm text-slate-600">You have not submitted any mentorship requests yet.</p>
                ) : (
                  <div className="space-y-3">
                    {mentorshipReqs.map((mr) => (
                      <div key={mr.id} className="p-4 rounded-xl border border-slate-200">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-[#0B1F3A]">Mentor: {mr.mentorName}</h3>
                          <span className="text-xs font-semibold text-[#9A6F04]">{mr.status}</span>
                        </div>
                        <p className="text-sm text-slate-600 mt-1">{mr.goals}</p>
                        {mr.mentorResponse && (
                          <p className="mt-2 text-xs text-slate-700 bg-[#F8FAFC] p-2.5 rounded-lg border border-slate-200">
                            Mentor Response: {mr.mentorResponse}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'messages' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-xl font-bold text-[#0B1F3A] mb-2">Secure Academic Messaging</h2>
                <p className="text-xs text-slate-500 mb-6">
                  Communicate directly with your assigned tutors or mentors without exposing
                  personal email addresses or phone numbers.
                </p>

                {connectedTutors.length > 0 && (
                  <form onSubmit={handleSendMessage} className="mb-6 p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Recipient
                      </label>
                      <select
                        value={msgRecipientId}
                        onChange={(e) => {
                          const found = connectedTutors.find((t) => t.id === e.target.value);
                          setMsgRecipientId(e.target.value);
                          setMsgRecipientName(found?.name || '');
                        }}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        required
                      >
                        <option value="">Select connected tutor...</option>
                        {connectedTutors.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.subject})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={msgBody}
                        onChange={(e) => setMsgBody(e.target.value)}
                        placeholder="Write a message about your session or topic..."
                        className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                        required
                      />
                      <button
                        type="submit"
                        disabled={msgBusy}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
                      >
                        <Send className="w-4 h-4" />
                        <span>Send</span>
                      </button>
                    </div>
                  </form>
                )}

                {messages.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    No messages yet. Messages with connected tutors or mentors will appear here.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {messages.map((m) => (
                      <div key={m.id} className="p-4 rounded-xl border border-slate-200">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>
                            From <strong>{m.senderName}</strong> to <strong>{m.recipientName}</strong>
                          </span>
                          <div className="flex items-center gap-3">
                            <span>{formatTimestamp(m.createdAt)}</span>
                            {!m.isRead && m.recipientId === firebaseUser.uid && (
                              <button
                                type="button"
                                onClick={() => void markMessageRead(m.id).then(loadDashboardData)}
                                className="text-[#9A6F04] font-semibold hover:underline"
                              >
                                Mark read
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="mt-2 text-sm text-slate-800">{m.body}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'settings' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-xl font-bold text-[#0B1F3A] mb-6">Profile Settings</h2>

                {pfFeedback && (
                  <div className="mb-4 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
                    {pfFeedback}
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                      <input
                        type="text"
                        value={pfName}
                        onChange={(e) => setPfName(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Phone (Optional)
                      </label>
                      <input
                        type="tel"
                        value={pfPhone}
                        onChange={(e) => setPfPhone(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Country</label>
                      <input
                        type="text"
                        value={pfCountry}
                        onChange={(e) => setPfCountry(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">State</label>
                      <select
                        value={pfState}
                        onChange={(e) => setPfState(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                      >
                        {NIGERIA_STATES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Educational Institution
                      </label>
                      <input
                        type="text"
                        value={pfInstitution}
                        onChange={(e) => setPfInstitution(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        Educational Level
                      </label>
                      <select
                        value={pfLevel}
                        onChange={(e) => setPfLevel(e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                      >
                        {EDUCATION_LEVEL_OPTIONS.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Department / Course of Study
                    </label>
                    <input
                      type="text"
                      value={pfDepartment}
                      onChange={(e) => setPfDepartment(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Areas of Academic Interest (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={pfInterests}
                      onChange={(e) => setPfInterests(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={pfBusy}
                    className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
                  >
                    {pfBusy ? 'Saving...' : 'Save Profile Changes'}
                  </button>
                </form>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
