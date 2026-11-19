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
  ArrowRight
} from 'lucide-react';
import { schoolFacilities } from '../../data/defaultData';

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

export const FacilitiesPreview: React.FC = () => {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-school-blue text-xs font-semibold uppercase tracking-wider mb-3">
            <span>Infrastructure & Campus</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-school-navy tracking-tight">
            School Facilities & Amenities
          </h2>
          <p className="mt-4 text-school-slate text-base sm:text-lg">
            Purpose-built learning spaces and support facilities supporting academic focus, creative exploration, and safety.
          </p>
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {schoolFacilities.map((fac, idx) => {
            const Icon = iconMap[fac.icon] || BookOpen;
            return (
              <div
                key={idx}
                className="p-6 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-school-gold/60 hover:bg-white hover:shadow-card transition-all duration-300 group"
              >
                <div className="w-12 h-12 rounded-lg bg-school-navy group-hover:bg-school-blue text-school-gold group-hover:text-white flex items-center justify-center transition-colors mb-4 shadow-xs">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif font-bold text-lg text-school-navy group-hover:text-school-blue transition-colors mb-2">
                  {fac.title}
                </h3>
                <p className="text-xs sm:text-sm text-school-slate-light leading-relaxed">
                  {fac.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* View All Facilities Link */}
        <div className="mt-12 text-center">
          <Link
            to="/facilities"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-school-navy hover:bg-school-blue text-white font-semibold text-xs uppercase tracking-wider transition-all shadow-sm"
          >
            <span>Explore Comprehensive Campus Facilities</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
};
