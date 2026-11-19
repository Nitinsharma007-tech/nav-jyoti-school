import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, GraduationCap } from 'lucide-react';
import { defaultSettings } from '../../data/defaultData';

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [aboutDropdown, setAboutDropdown] = useState(false);
  const [admissionsDropdown, setAdmissionsDropdown] = useState(false);
  const [newsDropdown, setNewsDropdown] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
    setAboutDropdown(false);
    setAdmissionsDropdown(false);
    setNewsDropdown(false);
  }, [location.pathname]);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const isParentActive = (paths: string[]) => {
    return paths.some(p => location.pathname.startsWith(p));
  };

  return (
    <nav className={`sticky top-0 z-50 bg-white transition-all duration-300 ${scrolled ? 'shadow-md border-b border-slate-200' : 'border-b border-slate-100'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          
          {/* Logo & School Name */}
          <Link to="/" className="flex items-center gap-3.5 group">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden flex-shrink-0 bg-white p-0.5 shadow-md border-2 border-school-gold/50 group-hover:scale-105 transition-transform">
              <img src="/logo.png" alt="Nav Jyoti Sr. Sec. School Official Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-lg sm:text-xl text-school-navy tracking-tight leading-tight group-hover:text-school-blue transition-colors">
                {defaultSettings.school_name}
              </span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[11px] text-school-slate-light tracking-wider uppercase font-semibold">
                  Samalkha, Karnal
                </span>
                <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-school-gold"></span>
                <span className="hidden sm:inline-block text-[11px] text-school-gold-dark font-medium italic">
                  Imagine, Participate, Create
                </span>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1 font-medium text-sm">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md transition-colors ${
                isActive('/') ? 'text-school-blue font-semibold bg-blue-50/60' : 'text-school-slate hover:text-school-blue hover:bg-slate-50'
              }`}
            >
              Home
            </Link>

            {/* About Us Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setAboutDropdown(true)}
              onMouseLeave={() => setAboutDropdown(false)}
            >
              <button
                className={`flex items-center gap-1 px-3 py-2 rounded-md transition-colors ${
                  isParentActive(['/about', '/director-message', '/principal-message', '/vision-mission', '/faculty'])
                    ? 'text-school-blue font-semibold bg-blue-50/60'
                    : 'text-school-slate hover:text-school-blue hover:bg-slate-50'
                }`}
              >
                <span>About Us</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {aboutDropdown && (
                <div className="absolute left-0 top-full w-56 bg-white rounded-lg shadow-xl border border-slate-100 py-2 animate-in fade-in duration-150 z-50">
                  <Link to="/about" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue">
                    About School
                  </Link>
                  <Link to="/director-message" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue">
                    Director's Message
                  </Link>
                  <Link to="/principal-message" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue">
                    Principal's Message
                  </Link>
                  <Link to="/vision-mission" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue">
                    Our Vision & Mission
                  </Link>
                  <Link to="/faculty" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue">
                    Our Faculty & Mentors
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/academics"
              className={`px-3 py-2 rounded-md transition-colors ${
                isActive('/academics') ? 'text-school-blue font-semibold bg-blue-50/60' : 'text-school-slate hover:text-school-blue hover:bg-slate-50'
              }`}
            >
              Academics
            </Link>

            {/* Admissions Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setAdmissionsDropdown(true)}
              onMouseLeave={() => setAdmissionsDropdown(false)}
            >
              <button
                className={`flex items-center gap-1 px-3 py-2 rounded-md transition-colors ${
                  isParentActive(['/admissions'])
                    ? 'text-school-blue font-semibold bg-blue-50/60'
                    : 'text-school-slate hover:text-school-blue hover:bg-slate-50'
                }`}
              >
                <span>Admissions</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {admissionsDropdown && (
                <div className="absolute left-0 top-full w-56 bg-white rounded-lg shadow-xl border border-slate-100 py-2 animate-in fade-in duration-150 z-50">
                  <Link to="/admissions/procedure" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue">
                    Admission Procedure
                  </Link>
                  <Link to="/admissions/enquiry" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue font-medium text-school-blue">
                    Online Admission Enquiry
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/facilities"
              className={`px-3 py-2 rounded-md transition-colors ${
                isActive('/facilities') ? 'text-school-blue font-semibold bg-blue-50/60' : 'text-school-slate hover:text-school-blue hover:bg-slate-50'
              }`}
            >
              Facilities
            </Link>

            <Link
              to="/gallery"
              className={`px-3 py-2 rounded-md transition-colors ${
                isActive('/gallery') ? 'text-school-blue font-semibold bg-blue-50/60' : 'text-school-slate hover:text-school-blue hover:bg-slate-50'
              }`}
            >
              Gallery
            </Link>

            {/* News & Events Dropdown */}
            <div 
              className="relative"
              onMouseEnter={() => setNewsDropdown(true)}
              onMouseLeave={() => setNewsDropdown(false)}
            >
              <button
                className={`flex items-center gap-1 px-3 py-2 rounded-md transition-colors ${
                  isParentActive(['/news', '/events'])
                    ? 'text-school-blue font-semibold bg-blue-50/60'
                    : 'text-school-slate hover:text-school-blue hover:bg-slate-50'
                }`}
              >
                <span>News & Events</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              {newsDropdown && (
                <div className="absolute left-0 top-full w-52 bg-white rounded-lg shadow-xl border border-slate-100 py-2 animate-in fade-in duration-150 z-50">
                  <Link to="/news" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue">
                    School Notices
                  </Link>
                  <Link to="/events" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue">
                    Upcoming Events
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/contact"
              className={`px-3 py-2 rounded-md transition-colors ${
                isActive('/contact') ? 'text-school-blue font-semibold bg-blue-50/60' : 'text-school-slate hover:text-school-blue hover:bg-slate-50'
              }`}
            >
              Contact Us
            </Link>

            {/* Admission CTA Button */}
            <Link
              to="/admissions/enquiry"
              className="ml-3 inline-flex items-center gap-2 bg-gradient-to-r from-school-gold to-school-gold-light hover:from-school-gold-light hover:to-school-gold text-school-navy font-semibold px-4 py-2.5 rounded-md shadow-sm hover:shadow transition-all text-xs uppercase tracking-wider"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Admission Enquiry</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-md text-school-slate hover:text-school-navy hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle Menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Slide-Out */}
      {isOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-1 shadow-lg max-h-[85vh] overflow-y-auto">
          <Link
            to="/"
            className={`block px-3 py-2.5 rounded-md font-medium text-base ${
              isActive('/') ? 'text-school-blue bg-blue-50 font-semibold' : 'text-school-slate hover:bg-slate-50'
            }`}
          >
            Home
          </Link>

          <div className="border-t border-slate-100 my-1 pt-1">
            <div className="px-3 py-1 text-xs uppercase tracking-wider text-slate-400 font-bold">About Us</div>
            <Link to="/about" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50">About School</Link>
            <Link to="/director-message" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50">Director's Message</Link>
            <Link to="/principal-message" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50">Principal's Message</Link>
            <Link to="/vision-mission" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50">Our Vision & Mission</Link>
            <Link to="/faculty" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50">Faculty & Mentors</Link>
          </div>

          <Link
            to="/academics"
            className={`block px-3 py-2.5 rounded-md font-medium text-base ${
              isActive('/academics') ? 'text-school-blue bg-blue-50 font-semibold' : 'text-school-slate hover:bg-slate-50'
            }`}
          >
            Academics
          </Link>

          <div className="border-t border-slate-100 my-1 pt-1">
            <div className="px-3 py-1 text-xs uppercase tracking-wider text-slate-400 font-bold">Admissions</div>
            <Link to="/admissions/procedure" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50">Admission Procedure</Link>
            <Link to="/admissions/enquiry" className="block px-4 py-2 text-sm text-school-blue font-semibold hover:bg-slate-50">Online Admission Enquiry</Link>
          </div>

          <Link
            to="/facilities"
            className={`block px-3 py-2.5 rounded-md font-medium text-base ${
              isActive('/facilities') ? 'text-school-blue bg-blue-50 font-semibold' : 'text-school-slate hover:bg-slate-50'
            }`}
          >
            Facilities
          </Link>

          <Link
            to="/gallery"
            className={`block px-3 py-2.5 rounded-md font-medium text-base ${
              isActive('/gallery') ? 'text-school-blue bg-blue-50 font-semibold' : 'text-school-slate hover:bg-slate-50'
            }`}
          >
            Gallery
          </Link>

          <div className="border-t border-slate-100 my-1 pt-1">
            <div className="px-3 py-1 text-xs uppercase tracking-wider text-slate-400 font-bold">News & Events</div>
            <Link to="/news" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50">Notices & Circulars</Link>
            <Link to="/events" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50">School Events</Link>
          </div>

          <Link
            to="/contact"
            className={`block px-3 py-2.5 rounded-md font-medium text-base ${
              isActive('/contact') ? 'text-school-blue bg-blue-50 font-semibold' : 'text-school-slate hover:bg-slate-50'
            }`}
          >
            Contact Us
          </Link>

          <div className="pt-3">
            <Link
              to="/admissions/enquiry"
              className="w-full flex items-center justify-center gap-2 bg-school-gold text-school-navy font-semibold px-4 py-3 rounded-md text-sm uppercase tracking-wider shadow"
            >
              <GraduationCap className="w-4 h-4" />
              <span>Apply for Admission</span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};
