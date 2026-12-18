import { useState } from 'react';
import { EMERGENCY_HOTLINES } from '../data/seedData';
import type { BloodGroup } from '../types';

interface EmergencyHotlineModalProps {
  open: boolean;
  onClose: () => void;
  onGoToEmergencyRequest: (bloodGroup?: BloodGroup) => void;
  onGoToFindDonors: (bloodGroup?: BloodGroup) => void;
}

export function EmergencyHotlineModal({
  open,
  onClose,
  onGoToEmergencyRequest,
  onGoToFindDonors,
}: EmergencyHotlineModalProps) {
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);

  if (!open) return null;

  const handleCopy = async (num: string) => {
    try {
      await navigator.clipboard.writeText(num);
      setCopiedNumber(num);
      setTimeout(() => setCopiedNumber(null), 2000);
    } catch {
      setCopiedNumber(num);
      setTimeout(() => setCopiedNumber(null), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-surface border border-outline-variant rounded-xl max-w-2xl w-full overflow-hidden shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-primary-container text-on-primary px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined material-symbols-filled text-2xl text-primary-fixed">
              emergency
            </span>
            <div>
              <h2 id="emergency-modal-title" className="text-headline-sm font-display text-white">
                24/7 Emergency Blood Hotline
              </h2>
              <p className="text-label-md text-primary-fixed">
                Immediate blood bank coordination and trauma dispatch
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-primary-fixed hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Close emergency hotline modal"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-6 flex flex-col gap-5 max-h-[80vh] overflow-y-auto">
          <div className="bg-surface-container-low border border-outline-variant rounded-xl p-4 flex items-start gap-3">
            <span className="material-symbols-outlined material-symbols-filled text-primary text-xl mt-0.5">
              local_hospital
            </span>
            <p className="text-body-md text-on-surface-variant">
              For life-threatening medical emergencies, call <strong className="text-on-surface">911</strong> immediately. Use the regional dispatch numbers below to coordinate hospital cross-matching and urgent donor mobilization.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {EMERGENCY_HOTLINES.map((line) => (
              <div
                key={line.number}
                className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <h3 className="text-body-lg font-semibold text-on-surface">{line.region}</h3>
                  <p className="text-body-md text-secondary">{line.detail}</p>
                  <p className="text-label-md text-on-surface-variant mt-1">{line.hours}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`tel:${line.number.replace(/[^0-9+]/g, '')}`}
                    className="bg-primary text-on-primary px-4 py-2 rounded-lg text-label-lg font-semibold hover:opacity-90 transition-opacity whitespace-nowrap tabular-nums"
                  >
                    {line.number}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy(line.number)}
                    className="px-3 py-2 rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high text-label-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copiedNumber === line.number ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-outline-variant pt-4 flex flex-col sm:flex-row gap-3 justify-end">
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToFindDonors('O-');
              }}
              className="bg-surface-container-high text-on-surface px-5 py-2.5 rounded-lg text-label-lg hover:bg-surface-variant transition-colors cursor-pointer"
            >
              Search Universal O- Donors
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToEmergencyRequest();
              }}
              className="bg-primary text-on-primary px-5 py-2.5 rounded-lg text-label-lg hover:opacity-90 transition-opacity cursor-pointer"
            >
              Submit Urgent Blood Request
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
