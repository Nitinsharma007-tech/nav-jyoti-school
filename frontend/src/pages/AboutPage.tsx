import React from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { useSchoolSettings } from '../context/SchoolSettingsContext';
import { CheckCircle2, Award, BookOpen, Users, Compass, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AboutPage: React.FC = () => {
  const { settings } = useSchoolSettings();
  return (
    <div>
      <PageBanner
        title="About Nav Jyoti Sr. Sec. School"
        subtitle="A beacon of learning, moral character, and educational commitment situated in Samalkha, Karnal."
        breadcrumbs={[{ label: 'About Us' }]}
        badge="Institutional Profile"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Main Story & Philosophy */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
            <div className="lg:col-span-7 space-y-6">
              <span className="text-xs uppercase font-bold tracking-wider text-school-blue bg-blue-50 px-3 py-1 rounded">
                Our Educational Foundation
              </span>

              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-school-navy">
                Dedicated to Enlightening Minds & Cultivating Purpose
              </h2>

              <p className="text-school-slate text-base leading-relaxed">
                Nav Jyoti Sr. Sec. School was established with a singular conviction: that every child carries innate talents requiring patient mentorship, disciplined instruction, and an uplifting atmosphere to blossom. Situated in Samalkha (Karnal, Haryana), our school serves the community with educational standards that bridge academic rigor with ethical character.
              </p>

              <p className="text-school-slate-light text-sm sm:text-base leading-relaxed">
                We believe that education must extend far beyond memorization. Our educators strive to instill genuine curiosity, analytical capacity, clarity of expression, and civic responsibility in every student. Through modern classroom environments and structured co-curricular engagements, learners discover their capabilities and build lifelong confidence.
              </p>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2 text-sm text-school-navy font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-school-gold flex-shrink-0" />
                  <span>Disciplined Campus Conduct</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-school-navy font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-school-gold flex-shrink-0" />
                  <span>Individual Student Attention</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-school-navy font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-school-gold flex-shrink-0" />
                  <span>Ethical Values & Civic Respect</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-school-navy font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-school-gold flex-shrink-0" />
                  <span>Practical Science & Computer Literacy</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-100 relative">
                <img
                  src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1000&q=80"
                  alt="School Campus"
                  className="w-full h-[400px] object-cover"
                />
                <div className="absolute bottom-0 inset-x-0 bg-school-navy/85 backdrop-blur-xs p-5 text-white">
                  <p className="text-xs text-school-gold font-bold uppercase tracking-wider">Campus Location</p>
                  <p className="font-serif font-bold text-base mt-0.5">{settings.location}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Core Values Grid */}
          <div className="py-12 border-t border-slate-100">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-school-navy">Our Guiding Pillars</h3>
              <p className="text-sm text-slate-500 mt-2">The fundamental values shaping our classrooms and institutional culture.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-8 rounded-xl bg-slate-50 border border-slate-200">
                <div className="w-12 h-12 rounded-lg bg-school-navy text-school-gold flex items-center justify-center mb-4">
                  <Award className="w-6 h-6" />
                </div>
                <h4 className="font-serif font-bold text-lg text-school-navy mb-2">Excellence in Learning</h4>
                <p className="text-sm text-school-slate-light leading-relaxed">
                  Striving constantly for highest standards in curriculum delivery, student comprehension, and personal achievement.
                </p>
              </div>

              <div className="p-8 rounded-xl bg-slate-50 border border-slate-200">
                <div className="w-12 h-12 rounded-lg bg-school-navy text-school-gold flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6" />
                </div>
                <h4 className="font-serif font-bold text-lg text-school-navy mb-2">Integrity & Respect</h4>
                <p className="text-sm text-school-slate-light leading-relaxed">
                  Fostering an atmosphere where honesty, empathy, and mutual respect between peers, teachers, and parents are lived daily.
                </p>
              </div>

              <div className="p-8 rounded-xl bg-slate-50 border border-slate-200">
                <div className="w-12 h-12 rounded-lg bg-school-navy text-school-gold flex items-center justify-center mb-4">
                  <Compass className="w-6 h-6" />
                </div>
                <h4 className="font-serif font-bold text-lg text-school-navy mb-2">Holistic Progression</h4>
                <p className="text-sm text-school-slate-light leading-relaxed">
                  Balancing mental acuity with physical well-being, creative appreciation, and readiness for adulthood responsibilities.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Leadership Reference */}
          <div className="mt-12 bg-school-navy text-white rounded-2xl p-8 sm:p-12 border-t-4 border-school-gold">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white mb-3">
                  Under Experienced Stewardship
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">
                  Nav Jyoti Sr. Sec. School flourishes under the visionary stewardship of Director Mr. Pawan Kumar and Principal Mrs. Sulekha Sharma.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link
                    to="/director-message"
                    className="inline-flex items-center px-4 py-2 rounded bg-school-gold text-school-navy text-xs font-bold uppercase tracking-wider hover:bg-school-gold-light transition-colors"
                  >
                    Director's Message
                  </Link>
                  <Link
                    to="/principal-message"
                    className="inline-flex items-center px-4 py-2 rounded bg-white/10 text-white text-xs font-bold uppercase tracking-wider hover:bg-white/20 transition-colors border border-white/20"
                  >
                    Principal's Message
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-lg border border-white/10 text-center">
                  <p className="text-xs text-school-gold uppercase font-bold">Director</p>
                  <p className="font-serif font-bold text-base text-white mt-1">{settings.director_name}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-lg border border-white/10 text-center">
                  <p className="text-xs text-school-gold uppercase font-bold">Principal</p>
                  <p className="font-serif font-bold text-base text-white mt-1">{settings.principal_name}</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};
