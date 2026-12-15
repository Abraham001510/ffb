import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Compass,
  FileCheck2,
  HelpCircle,
  MessageSquare,
  UserCheck,
} from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';
import { listApprovedTutors } from '../lib/firestoreService';
import { HERO_IMAGE_PATH, SAMPLE_TUTOR_PLACEHOLDERS } from '../data/seedData';
import type { TutorProfile } from '../types';

export function HomePage() {
  const { navigate } = useRouter();
  const { firebaseUser, settings } = useAuth();
  const [tutors, setTutors] = useState<TutorProfile[]>(SAMPLE_TUTOR_PLACEHOLDERS);
  const [hasRealTutors, setHasRealTutors] = useState(false);

  useEffect(() => {
    let active = true;
    listApprovedTutors()
      .then((approved) => {
        if (!active) return;
        if (approved.length > 0) {
          setTutors(approved.slice(0, 3));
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
      });
    return () => {
      active = false;
    };
  }, []);

  const isSignedIn = Boolean(firebaseUser?.emailVerified);

  const offerings = [
    {
      title: 'Find Academic Help',
      description:
        'Connect with tutors who can help you understand difficult courses and subjects.',
      icon: HelpCircle,
      href: isSignedIn ? '/dashboard' : '/signup',
    },
    {
      title: 'One-on-One Tutoring',
      description:
        'Receive personalised academic support based on your learning needs.',
      icon: UserCheck,
      href: '/find-tutor',
    },
    {
      title: 'Learning Resources',
      description:
        'Access relevant study materials, notes, guides and educational resources.',
      icon: BookOpen,
      href: '/resources',
    },
    {
      title: 'CBT Practice',
      description:
        'Improve your examination readiness through interactive computer-based tests.',
      icon: FileCheck2,
      href: '/cbt',
    },
    {
      title: 'Mentorship',
      description:
        'Learn from people who can guide your academic and personal development.',
      icon: Compass,
      href: '/mentorship',
    },
    {
      title: 'Learning Community',
      description:
        'Connect with other students and grow through collaborative learning.',
      icon: MessageSquare,
      href: '/community',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Create an account.',
      detail: 'Register as a student, tutor applicant, or mentor applicant in under two minutes.',
    },
    {
      num: '02',
      title: 'Tell us what you need help with.',
      detail: 'Submit your course, topic, educational level, and preferred learning method.',
    },
    {
      num: '03',
      title: 'Get connected to the right academic support.',
      detail: 'Receive matched tutors, curated study notes, or targeted CBT practice assessments.',
    },
    {
      num: '04',
      title: 'Learn, practise and grow.',
      detail: 'Track your quiz scores, complete tutoring sessions, and build lasting confidence.',
    },
  ];

  return (
    <div>
      {settings.announcementBanner && (
        <div className="bg-[#0B1F3A] text-white text-center text-xs sm:text-sm py-2.5 px-4 border-b border-[#1D3E68]">
          {settings.announcementBanner}
        </div>
      )}

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#9A6F04] mb-4">
                Foyinshola Future Builders · Academic Support Ecosystem
              </p>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0B1F3A] leading-[1.12] max-w-xl">
                {settings.heroHeadline}
              </h1>
              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {settings.heroSubtext}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate(isSignedIn ? '/dashboard' : '/signup')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Get Academic Help</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/resources')}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#0B1F3A] text-sm font-semibold rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Learning Resources
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] sm:min-h-[360px] rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative">
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Nigerian secondary school and university students collaborating on academic study"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1F3A]/90 via-[#0B1F3A]/45 to-transparent p-6">
                  <p className="font-editorial text-sm sm:text-base text-white">
                    “Everyone is a Scholar, and No One Should Be Left Behind.”
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Trust & Impact Strip (No invented metrics) */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200">
              <p className="text-xs font-semibold text-[#9A6F04] mb-1">Academic Support</p>
              <p className="text-sm font-semibold text-[#0B1F3A]">Structured Help Requests</p>
              <p className="mt-1 text-xs text-slate-600">
                Submit topic-specific academic challenges and track tutor assignment live.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200">
              <p className="text-xs font-semibold text-[#9A6F04] mb-1">Accessible Resources</p>
              <p className="text-sm font-semibold text-[#0B1F3A]">Curated Study Library</p>
              <p className="mt-1 text-xs text-slate-600">
                Secondary (WAEC/JAMB) and University notes, study guides, and past questions.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200">
              <p className="text-xs font-semibold text-[#9A6F04] mb-1">Personalised Tutoring</p>
              <p className="text-sm font-semibold text-[#0B1F3A]">Verified Educator Matching</p>
              <p className="mt-1 text-xs text-slate-600">
                Every tutor application is vetted by administration before public listing.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[#F8FAFC] border border-slate-200">
              <p className="text-xs font-semibold text-[#9A6F04] mb-1">Mentorship &amp; Growth</p>
              <p className="text-sm font-semibold text-[#0B1F3A]">Guided Student Development</p>
              <p className="mt-1 text-xs text-slate-600">
                Verified impact metrics placeholder — updated as cohort milestones are recorded.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What FFB Offers */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
              What FFB Offers
            </h2>
            <p className="mt-3 text-slate-600 text-base">
              Built for Nigerian secondary school and university students, with a clear pathway to
              support learners across Africa and beyond.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {offerings.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-[#0B1F3A]/40 transition-colors"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-[#0B1F3A]/5 text-[#0B1F3A] flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-semibold text-[#0B1F3A]">{item.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => navigate(item.href)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A] hover:text-[#9A6F04] transition-colors"
                    >
                      <span>Explore {item.title}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 lg:py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
                How FFB Works
              </h2>
              <p className="mt-2 text-slate-600 max-w-xl">
                Four straightforward steps from academic difficulty to structured clarity.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/how-it-works')}
              className="text-sm font-semibold text-[#0B1F3A] hover:text-[#9A6F04] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>See Full Process</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step) => (
              <div
                key={step.num}
                className="p-6 rounded-xl bg-[#F8FAFC] border border-slate-200"
              >
                <span className="font-mono-tabular text-sm font-semibold text-[#9A6F04]">
                  {step.num}
                </span>
                <h3 className="mt-3 text-base font-semibold text-[#0B1F3A]">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Tutors */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
                {hasRealTutors ? 'Approved Tutors' : 'Tutor Directory Preview'}
              </h2>
              <p className="mt-2 text-slate-600 max-w-2xl">
                {hasRealTutors
                  ? 'Verified educators ready to guide students across secondary and university subjects.'
                  : 'Sample placeholder profiles below illustrate our tutor directory format while new tutor applications undergo administrative verification.'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/find-tutor')}
                className="text-sm font-semibold text-[#0B1F3A] hover:text-[#9A6F04] whitespace-nowrap"
              >
                Browse Tutor Directory
              </button>
              <button
                type="button"
                onClick={() => navigate('/become-tutor')}
                className="px-4 py-2 text-xs font-semibold bg-[#0B1F3A] text-white rounded-lg hover:bg-[#13325C] whitespace-nowrap"
              >
                Apply as a Tutor
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tutors.map((tutor) => (
              <div
                key={tutor.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                      {tutor.photoUrl ? (
                        <img
                          src={tutor.photoUrl}
                          alt={tutor.fullName}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-base font-bold text-[#0B1F3A]">
                          {tutor.fullName.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[#0B1F3A] truncate">
                        {tutor.fullName}
                      </h3>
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
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {tutor.isSamplePlaceholder
                      ? 'Sample Placeholder'
                      : tutor.reviewCount > 0
                      ? `${tutor.rating.toFixed(1)} (${tutor.reviewCount} verified)`
                      : 'Verified Tutor'}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/find-tutor')}
                    className="px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    View Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Testimonials */}
      <section className="py-16 lg:py-20 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
              Student &amp; Community Voices
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Sample placeholder entries below are clearly labeled and editable by FFB administrators
              until verified student feedback is published.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {settings.testimonials.map((item) => (
              <div
                key={item.id}
                className="p-6 rounded-xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between"
              >
                <p className="text-sm text-slate-700 leading-relaxed">“{item.quote}”</p>
                <div className="mt-5 pt-4 border-t border-slate-200">
                  <p className="text-sm font-semibold text-[#0B1F3A]">{item.authorName}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.roleOrSchool}
                    {item.isSamplePlaceholder ? ' · Sample Placeholder' : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="bg-[#0B1F3A] text-white py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Your Academic Journey Shouldn&apos;t Be a Lonely One.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto">
            Join a community committed to helping students access the support and opportunities they
            need to succeed.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => navigate(isSignedIn ? '/dashboard' : '/signup')}
              className="px-6 py-3 bg-[#E5B84B] text-[#0B1F3A] text-sm font-bold rounded-lg hover:bg-[#d6a93d] transition-colors"
            >
              Join FFB Today
            </button>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="px-6 py-3 border border-slate-500 text-white text-sm font-semibold rounded-lg hover:bg-[#15345C] transition-colors"
            >
              Read Our Story
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
