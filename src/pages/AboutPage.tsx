import { useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { useBloodBank } from '../context/BloodBankContext';
import { STITCH_IMAGES } from '../data/seedData';
import {
  BLOOD_GROUPS,
  COMPATIBLE_DONORS_FOR_RECIPIENT,
  COMPATIBLE_RECIPIENTS_FOR_DONOR,
  type PageRoute,
} from '../types';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

const ELIGIBILITY_ITEMS = [
  {
    id: 'age',
    label: 'I am between 18 and 65 years old (or 16–17 with parental consent).',
  },
  {
    id: 'weight',
    label: 'I weigh at least 50 kg (110 lbs).',
  },
  {
    id: 'interval',
    label: 'It has been at least 56 days since my last whole-blood donation (or I am a first-time donor).',
  },
  {
    id: 'health',
    label: 'I am feeling well today with no fever, cold, or active infection.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { donors, requests, currentUser } = useBloodBank();
  const [checked, setChecked] = useState<Record<string, boolean>>({
    age: true,
    weight: true,
    interval: true,
    health: true,
  });

  const allEligible = ELIGIBILITY_ITEMS.every((item) => checked[item.id]);
  const totalDonations = donors.reduce((sum, d) => sum + d.donationsCount, 0);

  const toggleItem = (id: string) => {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div>
      {/* Editorial Mission Hero */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 flex flex-col gap-5">
          <p className="text-label-md text-primary font-semibold">About Blood Donor Finder</p>
          <h1 className="text-headline-lg md:text-display-lg font-display text-on-surface">
            Built to Remove Delay Between Willing Donors and Urgent Care.
          </h1>
          <p className="text-body-lg text-secondary leading-relaxed">
            Every two seconds, a patient requires blood for trauma surgery, cancer treatment,
            childbirth, or chronic hematological care. Blood Donor Finder coordinates verified
            voluntary donors directly with hospital blood banks and families in real time.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate(currentUser ? 'profile' : 'register')}
              className="bg-primary text-on-primary px-6 py-3 rounded-lg text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
            >
              {currentUser ? 'View Your Donor Profile' : 'Register as a Voluntary Donor'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('find-donors')}
              className="bg-surface-container-high text-on-surface px-6 py-3 rounded-lg text-label-lg hover:bg-surface-variant transition-colors cursor-pointer"
            >
              Browse Donor Directory
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="bg-surface rounded-xl p-4 border border-outline-variant shadow-sm overflow-hidden">
            <SafeImage
              src={STITCH_IMAGES.aboutClinic}
              alt="Modern community blood bank atrium filled with natural daylight"
              className="w-full h-72 md:h-80 object-cover rounded-lg"
            />
          </div>
        </div>
      </section>

      {/* Impact Metrics Strip */}
      <section className="bg-surface-container-low border-y border-outline-variant py-12">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-surface border border-outline-variant rounded-xl p-6">
            <p className="text-display-lg font-display text-primary tabular-nums">
              {donors.length}
            </p>
            <p className="text-body-md text-on-surface font-medium mt-1">
              Registered Voluntary Donors
            </p>
            <p className="text-label-sm text-secondary mt-0.5">Active across 8 blood types</p>
          </div>
          <div className="bg-surface border border-outline-variant rounded-xl p-6">
            <p className="text-display-lg font-display text-primary tabular-nums">
              {totalDonations * 3}
            </p>
            <p className="text-body-md text-on-surface font-medium mt-1">
              Estimated Lives Impacted
            </p>
            <p className="text-label-sm text-secondary mt-0.5">Up to 3 patients per donation</p>
          </div>
          <div className="bg-surface border border-outline-variant rounded-xl p-6">
            <p className="text-display-lg font-display text-primary tabular-nums">
              {requests.length}
            </p>
            <p className="text-body-md text-on-surface font-medium mt-1">
              Active Hospital Cases
            </p>
            <p className="text-label-sm text-secondary mt-0.5">Updated continuously</p>
          </div>
          <div className="bg-surface border border-outline-variant rounded-xl p-6">
            <p className="text-display-lg font-display text-primary tabular-nums">22 min</p>
            <p className="text-body-md text-on-surface font-medium mt-1">
              Median Donor Match Time
            </p>
            <p className="text-label-sm text-secondary mt-0.5">Verified regional directory</p>
          </div>
        </div>
      </section>

      {/* Interactive Eligibility Check + Blood Compatibility Matrix */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Interactive Eligibility Self-Check */}
        <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 flex flex-col justify-between gap-6 shadow-sm">
          <div>
            <h2 className="text-headline-md font-display text-on-surface mb-2">
              Quick Donor Eligibility Check
            </h2>
            <p className="text-body-md text-secondary mb-6">
              Verify standard baseline whole-blood criteria before scheduling an appointment at your
              local clinic.
            </p>
            <div className="flex flex-col gap-3">
              {ELIGIBILITY_ITEMS.map((item) => (
                <label
                  key={item.id}
                  className="flex items-start gap-3 p-3.5 rounded-lg border border-outline-variant/70 bg-surface cursor-pointer hover:border-primary/60 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checked[item.id])}
                    onChange={() => toggleItem(item.id)}
                    className="w-4 h-4 mt-1 accent-primary shrink-0"
                  />
                  <span className="text-body-md text-on-surface">{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div
            className={`rounded-xl p-4 border ${
              allEligible
                ? 'bg-surface-container border-primary/40'
                : 'bg-surface-container-low border-outline-variant'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="material-symbols-outlined material-symbols-filled text-primary text-xl">
                {allEligible ? 'verified' : 'info'}
              </span>
              <h3 className="text-body-lg font-semibold text-on-surface">
                {allEligible
                  ? 'You meet baseline eligibility criteria'
                  : 'Check with your local blood bank'}
              </h3>
            </div>
            <p className="text-body-md text-secondary">
              {allEligible
                ? 'You appear eligible to register as a voluntary donor. A brief hemoglobin and vital signs screening will be completed at the donation clinic.'
                : 'Some temporary deferral conditions may apply. You can still help by sharing urgent blood requests with eligible friends and family.'}
            </p>
          </div>
        </div>

        {/* Blood Type Compatibility Matrix */}
        <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 shadow-sm">
          <h2 className="text-headline-md font-display text-on-surface mb-2">
            ABO / Rh Red Blood Cell Compatibility
          </h2>
          <p className="text-body-md text-secondary mb-6">
            Clinical reference showing which blood groups each donor type can support and receive
            from safely during red blood cell transfusions.
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant text-label-md text-on-surface-variant">
                  <th className="py-3 pr-4 font-semibold">Blood Group</th>
                  <th className="py-3 px-4 font-semibold">Can Donate Red Cells To</th>
                  <th className="py-3 pl-4 font-semibold">Can Receive Red Cells From</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/50 text-body-md">
                {BLOOD_GROUPS.map((group) => (
                  <tr key={group} className="hover:bg-surface-container-low/60 transition-colors">
                    <td className="py-3 pr-4 font-display font-bold text-primary whitespace-nowrap">
                      {group}
                      {group === 'O-' && (
                        <span className="block text-label-sm font-sans font-normal text-secondary">
                          Universal Donor
                        </span>
                      )}
                      {group === 'AB+' && (
                        <span className="block text-label-sm font-sans font-normal text-secondary">
                          Universal Recipient
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-on-surface">
                      {COMPATIBLE_RECIPIENTS_FOR_DONOR[group].join(', ')}
                    </td>
                    <td className="py-3 pl-4 text-on-surface-variant">
                      {COMPATIBLE_DONORS_FOR_RECIPIENT[group].join(', ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
