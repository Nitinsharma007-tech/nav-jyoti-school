import React from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { Compass, Target, Heart, Award, Shield, CheckCircle2 } from 'lucide-react';

export const VisionMissionPage: React.FC = () => {
  return (
    <div>
      <PageBanner
        title="Our Vision & Mission"
        subtitle="The enduring philosophical foundation guiding education and character building at Nav Jyoti."
        breadcrumbs={[
          { label: 'About Us', path: '/about' },
          { label: 'Vision & Mission' }
        ]}
        badge="Institutional Ideals"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          {/* Vision & Mission Two-Column Highlight */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            
            {/* Vision Card */}
            <div className="bg-gradient-to-br from-school-navy via-school-navy-light to-school-navy text-white rounded-2xl p-8 sm:p-12 shadow-xl border-t-4 border-school-gold relative overflow-hidden flex flex-col justify-between">
              <div className="absolute right-0 top-0 w-64 h-64 bg-school-gold/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
              
              <div>
                <div className="w-14 h-14 rounded-xl bg-school-gold/20 border border-school-gold/40 flex items-center justify-center text-school-gold mb-6">
                  <Compass className="w-7 h-7" />
                </div>

                <span className="text-xs uppercase tracking-wider text-school-gold font-bold">
                  Our Long-Term Horizon
                </span>

                <h2 className="font-serif text-3xl font-bold text-white mt-1 mb-4">
                  Our Vision
                </h2>

                <p className="text-slate-200 text-base sm:text-lg leading-relaxed">
                  "To be an exemplary educational institution in Karnal district recognized for cultivating intellectually vibrant, morally upright, socially empathetic, and forward-looking students equipped to excel in a rapidly evolving global society."
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-700/60 text-xs text-slate-300">
                Guiding every administrative decision and instructional practice at Nav Jyoti.
              </div>
            </div>

            {/* Mission Card */}
            <div className="bg-slate-50 text-school-navy rounded-2xl p-8 sm:p-12 shadow-card border border-slate-200/80 border-t-4 border-school-blue flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-school-blue mb-6">
                  <Target className="w-7 h-7" />
                </div>

                <span className="text-xs uppercase tracking-wider text-school-blue font-bold">
                  Our Daily Commitment
                </span>

                <h2 className="font-serif text-3xl font-bold text-school-navy mt-1 mb-4">
                  Our Mission
                </h2>

                <p className="text-school-slate text-base sm:text-lg leading-relaxed">
                  "To impart accessible, balanced, and high-standard school education that builds conceptual strength, strengthens moral discipline, sparks lifelong curiosity, and provides equal opportunity for every student from Samalkha and adjoining regions."
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-200 text-xs text-slate-500">
                Enacted each day through purposeful curriculum delivery and compassionate mentoring.
              </div>
            </div>

          </div>

          {/* Core Institutional Objectives */}
          <div>
            <div className="text-center max-w-3xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-wider text-school-blue bg-blue-50 px-3 py-1 rounded">
                Actionable Goals
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-school-navy mt-2">
                Strategic Institutional Objectives
              </h3>
              <p className="text-sm text-school-slate-light mt-1">
                How we translate our vision and mission into concrete classroom practice.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs">
                <div className="w-10 h-10 rounded-lg bg-school-navy text-school-gold flex items-center justify-center mb-4">
                  <Award className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base text-school-navy mb-2">Academic Mastery</h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Developing strong literacy, mathematical agility, empirical scientific reasoning, and technological literacy in all grade tiers.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs">
                <div className="w-10 h-10 rounded-lg bg-school-navy text-school-gold flex items-center justify-center mb-4">
                  <Shield className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base text-school-navy mb-2">Character Architecture</h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Instilling self-regulation, honesty, promptness, modesty, and deep reverence for elders, teachers, and national heritage.
                </p>
              </div>

              <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs">
                <div className="w-10 h-10 rounded-lg bg-school-navy text-school-gold flex items-center justify-center mb-4">
                  <Heart className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-base text-school-navy mb-2">Holistic Inclusivity</h4>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Ensuring a warm, respectful environment where students of diverse learning paces receive personalized encouragement.
                </p>
              </div>
            </div>
          </div>

        </div>
      </section>
    </div>
  );
};
