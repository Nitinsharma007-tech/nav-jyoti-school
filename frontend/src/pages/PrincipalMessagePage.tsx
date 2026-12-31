import React from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { useSchoolSettings } from '../context/SchoolSettingsContext';
import { Quote, Award, CheckCircle, Mail, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

export const PrincipalMessagePage: React.FC = () => {
  const { settings } = useSchoolSettings();
  const principal = {
    name: settings.principal_name,
    image: settings.principal_image,
    quote: settings.principal_quote,
    message: settings.principal_message,
  };

  return (
    <div>
      <PageBanner
        title="Principal's Message"
        subtitle="Welcoming thoughts on academic philosophy, student care, and holistic school culture."
        breadcrumbs={[
          { label: 'About Us', path: '/about' },
          { label: "Principal's Message" }
        ]}
        badge="Academic Stewardship"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="bg-slate-50 rounded-2xl p-8 sm:p-12 border border-slate-200/80 shadow-xs mb-12">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 pb-8 border-b border-slate-200">
              <div className="w-36 h-36 rounded-2xl overflow-hidden shadow-lg border-4 border-school-gold flex-shrink-0">
                <img
                  src={principal.image}
                  alt={principal.name}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-school-blue bg-blue-50 px-3 py-1 rounded">
                  Principal's Desk
                </span>
                <h2 className="font-serif text-3xl font-bold text-school-navy mt-2">
                  {principal.name}
                </h2>
                <p className="text-sm text-slate-500 font-medium">Principal, Nav Jyoti Sr. Sec. School</p>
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
                "{principal.quote}"
              </div>

              <p>
                A Hearty Welcome to Parents, Students, and Prospective Families,
              </p>

              <p>
                It brings me immense joy to address you on behalf of the teaching faculty and instructional staff of <strong>Nav Jyoti Sr. Sec. School, Samalkha</strong>. Schooling represents one of the most formative phases in an individual's life; it is where young girls and boys construct their view of the world, discover their passions, and cultivate habits that will determine their future.
              </p>

              <p>
                In our classrooms, our persistent goal is to make learning an interactive, empowering, and joyous experience. We encourage children to ask questions fearlessly, think critically rather than reproduce textbooks, and develop genuine intellectual curiosity. Every subject is taught with foundational clarity so that students approach board examinations and competitive gateways with calm confidence.
              </p>

              <p>
                Alongside academic rigor, our teachers emphasize sports, cultural performances, speech competitions, and value-based community activities. We believe that emotional intelligence, courteous behavior, and personal self-discipline are just as crucial as academic marks.
              </p>

              <p>
                We look forward to partnering with each parent to provide your child with an enriching school experience. My office doors remain ever accessible for collaborative educational growth.
              </p>

              <div className="pt-6 border-t border-slate-200">
                <p className="font-serif font-bold text-lg text-school-navy">Yours in Education,</p>
                <p className="font-bold text-school-navy mt-1">{principal.name}</p>
                <p className="text-xs text-slate-500">Principal, Nav Jyoti Sr. Sec. School</p>
              </div>
            </div>
          </div>

          {/* Quick Nav to Director Message */}
          <div className="flex justify-between items-center bg-school-navy text-white p-6 rounded-xl border border-school-gold">
            <div>
              <p className="text-xs text-school-gold font-bold uppercase tracking-wider">Also Read</p>
              <h4 className="font-serif font-bold text-lg">Message from the Director</h4>
            </div>
            <Link
              to="/director-message"
              className="px-4 py-2 rounded bg-school-gold text-school-navy text-xs font-bold uppercase tracking-wider hover:bg-school-gold-light transition-colors"
            >
              Director's Message
            </Link>
          </div>

        </div>
      </section>
    </div>
  );
};
