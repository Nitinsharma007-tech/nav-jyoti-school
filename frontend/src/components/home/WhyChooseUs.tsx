import React from 'react';
import { BookOpen, Users, Sparkles, ShieldCheck, Trophy, Palette } from 'lucide-react';
import { FadeInReveal, StaggerGrid, StaggerItem } from '../common/MotionPrimitives';

export const WhyChooseUs: React.FC = () => {
  const features = [
    {
      icon: BookOpen,
      title: "Quality Education",
      desc: "Structured syllabi aimed at conceptual clarity, critical thinking, and steady academic progression across all grades.",
      tag: "Academic Foundation"
    },
    {
      icon: Users,
      title: "Experienced Faculty",
      desc: "Dedicated and qualified educators who mentor each student with patience, individual attention, and positive reinforcement.",
      tag: "Mentorship"
    },
    {
      icon: Sparkles,
      title: "Student Development",
      desc: "Equal emphasis on ethical behavior, speech, leadership, teamwork, and social responsibility alongside academics.",
      tag: "Character Building"
    },
    {
      icon: ShieldCheck,
      title: "Safe Learning Environment",
      desc: "Disciplined and secure campus premises fostering an anxiety-free atmosphere where students focus entirely on learning.",
      tag: "Safety & Care"
    },
    {
      icon: Trophy,
      title: "Academic Excellence",
      desc: "Systematic assessments, regular revision schedules, and doubt-resolution sessions preparing students for examinations.",
      tag: "Distinction"
    },
    {
      icon: Palette,
      title: "Co-curricular Activities",
      desc: "Encouraging sports, debates, cultural celebrations, and science exhibitions to spark well-rounded creativity.",
      tag: "Holistic Growth"
    }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <FadeInReveal direction="up" className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-school-blue text-xs font-semibold uppercase tracking-wider mb-3">
            <span>Our Distinctions</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-school-navy tracking-tight">
            Why Choose Nav Jyoti
          </h2>
          <p className="mt-4 text-school-slate text-base sm:text-lg">
            Dedicated to providing the Samalkha community with an educational environment rooted in values, diligence, and academic guidance.
          </p>
        </FadeInReveal>

        {/* Feature Grid */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((item, index) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={index}>
              <div
                className="h-full group relative bg-slate-50/90 hover:bg-white rounded-2xl p-8 border border-slate-200/80 hover:border-school-gold/60 shadow-xs hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-lg bg-school-navy text-school-gold group-hover:bg-school-blue group-hover:text-white flex items-center justify-center transition-colors shadow-sm">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-500 bg-white px-2.5 py-1 rounded-full border border-slate-200">
                      {item.tag}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-school-navy group-hover:text-school-blue transition-colors mb-3">
                    {item.title}
                  </h3>

                  <p className="text-school-slate-light text-sm leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center text-xs font-medium text-school-gold-dark group-hover:text-school-blue transition-colors">
                  <span>Educational Standard</span>
                </div>
              </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

      </div>
    </section>
  );
};
