import type { PageRoute } from '../types';

export type PolicyTopic = 'privacy' | 'terms' | 'medical' | 'support';

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  onOpenPolicy: (topic: PolicyTopic) => void;
}

export function Footer({ onNavigate, onOpenPolicy }: FooterProps) {
  return (
    <footer className="bg-surface-container border-t border-outline-variant mt-auto">
      <div className="flex flex-col md:flex-row justify-between items-center w-full px-6 md:px-12 max-w-7xl mx-auto py-8 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
        >
          <span className="material-symbols-outlined material-symbols-filled text-primary text-2xl">
            water_drop
          </span>
          <span className="text-headline-md font-display font-extrabold text-primary whitespace-nowrap">
            Blood Donor Finder
          </span>
        </button>

        <div className="flex flex-wrap justify-center gap-6 text-on-surface-variant text-body-md">
          <button
            type="button"
            onClick={() => onOpenPolicy('privacy')}
            className="hover:text-primary transition-colors cursor-pointer"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onOpenPolicy('terms')}
            className="hover:text-primary transition-colors cursor-pointer"
          >
            Terms of Service
          </button>
          <button
            type="button"
            onClick={() => onOpenPolicy('medical')}
            className="hover:text-primary transition-colors cursor-pointer"
          >
            Medical Disclaimer
          </button>
          <button
            type="button"
            onClick={() => onOpenPolicy('support')}
            className="hover:text-primary transition-colors cursor-pointer"
          >
            Contact Support
          </button>
        </div>

        <div className="text-body-md text-on-surface-variant text-center md:text-right">
          © 2026 Blood Donor Finder. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
