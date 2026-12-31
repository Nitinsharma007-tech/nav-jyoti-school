import React from 'react';
import { Link } from 'react-router-dom';
import { Quote, ArrowRight, UserCheck } from 'lucide-react';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';

export const LeadershipSection: React.FC = () => {
  const { settings } = useSchoolSettings();
  const director = {
    name: settings.director_name,
    image: settings.director_image,
    quote: settings.director_quote,
    message: settings.director_message,
  };
  const principal = {
    name: settings.principal_name,
    image: settings.principal_image,
    quote: settings.principal_quote,
    message: settings.principal_message,
  };

  return (
    <section className="py-20 bg-slate-50 relative overflow-hidden border-t border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold uppercase tracking-wider mb-3">
            <UserCheck className="w-3.5 h-3.5 text-school-gold" />
            <span>School Leadership</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-school-navy tracking-tight">
            Words of Vision & Guidance
          </h2>
          <p className="mt-4 text-school-slate text-base sm:text-lg">
            Guiding Nav Jyoti Sr. Sec. School with dedication, educational foresight, and commitment to every student's future.
          </p>
        </div>

        {/* 2 Leadership Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          
          {/* Director Card */}
          <div className="bg-white rounded-2xl shadow-card hover:shadow-card-hover transition-all duration-300 border border-slate-100 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-8 sm:p-10">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-slate-100">
                  <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden shadow-md border-2 border-school-gold flex-shrink-0">
                    <img
                      src={director.image}
                      alt={director.name}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-school-navy/80 text-white text-[10px] text-center py-0.5 font-medium">
                      Director
                    </div>
                  </div>

                  <div className="text-center sm:text-left">
                    <span className="text-xs uppercase tracking-wider text-school-blue font-bold">
                      Director's Desk
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-school-navy mt-1">
                      {director.name}
                    </h3>
                    <p className="text-sm font-medium text-slate-500">
                      Director, Nav Jyoti Sr. Sec. School
                    </p>
                    <div className="mt-3 inline-block px-3 py-1 bg-amber-50 text-school-gold-dark rounded text-xs font-medium border border-amber-200">
                      Leadership & Institutional Vision
                    </div>
                  </div>
                </div>

                <div className="mt-6 relative">
                  <Quote className="w-8 h-8 text-school-gold/30 absolute -top-3 -left-2 -z-0" />
                  <p className="text-school-slate relative z-10 text-sm sm:text-base leading-relaxed italic">
                    "{director.quote}"
                  </p>
                  <p className="mt-4 text-school-slate-light text-sm leading-relaxed line-clamp-4">
                    {director.message}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-8 sm:px-10 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
              <span className="text-xs text-slate-500">Read complete vision address</span>
              <Link
                to="/director-message"
                className="inline-flex items-center gap-1.5 text-school-blue hover:text-school-navy font-semibold text-sm transition-colors"
              >
                <span>Read Full Message</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Principal Card */}
          <div className="bg-white rounded-2xl shadow-card hover:shadow-card-hover transition-all duration-300 border border-slate-100 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-8 sm:p-10">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 pb-6 border-b border-slate-100">
                  <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden shadow-md border-2 border-school-gold flex-shrink-0">
                    <img
                      src={principal.image}
                      alt={principal.name}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute bottom-0 inset-x-0 bg-school-navy/80 text-white text-[10px] text-center py-0.5 font-medium">
                      Principal
                    </div>
                  </div>

                  <div className="text-center sm:text-left">
                    <span className="text-xs uppercase tracking-wider text-school-blue font-bold">
                      Principal's Desk
                    </span>
                    <h3 className="font-serif text-2xl font-bold text-school-navy mt-1">
                      {principal.name}
                    </h3>
                    <p className="text-sm font-medium text-slate-500">
                      Principal, Nav Jyoti Sr. Sec. School
                    </p>
                    <div className="mt-3 inline-block px-3 py-1 bg-blue-50 text-school-blue rounded text-xs font-medium border border-blue-200">
                      Academic & Pedagogical Stewardship
                    </div>
                  </div>
                </div>

                <div className="mt-6 relative">
                  <Quote className="w-8 h-8 text-school-gold/30 absolute -top-3 -left-2 -z-0" />
                  <p className="text-school-slate relative z-10 text-sm sm:text-base leading-relaxed italic">
                    "{principal.quote}"
                  </p>
                  <p className="mt-4 text-school-slate-light text-sm leading-relaxed line-clamp-4">
                    {principal.message}
                  </p>
                </div>
              </div>
            </div>

            <div className="px-8 sm:px-10 py-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
              <span className="text-xs text-slate-500">Read complete school welcome</span>
              <Link
                to="/principal-message"
                className="inline-flex items-center gap-1.5 text-school-blue hover:text-school-navy font-semibold text-sm transition-colors"
              >
                <span>Read Full Message</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
