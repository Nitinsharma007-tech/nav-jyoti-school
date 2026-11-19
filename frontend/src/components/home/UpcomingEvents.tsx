import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Clock, ArrowRight, Sparkles } from 'lucide-react';
import { defaultEvents } from '../../data/defaultData';

export const UpcomingEvents: React.FC = () => {
  const events = defaultEvents.slice(0, 3);

  return (
    <section className="py-20 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-school-blue text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-school-gold" />
              <span>Campus Calendar</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-school-navy tracking-tight">
              Events & Co-Curricular Activities
            </h2>
            <p className="mt-2 text-school-slate text-base">
              Fostering creativity, sportsmanship, and teamwork through active school events.
            </p>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-school-navy hover:bg-school-blue text-white font-semibold text-xs uppercase tracking-wider transition-colors self-start md:self-auto"
          >
            <span>View All Events</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="bg-white rounded-xl overflow-hidden shadow-xs hover:shadow-card-hover border border-slate-200/80 transition-all duration-300 flex flex-col group"
            >
              {/* Event Image */}
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={evt.image_url}
                  alt={evt.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-school-navy text-school-gold text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded shadow">
                  {evt.category}
                </div>
              </div>

              {/* Event Details */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-school-blue font-semibold mb-2">
                    <Calendar className="w-4 h-4 text-school-gold flex-shrink-0" />
                    <span>{evt.date}</span>
                  </div>

                  <h3 className="font-serif text-lg font-bold text-school-navy group-hover:text-school-blue transition-colors mb-2">
                    {evt.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-school-slate-light leading-relaxed mb-4">
                    {evt.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{evt.location}</span>
                  </div>
                  {evt.time && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{evt.time}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
