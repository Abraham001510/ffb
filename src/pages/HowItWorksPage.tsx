import { ArrowRight } from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';

export function HowItWorksPage() {
  const { navigate } = useRouter();
  const { firebaseUser } = useAuth();
  const isSignedIn = Boolean(firebaseUser?.emailVerified);

  const journeys = [
    {
      role: 'For Students',
      summary: 'Get structured support for secondary school exams and university coursework.',
      steps: [
        'Register and complete your academic profile (level, school, department, interests).',
        'Submit an Academic Help Request or browse verified tutors directly in Find a Tutor.',
        'Download study notes from Learning Resources and test readiness in CBT Practice.',
        'Track request status, session bookings, CBT results, and mentorship progress in your dashboard.',
      ],
      cta: isSignedIn ? 'Open Student Dashboard' : 'Create Student Account',
      href: isSignedIn ? '/dashboard' : '/signup',
    },
    {
      role: 'For Tutors',
      summary: 'Share subject expertise with students who need clear, patient explanations.',
      steps: [
        'Submit a Tutor Application detailing your institution, qualifications, and subjects taught.',
        'Await verification by FFB administration before public listing.',
        'Publish your weekly availability slots and manage 1-on-1 booking requests.',
        'Accept assigned Academic Help Requests, upload study resources, and author CBT quizzes.',
      ],
      cta: 'Apply to Become a Tutor',
      href: '/become-tutor',
    },
    {
      role: 'For Mentors',
      summary: 'Guide scholars through academic transitions, study habits, and career planning.',
      steps: [
        'Apply via Become a Mentor with your professional background and mentorship focus areas.',
        'Once approved by FFB administration, appear in the public Mentorship directory.',
        'Review incoming student mentorship requests and respond with tailored guidance.',
        'Participate in Learning Community Q&A threads and academic announcements.',
      ],
      cta: 'Apply to Become a Mentor',
      href: '/become-mentor',
    },
  ];

  return (
    <div className="bg-[#F8FAFC] py-14 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-2">
            Platform Guide
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
            How Foyinshola Future Builders Works
          </h1>
          <p className="mt-3 text-slate-600 text-base">
            Every workflow on FFB is verified by administration so students receive trustworthy
            guidance, accurate study materials, and accountable tutoring.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {journeys.map((journey) => (
            <div
              key={journey.role}
              className="bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between"
            >
              <div>
                <h2 className="text-xl font-bold text-[#0B1F3A]">{journey.role}</h2>
                <p className="mt-2 text-sm text-slate-600">{journey.summary}</p>
                <ol className="mt-6 space-y-4">
                  {journey.steps.map((step, i) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="font-mono-tabular text-xs font-semibold text-[#9A6F04] mt-0.5 shrink-0">
                        0{i + 1}
                      </span>
                      <span className="text-sm text-slate-700 leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="mt-8 pt-5 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => navigate(journey.href)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C] transition-colors"
                >
                  <span>{journey.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
