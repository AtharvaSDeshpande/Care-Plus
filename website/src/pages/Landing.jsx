import { Box } from '@mui/material';
import { Hero } from '../components/landing/Hero.jsx';
import { TrustStrip } from '../components/landing/TrustStrip.jsx';
import { ServicesGrid } from '../components/landing/ServicesGrid.jsx';
import { HowItWorks } from '../components/landing/HowItWorks.jsx';
import { Testimonials } from '../components/landing/Testimonials.jsx';
import { MembershipPlans } from '../components/landing/MembershipPlans.jsx';
import { FAQ } from '../components/landing/FAQ.jsx';
import { CTASection } from '../components/landing/CTASection.jsx';
import { Footer } from '../components/layout/Footer.jsx';

export default function Landing() {
  return (
    <Box>
      <Hero />
      <TrustStrip />
      <ServicesGrid />
      <HowItWorks />
      <Testimonials />
      <MembershipPlans />
      <FAQ />
      <CTASection />
      <Footer />
    </Box>
  );
}
