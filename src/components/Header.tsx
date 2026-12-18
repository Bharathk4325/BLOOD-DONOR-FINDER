import { useState } from 'react';
import { useBloodBank } from '../context/BloodBankContext';
import type { PageRoute } from '../types';

interface HeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenEmergency: () => void;
}

export function Header({ currentPage, onNavigate, onOpenEmergency }: HeaderProps) {
  const { currentUser } = useBloodBank();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; route: PageRoute }[] = currentUser
    ? [
        { label: 'Home', route: 'home' },
        { label: 'About Us', route: 'about' },
        { label: 'Find Donors', route: 'find-donors' },
        { label: 'Blood Request', route: 'blood-request' },
        { label: `My Profile (${currentUser.bloodGroup})`, route: 'profile' },
      ]
    : [
        { label: 'Home', route: 'home' },
        { label: 'About Us', route: 'about' },
        { label: 'Find Donors', route: 'find-donors' },
        { label: 'Blood Request', route: 'blood-request' },
        { label: 'Login', route: 'login' },
        { label: 'Register', route: 'register' },
      ];

  const handleSelect = (route: PageRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="bg-surface shadow-sm sticky top-0 z-50 border-b border-outline-variant/50">
      <div className="flex justify-between items-center w-full px-6 md:px-12 max-w-7xl mx-auto py-4 gap-6">
        {/* Brand Zone */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-3 text-left shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
        >
          <span className="material-symbols-outlined material-symbols-filled text-primary text-3xl">
            water_drop
          </span>
          <span className="text-headline-md font-display font-extrabold text-primary whitespace-nowrap">
            Blood Donor Finder
          </span>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary">
          {navItems.map((item) => {
            const isActive = currentPage === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`text-label-md whitespace-nowrap shrink-0 pb-1 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary ${
                  isActive
                    ? 'text-primary font-bold border-b-2 border-primary'
                    : 'text-on-surface-variant hover:text-on-surface border-b-2 border-transparent'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Primary Action & Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenEmergency}
            className="bg-primary-container text-on-primary px-4 py-2 rounded-lg text-label-lg flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined material-symbols-filled text-lg">
              emergency
            </span>
            <span className="hidden sm:inline">Emergency Hotline</span>
            <span className="sm:hidden">Emergency</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            <span className="material-symbols-outlined text-2xl">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          className="lg:hidden border-t border-outline-variant bg-surface-container-low px-6 py-4 flex flex-col gap-2"
          aria-label="Mobile Navigation"
        >
          {navItems.map((item) => {
            const isActive = currentPage === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleSelect(item.route)}
                className={`text-left px-4 py-3 rounded-lg text-label-lg transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-primary text-on-primary font-semibold'
                    : 'text-on-surface hover:bg-surface-container-high'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
