import React, { useState, useEffect } from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { defaultEvents } from '../data/defaultData';
import { fetchPublicEvents } from '../services/api';
import { SchoolEvent } from '../types';
import { Calendar, MapPin, Clock, Sparkles } from 'lucide-react';

export const EventsPage: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const [events, setEvents] = useState<SchoolEvent[]>([]);

  useEffect(() => {
    fetchPublicEvents().then((data) => {
      if (data !== null) setEvents(data);
      else setEvents(defaultEvents);
    });
  }, []);

  const filteredEvents = events.filter((evt) => {
    if (filter === 'upcoming') return evt.is_upcoming;
    if (filter === 'past') return !evt.is_upcoming;
    return true;
  });

  return (
    <div>
      <PageBanner
        title="School Events & Celebrations"
        subtitle="Annual celebrations, academic exhibitions, sports competitions, and cultural festivals."
        breadcrumbs={[{ label: 'Events & Activities' }]}
        badge="Campus Highlights"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          {/* Filter Tabs */}
          <div className="flex justify-center">
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
              <button
                onClick={() => setFilter('all')}
                className={`px-5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                  filter === 'all'
                    ? 'bg-school-navy text-white shadow-xs'
                    : 'text-school-slate hover:text-school-navy'
                }`}
              >
                All Events
              </button>
              <button
                onClick={() => setFilter('upcoming')}
                className={`px-5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                  filter === 'upcoming'
                    ? 'bg-school-navy text-white shadow-xs'
                    : 'text-school-slate hover:text-school-navy'
                }`}
              >
                Upcoming Events
              </button>
              <button
                onClick={() => setFilter('past')}
                className={`px-5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                  filter === 'past'
                    ? 'bg-school-navy text-white shadow-xs'
                    : 'text-school-slate hover:text-school-navy'
                }`}
              >
                Past Highlights
              </button>
            </div>
          </div>

          {/* Events Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredEvents.map((evt) => (
              <div
                key={evt.id}
                className="bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-card-hover border border-slate-200/80 transition-all duration-300 flex flex-col group"
              >
                {/* Event Photo */}
                <div className="relative h-56 overflow-hidden bg-slate-100">
                  <img
                    src={evt.image_url}
                    alt={evt.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 bg-school-navy text-school-gold text-xs font-bold uppercase tracking-wider px-3 py-1 rounded shadow">
                    {evt.category}
                  </div>
                </div>

                {/* Event Info */}
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-school-blue mb-2.5">
                      <Calendar className="w-4 h-4 text-school-gold" />
                      <span>{evt.date}</span>
                    </div>

                    <h3 className="font-serif text-xl font-bold text-school-navy group-hover:text-school-blue transition-colors mb-3">
                      {evt.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-school-slate-light leading-relaxed mb-6">
                      {evt.description}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span>{evt.location}</span>
                    </div>
                    {evt.time && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400 flex-shrink-0" />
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
    </div>
  );
};
