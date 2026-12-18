import { useState } from 'react';
import { useBloodBank } from '../context/BloodBankContext';
import { BLOOD_GROUPS, type BloodGroup, type PageRoute } from '../types';

interface AuthPageProps {
  onNavigate: (page: PageRoute) => void;
}

export function LoginPage({ onNavigate }: AuthPageProps) {
  const { login, loginAsDemo } = useBloodBank();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in.');
      return;
    }
    onNavigate('profile');
  };

  const handleDemoLogin = () => {
    loginAsDemo();
    onNavigate('profile');
  };

  return (
    <div className="max-w-md mx-auto px-6 py-16">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-8 shadow-sm">
        <div className="flex items-center gap-2.5 mb-4">
          <span className="material-symbols-outlined material-symbols-filled text-primary text-2xl">
            water_drop
          </span>
          <span className="text-label-lg font-semibold text-primary">Donor Portal</span>
        </div>

        <h1 className="text-headline-lg font-display text-on-surface mb-2">Welcome Back</h1>
        <p className="text-body-md text-secondary mb-6">
          Sign in to manage your donor availability, eligibility schedule, and pledged blood
          requests.
        </p>

        {error && (
          <div className="bg-error-container text-on-error-container px-4 py-3 rounded-lg text-body-md mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-label-md text-on-surface-variant mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="donor@example.org"
              className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-label-md text-on-surface-variant mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-primary text-on-primary py-3 rounded-lg text-label-lg font-semibold hover:opacity-90 transition-opacity mt-2 cursor-pointer"
          >
            Sign In
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px bg-outline-variant flex-1" />
          <span className="text-label-sm text-secondary">Quick Demo Access</span>
          <div className="h-px bg-outline-variant flex-1" />
        </div>

        <button
          type="button"
          onClick={handleDemoLogin}
          className="w-full bg-surface-container-high text-on-surface py-2.5 px-4 rounded-lg text-label-lg hover:bg-surface-variant transition-colors cursor-pointer"
        >
          Sign In as Demo Donor (Dr. Maya Lin · O-)
        </button>

        <p className="text-body-md text-secondary text-center mt-6">
          New voluntary donor?{' '}
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="text-primary font-semibold hover:underline cursor-pointer"
          >
            Register here
          </button>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage({ onNavigate }: AuthPageProps) {
  const { registerDonor } = useBloodBank();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState(28);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [city, setCity] = useState('');
  const [hospital, setHospital] = useState('');
  const [lastDonationDate, setLastDonationDate] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (age < 18 || age > 65) {
      setError('Voluntary donors must be between 18 and 65 years old.');
      return;
    }
    if (password.length < 6) {
      setError('Please choose a password with at least 6 characters.');
      return;
    }
    if (!consentChecked) {
      setError('Please confirm the voluntary donor eligibility statement to continue.');
      return;
    }

    const res = registerDonor({
      name,
      email,
      password,
      bloodGroup,
      city,
      hospital,
      phone,
      age,
      lastDonationDate: lastDonationDate || null,
    });

    if (!res.ok) {
      setError(res.error ?? 'Registration could not be completed.');
      return;
    }

    onNavigate('profile');
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 md:p-10 shadow-sm">
        <div className="mb-8">
          <p className="text-label-md text-primary font-semibold mb-1.5">
            Voluntary Donor Registration
          </p>
          <h1 className="text-headline-lg font-display text-on-surface">Become a Blood Donor</h1>
          <p className="text-body-md text-secondary mt-1.5">
            Join the regional registry so hospitals and patients can match with your blood group
            during urgent moments. Your profile is immediately active and editable anytime.
          </p>
        </div>

        {error && (
          <div className="bg-error-container text-on-error-container px-4 py-3 rounded-lg text-body-md mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Blood Group Selection */}
          <div>
            <label className="block text-label-md text-on-surface-variant mb-2">
              Your Blood Group *
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {BLOOD_GROUPS.map((group) => (
                <button
                  key={group}
                  type="button"
                  onClick={() => setBloodGroup(group)}
                  className={`py-2.5 rounded-lg border font-display text-label-lg transition-colors cursor-pointer ${
                    bloodGroup === group
                      ? 'bg-primary text-on-primary border-primary font-bold'
                      : 'bg-surface text-primary border-outline-variant hover:border-primary font-semibold'
                  }`}
                >
                  {group}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-label-md text-on-surface-variant mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Jordan Rivera"
                className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-label-md text-on-surface-variant mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@example.org"
                className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-label-md text-on-surface-variant mb-1.5">
                Password *
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-label-md text-on-surface-variant mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(415) 555-0144"
                className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-label-md text-on-surface-variant mb-1.5">
                Age (18–65) *
              </label>
              <input
                type="number"
                min={18}
                max={65}
                required
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface tabular-nums focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-label-md text-on-surface-variant mb-1.5">City *</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g., San Francisco"
                className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-label-md text-on-surface-variant mb-1.5">
                Preferred Hospital / Blood Center *
              </label>
              <input
                type="text"
                required
                value={hospital}
                onChange={(e) => setHospital(e.target.value)}
                placeholder="e.g., UCSF Parnassus Medical Center"
                className="w-full bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-label-md text-on-surface-variant mb-1.5">
              Last Whole-Blood Donation Date (Optional)
            </label>
            <input
              type="date"
              value={lastDonationDate}
              onChange={(e) => setLastDonationDate(e.target.value)}
              className="w-full sm:w-64 bg-surface border border-outline-variant rounded-lg px-3.5 py-2.5 text-body-md text-on-surface focus:outline-none focus:border-primary"
            />
            <p className="text-label-sm text-secondary mt-1">
              Leave blank if this will be your first donation.
            </p>
          </div>

          <label className="flex items-start gap-3 p-4 rounded-xl bg-surface-container-low border border-outline-variant cursor-pointer">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="w-4 h-4 mt-1 accent-primary shrink-0"
            />
            <span className="text-body-md text-on-surface">
              I confirm that I am registering as a voluntary, non-remunerated blood donor, weigh at
              least 50 kg (110 lbs), and understand that full hospital medical screening is required
              prior to every donation.
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="submit"
              className="bg-primary text-on-primary px-8 py-3 rounded-lg text-label-lg font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Complete Donor Registration
            </button>
            <p className="text-body-md text-secondary">
              Already registered?{' '}
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="text-primary font-semibold hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
