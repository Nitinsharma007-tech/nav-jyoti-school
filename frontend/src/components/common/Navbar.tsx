import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';

export const Navbar: React.FC = () => {
  const { settings } = useSchoolSettings();
  const [isOpen, setIsOpen] = useState(false);
  const [aboutDropdown, setAboutDropdown] = useState(false);
  const [academicsDropdown, setAcademicsDropdown] = useState(false);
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
    setAcademicsDropdown(false);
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
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md shadow-card border-b border-slate-200/80' : 'bg-white border-b border-slate-100'}`}>
      <div className="w-full px-3 sm:px-5 lg:px-6">
        <div className="flex justify-between items-center h-20 gap-3">
          
          {/* Logo & School Name */}
          <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden flex-shrink-0 bg-white p-0.5 shadow-md border-2 border-school-gold/50 group-hover:scale-105 transition-transform">
              <img src="/logo.png" alt="Nav Jyoti Sr. Sec. School Official Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="font-serif font-bold text-lg sm:text-xl text-school-navy tracking-tight leading-tight whitespace-nowrap group-hover:text-school-blue transition-colors">
                {settings.school_name}
              </span>
              <div className="flex items-center gap-2 mt-0.5 whitespace-nowrap">
                <span className="text-[11px] text-school-slate-light tracking-wider uppercase font-semibold whitespace-nowrap">
                  Samalkha, Karnal
                </span>
                <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-school-gold"></span>
                <span className="hidden sm:inline-block text-[11px] text-school-gold-dark font-medium italic whitespace-nowrap">
                  {settings.tagline}
                </span>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-0.5 xl:space-x-1 font-medium text-[13px] xl:text-sm whitespace-nowrap">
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

              <AnimatePresence>
                {aboutDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute left-0 top-full w-56 bg-white/95 backdrop-blur-md rounded-xl shadow-card-hover border border-slate-100 py-2 z-50"
                  >
                    <Link to="/about" className="block px-4 py-2.5 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue transition-colors">
                      About School
                    </Link>
                    <Link to="/director-message" className="block px-4 py-2.5 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue transition-colors">
                      Director's Message
                    </Link>
                    <Link to="/principal-message" className="block px-4 py-2.5 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue transition-colors">
                      Principal's Message
                    </Link>
                    <Link to="/vision-mission" className="block px-4 py-2.5 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue transition-colors">
                      Our Vision & Mission
                    </Link>
                    <Link to="/faculty" className="block px-4 py-2.5 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue transition-colors">
                      Our Faculty & Mentors
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Academics Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setAcademicsDropdown(true)}
              onMouseLeave={() => setAcademicsDropdown(false)}
            >
              <button
                className={`flex items-center gap-1 px-3 py-2 rounded-md transition-colors ${
                  isParentActive(['/academics'])
                    ? 'text-school-blue font-semibold bg-blue-50/60'
                    : 'text-school-slate hover:text-school-blue hover:bg-slate-50'
                }`}
              >
                <span>Academics</span>
                <ChevronDown className="w-4 h-4" />
              </button>

              <AnimatePresence>
                {academicsDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute left-0 top-full w-56 bg-white/95 backdrop-blur-md rounded-xl shadow-card-hover border border-slate-100 py-2 z-50"
                  >
                    <Link to="/academics" className="block px-4 py-2.5 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue transition-colors">
                      Academics Overview
                    </Link>
                    <Link to="/academics/annual-calendar" className="block px-4 py-2.5 text-sm font-semibold text-school-blue hover:bg-slate-50 transition-colors">
                      Annual Calendar
                    </Link>
                    <Link to="/academics/achievers" className="block px-4 py-2.5 text-sm font-semibold text-school-gold-dark hover:bg-slate-50 transition-colors">
                      Meritorious Students
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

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

              <AnimatePresence>
                {admissionsDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute left-0 top-full w-56 bg-white/95 backdrop-blur-md rounded-xl shadow-card-hover border border-slate-100 py-2 z-50"
                  >
                    <Link to="/admissions/procedure" className="block px-4 py-2.5 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue transition-colors">
                      Admission Procedure
                    </Link>
                    <Link to="/admissions/enquiry" className="block px-4 py-2.5 text-sm hover:bg-slate-50 hover:text-school-blue font-semibold text-school-blue transition-colors">
                      Online Admission Enquiry
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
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

              <AnimatePresence>
                {newsDropdown && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: 'easeOut' }}
                    className="absolute left-0 top-full w-52 bg-white/95 backdrop-blur-md rounded-xl shadow-card-hover border border-slate-100 py-2 z-50"
                  >
                    <Link to="/news" className="block px-4 py-2.5 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue transition-colors">
                      School Notices
                    </Link>
                    <Link to="/events" className="block px-4 py-2.5 text-sm text-school-slate hover:bg-slate-50 hover:text-school-blue transition-colors">
                      Upcoming Events
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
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
              className="ml-2 inline-flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 bg-gradient-to-r from-school-gold to-school-gold-light hover:from-school-gold-light hover:to-school-gold text-school-navy font-bold px-3.5 py-2.5 rounded-lg shadow-sm hover:shadow-gold-glow transition-all duration-200 text-xs uppercase tracking-wider"
            >
              <GraduationCap className="w-4 h-4 flex-shrink-0" />
              <span>Admission Enquiry</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-school-slate hover:text-school-navy hover:bg-slate-100 transition-colors"
              aria-label="Toggle Menu"
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Slide-Out */}
      <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.24, ease: 'easeInOut' }}
          className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-1 shadow-lg max-h-[85vh] overflow-y-auto"
        >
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

          <div className="border-t border-slate-100 my-1 pt-1">
            <div className="px-3 py-1 text-xs uppercase tracking-wider text-slate-400 font-bold">Academics</div>
            <Link to="/academics" className="block px-4 py-2 text-sm text-school-slate hover:bg-slate-50">Academics Overview</Link>
            <Link to="/academics/annual-calendar" className="block px-4 py-2 text-sm text-school-blue font-semibold hover:bg-slate-50">Annual Calendar</Link>
            <Link to="/academics/achievers" className="block px-4 py-2 text-sm text-school-gold-dark font-semibold hover:bg-slate-50">Meritorious Students</Link>
          </div>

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
        </motion.div>
      )}
      </AnimatePresence>
    </nav>
  );
};
