import React, { useEffect, useState } from 'react';
import { Compass, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import {
  createMentorshipRequest,
  createNotification,
  listApprovedMentors,
} from '../lib/firestoreService';
import {
  EDUCATION_LEVEL_OPTIONS,
  SAMPLE_MENTOR_PLACEHOLDERS,
} from '../data/seedData';
import type { MentorProfile } from '../types';

export function MentorshipPage() {
  const { firebaseUser, profile } = useAuth();
  const { navigate } = useRouter();

  const [mentors, setMentors] = useState<MentorProfile[]>(SAMPLE_MENTOR_PLACEHOLDERS);
  const [hasRealMentors, setHasRealMentors] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<MentorProfile | null>(null);
  const [requestMentor, setRequestMentor] = useState<MentorProfile | null>(null);

  const [goals, setGoals] = useState('');
  const [eduLevel, setEduLevel] = useState(EDUCATION_LEVEL_OPTIONS[1]);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  useEffect(() => {
    listApprovedMentors()
      .then((list) => {
        if (list.length > 0) {
          setMentors(list);
          setHasRealMentors(true);
        } else {
          setMentors(SAMPLE_MENTOR_PLACEHOLDERS);
          setHasRealMentors(false);
        }
      })
      .catch(() => {
        setMentors(SAMPLE_MENTOR_PLACEHOLDERS);
        setHasRealMentors(false);
      });
  }, []);

  const openRequest = (mentor: MentorProfile) => {
    setFeedback(null);
    if (!firebaseUser?.emailVerified) {
      navigate('/login');
      return;
    }
    setRequestMentor(mentor);
    setGoals('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestMentor || !firebaseUser || !profile) return;

    if (requestMentor.isSamplePlaceholder) {
      setFeedback({
        type: 'err',
        msg: 'This is a sample placeholder mentor profile. Approved real mentors will appear once verified by FFB administration.',
      });
      return;
    }
    if (goals.trim().length < 10) {
      setFeedback({
        type: 'err',
        msg: 'Please describe your academic or personal development goals (at least 10 characters).',
      });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      await createMentorshipRequest({
        studentId: firebaseUser.uid,
        studentName: profile.fullName,
        mentorId: requestMentor.userId,
        mentorName: requestMentor.fullName,
        goals: goals.trim(),
        educationLevel: eduLevel,
      });
      await createNotification({
        userId: firebaseUser.uid,
        title: 'Mentorship Request Submitted',
        message: `Your mentorship request to ${requestMentor.fullName} has been submitted.`,
        category: 'Mentorship',
        linkPath: '/dashboard',
      });
      setFeedback({
        type: 'ok',
        msg: 'Mentorship request sent! Track its status in your Student Dashboard.',
      });
    } catch {
      setFeedback({ type: 'err', msg: 'Could not submit mentorship request right now.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-2">
              Mentorship Programme
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
              Connect With Experienced Mentors
            </h1>
            <p className="mt-2 text-slate-600 max-w-2xl">
              {hasRealMentors
                ? 'Receive long-term guidance on academic focus, career pathways, and personal development.'
                : 'Sample mentor placeholder shown below until external mentor applications are approved by administration.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/become-mentor')}
            className="px-4 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C] whitespace-nowrap shrink-0"
          >
            Become a Mentor
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mentors.map((mentor) => (
            <div
              key={mentor.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                    {mentor.photoUrl ? (
                      <img
                        src={mentor.photoUrl}
                        alt={mentor.fullName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-lg font-bold text-[#0B1F3A]">
                        {mentor.fullName.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-[#0B1F3A] truncate">
                      {mentor.fullName}
                    </h2>
                    <p className="text-xs text-slate-500 truncate">
                      {mentor.professionalBackground}
                    </p>
                  </div>
                </div>

                <p className="text-xs font-medium text-[#9A6F04] mb-2">
                  {mentor.expertise.join(' · ')}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                  {mentor.bio}
                </p>
                <p className="mt-3 text-xs text-slate-500">Availability: {mentor.availability}</p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedMentor(mentor)}
                  className="flex-1 py-2 px-3 border border-slate-300 text-[#0B1F3A] text-xs font-semibold rounded-lg hover:bg-slate-50"
                >
                  View Profile
                </button>
                <button
                  type="button"
                  onClick={() => openRequest(mentor)}
                  className="flex-1 py-2 px-3 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg hover:bg-[#13325C]"
                >
                  Request Mentorship
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mentor Profile Modal */}
      {selectedMentor && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selectedMentor.fullName}
        >
          <div className="bg-white rounded-xl max-w-lg w-full p-6 border border-slate-200">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="text-xl font-bold text-[#0B1F3A]">{selectedMentor.fullName}</h2>
                <p className="text-xs text-slate-500">{selectedMentor.professionalBackground}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMentor(null)}
                aria-label="Close mentor profile"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4 text-sm text-slate-700">
              <p className="leading-relaxed">{selectedMentor.bio}</p>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
                  Areas of Expertise
                </p>
                <p>{selectedMentor.expertise.join(' · ')}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase mb-1">
                  Mentorship Interests
                </p>
                <p>{selectedMentor.mentorshipInterests.join(' · ')}</p>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedMentor(null)}
                className="px-4 py-2 border border-slate-300 text-sm rounded-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const m = selectedMentor;
                  setSelectedMentor(null);
                  openRequest(m);
                }}
                className="px-4 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg"
              >
                Request Mentorship
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mentorship Request Modal */}
      {requestMentor && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Submit Mentorship Request"
        >
          <div className="bg-white rounded-xl max-w-lg w-full p-6 border border-slate-200">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#0B1F3A]">Request Mentorship</h2>
                <p className="text-xs text-slate-500">Mentor: {requestMentor.fullName}</p>
              </div>
              <button
                type="button"
                onClick={() => setRequestMentor(null)}
                aria-label="Close request modal"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedback && (
              <div
                role={feedback.type === 'err' ? 'alert' : 'status'}
                className={`mb-4 p-3.5 rounded-lg text-sm border ${
                  feedback.type === 'err'
                    ? 'bg-red-50 border-red-200 text-red-800'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                }`}
              >
                {feedback.msg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Educational Level
                </label>
                <select
                  value={eduLevel}
                  onChange={(e) => setEduLevel(e.target.value)}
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
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Your Academic &amp; Personal Goals
                </label>
                <textarea
                  rows={4}
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  placeholder="Share what kind of guidance, study planning, or career mentorship you are looking for..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRequestMentor(null)}
                  className="px-4 py-2 border border-slate-300 text-sm rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg disabled:opacity-60"
                >
                  <Compass className="w-4 h-4" />
                  <span>{busy ? 'Sending...' : 'Submit Request'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
