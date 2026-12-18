import { useState } from 'react';
import type { PolicyTopic } from './Footer';

interface PolicyModalProps {
  topic: PolicyTopic | null;
  onClose: () => void;
}

const POLICY_CONTENT: Record<
  PolicyTopic,
  { title: string; subtitle: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How Blood Donor Finder protects donor and patient contact information.',
    sections: [
      {
        heading: 'Information Stored Locally',
        body: 'Donor profile registrations, blood requests, and donation pledges created in this workspace are stored in your browser’s local storage for instant access without external data brokerage.',
      },
      {
        heading: 'Controlled Contact Sharing',
        body: 'Donor phone numbers and hospital preferences are used solely to coordinate voluntary blood donations between verified medical facilities and patients.',
      },
      {
        heading: 'Donor Availability Control',
        body: 'Registered donors can pause their directory visibility at any time from their My Profile page with a single availability toggle.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Voluntary, non-remunerated donation guidelines for all platform participants.',
    sections: [
      {
        heading: 'Voluntary Donation Only',
        body: 'Blood Donor Finder strictly supports voluntary, unpaid blood donation. Soliciting or offering monetary compensation for blood or blood components is prohibited.',
      },
      {
        heading: 'Accurate Clinical Details',
        body: 'Requesters must provide truthful hospital names, required blood groups, and urgency windows so community donors can prioritize critical cases safely.',
      },
    ],
  },
  medical: {
    title: 'Medical Disclaimer',
    subtitle: 'Clinical screening and transfusion safety requirements.',
    sections: [
      {
        heading: 'Hospital Screening Required',
        body: 'Matching with a donor on Blood Donor Finder does not replace formal hospital blood typing, cross-matching, hemoglobin testing, or infectious disease screening.',
      },
      {
        heading: '56-Day Recovery Interval',
        body: 'Standard whole blood donations require at least 56 days between appointments. Always follow your licensed phlebotomist’s and physician’s eligibility instructions.',
      },
    ],
  },
  support: {
    title: 'Contact Support',
    subtitle: 'Reach our donor coordination team for hospital onboarding or profile help.',
    sections: [
      {
        heading: 'Coordinator Desk',
        body: 'Email support@blooddonorfinder.org or call (415) 555-0199 during daily hours (6:00 AM – 11:00 PM) for hospital verification, group blood drives, or account assistance.',
      },
    ],
  },
};

export function PolicyModal({ topic, onClose }: PolicyModalProps) {
  const [supportName, setSupportName] = useState('');
  const [supportEmail, setSupportEmail] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!topic) return null;

  const content = POLICY_CONTENT[topic];

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportName.trim() || !supportEmail.trim() || !supportMessage.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-outline-variant rounded-xl max-w-xl w-full overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-surface-container border-b border-outline-variant flex items-center justify-between gap-4">
          <div>
            <h2 id="policy-modal-title" className="text-headline-sm font-display text-on-surface">
              {content.title}
            </h2>
            <p className="text-body-md text-secondary mt-0.5">{content.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5 max-h-[75vh] overflow-y-auto">
          {content.sections.map((section) => (
            <div key={section.heading}>
              <h3 className="text-body-lg font-semibold text-on-surface mb-1">{section.heading}</h3>
              <p className="text-body-md text-secondary leading-relaxed">{section.body}</p>
            </div>
          ))}

          {topic === 'support' && (
            <div className="border-t border-outline-variant pt-5">
              {submitted ? (
                <div className="bg-surface-container-low border border-outline-variant rounded-xl p-4 text-center">
                  <span className="material-symbols-outlined material-symbols-filled text-primary text-3xl mb-1 block">
                    check_circle
                  </span>
                  <p className="text-body-lg font-semibold text-on-surface">Support inquiry received</p>
                  <p className="text-body-md text-secondary mt-1">
                    Our coordinator desk will reply to {supportEmail} within one business day.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSupportSubmit} className="flex flex-col gap-3">
                  <h3 className="text-body-lg font-semibold text-on-surface">Send a Message</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={supportName}
                      onChange={(e) => setSupportName(e.target.value)}
                      placeholder="Your name"
                      className="bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                    />
                    <input
                      type="email"
                      required
                      value={supportEmail}
                      onChange={(e) => setSupportEmail(e.target.value)}
                      placeholder="Email address"
                      className="bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={supportMessage}
                    onChange={(e) => setSupportMessage(e.target.value)}
                    placeholder="How can our donor support team help?"
                    className="bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                  />
                  <button
                    type="submit"
                    className="bg-primary text-on-primary px-5 py-2.5 rounded-lg text-label-lg hover:opacity-90 transition-opacity self-start cursor-pointer"
                  >
                    Send Support Request
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="bg-surface-container-high text-on-surface px-5 py-2 rounded-lg text-label-lg hover:bg-surface-variant transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
