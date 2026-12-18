import { useMemo, useState } from 'react';
import { useBloodBank } from '../context/BloodBankContext';
import {
  BLOOD_GROUPS,
  COMPATIBLE_DONORS_FOR_RECIPIENT,
  getEligibilityInfo,
  type BloodGroup,
  type Donor,
  type PageRoute,
  type UrgencyLevel,
} from '../types';

interface FindDonorsPageProps {
  initialBloodGroup: BloodGroup | 'ALL';
  onBloodGroupChange: (group: BloodGroup | 'ALL') => void;
  onNavigate: (page: PageRoute) => void;
}

export function FindDonorsPage({
  initialBloodGroup,
  onBloodGroupChange,
  onNavigate,
}: FindDonorsPageProps) {
  const { donors, currentUser, sendDirectInquiry } = useBloodBank();

  const [selectedGroup, setSelectedGroup] = useState<BloodGroup | 'ALL'>(initialBloodGroup);
  const [matchMode, setMatchMode] = useState<'exact' | 'compatible'>('exact');
  const [searchQuery, setSearchQuery] = useState('');
  const [availableOnly, setAvailableOnly] = useState(true);
  const [sortBy, setSortBy] = useState<'distance' | 'donations' | 'name'>('distance');

  // Direct coordination modal state
  const [activeDonor, setActiveDonor] = useState<Donor | null>(null);
  const [requesterName, setRequesterName] = useState(currentUser?.name ?? '');
  const [hospital, setHospital] = useState('');
  const [contactPhone, setContactPhone] = useState(currentUser?.phone ?? '');
  const [urgency, setUrgency] = useState<UrgencyLevel>('Urgent');
  const [message, setMessage] = useState('');
  const [confirmationNote, setConfirmationNote] = useState<string | null>(null);

  const handleSelectGroup = (group: BloodGroup | 'ALL') => {
    setSelectedGroup(group);
    onBloodGroupChange(group);
  };

  const compatibleTypes = useMemo(() => {
    if (selectedGroup === 'ALL') return BLOOD_GROUPS;
    return matchMode === 'exact'
      ? [selectedGroup]
      : COMPATIBLE_DONORS_FOR_RECIPIENT[selectedGroup];
  }, [selectedGroup, matchMode]);

  const filteredDonors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return donors
      .filter((donor) => {
        if (selectedGroup !== 'ALL' && !compatibleTypes.includes(donor.bloodGroup)) {
          return false;
        }
        if (availableOnly && !donor.available) {
          return false;
        }
        if (q) {
          const hay = `${donor.name} ${donor.city} ${donor.hospital} ${donor.bloodGroup}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'distance') return a.distanceKm - b.distanceKm;
        if (sortBy === 'donations') return b.donationsCount - a.donationsCount;
        return a.name.localeCompare(b.name);
      });
  }, [donors, selectedGroup, compatibleTypes, availableOnly, searchQuery, sortBy]);

  const openContactModal = (donor: Donor) => {
    setActiveDonor(donor);
    setHospital(donor.hospital);
    setRequesterName(currentUser?.name ?? '');
    setContactPhone(currentUser?.phone ?? '');
    setUrgency('Urgent');
    setMessage('');
    setConfirmationNote(null);
  };

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDonor || !requesterName.trim() || !hospital.trim() || !contactPhone.trim()) return;
    sendDirectInquiry({
      donorId: activeDonor.id,
      donorName: activeDonor.name,
      donorBloodGroup: activeDonor.bloodGroup,
      requesterName: requesterName.trim(),
      hospital: hospital.trim(),
      contactPhone: contactPhone.trim(),
      urgency,
      message:
        message.trim() ||
        `Requesting ${activeDonor.bloodGroup} blood donation coordination at ${hospital.trim()}.`,
    });
    setConfirmationNote(
      `Coordination request sent to ${activeDonor.name} (${activeDonor.bloodGroup}). Expected response time: ${activeDonor.responseTime}.`,
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <p className="text-label-md text-primary font-semibold mb-2">Verified Donor Directory</p>
          <h1 className="text-headline-lg md:text-display-lg font-display text-on-surface">
            Find Blood Donors
          </h1>
          <p className="text-body-lg text-secondary mt-2 max-w-2xl">
            Search active voluntary donors by exact or medically compatible blood type, city, and
            partner hospital.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('blood-request')}
          className="bg-primary text-on-primary px-5 py-3 rounded-lg text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap self-start md:self-auto cursor-pointer"
        >
          Post Urgent Blood Request
        </button>
      </div>

      {/* Filter Panel */}
      <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6 mb-8 flex flex-col gap-5">
        {/* Blood Group Selector */}
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-label-lg text-on-surface font-semibold">
              Required Recipient Blood Group
            </span>
            {selectedGroup !== 'ALL' && (
              <div className="inline-flex items-center p-1 bg-surface-container rounded-lg border border-outline-variant/60">
                <button
                  type="button"
                  onClick={() => setMatchMode('exact')}
                  className={`px-3 py-1 rounded-md text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                    matchMode === 'exact'
                      ? 'bg-primary text-on-primary font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  Exact Match ({selectedGroup})
                </button>
                <button
                  type="button"
                  onClick={() => setMatchMode('compatible')}
                  className={`px-3 py-1 rounded-md text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                    matchMode === 'compatible'
                      ? 'bg-primary text-on-primary font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  All Compatible Donors
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleSelectGroup('ALL')}
              className={`px-4 py-2 rounded-lg text-label-lg border transition-colors cursor-pointer whitespace-nowrap ${
                selectedGroup === 'ALL'
                  ? 'bg-primary text-on-primary border-primary font-semibold'
                  : 'bg-surface text-on-surface border-outline-variant hover:border-primary'
              }`}
            >
              All Types
            </button>
            {BLOOD_GROUPS.map((group) => {
              const active = selectedGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => handleSelectGroup(group)}
                  className={`px-4 py-2 rounded-lg text-label-lg border transition-colors cursor-pointer whitespace-nowrap font-display ${
                    active
                      ? 'bg-primary text-on-primary border-primary font-bold'
                      : 'bg-surface text-primary border-outline-variant hover:border-primary font-semibold'
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>

          {selectedGroup !== 'ALL' && (
            <p className="text-body-md text-on-surface-variant">
              Clinical compatibility: recipients with <strong className="text-on-surface">{selectedGroup}</strong>{' '}
              can receive compatible red cells from{' '}
              <strong className="text-primary">
                {COMPATIBLE_DONORS_FOR_RECIPIENT[selectedGroup].join(', ')}
              </strong>
              .
            </p>
          )}
        </div>

        {/* Search, Availability, Sort */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-3 border-t border-outline-variant/60">
          <div className="md:col-span-6 relative">
            <span className="material-symbols-outlined text-on-surface-variant text-xl absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by city, hospital, or donor name..."
              aria-label="Search donors by city, hospital, or name"
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-11 pr-4 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'distance' | 'donations' | 'name')}
              aria-label="Sort donors"
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="distance">Sort: Nearest First</option>
              <option value="donations">Sort: Most Donations</option>
              <option value="name">Sort: Name (A–Z)</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-center">
            <label className="flex items-center gap-2.5 text-body-md text-on-surface cursor-pointer select-none">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="w-4 h-4 accent-primary rounded"
              />
              Available donors only
            </label>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <p className="text-body-md text-on-surface-variant tabular-nums">
          Showing <strong className="text-on-surface">{filteredDonors.length}</strong>{' '}
          {filteredDonors.length === 1 ? 'donor' : 'donors'}
          {selectedGroup !== 'ALL' && (
            <span>
              {' '}
              for <strong className="text-primary">{selectedGroup}</strong> (
              {matchMode === 'exact' ? 'exact match' : 'compatible match'})
            </span>
          )}
        </p>
        {(selectedGroup !== 'ALL' || searchQuery || !availableOnly) && (
          <button
            type="button"
            onClick={() => {
              handleSelectGroup('ALL');
              setSearchQuery('');
              setAvailableOnly(true);
              setMatchMode('exact');
            }}
            className="text-label-lg text-primary hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Donor Cards Grid */}
      {filteredDonors.length === 0 ? (
        <div className="bg-surface-container-low border border-outline-variant rounded-xl p-12 text-center">
          <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-3 block">
            person_search
          </span>
          <h2 className="text-headline-sm font-display text-on-surface mb-2">
            No matching donors found
          </h2>
          <p className="text-body-md text-secondary max-w-md mx-auto mb-6">
            Try switching to “All Compatible Donors”, broadening your city filter, or submitting a
            regional blood request to alert donors nearby.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {selectedGroup !== 'ALL' && matchMode === 'exact' && (
              <button
                type="button"
                onClick={() => setMatchMode('compatible')}
                className="bg-surface-container-high text-on-surface px-5 py-2.5 rounded-lg text-label-lg hover:bg-surface-variant transition-colors cursor-pointer"
              >
                Show Compatible Blood Types
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('blood-request')}
              className="bg-primary text-on-primary px-5 py-2.5 rounded-lg text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
            >
              Submit Blood Request
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDonors.map((donor) => {
            const eligibility = getEligibilityInfo(donor.lastDonationDate);
            return (
              <article
                key={donor.id}
                className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col justify-between gap-5 shadow-sm hover:border-primary/70 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h3 className="text-headline-sm font-display text-on-surface">
                        {donor.name}
                      </h3>
                      <div className="flex items-center gap-2 text-label-md text-on-surface-variant mt-1">
                        <span>{donor.city}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{donor.distanceKm.toFixed(1)} km away</span>
                        {donor.verified && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-primary font-medium">Verified</span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="w-13 h-13 rounded-xl bg-surface-container-high text-primary font-display text-headline-sm font-bold flex items-center justify-center shrink-0">
                      {donor.bloodGroup}
                    </div>
                  </div>

                  <dl className="flex flex-col gap-2 text-body-md border-t border-outline-variant/50 pt-4">
                    <div className="flex justify-between gap-2">
                      <dt className="text-secondary">Preferred Center</dt>
                      <dd className="text-on-surface font-medium text-right truncate max-w-[60%]">
                        {donor.hospital}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-secondary">Donation History</dt>
                      <dd className="text-on-surface font-medium tabular-nums">
                        {donor.donationsCount} {donor.donationsCount === 1 ? 'donation' : 'donations'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-secondary">Status</dt>
                      <dd
                        className={`font-medium ${
                          donor.available && eligibility.eligible
                            ? 'text-primary'
                            : 'text-on-surface-variant'
                        }`}
                      >
                        {!donor.available ? 'Currently paused' : eligibility.label}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-secondary">Typical Response</dt>
                      <dd className="text-on-surface tabular-nums">{donor.responseTime}</dd>
                    </div>
                  </dl>
                </div>

                <div className="flex items-center gap-3 pt-2 border-t border-outline-variant/50">
                  <button
                    type="button"
                    disabled={!donor.available}
                    onClick={() => openContactModal(donor)}
                    className={`flex-1 px-4 py-2.5 rounded-lg text-label-lg font-medium transition-opacity cursor-pointer ${
                      donor.available
                        ? 'bg-primary text-on-primary hover:opacity-90'
                        : 'bg-secondary-container text-on-secondary-container cursor-not-allowed'
                    }`}
                  >
                    {donor.available ? 'Request Donation' : 'Unavailable'}
                  </button>
                  <a
                    href={`tel:${donor.phone.replace(/[^0-9+]/g, '')}`}
                    className="px-3.5 py-2.5 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high transition-colors text-label-lg whitespace-nowrap"
                    title={`Call ${donor.phone}`}
                  >
                    Call
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Coordinate Donation Modal */}
      {activeDonor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/55 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-donor-title"
          onClick={() => setActiveDonor(null)}
        >
          <div
            className="bg-surface border border-outline-variant rounded-xl max-w-lg w-full overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 bg-surface-container border-b border-outline-variant flex items-center justify-between gap-4">
              <div>
                <h2 id="contact-donor-title" className="text-headline-sm font-display text-on-surface">
                  Coordinate Donation with {activeDonor.name}
                </h2>
                <p className="text-body-md text-secondary mt-0.5">
                  Blood Group {activeDonor.bloodGroup} · {activeDonor.city} · {activeDonor.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveDonor(null)}
                className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
                aria-label="Close coordination dialog"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6">
              {confirmationNote ? (
                <div className="flex flex-col items-center text-center py-4 gap-3">
                  <span className="material-symbols-outlined material-symbols-filled text-primary text-4xl">
                    check_circle
                  </span>
                  <h3 className="text-headline-sm font-display text-on-surface">
                    Coordination Request Sent
                  </h3>
                  <p className="text-body-md text-secondary">{confirmationNote}</p>
                  <div className="flex gap-3 pt-3">
                    <button
                      type="button"
                      onClick={() => setActiveDonor(null)}
                      className="bg-primary text-on-primary px-6 py-2.5 rounded-lg text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSendInquiry} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-label-md text-on-surface-variant mb-1">
                        Your Name / Coordinator
                      </label>
                      <input
                        type="text"
                        required
                        value={requesterName}
                        onChange={(e) => setRequesterName(e.target.value)}
                        placeholder="Full name"
                        className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-label-md text-on-surface-variant mb-1">
                        Contact Phone
                      </label>
                      <input
                        type="tel"
                        required
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="(415) 555-0190"
                        className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-label-md text-on-surface-variant mb-1">
                        Hospital / Blood Center
                      </label>
                      <input
                        type="text"
                        required
                        value={hospital}
                        onChange={(e) => setHospital(e.target.value)}
                        className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-label-md text-on-surface-variant mb-1">
                        Urgency Level
                      </label>
                      <select
                        value={urgency}
                        onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                        className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                      >
                        <option value="Critical">Critical (Immediate)</option>
                        <option value="Urgent">Urgent (Within 24h)</option>
                        <option value="Scheduled">Scheduled Procedure</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-label-md text-on-surface-variant mb-1">
                      Appointment Details &amp; Notes
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Include blood bank desk location, preferred arrival window, or case reference..."
                      className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveDonor(null)}
                      className="bg-surface-container-high text-on-surface px-5 py-2.5 rounded-lg text-label-lg hover:bg-surface-variant transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-primary text-on-primary px-6 py-2.5 rounded-lg text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Send Coordination Request
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
