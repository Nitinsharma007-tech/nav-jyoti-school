import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Clock, ArrowRight, Shield, Heart } from 'lucide-react';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';

export const Footer: React.FC = () => {
  const { settings } = useSchoolSettings();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-school-navy text-slate-300 pt-16 pb-8 border-t-4 border-school-gold">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-700/60">
          
          {/* Column 1: School Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 bg-white p-0.5 border-2 border-school-gold shadow-md">
                <img src="/logo.png" alt="Nav Jyoti Official Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-lg text-white leading-tight">
                  {settings.school_name}
                </h3>
                <p className="text-xs text-school-gold tracking-wider uppercase font-semibold">Samalkha, Karnal</p>
                <p className="text-[11px] text-slate-300 italic">"{settings.tagline}"</p>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              Committed to imparting quality education, cultivating personal discipline, moral rectitude, and lifelong learning foundations for every young student.
            </p>

            <div className="pt-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-school-navy-light text-xs text-slate-200 border border-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Session {settings.academic_year} {settings.admission_open ? 'Admissions Open' : 'Campus Portal'}</span>
              </div>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-serif font-semibold text-white text-base mb-4 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-school-gold rounded-sm inline-block"></span>
              Explore School
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="hover:text-school-gold transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold/70" />
                  <span>About Our School</span>
                </Link>
              </li>
              <li>
                <Link to="/director-message" className="hover:text-school-gold transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold/70" />
                  <span>Director's Message</span>
                </Link>
              </li>
              <li>
                <Link to="/principal-message" className="hover:text-school-gold transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold/70" />
                  <span>Principal's Message</span>
                </Link>
              </li>
              <li>
                <Link to="/vision-mission" className="hover:text-school-gold transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold/70" />
                  <span>Vision & Mission</span>
                </Link>
              </li>
              <li>
                <Link to="/academics" className="hover:text-school-gold transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold/70" />
                  <span>Academic Curriculum</span>
                </Link>
              </li>
              <li>
                <Link to="/facilities" className="hover:text-school-gold transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold/70" />
                  <span>Campus Facilities</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Admissions & Notices */}
          <div>
            <h4 className="font-serif font-semibold text-white text-base mb-4 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-school-gold rounded-sm inline-block"></span>
              Admissions & Updates
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/admissions/procedure" className="hover:text-school-gold transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold/70" />
                  <span>Admission Procedure</span>
                </Link>
              </li>
              <li>
                <Link to="/admissions/enquiry" className="hover:text-school-gold transition-colors flex items-center gap-1.5 font-medium text-school-gold">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold" />
                  <span>Online Admission Enquiry</span>
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-school-gold transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold/70" />
                  <span>School Circulars & Notices</span>
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-school-gold transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold/70" />
                  <span>Upcoming Events</span>
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-school-gold transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold/70" />
                  <span>Photo Gallery</span>
                </Link>
              </li>
              <li>
                <Link to="/faculty" className="hover:text-school-gold transition-colors flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-school-gold/70" />
                  <span>Faculty & Staff</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Office */}
          <div>
            <h4 className="font-serif font-semibold text-white text-base mb-4 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-school-gold rounded-sm inline-block"></span>
              School Office
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-school-gold mt-1 flex-shrink-0" />
                <span className="leading-snug">{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-school-gold flex-shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-school-gold transition-colors break-all">
                  {settings.email}
                </a>
              </li>
              {settings.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-school-gold flex-shrink-0" />
                  <span>{settings.phone}</span>
                </li>
              )}
              <li className="flex items-start gap-2.5 text-xs text-slate-300">
                <Clock className="w-4 h-4 text-school-gold mt-0.5 flex-shrink-0" />
                <span>{settings.office_hours}</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-400">
          <div>
            © {currentYear} {settings.school_name}, Samalkha. All rights reserved.
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <Link to="/privacy-policy" className="hover:text-school-gold transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms-conditions" className="hover:text-school-gold transition-colors">
              Terms & Conditions
            </Link>
            <Link to="/contact" className="hover:text-school-gold transition-colors">
              Helpdesk & Location
            </Link>
            <Link to="/admin/login" className="flex items-center gap-1 text-slate-400 hover:text-school-gold transition-colors">
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
};
