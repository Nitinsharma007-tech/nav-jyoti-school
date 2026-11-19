import React from 'react';
import { Quote, Star, MessageSquareQuote } from 'lucide-react';
import { defaultTestimonials } from '../../data/defaultData';

export const TestimonialsSection: React.FC = () => {
  const testimonials = defaultTestimonials;

  if (!testimonials || testimonials.length === 0) {
    return null; // As requested: Hide this section when there are no approved testimonials
  }

  return (
    <section className="py-20 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold uppercase tracking-wider mb-3">
            <MessageSquareQuote className="w-3.5 h-3.5 text-school-gold" />
            <span>Community Feedback</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-school-navy tracking-tight">
            Voices from Our School Community
          </h2>
          <p className="mt-4 text-school-slate text-base sm:text-lg">
            Thoughts and experiences shared by parents and students regarding learning at Nav Jyoti.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {testimonials.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-8 shadow-card border border-slate-200/70 relative flex flex-col justify-between"
            >
              <div>
                {/* Rating */}
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(item.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                <Quote className="w-8 h-8 text-school-gold/20 mb-3" />

                <p className="text-school-slate text-sm sm:text-base leading-relaxed italic">
                  "{item.quote}"
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-school-navy text-school-gold font-bold flex items-center justify-center text-sm">
                  {item.author_name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-school-navy">{item.author_name}</h4>
                  <p className="text-xs text-slate-500">{item.relation}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
