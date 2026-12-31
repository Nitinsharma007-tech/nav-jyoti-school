import React from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { useSchoolSettings } from '../context/SchoolSettingsContext';
import { Quote, Award, CheckCircle, Mail, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DirectorMessagePage: React.FC = () => {
  const { settings } = useSchoolSettings();
  const director = {
    name: settings.director_name,
    image: settings.director_image,
    quote: settings.director_quote,
    message: settings.director_message,
  };

  return (
    <div>
      <PageBanner
        title="Director's Message"
        subtitle="Guiding vision and strategic philosophy from the desk of our Director."
        breadcrumbs={[
          { label: 'About Us', path: '/about' },
          { label: "Director's Message" }
        ]}
        badge="Institutional Leadership"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="bg-slate-50 rounded-2xl p-8 sm:p-12 border border-slate-200/80 shadow-xs mb-12">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 pb-8 border-b border-slate-200">
              <div className="w-36 h-36 rounded-2xl overflow-hidden shadow-lg border-4 border-school-gold flex-shrink-0">
                <img
                  src={director.image}
                  alt={director.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-school-blue bg-blue-50 px-3 py-1 rounded">
                  Director's Desk
                </span>
                <h2 className="font-serif text-3xl font-bold text-school-navy mt-2">
                  {director.name}
                </h2>
                <p className="text-sm text-slate-500 font-medium">Director, Nav Jyoti Sr. Sec. School</p>
                <p className="text-xs text-school-slate-light mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-school-gold" />
                  <span>Samalkha, Karnal, Haryana</span>
                </p>
              </div>
            </div>

            {/* Message Body */}
            <div className="mt-8 space-y-6 text-school-slate text-base sm:text-lg leading-relaxed">
              <div className="relative pl-6 border-l-4 border-school-gold italic text-school-navy font-serif text-xl sm:text-2xl font-semibold">
                <Quote className="w-8 h-8 text-school-gold/30 absolute -top-4 -left-3" />
                "{director.quote}"
              </div>

              <p>
                Dear Parents, Guardians, Well-Wishers, and Dear Students,
              </p>

              <p>
                It is my proud privilege to welcome you to the official digital portal of <strong>Nav Jyoti Sr. Sec. School, Samalkha</strong>. When we laid the foundation of this institution, our paramount mission was to construct a school where students could receive high-quality education anchored in moral discipline and values.
              </p>

              <p>
                In an era marked by swift technological shifts, education cannot simply be about scoring marks. While academic excellence remains fundamental, true education lies in training young minds to differentiate right from wrong, stand firm against ethical compromises, and develop empathy for the society they inhabit.
              </p>

              <p>
                We have consistently invested in creating supportive infrastructure, qualified teaching staff, modern laboratories, and a disciplined campus environment. We believe that when school management, devoted teachers, and caring parents collaborate closely, no milestone is out of reach for our students.
              </p>

              <p>
                I warmly invite you to explore our academic programs and witness firsthand the care and devotion that shape every single day at Nav Jyoti Sr. Sec. School.
              </p>

              <div className="pt-6 border-t border-slate-200">
                <p className="font-serif font-bold text-lg text-school-navy">With Warm Regards & Blessings,</p>
                <p className="font-bold text-school-navy mt-1">{director.name}</p>
                <p className="text-xs text-slate-500">Director, Nav Jyoti Sr. Sec. School</p>
              </div>
            </div>
          </div>

          {/* Quick Nav to Principal Message */}
          <div className="flex justify-between items-center bg-school-navy text-white p-6 rounded-xl border border-school-gold">
            <div>
              <p className="text-xs text-school-gold font-bold uppercase tracking-wider">Also Read</p>
              <h4 className="font-serif font-bold text-lg">Message from the Principal</h4>
            </div>
            <Link
              to="/principal-message"
              className="px-4 py-2 rounded bg-school-gold text-school-navy text-xs font-bold uppercase tracking-wider hover:bg-school-gold-light transition-colors"
            >
              Principal's Message
            </Link>
          </div>

        </div>
      </section>
    </div>
  );
};
