import { useEffect, useState } from 'react';
import { AppState, Booking } from './types';
import { loadAppState, resetAppState, saveAppState } from './utils/storage';
import { ScrollCaliperBar } from './components/MechanicAnimations';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { ProcessSection } from './components/ProcessSection';
import { WorkshopGallery } from './components/WorkshopGallery';
import { ContactAndBooking } from './components/ContactAndBooking';
import { Footer } from './components/Footer';
import { AdminPanel } from './components/AdminPanel';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [view, setView] = useState<'public' | 'admin'>(() =>
    window.location.hash === '#admin' ? 'admin' : 'public'
  );
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');

  // Persist every change automatically to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Keep URL hash synchronized so #admin opens admin directly
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#admin') {
        setView('admin');
      } else if (view === 'admin') {
        setView('public');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [view]);

  const openAdmin = () => {
    setView('admin');
    window.location.hash = '#admin';
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const backToSite = () => {
    setView('public');
    window.history.replaceState(null, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const scrollToBooking = (serviceId?: string) => {
    if (serviceId) {
      setSelectedServiceId(serviceId);
    }
    const el = document.getElementById('kontakt');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCreateBooking = (booking: Booking) => {
    setState((prev) => ({
      ...prev,
      bookings: [booking, ...prev.bookings],
    }));
  };

  const handleResetAll = () => {
    const defaults = resetAppState();
    setState(defaults);
  };

  if (view === 'admin') {
    return (
      <AdminPanel
        state={state}
        onUpdateState={setState}
        onResetAll={handleResetAll}
        onBackToSite={backToSite}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0D0F12] text-[#F3F4F6] flex flex-col">
      <ScrollCaliperBar />
      <Header
        shopName={state.shopInfo.name}
        onOpenAdmin={openAdmin}
        onNavigateBook={() => scrollToBooking()}
      />

      <main className="flex-1">
        <Hero
          shopInfo={state.shopInfo}
          onNavigateBook={() => scrollToBooking()}
        />

        <ServicesSection
          services={state.services}
          onSelectService={(id) => scrollToBooking(id)}
        />

        <ProcessSection />

        <WorkshopGallery
          gallery={state.gallery}
          testimonials={state.testimonials}
        />

        <ContactAndBooking
          shopInfo={state.shopInfo}
          services={state.services}
          selectedServiceId={selectedServiceId}
          onClearSelectedService={() => setSelectedServiceId('')}
          onCreateBooking={handleCreateBooking}
        />
      </main>

      <Footer shopInfo={state.shopInfo} onOpenAdmin={openAdmin} />
    </div>
  );
}
