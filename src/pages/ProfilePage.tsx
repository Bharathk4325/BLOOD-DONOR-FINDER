import { useState } from 'react';
import { useBloodBank } from '../context/BloodBankContext';
import {
  BLOOD_GROUPS,
  getEligibilityInfo,
  type BloodGroup,
  type PageRoute,
} from '../types';

interface ProfilePageProps {
  onNavigate: (page: PageRoute) => void;
}

export function ProfilePage({ onNavigate }: ProfilePageProps) {
  const { currentUser, requests, inquiries, updateProfile, togglePledge, logout } = useBloodBank();

  const [city, setCity] = useState(currentUser?.city ?? '');
  const [hospital, setHospital] = useState(currentUser?.hospital ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(currentUser?.bloodGroup ?? 'O+');
  const [lastDonationDate, setLastDonationDate] = useState(currentUser?.lastDonationDate ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        <h1 className="text-headline-lg font-display text-on-surface mb-3">
          Sign in to access your Donor Profile
        </h1>
        <p className="text-body-md text-secondary mb-6">
          Manage your donation availability, track your 56-day eligibility window, and view active
          pledges.
        </p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="bg-primary text-on-primary px-6 py-3 rounded-lg text-label-lg cursor-pointer"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="bg-surface-container-high text-on-surface px-6 py-3 rounded-lg text-label-lg cursor-pointer"
          >
            Become a Donor
          </button>
        </div>
      </div>
    );
  }

  const eligibility = getEligibilityInfo(currentUser.lastDonationDate);
  const myPledgedRequests = requests.filter((r) =>
    r.pledgedDonorIds.includes(currentUser.donorId),
  );
  const mySubmittedRequests = requests.filter(
    (r) => r.createdByEmail.toLowerCase() === currentUser.email.toLowerCase(),
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      city: city.trim(),
      hospital: hospital.trim(),
      phone: phone.trim(),
      bloodGroup,
      lastDonationDate: lastDonationDate || null,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleSignOut = () => {
    logout();
    onNavigate('home');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">
      {/* Header Summary */}
      <div className="bg-surface-container border border-outline-variant rounded-xl p-6 md:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-xl bg-primary-container text-on-primary font-display text-headline-md font-bold flex items-center justify-center shrink-0">
            {currentUser.bloodGroup}
          </div>
          <div>
            <h1 className="text-headline-lg font-display text-on-surface">{currentUser.name}</h1>
            <p className="text-body-md text-on-surface-variant">
              {currentUser.email} · {currentUser.city} · {eligibility.label}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => updateProfile({ available: !currentUser.available })}
            className={`px-5 py-2.5 rounded-lg text-label-lg font-semibold transition-colors cursor-pointer ${
              currentUser.available
                ? 'bg-primary text-on-primary hover:opacity-90'
                : 'bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-variant'
            }`}
          >
            {currentUser.available ? 'Directory Status: Available' : 'Directory Status: Paused'}
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="px-4 py-2.5 rounded-lg border border-outline-variant bg-surface text-on-surface-variant hover:text-on-surface text-label-lg cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Editable Profile Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 flex flex-col gap-5 shadow-sm"
        >
          <div>
            <h2 className="text-headline-sm font-display text-on-surface">Donor Registry Settings</h2>
            <p className="text-body-md text-secondary mt-0.5">
              Changes immediately synchronize with your public listing in Find Donors.
            </p>
          </div>

          {savedNotice && (
            <div className="bg-surface-container border border-primary/30 text-on-surface px-4 py-3 rounded-lg text-body-md flex items-center gap-2">
              <span className="material-symbols-outlined material-symbols-filled text-primary text-lg">
                check_circle
              </span>
              Donor profile updated.
            </div>
          )}

          <div>
            <label className="block text-label-md text-on-surface-variant mb-1.5">Blood Group</label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
              className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
            >
              {BLOOD_GROUPS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-label-md text-on-surface-variant mb-1.5">City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-label-md text-on-surface-variant mb-1.5">Phone</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-label-md text-on-surface-variant mb-1.5">
              Preferred Hospital / Blood Bank
            </label>
            <input
              type="text"
              required
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-label-md text-on-surface-variant mb-1.5">
              Last Whole-Blood Donation Date
            </label>
            <input
              type="date"
              value={lastDonationDate}
              onChange={(e) => setLastDonationDate(e.target.value)}
              className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="bg-primary text-on-primary px-6 py-2.5 rounded-lg text-label-lg font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Save Profile Changes
            </button>
          </div>
        </form>

        {/* Pledges & Activity */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          {/* Active Pledges */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-headline-sm font-display text-on-surface">
                My Donation Pledges ({myPledgedRequests.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('blood-request')}
                className="text-label-md text-primary font-semibold hover:underline cursor-pointer"
              >
                View All Requests
              </button>
            </div>

            {myPledgedRequests.length === 0 ? (
              <p className="text-body-md text-secondary">
                You have not pledged to any active blood requests yet. Browse urgent cases in Blood
                Request to step forward.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {myPledgedRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-body-lg font-semibold text-on-surface">
                        {req.patientName} ({req.bloodGroup})
                      </p>
                      <p className="text-body-md text-secondary">
                        {req.hospital} · {req.contactPhone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePledge(req.id)}
                      className="text-label-md text-primary hover:underline shrink-0 cursor-pointer"
                    >
                      Cancel Pledge
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Submitted Blood Requests & Direct Inquiries */}
          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 shadow-sm">
            <h2 className="text-headline-sm font-display text-on-surface mb-4">
              Recent Coordination Activity
            </h2>
            {mySubmittedRequests.length === 0 && inquiries.length === 0 ? (
              <p className="text-body-md text-secondary">
                No submitted blood requests or direct donor inquiries recorded in this session yet.
              </p>
            ) : (
              <div className="flex flex-col gap-3">
                {mySubmittedRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-3.5 rounded-lg bg-surface border border-outline-variant/70"
                  >
                    <p className="text-body-md font-semibold text-on-surface">
                      Blood Request: {req.patientName} ({req.bloodGroup})
                    </p>
                    <p className="text-label-md text-secondary tabular-nums">
                      {req.unitsPledged}/{req.unitsRequired} units pledged · {req.hospital}
                    </p>
                  </div>
                ))}
                {inquiries.slice(0, 4).map((inq) => (
                  <div
                    key={inq.id}
                    className="p-3.5 rounded-lg bg-surface border border-outline-variant/70"
                  >
                    <p className="text-body-md font-semibold text-on-surface">
                      Donor Outreach: {inq.donorName} ({inq.donorBloodGroup})
                    </p>
                    <p className="text-label-md text-secondary">
                      {inq.hospital} · {inq.urgency} priority
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
