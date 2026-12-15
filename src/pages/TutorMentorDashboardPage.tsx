import React, { useEffect, useState } from 'react';
import { Calendar, Check, Clock, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import {
  createTutorAvailabilitySlot,
  deleteTutorAvailabilitySlot,
  listMentorIncomingRequests,
  listTutorAssignedHelpRequests,
  listTutorAvailability,
  listTutorBookings,
  listUserMessages,
  sendDirectMessage,
  updateBookingStatus,
  updateHelpRequestStatus,
  updateMentorshipRequest,
} from '../lib/firestoreService';
import type {
  DirectMessage,
  HelpRequest,
  MentorshipRequest,
  TutorAvailabilitySlot,
  TutoringBooking,
} from '../types';

export function TutorMentorDashboardPage() {
  const { authReady, firebaseUser, profile, isAdmin } = useAuth();
  const { navigate } = useRouter();

  const [bookings, setBookings] = useState<TutoringBooking[]>([]);
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([]);
  const [availability, setAvailability] = useState<TutorAvailabilitySlot[]>([]);
  const [mentorshipRequests, setMentorshipRequests] = useState<MentorshipRequest[]>([]);
  const [messages, setMessages] = useState<DirectMessage[]>([]);

  const [dayOfWeek, setDayOfWeek] = useState('Monday');
  const [startTime, setStartTime] = useState('16:00');
  const [endTime, setEndTime] = useState('18:00');
  const [sessionFormat, setSessionFormat] = useState('Online 1-on-1');
  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [msgText, setMsgText] = useState('');
  const [msgRecipientId, setMsgRecipientId] = useState('');
  const [msgRecipientName, setMsgRecipientName] = useState('');

  const isEducator =
    isAdmin || profile?.role === 'tutor' || profile?.role === 'mentor';

  const loadWorkspace = async () => {
    if (!firebaseUser?.emailVerified) return;
    const [bks, hrs, slots, mrs, msgs] = await Promise.all([
      listTutorBookings(firebaseUser.uid).catch(() => []),
      listTutorAssignedHelpRequests(firebaseUser.uid).catch(() => []),
      listTutorAvailability(firebaseUser.uid).catch(() => []),
      listMentorIncomingRequests(firebaseUser.uid).catch(() => []),
      listUserMessages(firebaseUser.uid).catch(() => []),
    ]);
    setBookings(bks);
    setHelpRequests(hrs);
    setAvailability(slots);
    setMentorshipRequests(mrs);
    setMessages(msgs);
  };

  useEffect(() => {
    if (authReady && firebaseUser?.emailVerified && isEducator) {
      loadWorkspace();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, firebaseUser?.uid, isEducator]);

  if (!authReady) return null;

  if (!firebaseUser?.emailVerified || !isEducator) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <h1 className="text-2xl font-bold text-[#0B1F3A]">Tutor &amp; Mentor Workspace</h1>
          <p className="mt-3 text-sm text-slate-600">
            This workspace is reserved for verified FFB Tutors and Mentors. Submit an application
            or switch back to your Student Dashboard.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/become-tutor')}
              className="px-4 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
            >
              Apply as Tutor
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 border border-slate-300 text-sm font-semibold rounded-lg"
            >
              Student Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    await createTutorAvailabilitySlot({
      tutorId: firebaseUser.uid,
      dayOfWeek,
      startTime,
      endTime,
      sessionFormat,
      isActive: true,
    });
    await loadWorkspace();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !msgRecipientId || !msgText.trim()) return;
    await sendDirectMessage({
      senderId: firebaseUser.uid,
      senderName: profile.fullName,
      recipientId: msgRecipientId,
      recipientName: msgRecipientName || 'Student',
      contextType: 'Tutoring',
      contextId: '',
      body: msgText.trim(),
    });
    setMsgText('');
    await loadWorkspace();
  };

  const connectedStudents = Array.from(
    new Map(
      [
        ...bookings.map((b) => [b.studentId, { id: b.studentId, name: b.studentName }] as const),
        ...helpRequests.map((h) => [h.studentId, { id: h.studentId, name: h.studentName }] as const),
      ]
    ).values()
  );

  return (
    <div className="bg-[#F8FAFC] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-[#0B1F3A] text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E5B84B]">
              Educator &amp; Mentor Portal · {profile?.role}
            </p>
            <h1 className="text-2xl font-bold mt-1">{profile?.fullName}</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/resources')}
              className="px-4 py-2 bg-[#E5B84B] text-[#0B1F3A] text-xs font-bold rounded-lg"
            >
              Upload Study Resource
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 border border-slate-500 text-white text-xs font-semibold rounded-lg"
            >
              Student View
            </button>
          </div>
        </div>

        {/* Tutoring Bookings */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#9A6F04]" />
            <span>1-on-1 Tutoring Bookings ({bookings.length})</span>
          </h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-slate-600">No tutoring session requests assigned yet.</p>
          ) : (
            <div className="space-y-3">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      {b.subject} · {b.sessionDate} at {b.sessionTime} ({b.sessionFormat})
                    </p>
                    <p className="font-semibold text-[#0B1F3A] mt-0.5">
                      Student: {b.studentName}
                    </p>
                    {b.notes && <p className="text-xs text-slate-600 mt-1">{b.notes}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#9A6F04] mr-2">{b.status}</span>
                    {b.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            void updateBookingStatus(b.id, 'Confirmed').then(loadWorkspace)
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-700 text-white text-xs font-semibold rounded-lg"
                        >
                          <Check className="w-3.5 h-3.5" /> Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void updateBookingStatus(b.id, 'Declined').then(loadWorkspace)
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-red-300 text-red-700 text-xs font-semibold rounded-lg"
                        >
                          <X className="w-3.5 h-3.5" /> Decline
                        </button>
                      </>
                    )}
                    {b.status === 'Confirmed' && (
                      <button
                        type="button"
                        onClick={() =>
                          void updateBookingStatus(b.id, 'Completed').then(loadWorkspace)
                        }
                        className="px-3 py-1.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Assigned Help Requests */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-4">
            Assigned Academic Help Requests ({helpRequests.length})
          </h2>
          {helpRequests.length === 0 ? (
            <p className="text-sm text-slate-600">No help requests assigned to you yet.</p>
          ) : (
            <div className="space-y-3">
              {helpRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      {req.subject} · {req.educationLevel} · Student: {req.studentName}
                    </p>
                    <p className="font-semibold text-[#0B1F3A]">{req.topic}</p>
                    <p className="text-sm text-slate-600 mt-1">{req.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-semibold text-[#9A6F04] mr-2">
                      {req.status}
                    </span>
                    {!['Completed', 'Cancelled'].includes(req.status) && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            void updateHelpRequestStatus(req.id, 'In Progress').then(loadWorkspace)
                          }
                          className="px-3 py-1.5 border border-slate-300 text-xs font-semibold rounded-lg"
                        >
                          Start Progress
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void updateHelpRequestStatus(req.id, 'Completed').then(loadWorkspace)
                          }
                          className="px-3 py-1.5 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                        >
                          Complete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Tutor Availability Manager */}
        {(profile?.role === 'tutor' || isAdmin) && (
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-lg font-bold text-[#0B1F3A] mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#9A6F04]" />
              <span>Manage Tutoring Availability</span>
            </h2>
            <form onSubmit={handleAddSlot} className="grid grid-cols-1 sm:grid-cols-5 gap-3 mb-6">
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(
                  (d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  )
                )}
              </select>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <input
                type="text"
                value={sessionFormat}
                onChange={(e) => setSessionFormat(e.target.value)}
                placeholder="Format"
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
              >
                <Plus className="w-4 h-4" /> Add Slot
              </button>
            </form>

            <div className="space-y-2">
              {availability.map((slot) => (
                <div
                  key={slot.id}
                  className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 flex items-center justify-between text-sm"
                >
                  <span>
                    <strong>{slot.dayOfWeek}</strong> · {slot.startTime} – {slot.endTime} (
                    {slot.sessionFormat})
                  </span>
                  <button
                    type="button"
                    aria-label="Delete availability slot"
                    onClick={() => void deleteTutorAvailabilitySlot(slot.id).then(loadWorkspace)}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded-md"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Mentorship Requests */}
        {mentorshipRequests.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-lg font-bold text-[#0B1F3A] mb-4">
              Mentorship Requests ({mentorshipRequests.length})
            </h2>
            <div className="space-y-4">
              {mentorshipRequests.map((mr) => (
                <div key={mr.id} className="p-4 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-[#0B1F3A]">
                      {mr.studentName} · {mr.educationLevel}
                    </p>
                    <span className="text-xs font-semibold text-[#9A6F04]">{mr.status}</span>
                  </div>
                  <p className="text-sm text-slate-600">{mr.goals}</p>
                  {mr.status === 'Pending' && (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={replyText[mr.id] || ''}
                        onChange={(e) =>
                          setReplyText((prev) => ({ ...prev, [mr.id]: e.target.value }))
                        }
                        placeholder="Write a brief response or schedule note..."
                        className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          void updateMentorshipRequest(
                            mr.id,
                            'Accepted',
                            replyText[mr.id] || 'Mentorship request accepted.'
                          ).then(loadWorkspace)
                        }
                        className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void updateMentorshipRequest(
                            mr.id,
                            'Declined',
                            replyText[mr.id] || 'Unavailable at this time.'
                          ).then(loadWorkspace)
                        }
                        className="px-4 py-2 border border-red-300 text-red-700 text-xs font-semibold rounded-lg"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Messages */}
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="text-lg font-bold text-[#0B1F3A] mb-4">Messages</h2>
          {connectedStudents.length > 0 && (
            <form onSubmit={handleSendMessage} className="flex flex-col sm:flex-row gap-3 mb-4">
              <select
                value={msgRecipientId}
                onChange={(e) => {
                  const found = connectedStudents.find((s) => s.id === e.target.value);
                  setMsgRecipientId(e.target.value);
                  setMsgRecipientName(found?.name || '');
                }}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
                required
              >
                <option value="">Select student...</option>
                {connectedStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="Write a message..."
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
              >
                Send
              </button>
            </form>
          )}
          <div className="space-y-2">
            {messages.length === 0 ? (
              <p className="text-sm text-slate-500">No messages yet.</p>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200 text-sm">
                  <p className="text-xs text-slate-500">
                    {m.senderName} → {m.recipientName}
                  </p>
                  <p className="mt-1 text-slate-800">{m.body}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
