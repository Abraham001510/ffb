import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { createUserProfile } from '../lib/firestoreService';
import { BrandLogo } from '../components/BrandLogo';
import { useRouter } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';
import { EDUCATION_LEVEL_OPTIONS, NIGERIA_STATES } from '../data/seedData';
import { isBootstrapAdminEmail, parseCsvList } from '../utils/platformLogic';

function mapAuthError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication > Sign-in method). Please use "Continue with Google" below, or enable Email/Password in Firebase Console.';
  }
  if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
    return 'Incorrect email or password.';
  }
  if (msg.includes('auth/email-already-in-use')) {
    return 'An account with this email already exists. Please log in instead.';
  }
  if (msg.includes('auth/weak-password')) {
    return 'Password must be at least 6 characters long.';
  }
  if (msg.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completion.';
  }
  return msg;
}

export function LoginPage() {
  const { navigate } = useRouter();
  const { refreshProfile } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await refreshProfile();
      if (isBootstrapAdminEmail(cred.user.email)) {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (!cred.user.emailVerified) {
        await sendEmailVerification(cred.user);
        setInfoMsg(
          'Your email is not verified yet. A fresh verification link has been sent to your inbox.'
        );
        setBusy(false);
        return;
      }
      await refreshProfile();
      if (isBootstrapAdminEmail(cred.user.email)) {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setErrorMsg('Please enter your account email address first.');
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfoMsg('Password reset instructions have been sent to your email address.');
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8">
        <div className="mb-6">
          <BrandLogo variant="stacked" />
          <h1 className="mt-5 text-2xl font-bold text-[#0B1F3A]">
            {resetMode ? 'Reset Your Password' : 'Welcome Back'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {resetMode
              ? 'Enter your email address to receive a password reset link.'
              : 'Sign in to access your FFB dashboard, tutoring bookings, and CBT history.'}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="mb-4 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
            {infoMsg}
          </div>
        )}

        {!resetMode && (
          <>
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleLogin}
              className="w-full py-2.5 px-4 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C] disabled:opacity-60 transition-colors"
            >
              Continue with Google
            </button>

            <div className="my-5 flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-200" />
              <span className="text-xs text-slate-400">or sign in with email</span>
              <div className="flex-1 h-px bg-slate-200" />
            </div>
          </>
        )}

        <form onSubmit={resetMode ? handlePasswordReset : handleEmailLogin} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
              required
            />
          </div>

          {!resetMode && (
            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 px-4 border border-slate-300 text-[#0B1F3A] text-sm font-semibold rounded-lg hover:bg-slate-50 disabled:opacity-60"
          >
            {busy
              ? 'Please wait...'
              : resetMode
              ? 'Send Reset Link'
              : 'Log In with Email'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => {
              setResetMode((m) => !m);
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className="text-[#0B1F3A] font-semibold hover:underline"
          >
            {resetMode ? 'Back to Login' : 'Forgot password?'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/signup')}
            className="text-[#9A6F04] font-semibold hover:underline"
          >
            Create an Account
          </button>
        </div>
      </div>
    </div>
  );
}

export function SignUpPage() {
  const { navigate } = useRouter();
  const { refreshProfile } = useAuth();

  const [accountPath, setAccountPath] = useState<'student' | 'tutor' | 'mentor'>('student');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [stateName, setStateName] = useState('Niger');
  const [institution, setInstitution] = useState('');
  const [educationLevel, setEducationLevel] = useState(EDUCATION_LEVEL_OPTIONS[1]);
  const [department, setDepartment] = useState('');
  const [interestsRaw, setInterestsRaw] = useState('');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleGoogleSignUp = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await refreshProfile();
      if (accountPath === 'tutor') {
        navigate('/become-tutor');
      } else if (accountPath === 'mentor') {
        navigate('/become-mentor');
      } else if (isBootstrapAdminEmail(cred.user.email)) {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: fullName.trim() });
      await sendEmailVerification(cred.user);
      await createUserProfile({
        uid: cred.user.uid,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: '',
        country: country.trim(),
        state: stateName,
        institution: institution.trim(),
        educationLevel,
        department: department.trim(),
        academicInterests: parseCsvList(interestsRaw, 12),
        role: isBootstrapAdminEmail(email) ? 'admin' : 'student',
        status: 'active',
        photoUrl: '',
      });
      setInfoMsg(
        'Account created! Please open the verification link sent to your email address, then log in.'
      );
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F8FAFC] py-12 px-4">
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <BrandLogo variant="stacked" />
        <h1 className="mt-5 text-2xl font-bold text-[#0B1F3A]">
          Join Foyinshola Future Builders
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Select your role and set up your academic profile. Tutor and mentor applicants undergo
          administrative verification before public listing.
        </p>

        {/* Account Type Selector */}
        <div className="mt-6 grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg">
          {(['student', 'tutor', 'mentor'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setAccountPath(type)}
              className={`py-2 px-3 text-xs sm:text-sm font-semibold rounded-md capitalize transition-colors ${
                accountPath === type ? 'bg-white text-[#0B1F3A]' : 'text-slate-600'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
            {errorMsg}
          </div>
        )}
        {infoMsg && (
          <div className="mt-5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
            {infoMsg}
          </div>
        )}

        <div className="mt-6">
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleSignUp}
            className="w-full py-2.5 px-4 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C] disabled:opacity-60"
          >
            Continue with Google as {accountPath.charAt(0).toUpperCase() + accountPath.slice(1)}
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-xs text-slate-400">or register with email</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>
        </div>

        <form onSubmit={handleEmailSignUp} className="space-y-4">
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
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email Address
              </label>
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
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Educational Level
              </label>
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {EDUCATION_LEVEL_OPTIONS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">State</label>
              <select
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {NIGERIA_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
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
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g., FUT Minna, Federal Govt College"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Department / Study Track
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g., Computer Engineering, Science"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Academic Interests (comma-separated)
            </label>
            <input
              type="text"
              value={interestsRaw}
              onChange={(e) => setInterestsRaw(e.target.value)}
              placeholder="Mathematics, Physics, Software Development"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 px-4 border border-slate-300 text-[#0B1F3A] text-sm font-semibold rounded-lg hover:bg-slate-50 disabled:opacity-60"
          >
            {busy ? 'Creating Account...' : 'Create Account with Email'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="text-[#0B1F3A] font-semibold hover:underline"
          >
            Log In
          </button>
        </p>
      </div>
    </div>
  );
}
