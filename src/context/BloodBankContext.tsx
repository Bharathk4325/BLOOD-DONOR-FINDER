import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEMO_ACCOUNT,
  INITIAL_DONORS,
  INITIAL_REQUESTS,
} from '../data/seedData';
import type {
  BloodGroup,
  BloodRequest,
  DirectDonationInquiry,
  Donor,
  UrgencyLevel,
  UserAccount,
} from '../types';

const STORAGE_KEYS = {
  donors: 'bdf_donors_v1',
  requests: 'bdf_requests_v1',
  accounts: 'bdf_accounts_v1',
  currentUserId: 'bdf_current_user_v1',
  inquiries: 'bdf_inquiries_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  bloodGroup: BloodGroup;
  city: string;
  hospital: string;
  phone: string;
  age: number;
  lastDonationDate: string | null;
}

interface NewRequestInput {
  patientName: string;
  bloodGroup: BloodGroup;
  unitsRequired: number;
  urgency: UrgencyLevel;
  hospital: string;
  city: string;
  contactName: string;
  contactPhone: string;
  neededBy: string;
  notes: string;
}

interface BloodBankContextValue {
  donors: Donor[];
  requests: BloodRequest[];
  inquiries: DirectDonationInquiry[];
  currentUser: UserAccount | null;
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginAsDemo: () => void;
  logout: () => void;
  registerDonor: (input: RegisterInput) => { ok: boolean; error?: string };
  updateProfile: (updates: Partial<Pick<UserAccount, 'name' | 'city' | 'hospital' | 'phone' | 'available' | 'lastDonationDate' | 'bloodGroup'>>) => void;
  addBloodRequest: (input: NewRequestInput) => BloodRequest;
  togglePledge: (requestId: string) => { ok: boolean; pledged: boolean; error?: string };
  sendDirectInquiry: (inquiry: Omit<DirectDonationInquiry, 'id' | 'createdAt'>) => DirectDonationInquiry;
}

const BloodBankContext = createContext<BloodBankContextValue | null>(null);

