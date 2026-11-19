import React from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { schoolFacilities } from '../data/defaultData';
import { 
  BookOpen, 
  FlaskConical, 
  Library, 
  Monitor, 
  Trophy, 
  Bus, 
  ShieldCheck, 
  Droplets,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';

const facilityDetails = [
  {
    title: "Well-Ventilated & Spacious Classrooms",
    icon: BookOpen,
    image: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=80",
    desc: "Ergonomically designed classrooms with ample natural light, fresh airflow, durable desk configurations, and clear blackboard visibility ensuring student concentration.",
    features: ["Optimal teacher-to-student ratio", "Display boards for student art & projects", "Regular sanitation & cleaning routines"]
  },
  {
    title: "Modern Science Practical Laboratories",
    icon: FlaskConical,
    image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80",
    desc: "Dedicated lab facilities for Physics, Chemistry, and Biology providing students with hands-on empirical demonstration under strict laboratory safety protocols.",
    features: ["Individual experiment workstations", "Standardized safety apparatus & first aid", "Guided practical syllabus demonstrations"]
  },
  {
    title: "Resourceful Learning Library",
    icon: Library,
    image: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=800&q=80",
    desc: "A quiet, intellectual haven housing extensive reference materials, curriculum textbooks, fiction, moral fables, and daily national periodicals.",
    features: ["Dedicated reading period for every wing", "Curated literature for young minds", "Supportive librarian assistance"]
  },
  {
    title: "Digital & Computer Education Lab",
    icon: Monitor,
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80",
    desc: "Computer workstations introducing learners to keyboard literacy, office productivity tools, basic programming concepts, and safe digital usage.",
    features: ["Individual computer access during practicals", "Structured IT curriculum per class", "Supervised educational usage"]
  },
  {
    title: "Sports Fields & Athletic Grounds",
    icon: Trophy,
    image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80",
    desc: "Open grounds fostering physical vigor, track running, cricket, football, volleyball, badminton, and team relay games.",
    features: ["Daily physical training (PT) sessions", "Inter-house athletic meets", "Physical fitness mentorship"]
  },
  {
    title: "Safe Student Transport Fleet",
    icon: Bus,
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
    desc: "Well-maintained school bus routes covering designated student pick-up points across Samalkha town and surrounding village clusters.",
    features: ["Experienced, verified drivers & conductors", "Assigned route supervisors", "Emergency first-aid kit aboard every vehicle"]
  },
  {
    title: "Campus Security & Child Safety",
    icon: ShieldCheck,
    image: "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=800&q=80",
    desc: "Comprehensive perimeter monitoring, regulated entry and exit checkpoints, visitor logging, and attentive staff vigilance throughout operating hours.",
    features: ["Round-the-clock security personnel", "Strict visitor gate registration", "Child protection policy compliance"]
  },
  {
    title: "RO Drinking Water & Sanitation Facilities",
    icon: Droplets,
    image: "https://images.unsplash.com/photo-1584467735871-8e85353a8413?auto=format&fit=crop&w=800&q=80",
    desc: "Reverse Osmosis (RO) purified water dispensing coolers, clean separate washrooms for boys and girls, and regular health audits.",
    features: ["Regular filter maintenance & testing", "Dedicated sanitation staff", "Hygienic handwashing stations"]
  }
];

export const FacilitiesPage: React.FC = () => {
  return (
    <div>
      <PageBanner
        title="School Campus & Facilities"
        subtitle="Modern, secure, and thoughtfully maintained learning environments at Nav Jyoti Sr. Sec. School."
        breadcrumbs={[{ label: 'Facilities' }]}
        badge="Campus Infrastructure"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          
          <div className="max-w-3xl">
            <span className="text-xs uppercase font-bold tracking-wider text-school-blue bg-blue-50 px-3 py-1 rounded">
              Infrastructure Standard
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-school-navy mt-2">
              Spaces Designed to Nurture Learning & Well-being
            </h2>
            <p className="mt-4 text-school-slate text-base leading-relaxed">
              We understand that an inspiring physical environment significantly influences student motivation and comfort. At our Samalkha campus, our infrastructure is continuously maintained and upgraded to support academic discovery, practical sciences, athletic play, and student safety.
            </p>
          </div>

          {/* Facility Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {facilityDetails.map((fac, idx) => {
              const Icon = fac.icon;
              return (
                <div
                  key={idx}
                  className="bg-slate-50 rounded-2xl overflow-hidden border border-slate-200/80 hover:border-school-gold/60 shadow-xs hover:shadow-card transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={fac.image}
                      alt={fac.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4 w-11 h-11 rounded-lg bg-school-navy text-school-gold flex items-center justify-center shadow-md">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-school-navy mb-2">
                        {fac.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-school-slate-light leading-relaxed mb-4">
                        {fac.desc}
                      </p>

                      <ul className="space-y-1.5 text-xs text-school-slate">
                        {fac.features.map((feat, fIdx) => (
                          <li key={fIdx} className="flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1 font-medium text-school-navy">
                        <Sparkles className="w-3.5 h-3.5 text-school-gold" />
                        Verified Campus Facility
                      </span>
                      <span className="text-slate-400">Samalkha Campus</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Campus Tour CTA */}
          <div className="bg-gradient-to-r from-school-navy to-school-navy-light text-white rounded-2xl p-8 sm:p-10 border-t-4 border-school-gold flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="font-serif text-2xl font-bold text-white">Experience Our Campus in Person</h3>
              <p className="text-slate-300 text-sm mt-1 max-w-xl">
                We warmly welcome parents and prospective applicants for a scheduled walk-through of our classrooms, laboratories, and facilities during office hours.
              </p>
            </div>
            <Link
              to="/contact"
              className="px-6 py-3 rounded-md bg-school-gold hover:bg-school-gold-light text-school-navy text-xs font-bold uppercase tracking-wider transition-colors flex-shrink-0"
            >
              Schedule Campus Visit
            </Link>
          </div>

        </div>
      </section>
    </div>
  );
};
