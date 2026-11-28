import { useCallback, useState } from 'react';
import { FeaturesSpecsSection } from './components/FeaturesSpecsSection';
import { FloatingPreOrderBar } from './components/FloatingPreOrderBar';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PricingFaqSection } from './components/PricingFaqSection';
import { RegistrationSection } from './components/RegistrationSection';
import { RoastSimulatorSection } from './components/RoastSimulatorSection';

export default function App() {
  const [selectedMode, setSelectedMode] = useState<string>('Study Mode');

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
    <div className="min-h-screen bg-[#06070A] text-[#F4F6FA]">
      <Navbar onNavigate={scrollToSection} />

      <main>
        <HeroSection
          onPreOrder={() => scrollToSection('register')}
          onExploreFeatures={() => scrollToSection('features')}
        />

        <FeaturesSpecsSection />

        <RoastSimulatorSection
          onSelectModeForRegistration={handleSelectModeAndRegister}
        />

        <PricingFaqSection onPreOrder={() => scrollToSection('register')} />

        <RegistrationSection preselectedMode={selectedMode} />
      </main>

      <Footer onNavigate={scrollToSection} />
      <FloatingPreOrderBar onPreOrder={() => scrollToSection('register')} />
    </div>
  );
}
