import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import {
  listMyTutorApplications,
  submitMentorApplication,
  submitTutorApplication,
} from '../lib/firestoreService';
import { parseCsvList } from '../utils/platformLogic';
import type { TutorApplication } from '../types';

export function BecomeTutorPage() {
  const { firebaseUser, profile } = useAuth();
  const { navigate } = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [educationBackground, setEducationBackground] = useState('');
  const [institution, setInstitution] = useState('');
  const [expertise, setExpertise] = useState('');
  const [subjectsRaw, setSubjectsRaw] = useState('');
  const [experience, setExperience] = useState('');
  const [bio, setBio] = useState('');
  const [documentNote, setDocumentNote] = useState('');

  const [existingApps, setExistingApps] = useState<TutorApplication[]>([]);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName((v) => v || profile.fullName);
      setEmail((v) => v || profile.email);
      setInstitution((v) => v || profile.institution);
    }
    if (firebaseUser?.emailVerified) {
      listMyTutorApplications(firebaseUser.uid)
        .then(setExistingApps)
        .catch(() => setExistingApps([]));
    }
  }, [firebaseUser?.uid, firebaseUser?.emailVerified, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.emailVerified) {
      navigate('/login');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);

    const subjectsTaught = parseCsvList(subjectsRaw, 15);
    if (subjectsTaught.length === 0) {
      setErrorMsg('Please list at least one subject or course you teach (comma-separated).');
      return;
    }
    if (bio.trim().length < 10) {
      setErrorMsg('Please provide a short biography (at least 10 characters).');
      return;
    }

    setBusy(true);
    try {
      await submitTutorApplication({
        userId: firebaseUser.uid,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        educationBackground: educationBackground.trim(),
        institution: institution.trim(),
        expertise: expertise.trim(),
        subjectsTaught,
        experience: experience.trim(),
        bio: bio.trim(),
        documentNote: documentNote.trim(),
      });
      setSuccessMsg(
        'Your tutor application has been submitted and is pending review by an FFB administrator.'
      );
      const updated = await listMyTutorApplications(firebaseUser.uid);
      setExistingApps(updated);
    } catch {
      setErrorMsg('Could not submit application right now. Please check your inputs and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC] py-12 lg:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-2">
          Educator Onboarding
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
          Become an FFB Tutor
        </h1>
        <p className="mt-3 text-slate-600">
          Help secondary school and university students master challenging courses. All tutor
          applications undergo administrative verification before profiles appear publicly.
        </p>

        {existingApps.length > 0 && (
          <div className="mt-6 bg-white border border-slate-200 rounded-xl p-5">
            <h2 className="text-sm font-semibold text-[#0B1F3A] mb-2">
              Your Application Status
            </h2>
            {existingApps.map((app) => (
              <div key={app.id} className="text-sm text-slate-700 flex items-center justify-between">
                <span>{app.subjectsTaught.join(', ')}</span>
                <span className="font-semibold capitalize text-[#9A6F04]">{app.status}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          {!firebaseUser?.emailVerified && (
            <div className="mb-6 p-4 rounded-lg bg-[#0B1F3A]/5 border border-[#0B1F3A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-[#0B1F3A]">
                Sign in with your account to submit and track your tutor application.
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg whitespace-nowrap"
              >
                Sign In to Apply
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Institution
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="e.g., FUT Minna, UNILAG"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Educational Background &amp; Qualifications
              </label>
              <input
                type="text"
                value={educationBackground}
                onChange={(e) => setEducationBackground(e.target.value)}
                placeholder="e.g., B.Eng Computer Engineering (300L) or B.Sc Mathematics"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Subjects / Courses Taught (comma-separated)
                </label>
                <input
                  type="text"
                  value={subjectsRaw}
                  onChange={(e) => setSubjectsRaw(e.target.value)}
                  placeholder="Mathematics, Physics, MTH 101"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Areas of Expertise
                </label>
                <input
                  type="text"
                  value={expertise}
                  onChange={(e) => setExpertise(e.target.value)}
                  placeholder="JAMB Prep, Calculus, Digital Logic"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Previous Tutoring Experience
              </label>
              <textarea
                rows={3}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Describe peer tutorials, WAEC/UTME coaching, or classroom teaching..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Short Biography (Public Profile Draft)
              </label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Introduce your teaching approach and how you help students succeed..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Supporting Credentials / Portfolio Link (Optional)
              </label>
              <input
                type="text"
                value={documentNote}
                onChange={(e) => setDocumentNote(e.target.value)}
                placeholder="Student ID reference, transcript link, or CV URL"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C] disabled:opacity-60"
            >
              {busy ? 'Submitting Application...' : 'Submit Tutor Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function BecomeMentorPage() {
  const { firebaseUser, profile } = useAuth();
  const { navigate } = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [professionalBackground, setProfessionalBackground] = useState('');
  const [expertiseRaw, setExpertiseRaw] = useState('');
  const [interestsRaw, setInterestsRaw] = useState('');
  const [bio, setBio] = useState('');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setFullName((v) => v || profile.fullName);
      setEmail((v) => v || profile.email);
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.emailVerified) {
      navigate('/login');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);

    const expertise = parseCsvList(expertiseRaw, 12);
    const mentorshipInterests = parseCsvList(interestsRaw, 12);
    if (expertise.length === 0) {
      setErrorMsg('Please list at least one area of expertise (comma-separated).');
      return;
    }
    if (bio.trim().length < 10) {
      setErrorMsg('Please write a short mentor biography (at least 10 characters).');
      return;
    }

    setBusy(true);
    try {
      await submitMentorApplication({
        userId: firebaseUser.uid,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        professionalBackground: professionalBackground.trim(),
        expertise,
        mentorshipInterests,
        bio: bio.trim(),
      });
      setSuccessMsg(
        'Your mentor application has been submitted and awaits administrator review.'
      );
      setProfessionalBackground('');
      setExpertiseRaw('');
      setInterestsRaw('');
      setBio('');
    } catch {
      setErrorMsg('Unable to submit mentor application right now.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC] py-12 lg:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-2">
          Mentorship Network
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
          Become an FFB Mentor
        </h1>
        <p className="mt-3 text-slate-600">
          Guide students navigating secondary school transitions, university studies, and early
          career decisions. Applications are reviewed by FFB administrators prior to approval.
        </p>

        <div className="mt-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          {!firebaseUser?.emailVerified && (
            <div className="mb-6 p-4 rounded-lg bg-[#0B1F3A]/5 border border-[#0B1F3A]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm text-[#0B1F3A]">
                Sign in to submit your mentor application.
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="px-4 py-2 bg-[#0B1F3A] text-white text-xs font-semibold rounded-lg whitespace-nowrap"
              >
                Sign In to Apply
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mb-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Professional / Academic Background
                </label>
                <input
                  type="text"
                  value={professionalBackground}
                  onChange={(e) => setProfessionalBackground(e.target.value)}
                  placeholder="e.g., Software Engineer, Senior Lecturer, Graduate Scholar"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Areas of Expertise (comma-separated)
              </label>
              <input
                type="text"
                value={expertiseRaw}
                onChange={(e) => setExpertiseRaw(e.target.value)}
                placeholder="Engineering Careers, Study Habits, Scholarship Essays"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Mentorship Focus Areas (comma-separated)
              </label>
              <input
                type="text"
                value={interestsRaw}
                onChange={(e) => setInterestsRaw(e.target.value)}
                placeholder="Secondary School Transition, First-Year University Guidance"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Mentor Biography
              </label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your background and how you would like to support FFB scholars..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="px-6 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C] disabled:opacity-60"
            >
              {busy ? 'Submitting...' : 'Submit Mentor Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
