import React, { useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { AppRole } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ClientPanel } from './components/client/ClientPanel';
import { AdminPanel } from './components/admin/AdminPanel';
import { AdminPinModal } from './components/AdminPinModal';

const AppContent: React.FC = () => {
  const [currentRole, setCurrentRole] = useState<AppRole>('client');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [isAdminPinModalOpen, setIsAdminPinModalOpen] = useState(false);

  const handleRoleSelect = (role: AppRole) => {
    if (role === 'admin') {
      if (isAdminUnlocked) {
        setCurrentRole('admin');
      } else {
        setIsAdminPinModalOpen(true);
      }
    } else {
      setCurrentRole('client');
    }
  };

  const handleAdminAuthSuccess = () => {
    setIsAdminUnlocked(true);
    setIsAdminPinModalOpen(false);
    setCurrentRole('admin');
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#07060A] text-white flex flex-col font-sans selection:bg-[#C5A059] selection:text-black">
      {/* Top Navbar */}
      <Navbar
        currentRole={currentRole}
        onSelectRole={handleRoleSelect}
        isAdminUnlocked={isAdminUnlocked}
      />

      {/* Main Content View */}
      <main className="flex-1">
        {currentRole === 'client' && <ClientPanel />}
        {currentRole === 'admin' && isAdminUnlocked && <AdminPanel />}
      </main>

      {/* Footer */}
      <Footer
        onOpenRestrictedArea={() => {
          if (isAdminUnlocked) {
            setCurrentRole('admin');
          } else {
            setIsAdminPinModalOpen(true);
          }
        }}
      />

      {/* Admin Authentication Modal */}
      <AdminPinModal
        isOpen={isAdminPinModalOpen}
        onClose={() => setIsAdminPinModalOpen(false)}
        onSuccess={handleAdminAuthSuccess}
      />
    </div>
  );
};

export function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

export default App;
