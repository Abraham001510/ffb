import React, { useEffect, useState } from 'react';
import { Calendar, Search, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import {
  createNotification,
  createTutoringBooking,
  listApprovedTutors,
  listTutorAvailability,
} from '../lib/firestoreService';
import {
  EDUCATION_LEVEL_OPTIONS,
  SAMPLE_TUTOR_PLACEHOLDERS,
  SUBJECT_OPTIONS,
} from '../data/seedData';
import { canAcceptPaidBookings, filterTutors } from '../utils/platformLogic';
import type { TutorAvailabilitySlot, TutorProfile } from '../types';

export function FindTutorPage() {
  const { firebaseUser, profile, settings } = useAuth();
  const { navigate } = useRouter();

  const [tutors, setTutors] = useState<TutorProfile[]>(SAMPLE_TUTOR_PLACEHOLDERS);
  const [hasRealTutors, setHasRealTutors] = useState(false);
  const [loading, setLoading] = useState(true);

  const [queryText, setQueryText] = useState('');
  const [subject, setSubject] = useState('all');
  const [educationLevel, setEducationLevel] = useState('all');
  const [sessionFormat, setSessionFormat] = useState('all');

  const [selectedTutor, setSelectedTutor] = useState<TutorProfile | null>(null);
  const [tutorSlots, setTutorSlots] = useState<TutorAvailabilitySlot[]>([]);
  const [bookingTutor, setBookingTutor] = useState<TutorProfile | null>(null);

  const [bookSubject, setBookSubject] = useState('');
  const [bookDate, setBookDate] = useState('');
  const [bookTime, setBookTime] = useState('');
  const [bookFormat, setBookFormat] = useState('Online 1-on-1');
  const [bookType, setBookType] = useState<'free' | 'paid'>('free');
  const [bookNotes, setBookNotes] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    listApprovedTutors()
      .then((approved) => {
        if (!active) return;
        if (approved.length > 0) {
          setTutors(approved);
          setHasRealTutors(true);
        } else {
          setTutors(SAMPLE_TUTOR_PLACEHOLDERS);
          setHasRealTutors(false);
        }
      })
      .catch(() => {
        if (active) {
          setTutors(SAMPLE_TUTOR_PLACEHOLDERS);
          setHasRealTutors(false);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openProfile = async (tutor: TutorProfile) => {
    setSelectedTutor(tutor);
    if (!tutor.isSamplePlaceholder) {
      try {
        const slots = await listTutorAvailability(tutor.userId);
        setTutorSlots(slots.filter((s) => s.isActive));
      } catch {
        setTutorSlots([]);
      }
    } else {
      setTutorSlots([]);
    }
  };

  const openBooking = (tutor: TutorProfile) => {
    setBookingFeedback(null);
    if (!firebaseUser?.emailVerified) {
      navigate('/login');
      return;
    }
    setBookingTutor(tutor);
    setBookSubject(tutor.subjects[0] || 'Mathematics');
    setBookType('free');
    setBookDate('');
    setBookTime('4:00 PM');
    setBookFormat(tutor.sessionFormat || 'Online 1-on-1');
    setBookNotes('');
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTutor || !firebaseUser || !profile) return;

    if (bookingTutor.isSamplePlaceholder) {
      setBookingFeedback({
        type: 'err',
        msg: 'This is an illustrative sample placeholder. Please submit an Academic Help Request in your dashboard or apply to become a verified tutor.',
      });
      return;
    }

    if (bookType === 'paid' && !canAcceptPaidBookings(settings.paymentGatewayConfigured)) {
      setBookingFeedback({
        type: 'err',
        msg: 'Paid tutoring sessions are disabled until an administrator configures and verifies the payment gateway.',
      });
      return;
    }

    if (!bookDate || !bookTime) {
      setBookingFeedback({ type: 'err', msg: 'Please choose a preferred date and time.' });
      return;
    }

    setBookingBusy(true);
    setBookingFeedback(null);
    try {
      await createTutoringBooking({
        studentId: firebaseUser.uid,
        studentName: profile.fullName,
        tutorId: bookingTutor.userId,
        tutorName: bookingTutor.fullName,
        subject: bookSubject,
        sessionDate: bookDate,
        sessionTime: bookTime,
        sessionFormat: bookFormat,
        sessionType: bookType,
        notes: bookNotes.trim(),
      });
      await createNotification({
        userId: firebaseUser.uid,
        title: 'Tutoring Booking Submitted',
        message: `Your session request with ${bookingTutor.fullName} for ${bookSubject} (${bookDate}) is pending tutor confirmation.`,
        category: 'Booking',
        linkPath: '/dashboard',
      });
      setBookingFeedback({
        type: 'ok',
        msg: 'Booking request submitted! Track confirmation status in your Student Dashboard.',
      });
    } catch {
      setBookingFeedback({
        type: 'err',
        msg: 'Unable to submit booking right now. Please try again.',
      });
    } finally {
      setBookingBusy(false);
    }
  };

  const filtered = filterTutors(tutors, {
    query: queryText,
    subject,
    educationLevel,
    institution: 'all',
    sessionFormat,
  });

  return (
    <div className="bg-[#F8FAFC] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-2">
              Tutor Directory
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
              Find a Qualified Tutor
            </h1>
            <p className="mt-2 text-slate-600 max-w-2xl">
              {hasRealTutors
                ? 'Search verified FFB tutors by subject, academic level, and session format.'
                : 'No external tutors have been approved yet—sample placeholder cards are displayed below to preview the directory layout. Administrators can approve tutor applications in the Admin Console.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/become-tutor')}
            className="px-4 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C] whitespace-nowrap shrink-0"
          >
            Become a Tutor
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="tutor-search" className="block text-xs font-semibold text-slate-600 mb-1">
              Search Tutors
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                id="tutor-search"
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Name, subject, institution..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="tutor-subject" className="block text-xs font-semibold text-slate-600 mb-1">
              Subject or Course
            </label>
            <select
              id="tutor-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]"
            >
              <option value="all">All Subjects</option>
              {SUBJECT_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tutor-level" className="block text-xs font-semibold text-slate-600 mb-1">
              Educational Level
            </label>
            <select
              id="tutor-level"
              value={educationLevel}
              onChange={(e) => setEducationLevel(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]"
            >
              <option value="all">All Levels</option>
              {EDUCATION_LEVEL_OPTIONS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tutor-format" className="block text-xs font-semibold text-slate-600 mb-1">
              Session Format
            </label>
            <select
              id="tutor-format"
              value={sessionFormat}
              onChange={(e) => setSessionFormat(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]"
            >
              <option value="all">All Formats</option>
              <option value="Online">Online</option>
              <option value="1-on-1">1-on-1</option>
              <option value="Group">Small Group</option>
            </select>
          </div>
        </div>

        {/* Directory Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white border border-slate-200 rounded-xl p-6 h-64 animate-pulse"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <h2 className="text-lg font-semibold text-[#0B1F3A]">No matching tutors found</h2>
            <p className="mt-2 text-sm text-slate-600">
              Try clearing your filters or submit an Academic Help Request so administrators can
              match you with support.
            </p>
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setSubject('all');
                setEducationLevel('all');
                setSessionFormat('all');
              }}
              className="mt-4 px-4 py-2 bg-[#0B1F3A] text-white text-sm font-medium rounded-lg"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((tutor) => (
              <div
                key={tutor.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                      {tutor.photoUrl ? (
                        <img
                          src={tutor.photoUrl}
                          alt={tutor.fullName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-lg font-bold text-[#0B1F3A]">
                          {tutor.fullName.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-[#0B1F3A] truncate">
                        {tutor.fullName}
                      </h2>
                      <p className="text-xs text-slate-500 truncate">{tutor.qualifications}</p>
                      <p className="text-xs text-slate-500 truncate">{tutor.institution}</p>
                    </div>
                  </div>

                  <p className="text-xs font-medium text-[#9A6F04] mb-2">
                    {tutor.subjects.join(' · ')}
                  </p>
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {tutor.bio}
                  </p>

                  <div className="mt-4 text-xs text-slate-500 space-y-1">
                    <p>Levels: {tutor.educationLevels.join(', ')}</p>
                    <p>Availability: {tutor.availabilitySummary}</p>
                    <p>
                      Session Type:{' '}
                      {tutor.isPaid && settings.paymentGatewayConfigured
                        ? 'Paid Tutoring'
                        : 'Free Community Support'}
                    </p>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openProfile(tutor)}
                    className="flex-1 py-2 px-3 border border-slate-300 text-[#0B1F3A] text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    View Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => openBooking(tutor)}
                    className="flex-1 py-2 px-3 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg hover:bg-[#13325C] transition-colors"
                  >
                    Request Tutoring
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tutor Profile Modal */}
      {selectedTutor && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Profile for ${selectedTutor.fullName}`}
        >
          <div className="bg-white rounded-xl max-w-xl w-full p-6 border border-slate-200 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#0B1F3A]">{selectedTutor.fullName}</h2>
                <p className="text-sm text-slate-600 mt-0.5">
                  {selectedTutor.qualifications} · {selectedTutor.institution}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTutor(null)}
                aria-label="Close profile dialog"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-slate-700">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Biography
                </h3>
                <p className="leading-relaxed">{selectedTutor.bio}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Subjects &amp; Courses
                </h3>
                <p>{selectedTutor.subjects.join(' · ')}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Experience &amp; Format
                </h3>
                <p>
                  {selectedTutor.experience} · {selectedTutor.sessionFormat}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                  Published Availability
                </h3>
                {tutorSlots.length > 0 ? (
                  <ul className="space-y-1">
                    {tutorSlots.map((slot) => (
                      <li key={slot.id} className="text-xs text-slate-700">
                        {slot.dayOfWeek}: {slot.startTime} – {slot.endTime} ({slot.sessionFormat})
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-500">{selectedTutor.availabilitySummary}</p>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedTutor(null)}
                className="px-4 py-2 border border-slate-300 text-sm font-medium rounded-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const t = selectedTutor;
                  setSelectedTutor(null);
                  openBooking(t);
                }}
                className="px-4 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
              >
                Request Tutoring
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {bookingTutor && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Request Tutoring with ${bookingTutor.fullName}`}
        >
          <div className="bg-white rounded-xl max-w-lg w-full p-6 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#0B1F3A]">
                  Book 1-on-1 Tutoring
                </h2>
                <p className="text-xs text-slate-500">Tutor: {bookingTutor.fullName}</p>
              </div>
              <button
                type="button"
                onClick={() => setBookingTutor(null)}
                aria-label="Close booking dialog"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingFeedback && (
              <div
                role={bookingFeedback.type === 'err' ? 'alert' : 'status'}
                className={`mb-4 p-3.5 rounded-lg text-sm border ${
                  bookingFeedback.type === 'err'
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                {bookingFeedback.msg}
              </div>
            )}

            <form onSubmit={handleBookSubmit} className="space-y-4">
              <div>
                <label htmlFor="book-subject" className="block text-sm font-medium text-slate-700 mb-1">
                  Subject
                </label>
                <input
                  id="book-subject"
                  type="text"
                  value={bookSubject}
                  onChange={(e) => setBookSubject(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="book-date" className="block text-sm font-medium text-slate-700 mb-1">
                    Preferred Date
                  </label>
                  <input
                    id="book-date"
                    type="date"
                    value={bookDate}
                    onChange={(e) => setBookDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="book-time" className="block text-sm font-medium text-slate-700 mb-1">
                    Preferred Time
                  </label>
                  <select
                    id="book-time"
                    value={bookTime}
                    onChange={(e) => setBookTime(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                  >
                    <option value="9:00 AM">9:00 AM WAT</option>
                    <option value="11:00 AM">11:00 AM WAT</option>
                    <option value="2:00 PM">2:00 PM WAT</option>
                    <option value="4:00 PM">4:00 PM WAT</option>
                    <option value="6:00 PM">6:00 PM WAT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Session Tier
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setBookType('free')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border text-left ${
                      bookType === 'free'
                        ? 'border-[#0B1F3A] bg-[#0B1F3A]/5 text-[#0B1F3A]'
                        : 'border-slate-300 text-slate-600'
                    }`}
                  >
                    Free Support Session
                  </button>
                  <button
                    type="button"
                    disabled={!canAcceptPaidBookings(settings.paymentGatewayConfigured)}
                    onClick={() => setBookType('paid')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border text-left ${
                      canAcceptPaidBookings(settings.paymentGatewayConfigured)
                        ? bookType === 'paid'
                          ? 'border-[#0B1F3A] bg-[#0B1F3A]/5 text-[#0B1F3A]'
                          : 'border-slate-300 text-slate-600'
                        : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    Paid Session {settings.paymentGatewayConfigured ? '' : '(Inactive)'}
                  </button>
                </div>
                {!settings.paymentGatewayConfigured && (
                  <p className="mt-1.5 text-xs text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#9A6F04]" />
                    <span>
                      Paid sessions remain disabled until the administrator verifies the payment
                      gateway.
                    </span>
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="book-notes" className="block text-sm font-medium text-slate-700 mb-1">
                  Topics to Cover
                </label>
                <textarea
                  id="book-notes"
                  rows={3}
                  value={bookNotes}
                  onChange={(e) => setBookNotes(e.target.value)}
                  placeholder="Briefly state the topic or past question set you want to review..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBookingTutor(null)}
                  className="px-4 py-2 border border-slate-300 text-sm font-medium rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingBusy}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{bookingBusy ? 'Submitting...' : 'Submit Booking Request'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
