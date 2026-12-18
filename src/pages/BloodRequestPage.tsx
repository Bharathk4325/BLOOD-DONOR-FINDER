import { useMemo, useState } from 'react';
import { useBloodBank } from '../context/BloodBankContext';
import {
  BLOOD_GROUPS,
  COMPATIBLE_DONORS_FOR_RECIPIENT,
  type BloodGroup,
  type UrgencyLevel,
} from '../types';

interface BloodRequestPageProps {
  initialTab?: 'active' | 'submit';
  initialBloodGroupFilter?: BloodGroup | 'ALL';
  onFindCompatibleDonors: (group: BloodGroup) => void;
}

export function BloodRequestPage({
  initialTab = 'active',
  initialBloodGroupFilter = 'ALL',
  onFindCompatibleDonors,
}: BloodRequestPageProps) {
  const { requests, donors, currentUser, addBloodRequest, togglePledge } = useBloodBank();

  const [tab, setTab] = useState<'active' | 'submit'>(initialTab);
  const [urgencyFilter, setUrgencyFilter] = useState<'ALL' | UrgencyLevel>('ALL');
  const [groupFilter, setGroupFilter] = useState<BloodGroup | 'ALL'>(initialBloodGroupFilter);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    message: string;
    bloodGroup?: BloodGroup;
  } | null>(null);

  // New request form state
  const [patientName, setPatientName] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>(
    initialBloodGroupFilter === 'ALL' ? 'O-' : initialBloodGroupFilter,
  );
  const [unitsRequired, setUnitsRequired] = useState(2);
  const [urgency, setUrgency] = useState<UrgencyLevel>('Urgent');
  const [hospital, setHospital] = useState('');
  const [city, setCity] = useState('');
  const [contactName, setContactName] = useState(currentUser?.name ?? '');
  const [contactPhone, setContactPhone] = useState(currentUser?.phone ?? '');
  const [neededBy, setNeededBy] = useState('Within 24 hours');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const activeDonorId = currentUser?.donorId ?? 'guest-donor';

  const filteredRequests = useMemo(() => {
    const urgencyRank: Record<UrgencyLevel, number> = {
      Critical: 0,
      Urgent: 1,
      Scheduled: 2,
    };
    return requests
      .filter((req) => {
        if (urgencyFilter !== 'ALL' && req.urgency !== urgencyFilter) return false;
        if (groupFilter !== 'ALL' && req.bloodGroup !== groupFilter) return false;
        return true;
      })
      .sort((a, b) => urgencyRank[a.urgency] - urgencyRank[b.urgency]);
  }, [requests, urgencyFilter, groupFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (
      !patientName.trim() ||
      !hospital.trim() ||
      !city.trim() ||
      !contactName.trim() ||
      !contactPhone.trim()
    ) {
      setFormError('Please fill out all required patient, hospital, and contact fields.');
      return;
    }

    const created = addBloodRequest({
      patientName,
      bloodGroup,
      unitsRequired,
      urgency,
      hospital,
      city,
      contactName,
      contactPhone,
      neededBy: neededBy.trim() || 'As soon as possible',
      notes: notes.trim() || 'Verified hospital intake desk available for immediate screening.',
    });

    const compatibleTypes = COMPATIBLE_DONORS_FOR_RECIPIENT[created.bloodGroup];
    const matchingDonorCount = donors.filter(
      (d) => d.available && compatibleTypes.includes(d.bloodGroup),
    ).length;

    setPatientName('');
    setHospital('');
    setCity('');
    setNotes('');
    setGroupFilter('ALL');
    setUrgencyFilter('ALL');
    setTab('active');
    setFeedbackBanner({
      message: `Blood request published for ${created.patientName} (${created.bloodGroup}, ${created.unitsRequired} units). ${matchingDonorCount} compatible donors are currently active in our directory.`,
      bloodGroup: created.bloodGroup,
    });
  };

  const handlePledge = (requestId: string, reqBloodGroup: BloodGroup) => {
    const result = togglePledge(requestId);
    setFeedbackBanner({
      message: result.pledged
        ? `Thank you for pledging a ${reqBloodGroup} donation. The hospital coordinator details are listed on the card for direct intake.`
        : 'Your donation pledge has been removed from this request.',
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-label-md text-primary font-semibold mb-2">
            Hospital &amp; Community Dispatch
          </p>
          <h1 className="text-headline-lg md:text-display-lg font-display text-on-surface">
            Blood Requests
          </h1>
          <p className="text-body-lg text-secondary mt-2 max-w-2xl">
            Respond to live emergency and scheduled blood shortages or submit a new patient
            requirement to alert nearby verified donors.
          </p>
        </div>

        <div className="inline-flex p-1 bg-surface-container rounded-xl border border-outline-variant self-start md:self-auto">
          <button
            type="button"
            onClick={() => setTab('active')}
            className={`px-5 py-2.5 rounded-lg text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'active'
                ? 'bg-primary text-on-primary font-semibold shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Active Requests ({requests.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('submit')}
            className={`px-5 py-2.5 rounded-lg text-label-lg transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'submit'
                ? 'bg-primary text-on-primary font-semibold shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Submit New Request
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackBanner && (
        <div className="mb-8 bg-surface-container border border-primary/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined material-symbols-filled text-primary text-xl mt-0.5">
              check_circle
            </span>
            <p className="text-body-md text-on-surface">{feedbackBanner.message}</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {feedbackBanner.bloodGroup && (
              <button
                type="button"
                onClick={() => onFindCompatibleDonors(feedbackBanner.bloodGroup!)}
                className="bg-primary text-on-primary px-4 py-2 rounded-lg text-label-md hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                View {feedbackBanner.bloodGroup} Donors
              </button>
            )}
            <button
              type="button"
              onClick={() => setFeedbackBanner(null)}
              className="text-label-md text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {tab === 'active' ? (
        <div>
          {/* Filter Controls */}
          <div className="bg-surface-container-low border border-outline-variant rounded-xl p-5 mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-label-md text-on-surface-variant mr-1">Urgency:</span>
              {(['ALL', 'Critical', 'Urgent', 'Scheduled'] as const).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setUrgencyFilter(level)}
                  className={`px-3.5 py-1.5 rounded-lg text-label-md border transition-colors cursor-pointer whitespace-nowrap ${
                    urgencyFilter === level
                      ? 'bg-primary text-on-primary border-primary font-semibold'
                      : 'bg-surface text-on-surface border-outline-variant hover:border-primary'
                  }`}
                >
                  {level === 'ALL' ? 'All Urgencies' : level}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-label-md text-on-surface-variant mr-1">Blood Type:</span>
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value as BloodGroup | 'ALL')}
                aria-label="Filter blood requests by blood group"
                className="bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2 text-body-md text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="ALL">All Blood Groups</option>
                {BLOOD_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Request Cards */}
          {filteredRequests.length === 0 ? (
            <div className="bg-surface-container-low border border-outline-variant rounded-xl p-12 text-center">
              <h2 className="text-headline-sm font-display text-on-surface mb-2">
                No active blood requests match your filter
              </h2>
              <p className="text-body-md text-secondary mb-6">
                Reset filters to view all community cases or submit a new hospital request.
              </p>
              <button
                type="button"
                onClick={() => {
                  setUrgencyFilter('ALL');
                  setGroupFilter('ALL');
                }}
                className="bg-primary text-on-primary px-5 py-2.5 rounded-lg text-label-lg cursor-pointer"
              >
                Show All Active Requests
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredRequests.map((req) => {
                const isPledged = req.pledgedDonorIds.includes(activeDonorId);
                const pct = Math.min(100, Math.round((req.unitsPledged / req.unitsRequired) * 100));
                const remaining = Math.max(0, req.unitsRequired - req.unitsPledged);
                const compatibleList = COMPATIBLE_DONORS_FOR_RECIPIENT[req.bloodGroup];

                return (
                  <article
                    key={req.id}
                    className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col justify-between gap-5 shadow-sm"
                  >
                    <div>
                      {/* Top Row */}
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div>
                          <div className="flex items-center gap-2 text-label-md mb-1.5">
                            <span
                              className={`inline-flex items-center gap-1 font-semibold ${
                                req.urgency === 'Critical'
                                  ? 'text-error'
                                  : req.urgency === 'Urgent'
                                    ? 'text-primary'
                                    : 'text-tertiary'
                              }`}
                            >
                              <span className="material-symbols-outlined material-symbols-filled text-base">
                                {req.urgency === 'Critical'
                                  ? 'error'
                                  : req.urgency === 'Urgent'
                                    ? 'schedule'
                                    : 'event'}
                              </span>
                              {req.urgency} Priority
                            </span>
                            <span aria-hidden="true" className="text-outline">
                              ·
                            </span>
                            <span className="text-on-surface-variant">Needed {req.neededBy}</span>
                          </div>
                          <h2 className="text-headline-sm font-display text-on-surface">
                            {req.patientName}
                          </h2>
                          <p className="text-body-md text-secondary mt-0.5">
                            {req.hospital} · {req.city}
                          </p>
                        </div>

                        <div className="w-14 h-14 rounded-xl bg-primary-container text-on-primary font-display text-headline-sm font-bold flex items-center justify-center shrink-0">
                          {req.bloodGroup}
                        </div>
                      </div>

                      {/* Notes */}
                      <p className="text-body-md text-on-surface-variant leading-relaxed mb-5">
                        {req.notes}
                      </p>

                      {/* Progress Bar */}
                      <div className="bg-surface-container-low rounded-lg p-4 border border-outline-variant/60 mb-4">
                        <div className="flex justify-between items-center text-label-md mb-2">
                          <span className="text-on-surface font-semibold tabular-nums">
                            {req.unitsPledged} of {req.unitsRequired} units pledged
                          </span>
                          <span className="text-on-surface-variant tabular-nums">
                            {remaining === 0
                              ? 'Target met'
                              : `${remaining} ${remaining === 1 ? 'unit' : 'units'} still needed`}
                          </span>
                        </div>
                        <div className="w-full h-2 bg-surface-variant rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <p className="text-label-sm text-secondary mt-2">
                          Compatible donor types: {compatibleList.join(', ')}
                        </p>
                      </div>

                      {/* Contact Info */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-md text-on-surface-variant">
                        <span>Contact: {req.contactName}</span>
                        <span aria-hidden="true">·</span>
                        <a
                          href={`tel:${req.contactPhone.replace(/[^0-9+]/g, '')}`}
                          className="text-primary font-medium hover:underline tabular-nums"
                        >
                          {req.contactPhone}
                        </a>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-outline-variant/60">
                      <button
                        type="button"
                        onClick={() => handlePledge(req.id, req.bloodGroup)}
                        className={`flex-1 px-5 py-2.5 rounded-lg text-label-lg font-semibold transition-all cursor-pointer whitespace-nowrap ${
                          isPledged
                            ? 'bg-surface-container-high text-primary border border-primary hover:bg-surface-variant'
                            : 'bg-primary text-on-primary hover:opacity-90'
                        }`}
                      >
                        {isPledged ? 'Pledged — Cancel Pledge' : 'Pledge to Donate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onFindCompatibleDonors(req.bloodGroup)}
                        className="px-4 py-2.5 rounded-lg bg-surface-container-high text-on-surface text-label-lg hover:bg-surface-variant transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Find {req.bloodGroup} Donors
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Submit Request Form */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-8 flex flex-col gap-6 shadow-sm"
          >
            <div>
              <h2 className="text-headline-md font-display text-on-surface">
                Submit a Blood Requirement
              </h2>
              <p className="text-body-md text-secondary mt-1">
                Verified details help regional blood donors and hospital coordinators respond faster.
              </p>
            </div>

            {formError && (
              <div className="bg-error-container text-on-error-container px-4 py-3 rounded-lg text-body-md">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-label-md text-on-surface-variant mb-1.5">
                  Patient Name or Hospital Case ID *
                </label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g., Maria Santos or Ward 4 Case #219"
                  className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-label-md text-on-surface-variant mb-1.5">
                  Urgency Level *
                </label>
                <select
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="Critical">Critical — Immediate Emergency</option>
                  <option value="Urgent">Urgent — Needed Within 24 Hours</option>
                  <option value="Scheduled">Scheduled — Planned Surgery / Transfusion</option>
                </select>
              </div>
            </div>

            {/* Blood Group Selector */}
            <div>
              <label className="block text-label-md text-on-surface-variant mb-2">
                Required Blood Group *
              </label>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {BLOOD_GROUPS.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setBloodGroup(g)}
                    className={`py-2.5 rounded-lg border font-display text-label-lg transition-colors cursor-pointer ${
                      bloodGroup === g
                        ? 'bg-primary text-on-primary border-primary font-bold'
                        : 'bg-surface text-primary border-outline-variant hover:border-primary font-semibold'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-label-md text-on-surface-variant mb-1.5">
                  Units Required *
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  required
                  value={unitsRequired}
                  onChange={(e) => setUnitsRequired(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-label-md text-on-surface-variant mb-1.5">
                  Required By Window *
                </label>
                <input
                  type="text"
                  required
                  value={neededBy}
                  onChange={(e) => setNeededBy(e.target.value)}
                  placeholder="e.g., Within 4 hours, Today by 6:00 PM"
                  className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-label-md text-on-surface-variant mb-1.5">
                  Hospital / Medical Center *
                </label>
                <input
                  type="text"
                  required
                  value={hospital}
                  onChange={(e) => setHospital(e.target.value)}
                  placeholder="e.g., UCSF Medical Center"
                  className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-label-md text-on-surface-variant mb-1.5">
                  City / Region *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g., San Francisco"
                  className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-label-md text-on-surface-variant mb-1.5">
                  Coordinator / Family Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Full name"
                  className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-label-md text-on-surface-variant mb-1.5">
                  Contact Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="(415) 555-0192"
                  className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="block text-label-md text-on-surface-variant mb-1.5">
                Clinical Notes &amp; Donor Wing Instructions
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Mention blood bank floor, patient reference number, or whether compatible red cell donors are accepted..."
                className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="submit"
                className="bg-primary text-on-primary px-7 py-3 rounded-lg text-label-lg font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                Publish Blood Request
              </button>
              <button
                type="button"
                onClick={() => setTab('active')}
                className="bg-surface-container-high text-on-surface px-5 py-3 rounded-lg text-label-lg hover:bg-surface-variant transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>

          {/* Clinical Checklist Sidebar */}
          <aside className="lg:col-span-4 bg-surface-container-low border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
            <div>
              <h3 className="text-headline-sm font-display text-on-surface mb-1">
                Live Compatibility Preview
              </h3>
              <p className="text-body-md text-secondary">
                For <strong className="text-primary">{bloodGroup}</strong> requests, the following
                donor blood groups are medically compatible for red blood cell transfusion:
              </p>
              <p className="text-headline-sm font-display text-primary mt-3">
                {COMPATIBLE_DONORS_FOR_RECIPIENT[bloodGroup].join(' · ')}
              </p>
              <p className="text-label-md text-on-surface-variant mt-2 tabular-nums">
                {
                  donors.filter(
                    (d) =>
                      d.available &&
                      COMPATIBLE_DONORS_FOR_RECIPIENT[bloodGroup].includes(d.bloodGroup),
                  ).length
                }{' '}
                compatible voluntary donors currently available.
              </p>
            </div>

            <div className="border-t border-outline-variant pt-5">
              <h3 className="text-body-lg font-semibold text-on-surface mb-2">
                Before Submitting
              </h3>
              <ul className="flex flex-col gap-2.5 text-body-md text-secondary">
                <li>1. Confirm the patient’s verified ABO/Rh type with the attending hospital.</li>
                <li>2. Provide a direct hospital blood bank desk number whenever possible.</li>
                <li>3. All voluntary donations require standard on-site hospital cross-matching.</li>
              </ul>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
