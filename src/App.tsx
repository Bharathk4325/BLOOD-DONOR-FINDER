import { useEffect, useState } from 'react';
import { EmergencyHotlineModal } from './components/EmergencyHotlineModal';
import { Footer, type PolicyTopic } from './components/Footer';
import { Header } from './components/Header';
import { PolicyModal } from './components/PolicyModal';
import { BloodBankProvider } from './context/BloodBankContext';
import { AboutPage } from './pages/AboutPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { BloodRequestPage } from './pages/BloodRequestPage';
import { FindDonorsPage } from './pages/FindDonorsPage';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import type { BloodGroup, PageRoute } from './types';

function BloodDonorAppShell() {
  const [currentPage, setCurrentPage] = useState<PageRoute>('home');
  const [donorGroupFilter, setDonorGroupFilter] = useState<BloodGroup | 'ALL'>('ALL');
  const [requestInitialTab, setRequestInitialTab] = useState<'active' | 'submit'>('active');
  const [requestGroupFilter, setRequestGroupFilter] = useState<BloodGroup | 'ALL'>('ALL');
  const [emergencyModalOpen, setEmergencyModalOpen] = useState(false);
  const [policyTopic, setPolicyTopic] = useState<PolicyTopic | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentPage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEmergencyModalOpen(false);
        setPolicyTopic(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigate = (page: PageRoute) => {
    if (page === 'blood-request') {
      setRequestInitialTab('active');
      setRequestGroupFilter('ALL');
    }
    setCurrentPage(page);
  };

  const handleQuickSearchBloodGroup = (group: BloodGroup) => {
    setDonorGroupFilter(group);
    setCurrentPage('find-donors');
  };

  const handleOpenUrgentBloodRequest = (group?: BloodGroup) => {
    setRequestGroupFilter(group ?? 'ALL');
    setRequestInitialTab(group ? 'active' : 'submit');
    setCurrentPage('blood-request');
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <Header
        currentPage={currentPage}
        onNavigate={navigate}
        onOpenEmergency={() => setEmergencyModalOpen(true)}
      />

      <main className="flex-grow">
        {currentPage === 'home' && (
          <HomePage
            onNavigate={navigate}
            onQuickSearchBloodGroup={handleQuickSearchBloodGroup}
            onOpenUrgentBloodRequest={handleOpenUrgentBloodRequest}
          />
        )}

        {currentPage === 'about' && <AboutPage onNavigate={navigate} />}

        {currentPage === 'find-donors' && (
          <FindDonorsPage
            key={`donors-${donorGroupFilter}`}
            initialBloodGroup={donorGroupFilter}
            onBloodGroupChange={setDonorGroupFilter}
            onNavigate={navigate}
          />
        )}

        {currentPage === 'blood-request' && (
          <BloodRequestPage
            key={`requests-${requestInitialTab}-${requestGroupFilter}`}
            initialTab={requestInitialTab}
            initialBloodGroupFilter={requestGroupFilter}
            onFindCompatibleDonors={handleQuickSearchBloodGroup}
          />
        )}

        {currentPage === 'login' && <LoginPage onNavigate={navigate} />}

        {currentPage === 'register' && <RegisterPage onNavigate={navigate} />}

        {currentPage === 'profile' && <ProfilePage onNavigate={navigate} />}
      </main>

      <Footer onNavigate={navigate} onOpenPolicy={setPolicyTopic} />

      <EmergencyHotlineModal
        open={emergencyModalOpen}
        onClose={() => setEmergencyModalOpen(false)}
        onGoToEmergencyRequest={(group) => {
          setRequestGroupFilter(group ?? 'ALL');
          setRequestInitialTab('submit');
          setCurrentPage('blood-request');
        }}
        onGoToFindDonors={(group) => {
          setDonorGroupFilter(group ?? 'ALL');
          setCurrentPage('find-donors');
        }}
      />

      <PolicyModal topic={policyTopic} onClose={() => setPolicyTopic(null)} />
    </div>
  );
}

export default function App() {
  return (
    <BloodBankProvider>
      <BloodDonorAppShell />
    </BloodBankProvider>
  );
}
