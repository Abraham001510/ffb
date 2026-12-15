import { useState } from 'react';
import { BrandLogo } from './BrandLogo';
import { useRouter } from '../context/RouterContext';
import { useAuth } from '../context/AuthContext';
import { sanitizeExternalUrl } from '../utils/platformLogic';

export function Footer() {
  const { navigate } = useRouter();
  const { settings } = useAuth();
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const currentYear = new Date().getFullYear();
  const safeLinkedIn = sanitizeExternalUrl(settings.founderLinkedIn);

  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-[#17365E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-1">
            <BrandLogo variant="stacked" darkSurface />
            <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-xs">
              Building Futures Through Knowledge, Support and Opportunity.
            </p>
            <p className="mt-3 text-xs text-[#E5B84B] font-medium">
              Everyone is a Scholar, and No One Should Be Left Behind.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Platform</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => navigate('/')} className="hover:text-white transition-colors">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/about')} className="hover:text-white transition-colors">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/how-it-works')} className="hover:text-white transition-colors">
                  How It Works
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/find-tutor')} className="hover:text-white transition-colors">
                  Find a Tutor
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/resources')} className="hover:text-white transition-colors">
                  Learning Resources
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Academic Growth</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button type="button" onClick={() => navigate('/cbt')} className="hover:text-white transition-colors">
                  CBT Practice
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/mentorship')} className="hover:text-white transition-colors">
                  Mentorship
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/community')} className="hover:text-white transition-colors">
                  Learning Community
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/become-tutor')} className="hover:text-white transition-colors">
                  Become a Tutor
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/become-mentor')} className="hover:text-white transition-colors">
                  Become a Mentor
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Connect &amp; Leadership</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="hover:text-white transition-colors"
                >
                  Meet the Founder ({settings.founderName})
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="hover:text-white transition-colors"
                >
                  Contact Us
                </button>
              </li>
              <li>
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {settings.contactEmail}
                </a>
              </li>
              {safeLinkedIn && (
                <li>
                  <a
                    href={safeLinkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors text-[#E5B84B]"
                  >
                    Founder LinkedIn Profile
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#1D3E68] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {currentYear} Foyinshola Future Builders. All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="hover:text-white transition-colors"
            >
              Terms and Conditions
            </button>
          </div>
        </div>
      </div>

      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={legalModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
        >
          <div className="bg-white text-slate-900 rounded-xl max-w-lg w-full p-6 border border-slate-200">
            <h3 className="text-lg font-semibold text-[#0B1F3A] mb-3">
              {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms and Conditions'}
            </h3>
            <div className="text-sm text-slate-600 space-y-3 leading-relaxed max-h-80 overflow-y-auto">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    Foyinshola Future Builders (FFB) collects only the academic and account information
                    necessary to deliver tutoring, learning resources, CBT assessments, and mentorship.
                  </p>
                  <p>
                    Private email addresses and phone numbers are never displayed publicly on tutor
                    directories, mentor directories, or student discussion boards.
                  </p>
                  <p>
                    For privacy inquiries, contact {settings.contactEmail}.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    All students, tutors, and mentors on Foyinshola Future Builders agree to uphold
                    academic integrity, respectful communication, and responsible use of learning materials.
                  </p>
                  <p>
                    Tutor and mentor applications are subject to administrative review before profiles
                    are published. Paid tutoring sessions remain inactive until verified by FFB administration.
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 bg-[#0B1F3A] text-white text-sm font-medium rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