export function BloodBankProvider({ children }: { children: React.ReactNode }) {
  const [donors, setDonors] = useState<Donor[]>(() =>
    readStorage<Donor[]>(STORAGE_KEYS.donors, INITIAL_DONORS),
  );
  const [requests, setRequests] = useState<BloodRequest[]>(() =>
    readStorage<BloodRequest[]>(STORAGE_KEYS.requests, INITIAL_REQUESTS),
  );
  const [accounts, setAccounts] = useState<UserAccount[]>(() =>
    readStorage<UserAccount[]>(STORAGE_KEYS.accounts, [DEMO_ACCOUNT]),
  );
  const [currentUserId, setCurrentUserId] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.currentUserId, null),
  );
  const [inquiries, setInquiries] = useState<DirectDonationInquiry[]>(() =>
    readStorage<DirectDonationInquiry[]>(STORAGE_KEYS.inquiries, []),
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.donors, JSON.stringify(donors));
    } catch {
      // Ignore quota errors in private mode
    }
  }, [donors]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.requests, JSON.stringify(requests));
    } catch {
      // Ignore quota errors
    }
  }, [requests]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
    } catch {
      // Ignore quota errors
    }
  }, [accounts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.currentUserId, JSON.stringify(currentUserId));
    } catch {
      // Ignore quota errors
    }
  }, [currentUserId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries));
    } catch {
      // Ignore quota errors
    }
  }, [inquiries]);

  const currentUser = accounts.find((a) => a.id === currentUserId) ?? null;

  const login = (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    const match = accounts.find((a) => a.email.toLowerCase() === normalized);
    if (!match) {
      return { ok: false, error: 'No donor account found with that email address.' };
    }
    if (match.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    setCurrentUserId(match.id);
    return { ok: true };
  };

  const loginAsDemo = () => {
    setAccounts((prev) => {
      if (prev.some((a) => a.id === DEMO_ACCOUNT.id)) return prev;
      return [DEMO_ACCOUNT, ...prev];
    });
    setCurrentUserId(DEMO_ACCOUNT.id);
  };

  const logout = () => {
    setCurrentUserId(null);
  };

  const registerDonor = (input: RegisterInput) => {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: 'An account with this email is already registered.' };
    }

    const donorId = `donor-${Date.now()}`;
    const userId = `user-${Date.now()}`;

    const newDonor: Donor = {
      id: donorId,
      name: input.name.trim(),
      email: normalizedEmail,
      bloodGroup: input.bloodGroup,
      city: input.city.trim(),
      hospital: input.hospital.trim(),
      phone: input.phone.trim(),
      available: true,
      verified: true,
      donationsCount: input.lastDonationDate ? 1 : 0,
      lastDonationDate: input.lastDonationDate || null,
      distanceKm: 2.5,
      responseTime: '< 20 min',
      age: input.age,
      joinedDate: new Date().toISOString().slice(0, 10),
    };

    const newAccount: UserAccount = {
      id: userId,
      donorId,
      name: newDonor.name,
      email: normalizedEmail,
      password: input.password,
      bloodGroup: input.bloodGroup,
      city: newDonor.city,
      hospital: newDonor.hospital,
      phone: newDonor.phone,
      age: input.age,
      available: true,
      lastDonationDate: newDonor.lastDonationDate,
      donationsCount: newDonor.donationsCount,
    };

    setDonors((prev) => [newDonor, ...prev]);
    setAccounts((prev) => [newAccount, ...prev]);
    setCurrentUserId(userId);
    return { ok: true };
  };

  const updateProfile: BloodBankContextValue['updateProfile'] = (updates) => {
    if (!currentUser) return;
    setAccounts((prev) =>
      prev.map((acc) => (acc.id === currentUser.id ? { ...acc, ...updates } : acc)),
    );
    setDonors((prev) =>
      prev.map((donor) =>
        donor.id === currentUser.donorId
          ? {
              ...donor,
              ...(updates.name !== undefined ? { name: updates.name } : {}),
              ...(updates.city !== undefined ? { city: updates.city } : {}),
              ...(updates.hospital !== undefined ? { hospital: updates.hospital } : {}),
              ...(updates.phone !== undefined ? { phone: updates.phone } : {}),
              ...(updates.available !== undefined ? { available: updates.available } : {}),
              ...(updates.lastDonationDate !== undefined
                ? { lastDonationDate: updates.lastDonationDate }
                : {}),
              ...(updates.bloodGroup !== undefined ? { bloodGroup: updates.bloodGroup } : {}),
            }
          : donor,
      ),
    );
  };

  const addBloodRequest = (input: NewRequestInput): BloodRequest => {
    const newReq: BloodRequest = {
      id: `req-${Date.now().toString().slice(-4)}`,
      patientName: input.patientName.trim(),
      bloodGroup: input.bloodGroup,
      unitsRequired: input.unitsRequired,
      unitsPledged: 0,
      urgency: input.urgency,
      hospital: input.hospital.trim(),
      city: input.city.trim(),
      contactName: input.contactName.trim(),
      contactPhone: input.contactPhone.trim(),
      neededBy: input.neededBy.trim(),
      notes: input.notes.trim(),
      createdAt: new Date().toISOString(),
      createdByEmail: currentUser?.email ?? 'guest@blooddonorfinder.org',
      pledgedDonorIds: [],
    };
    setRequests((prev) => [newReq, ...prev]);
    return newReq;
  };

  const togglePledge = (requestId: string) => {
    const activeDonorId = currentUser?.donorId ?? 'guest-donor';
    let didPledge = false;
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const alreadyPledged = req.pledgedDonorIds.includes(activeDonorId);
        if (alreadyPledged) {
          didPledge = false;
          return {
            ...req,
            unitsPledged: Math.max(0, req.unitsPledged - 1),
            pledgedDonorIds: req.pledgedDonorIds.filter((id) => id !== activeDonorId),
          };
        }
        didPledge = true;
        return {
          ...req,
          unitsPledged: req.unitsPledged + 1,
          pledgedDonorIds: [...req.pledgedDonorIds, activeDonorId],
        };
      }),
    );
    return { ok: true, pledged: didPledge };
  };

  const sendDirectInquiry = (
    inquiry: Omit<DirectDonationInquiry, 'id' | 'createdAt'>,
  ): DirectDonationInquiry => {
    const record: DirectDonationInquiry = {
      ...inquiry,
      id: `inq-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString(),
    };
    setInquiries((prev) => [record, ...prev]);
    return record;
  };

  return (
    <BloodBankContext.Provider
      value={{
        donors,
        requests,
        inquiries,
        currentUser,
        login,
        loginAsDemo,
        logout,
        registerDonor,
        updateProfile,
        addBloodRequest,
        togglePledge,
        sendDirectInquiry,
      }}
    >
      {children}
    </BloodBankContext.Provider>
  );
}

export function useBloodBank() {
  const ctx = useContext(BloodBankContext);
  if (!ctx) {
    throw new Error('useBloodBank must be used within a BloodBankProvider');
  }
  return ctx;
}
