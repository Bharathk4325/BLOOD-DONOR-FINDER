export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export type PageRoute =
  | 'home'
  | 'about'
  | 'find-donors'
  | 'blood-request'
  | 'login'
  | 'register'
  | 'profile';

export type UrgencyLevel = 'Critical' | 'Urgent' | 'Scheduled';

export interface Donor {
  id: string;
  name: string;
  email: string;
  bloodGroup: BloodGroup;
  city: string;
  hospital: string;
  phone: string;
  available: boolean;
  verified: boolean;
  donationsCount: number;
  lastDonationDate: string | null; // YYYY-MM-DD
  distanceKm: number;
  responseTime: string;
  age: number;
  joinedDate: string;
}

export interface BloodRequest {
  id: string;
  patientName: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  unitsPledged: number;
  urgency: UrgencyLevel;
  hospital: string;
  city: string;
  contactName: string;
  contactPhone: string;
  neededBy: string;
  notes: string;
  createdAt: string;
  createdByEmail: string;
  pledgedDonorIds: string[];
}

export interface DirectDonationInquiry {
  id: string;
  donorId: string;
  donorName: string;
  donorBloodGroup: BloodGroup;
  requesterName: string;
  hospital: string;
  contactPhone: string;
  urgency: UrgencyLevel;
  message: string;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  donorId: string;
  name: string;
  email: string;
  password: string;
  bloodGroup: BloodGroup;
  city: string;
  hospital: string;
  phone: string;
  age: number;
  available: boolean;
  lastDonationDate: string | null;
  donationsCount: number;
}

export const COMPATIBLE_DONORS_FOR_RECIPIENT: Record<BloodGroup, BloodGroup[]> = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'],
  'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'],
  'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
};

export const COMPATIBLE_RECIPIENTS_FOR_DONOR: Record<BloodGroup, BloodGroup[]> = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+'],
};

export function getEligibilityInfo(lastDonationDate: string | null): {
  eligible: boolean;
  daysRemaining: number;
  label: string;
} {
  if (!lastDonationDate) {
    return { eligible: true, daysRemaining: 0, label: 'Eligible now' };
  }
  const last = new Date(lastDonationDate);
  if (Number.isNaN(last.getTime())) {
    return { eligible: true, daysRemaining: 0, label: 'Eligible now' };
  }
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
  const waitPeriod = 56;
  if (diffDays >= waitPeriod) {
    return { eligible: true, daysRemaining: 0, label: 'Eligible now' };
  }
  const remaining = Math.max(1, waitPeriod - diffDays);
  return {
    eligible: false,
    daysRemaining: remaining,
    label: `Eligible in ${remaining}d`,
  };
}
