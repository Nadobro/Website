import { ThemeProvider } from './components/ThemeProvider';
import { CircuitBackground } from './components/CircuitBackground';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ChatDemo } from './components/ChatDemo';
import { Features } from './components/Features';
import { HowItWorks } from './components/HowItWorks';
import { CTASection } from './components/CTASection';
import { Footer } from './components/Footer';

function App() {
  return (
    <ThemeProvider>
      <div className="relative min-h-screen">
        <CircuitBackground />
        <Navbar />
        <main className="relative z-10">
          <Hero />
          <ChatDemo />
          <Features />
          <HowItWorks />
          <CTASection />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}

export default App;
