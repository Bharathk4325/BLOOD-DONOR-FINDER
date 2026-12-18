import { SafeImage } from '../components/SafeImage';
import { useBloodBank } from '../context/BloodBankContext';
import { STITCH_IMAGES } from '../data/seedData';
import { BLOOD_GROUPS, type BloodGroup, type PageRoute } from '../types';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onQuickSearchBloodGroup: (group: BloodGroup) => void;
  onOpenUrgentBloodRequest: (group?: BloodGroup) => void;
}

export function HomePage({
  onNavigate,
  onQuickSearchBloodGroup,
  onOpenUrgentBloodRequest,
}: HomePageProps) {
  const { donors, requests, currentUser } = useBloodBank();

  const availableCountByGroup = BLOOD_GROUPS.reduce<Record<BloodGroup, number>>((acc, group) => {
    acc[group] = donors.filter((d) => d.bloodGroup === group && d.available).length;
    return acc;
  }, {} as Record<BloodGroup, number>);

  const criticalRequest =
    requests.find((r) => r.urgency === 'Critical' && r.bloodGroup === 'O-') ??
    requests.find((r) => r.urgency === 'Critical') ??
    requests[0];

  const howItWorksSteps: {
    step: number;
    title: string;
    description: string;
    onClick: () => void;
  }[] = [
    {
      step: 1,
      title: 'Register',
      description:
        'Sign up in minutes with your blood group, contact info, and medical eligibility details.',
      onClick: () => onNavigate(currentUser ? 'profile' : 'register'),
    },
    {
      step: 2,
      title: 'Search',
      description:
        'Filter our secure database by location, hospital, and exact blood type matching your need.',
      onClick: () => onNavigate('find-donors'),
    },
    {
      step: 3,
      title: 'Request',
      description:
        'Submit emergency or scheduled blood requirements to instantly notify nearby verified donors.',
      onClick: () => onOpenUrgentBloodRequest(),
    },
    {
      step: 4,
      title: 'Save Lives',
      description:
        'Coordinate donation appointments directly and help restore health within your community.',
      onClick: () => onNavigate('blood-request'),
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 bg-surface-variant text-on-surface-variant px-3 py-1 rounded-full text-label-sm w-max">
            <span className="material-symbols-outlined material-symbols-filled text-sm text-primary">
              favorite
            </span>
            Save lives in your community today
          </div>
          <h1 className="text-display-lg font-display text-on-surface">
            Your One Donation Can Save Three Lives.
          </h1>
          <p className="text-body-lg text-secondary">
            Connecting voluntary blood donors with recipients instantly through a secure,
            responsive, and community-driven healthcare platform.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('find-donors')}
              className="bg-primary text-on-primary px-6 py-3 rounded-lg text-label-lg shadow-sm hover:opacity-90 transition-all text-center cursor-pointer"
            >
              Find Blood Donors
            </button>
            <button
              type="button"
              onClick={() => onNavigate(currentUser ? 'profile' : 'register')}
              className="bg-surface-container-high text-on-surface px-6 py-3 rounded-lg text-label-lg hover:bg-surface-variant transition-all text-center cursor-pointer"
            >
              {currentUser ? 'Manage Donor Profile' : 'Become a Donor'}
            </button>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary to-error rounded-xl blur opacity-20" />
          <div className="relative bg-surface rounded-xl p-4 shadow-sm border border-outline-variant overflow-hidden">
            <SafeImage
              src={STITCH_IMAGES.heroPrimary}
              fallbackSrc={STITCH_IMAGES.heroFallback}
              alt="A compassionate medical volunteer holding a donation kit in a bright, modern clinic filled with soft natural light."
              className="w-full h-80 object-cover rounded-lg"
            />
          </div>
        </div>
      </section>

      {/* Available Blood Groups Grid */}
      <section className="bg-surface-container-low py-16 border-y border-outline-variant">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-headline-lg font-display text-on-surface mb-3">
              Available Blood Groups
            </h2>
            <p className="text-body-md text-secondary">
              Select your required blood type to instantly check active donor availability and
              quick-match requests.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {BLOOD_GROUPS.map((group) => {
              const count = availableCountByGroup[group];
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => onQuickSearchBloodGroup(group)}
                  className="bg-surface p-6 rounded-xl border border-outline-variant text-center hover:border-primary transition-all cursor-pointer group shadow-sm focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className="text-headline-md font-display text-primary block mb-2 group-hover:scale-105 transition-transform">
                    {group}
                  </span>
                  <span className="text-label-sm text-secondary block">Quick Search</span>
                  <span className="text-[11px] text-on-surface-variant/80 block mt-1 tabular-nums">
                    {count} {count === 1 ? 'donor' : 'donors'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-20">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-headline-lg font-display text-on-surface mb-3">How It Works</h2>
          <p className="text-body-md text-secondary">
            A simple, transparent process designed to connect donors and patients in critical
            moments without friction.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {howItWorksSteps.map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={item.onClick}
              className="bg-surface p-8 rounded-xl border border-outline-variant flex flex-col gap-4 relative shadow-sm hover:border-primary transition-colors text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
            >
              <div className="w-12 h-12 bg-primary-container text-on-primary rounded-xl flex items-center justify-center text-headline-md font-display tabular-nums">
                {item.step}
              </div>
              <h3 className="text-headline-sm font-display text-on-surface">{item.title}</h3>
              <p className="text-body-md text-secondary">{item.description}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Why Donate Blood Section */}
      <section className="bg-surface-container py-20">
        <div className="max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-6">
            <h2 className="text-headline-lg font-display text-on-surface">Why Donate Blood?</h2>
            <p className="text-body-lg text-secondary">
              Regular blood donation benefits not only the recipients in critical surgical or trauma
              care but also supports cardiovascular health for the donor.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="flex gap-4">
                <span className="material-symbols-outlined material-symbols-filled text-primary text-3xl shrink-0">
                  health_and_safety
                </span>
                <div>
                  <h4 className="text-headline-sm font-display text-on-surface mb-1">
                    Health Check
                  </h4>
                  <p className="text-body-md text-secondary">
                    Free mini-physical before every donation.
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <span className="material-symbols-outlined material-symbols-filled text-primary text-3xl shrink-0">
                  group
                </span>
                <div>
                  <h4 className="text-headline-sm font-display text-on-surface mb-1">
                    Community Care
                  </h4>
                  <p className="text-body-md text-secondary">
                    Support local hospitals and emergency networks.
                  </p>
                </div>
              </div>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="text-primary font-semibold text-label-lg hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                Check medical eligibility &amp; compatibility guide
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="bg-surface rounded-xl p-4 shadow-sm border border-outline-variant overflow-hidden">
              <SafeImage
                src={STITCH_IMAGES.whyDonatePrimary}
                fallbackSrc={STITCH_IMAGES.whyDonateFallback}
                alt="A serene modern hospital consultation room featuring warm lighting, contemporary medical equipment, and a comfortable donor chair."
                className="w-full h-80 object-cover rounded-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Emergency Request Banner */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <div className="bg-primary-container text-on-primary rounded-xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex flex-col gap-2 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2 text-primary-fixed">
              <span className="material-symbols-outlined material-symbols-filled">error</span>
              <span className="text-label-lg font-semibold tracking-wide">URGENT REQUIREMENT</span>
            </div>
            <h3 className="text-headline-lg font-display text-white">
              {criticalRequest && criticalRequest.bloodGroup === 'O-'
                ? 'Critical Shortage of O- Negative Blood'
                : `Critical Shortage of ${criticalRequest?.bloodGroup ?? 'O-'} Blood`}
            </h3>
            <p className="text-body-md text-primary-fixed">
              Hospitals in your region urgently require {criticalRequest?.bloodGroup ?? 'O-'} donors
              for emergency surgeries. Step forward today.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenUrgentBloodRequest(criticalRequest?.bloodGroup ?? 'O-')}
            className="bg-white text-primary px-8 py-4 rounded-lg text-label-lg font-semibold hover:bg-surface-variant transition-all whitespace-nowrap shadow-sm cursor-pointer"
          >
            Request / Donate Now
          </button>
        </div>
      </section>
    </div>
  );
}
