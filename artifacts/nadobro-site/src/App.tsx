import { ThemeProvider } from './components/ThemeProvider';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { SyntaxSection } from './components/SyntaxSection';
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
        <Navbar />
        <main className="relative">
          <Hero />
          <SyntaxSection />
          <FeaturesGrid />
          <StrategiesSection />
          <VaultSection />
          <CustodySection />
          <MarketsSection />
          <SpecsSection />
          <CTASection />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}

export default App;
