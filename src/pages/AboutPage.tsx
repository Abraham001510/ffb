import { ExternalLink, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useRouter } from '../context/RouterContext';
import { FOUNDER_IMAGE_PATH } from '../data/seedData';
import { sanitizeExternalUrl } from '../utils/platformLogic';

export function AboutPage() {
  const { settings } = useAuth();
  const { navigate } = useRouter();

  const values = [
    {
      name: 'Accessibility',
      description: 'Education and academic support should be within reach.',
    },
    {
      name: 'Excellence',
      description: 'We promote continuous learning and academic improvement.',
    },
    {
      name: 'Integrity',
      description: 'We uphold honesty, accountability and trust.',
    },
    {
      name: 'Collaboration',
      description: 'We believe students achieve more when they learn together.',
    },
    {
      name: 'Innovation',
      description: 'We leverage technology to improve educational experiences.',
    },
    {
      name: 'Empowerment',
      description: 'We equip students with the knowledge and confidence to grow.',
    },
  ];

  const safeLinkedIn = sanitizeExternalUrl(settings.founderLinkedIn);
  const founderPhoto = settings.founderPhotoUrl || FOUNDER_IMAGE_PATH;

  return (
    <div className="bg-[#F8FAFC]">
      {/* Page Header */}
      <section className="bg-white border-b border-slate-200 py-14 lg:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-3">
            About Foyinshola Future Builders
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold text-[#0B1F3A] tracking-tight max-w-3xl">
            Bridging the Gap Between Potential and Academic Opportunity
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
            We believe that every student has the potential to excel. Sometimes, what stands between
            a student and academic success is not a lack of intelligence or willingness to learn, but
            a lack of access to the right resources, guidance, support and opportunities.
          </p>
        </div>
      </section>

      {/* Prominent Philosophy Statement */}
      <section className="bg-[#0B1F3A] text-white py-12 lg:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E5B84B] mb-3">
            Our Guiding Philosophy
          </p>
          <blockquote className="font-editorial text-2xl sm:text-4xl font-semibold tracking-tight leading-snug">
            “{settings.founderQuote || 'Everyone is a Scholar, and No One Should Be Left Behind.'}”
          </blockquote>
        </div>
      </section>

      {/* Our Story, Mission & Vision */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight">
              Our Story
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Foyinshola Future Builders was established from a simple but important observation: many
              students struggle academically not because they lack intelligence or the willingness to
              succeed, but because they lack access to the right learning resources, tutors, guidance
              and mentorship.
            </p>
            <p className="text-slate-600 leading-relaxed">
              We believe that no student should be left behind simply because they cannot afford
              academic support or do not know where to find it.
            </p>
            <p className="text-slate-600 leading-relaxed">
              FFB was created to bridge this gap by building an educational community where students
              can access academic assistance, connect with knowledgeable tutors, discover learning
              opportunities and receive guidance throughout their educational journey.
            </p>
            <p className="text-slate-600 leading-relaxed">
              What started as a commitment to helping students learn better is growing into a
              technology-driven initiative designed to make academic support more accessible across
              Nigeria, Africa, and globally.
            </p>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-2">
                Our Mission
              </p>
              <p className="text-sm sm:text-base text-[#0B1F3A] font-medium leading-relaxed">
                {settings.missionStatement}
              </p>
            </div>

            <div className="p-6 rounded-xl bg-[#F8FAFC] border border-slate-200">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-2">
                Our Vision
              </p>
              <p className="text-sm sm:text-base text-[#0B1F3A] font-medium leading-relaxed">
                {settings.visionStatement}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A] tracking-tight mb-10">
            Our Core Values
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((val, idx) => (
              <div key={val.name} className="bg-white border border-slate-200 rounded-xl p-6">
                <span className="font-mono-tabular text-xs font-semibold text-[#9A6F04]">
                  0{idx + 1}
                </span>
                <h3 className="mt-2 text-lg font-semibold text-[#0B1F3A]">{val.name}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet the Founder */}
      <section id="founder" className="py-16 lg:py-24 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6F04] mb-2">
              Leadership
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0B1F3A] tracking-tight">
              Meet the Founder
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[3/4]">
                <img
                  src={founderPhoto}
                  alt={`Portrait placeholder for ${settings.founderName}, Founder of Foyinshola Future Builders`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="mt-2.5 text-xs text-slate-500">
                Founder portrait placeholder — updatable directly via the Admin Dashboard.
              </p>

              <div className="mt-6 p-5 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-3 text-sm">
                <div>
                  <span className="text-xs text-slate-500 block">Institution</span>
                  <span className="font-medium text-[#0B1F3A]">{settings.founderInstitution}</span>
                </div>
                <div>
                  <span className="text-xs text-slate-500 block">Academic Discipline</span>
                  <span className="font-medium text-[#0B1F3A]">{settings.founderDiscipline}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex flex-col gap-2">
                  <a
                    href={`mailto:${settings.founderEmail}`}
                    className="inline-flex items-center gap-2 text-[#0B1F3A] font-medium hover:text-[#9A6F04]"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span className="break-all">{settings.founderEmail}</span>
                  </a>
                  {safeLinkedIn && (
                    <a
                      href={safeLinkedIn}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-[#0B1F3A] font-medium hover:text-[#9A6F04]"
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" />
                      <span>LinkedIn Profile</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <h3 className="text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                {settings.founderName}
              </h3>
              <p className="mt-1 text-base font-semibold text-[#9A6F04]">
                {settings.founderTitle}
              </p>
              <p className="mt-2 text-sm text-slate-600 font-medium">
                {settings.founderIdentity}
              </p>

              <div className="mt-6 space-y-4 text-slate-700 leading-relaxed whitespace-pre-line">
                {settings.founderBio}
              </div>

              <div className="mt-8 p-6 rounded-xl bg-[#0B1F3A] text-white">
                <p className="text-xs uppercase tracking-wider text-[#E5B84B] font-semibold mb-2">
                  Guiding Belief
                </p>
                <p className="font-editorial text-xl">“{settings.founderQuote}”</p>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  className="px-5 py-2.5 bg-[#0B1F3A] text-white text-sm font-semibold rounded-lg hover:bg-[#13325C]"
                >
                  Join FFB Community
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="px-5 py-2.5 border border-slate-300 text-[#0B1F3A] text-sm font-semibold rounded-lg hover:bg-slate-50"
                >
                  Partner With Us
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
