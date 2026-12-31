import React from 'react';
import { Link } from 'react-router-dom';
import { 
  BookOpen, 
  FlaskConical, 
  Library, 
  Monitor, 
  Trophy, 
  Bus, 
  ShieldCheck, 
  Droplets,
  ArrowRight,
  MapPin
} from 'lucide-react';
import { schoolFacilities } from '../../data/defaultData';
import { FadeInReveal, StaggerGrid, StaggerItem } from '../common/MotionPrimitives';

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  BookOpen,
  FlaskConical,
  Library,
  Monitor,
  Trophy,
  Bus,
  ShieldCheck,
  Droplets
};

const campusPhotoHighlights = [
  {
    image: '/images/campus/campus-overview-buses.jpg',
    tag: 'Transport & Main Block',
    title: 'Dedicated School Bus Fleet',
    subtitle: 'Safe, punctual routes across Samalkha & surrounding villages.'
  },
  {
    image: '/images/campus/campus-lawn-building.jpg',
    tag: 'Outdoor Recreation',
    title: 'Expansive Green Lawns',
    subtitle: 'Open-air sports grounds, shaded trees, and fresh morning air.'
  },
  {
    image: '/images/campus/campus-aerial-garden.jpg',
    tag: 'Eco-Friendly Campus',
    title: 'Landscaped Gardens & Walkways',
    subtitle: 'Clean, disciplined, and serene learning environment.'
  }
];

export const FacilitiesPreview: React.FC = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <FadeInReveal direction="up" className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-school-blue text-xs font-semibold uppercase tracking-wider mb-3">
            <span>Infrastructure & Campus</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-school-navy tracking-tight">
            School Facilities & Amenities
          </h2>
          <p className="mt-4 text-school-slate text-base sm:text-lg">
            Purpose-built learning spaces, lush green grounds, and support facilities designed for academic focus, creative exploration, and student safety.
          </p>
        </FadeInReveal>

        {/* Photo-Oriented Campus Highlights Strip */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {campusPhotoHighlights.map((item, idx) => (
            <StaggerItem key={idx}>
              <div className="group relative h-64 rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 border border-slate-200/60">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-school-navy-dark/95 via-school-navy/40 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-school-gold bg-black/45 backdrop-blur-xs px-2.5 py-1 rounded-full">
                    <MapPin className="w-3 h-3" />
                    {item.tag}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-white mt-2 group-hover:text-school-gold-light transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-200 mt-1">{item.subtitle}</p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>

        {/* Facilities Grid */}
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {schoolFacilities.map((fac, idx) => {
            const Icon = iconMap[fac.icon] || BookOpen;
            return (
              <StaggerItem key={idx}>
                <div className="h-full p-6 rounded-2xl bg-slate-50/90 border border-slate-200/80 hover:border-school-gold/60 hover:bg-white hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 group">
                  <div className="w-12 h-12 rounded-xl bg-school-navy group-hover:bg-school-blue text-school-gold group-hover:text-white flex items-center justify-center transition-colors mb-4 shadow-sm">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif font-bold text-lg text-school-navy group-hover:text-school-blue transition-colors mb-2">
                    {fac.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-school-slate-light leading-relaxed">
                    {fac.description}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        {/* View All Facilities Link */}
        <div className="mt-12 text-center">
          <Link
            to="/facilities"
            className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[44px] rounded-lg bg-school-navy hover:bg-school-blue text-white font-semibold text-xs uppercase tracking-wider transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
          >
            <span>Explore Comprehensive Campus Facilities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
};
