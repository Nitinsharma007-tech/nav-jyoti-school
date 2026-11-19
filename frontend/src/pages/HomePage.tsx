import React from 'react';
import { HeroSlider } from '../components/home/HeroSlider';
import { WelcomeSection } from '../components/home/WelcomeSection';
import { LeadershipSection } from '../components/home/LeadershipSection';
import { WhyChooseUs } from '../components/home/WhyChooseUs';
import { AcademicsPreview } from '../components/home/AcademicsPreview';
import { FacilitiesPreview } from '../components/home/FacilitiesPreview';
import { AdmissionsBanner } from '../components/home/AdmissionsBanner';
import { LatestNews } from '../components/home/LatestNews';
import { UpcomingEvents } from '../components/home/UpcomingEvents';
import { GalleryPreview } from '../components/home/GalleryPreview';
import { TestimonialsSection } from '../components/home/TestimonialsSection';
import { QuickContactSection } from '../components/home/QuickContactSection';

export const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* C. Hero Section Slider */}
      <HeroSlider />

      {/* D. Welcome Section */}
      <WelcomeSection />

      {/* E. Leadership (Director & Principal) */}
      <LeadershipSection />

      {/* F. Why Choose Our School */}
      <WhyChooseUs />

      {/* G. Academics Section Preview */}
      <AcademicsPreview />

      {/* H. School Facilities Grid */}
      <FacilitiesPreview />

      {/* I. Admissions Section Banner */}
      <AdmissionsBanner />

      {/* J. Latest News and Announcements */}
      <LatestNews />

      {/* K. Events and Activities */}
      <UpcomingEvents />

      {/* L. Gallery Preview */}
      <GalleryPreview />

      {/* M. Testimonials (Conditional) */}
      <TestimonialsSection />

      {/* N. Contact Section & Map */}
      <QuickContactSection />
    </div>
  );
};
