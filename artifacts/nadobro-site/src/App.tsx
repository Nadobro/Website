import { ThemeProvider } from './components/ThemeProvider';
import { SectionBoundary } from './components/SectionBoundary';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { FeaturesGrid } from './components/FeaturesGrid';
import { StrategiesSection } from './components/StrategiesSection';
import { VaultSection } from './components/VaultSection';
import { CustodySection } from './components/CustodySection';
import { MarketsSection } from './components/MarketsSection';
import { SpecsSection } from './components/SpecsSection';
import { CTASection } from './components/CTASection';
import { Footer } from './components/Footer';

function App() {
  return (
    <ThemeProvider>
      <div className="relative min-h-screen">
        <SectionBoundary name="Navbar">
          <Navbar />
        </SectionBoundary>
        <main className="relative">
          <SectionBoundary name="Hero">
            <Hero />
          </SectionBoundary>
          <SectionBoundary name="FeaturesGrid">
            <FeaturesGrid />
          </SectionBoundary>
          <SectionBoundary name="StrategiesSection">
            <StrategiesSection />
          </SectionBoundary>
          <SectionBoundary name="VaultSection">
            <VaultSection />
          </SectionBoundary>
          <SectionBoundary name="CustodySection">
            <CustodySection />
          </SectionBoundary>
          <SectionBoundary name="MarketsSection">
            <MarketsSection />
          </SectionBoundary>
          <SectionBoundary name="SpecsSection">
            <SpecsSection />
          </SectionBoundary>
          <SectionBoundary name="CTASection">
            <CTASection />
          </SectionBoundary>
        </main>
        <SectionBoundary name="Footer">
          <Footer />
        </SectionBoundary>
      </div>
    </ThemeProvider>
  );
}

export default App;
