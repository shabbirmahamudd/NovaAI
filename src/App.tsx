import { MotionConfig } from 'motion/react';
import { useCallback, useState } from 'react';
import { FeaturesSpecsSection } from './components/FeaturesSpecsSection';
import { FloatingPreOrderBar } from './components/FloatingPreOrderBar';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PricingFaqSection } from './components/PricingFaqSection';
import { RegistrationSection } from './components/RegistrationSection';
import { RoastSimulatorSection } from './components/RoastSimulatorSection';
import { WatchConciergeChat } from './components/WatchConciergeChat';
import { AdminPanelModal } from './components/AdminPanelModal';
import { OrderCheckoutModal } from './components/OrderCheckoutModal';

export default function App() {
  const [selectedMode, setSelectedMode] = useState<string>('Study Mode');
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [orderTab, setOrderTab] = useState<'order' | 'track'>('order');

  const openOrderModal = useCallback((tab: 'order' | 'track' = 'order') => {
    setOrderTab(tab);
    setIsOrderOpen(true);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectModeAndRegister = useCallback(
    (modeName: string) => {
      setSelectedMode(modeName);
      scrollToSection('register');
    },
    [scrollToSection]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#05080F] text-[#EDF2F7]">
        <Navbar
          onNavigate={scrollToSection}
          onPreOrder={() => openOrderModal('order')}
        />

        <main>
          <HeroSection
            onPreOrder={() => openOrderModal('order')}
            onExploreFeatures={() => scrollToSection('features')}
          />

          <FeaturesSpecsSection onAskAi={() => setIsChatOpen(true)} />

          <RoastSimulatorSection
            onSelectModeForRegistration={handleSelectModeAndRegister}
          />

          <PricingFaqSection
            onPreOrder={() => openOrderModal('order')}
            onTrackOrder={() => openOrderModal('track')}
            onAskAi={() => setIsChatOpen(true)}
          />

          <RegistrationSection preselectedMode={selectedMode} />
        </main>

        <Footer
          onNavigate={scrollToSection}
          onPreOrder={() => openOrderModal('order')}
          onTrackOrder={() => openOrderModal('track')}
          onOpenChat={() => setIsChatOpen(true)}
          onOpenAdmin={() => setIsAdminOpen(true)}
        />

        <FloatingPreOrderBar
          onPreOrder={() => openOrderModal('order')}
          onOpenChat={() => setIsChatOpen(true)}
          isChatOpen={isChatOpen}
        />

        <WatchConciergeChat
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          onNavigate={scrollToSection}
        />

        <OrderCheckoutModal
          isOpen={isOrderOpen}
          initialTab={orderTab}
          defaultMode={selectedMode}
          onClose={() => setIsOrderOpen(false)}
        />

        <AdminPanelModal
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}
