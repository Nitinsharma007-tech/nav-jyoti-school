import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, GraduationCap, Trees, Bus, Award, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { defaultHeroSlides } from '../../data/defaultData';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';

export const HeroSlider: React.FC = () => {
  const { settings } = useSchoolSettings();
  const [current, setCurrent] = useState(0);
  const slides = defaultHeroSlides.map((s, idx) =>
    idx === 0
      ? {
          ...s,
          title: settings.school_name || s.title,
          subtitle: settings.hero_subheading || s.subtitle,
          badge: settings.hero_headline || s.badge,
        }
      : s
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const activeSlide = slides[current];

  return (
    <section className="relative w-full overflow-hidden bg-school-navy-dark select-none">
      {/* Main Photo Hero Stage */}
      <div className="relative w-full h-[580px] sm:h-[640px] lg:h-[720px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeInOut' }}
            className="absolute inset-0"
          >
            {/* Subtle Ken Burns Photo Motion */}
            <motion.img
              src={activeSlide.image}
              alt={activeSlide.title}
              initial={{ scale: 1.08 }}
              animate={{ scale: 1 }}
              transition={{ duration: 6.5, ease: 'easeOut' }}
              className="w-full h-full object-cover object-center"
            />

            {/* Rich Editorial Scrim for 4.5:1+ Text Contrast */}
            <div className="absolute inset-0 bg-gradient-to-r from-school-navy-dark/95 via-school-navy/75 to-school-navy-dark/30" />
            <div className="absolute inset-0 bg-gradient-to-t from-school-navy-dark/90 via-transparent to-black/25" />
          </motion.div>
        </AnimatePresence>

        {/* Slide Content */}
        <div className="relative z-20 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center pb-16 sm:pb-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-2xl lg:max-w-3xl text-white"
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-school-gold/20 backdrop-blur-sm border border-school-gold/50 text-school-gold-light text-xs sm:text-sm font-semibold uppercase tracking-wider mb-5">
                <span className="w-2 h-2 rounded-full bg-school-gold animate-pulse" />
                <span>{activeSlide.badge}</span>
              </div>

              {/* Title */}
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] tracking-tight drop-shadow-sm mb-5">
                {activeSlide.title}
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-xl text-slate-100/95 font-normal leading-relaxed mb-8 max-w-2xl">
                {activeSlide.subtitle}
              </p>

              {/* CTA Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to={activeSlide.ctaPrimaryLink}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[44px] rounded-lg bg-gradient-to-r from-school-gold to-school-gold-light hover:from-school-gold-light hover:to-school-gold text-school-navy font-bold text-sm uppercase tracking-wider shadow-lg hover:shadow-gold-glow hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{activeSlide.ctaPrimary}</span>
                </Link>

                <Link
                  to={activeSlide.ctaSecondaryLink}
                  className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold text-sm tracking-wide border border-white/30 backdrop-blur-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                >
                  <span>{activeSlide.ctaSecondary}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Left / Right Arrow Controls */}
        <button
          onClick={prevSlide}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/35 hover:bg-school-gold hover:text-school-navy text-white border border-white/25 backdrop-blur-sm transition-all hidden md:flex items-center justify-center cursor-pointer"
          aria-label="Previous Slide"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          onClick={nextSlide}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full bg-black/35 hover:bg-school-gold hover:text-school-navy text-white border border-white/25 backdrop-blur-sm transition-all hidden md:flex items-center justify-center cursor-pointer"
          aria-label="Next Slide"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Photo-Oriented Thumbnail Switcher (Bottom Right on Desktop, Dots on Mobile) */}
        <div className="absolute bottom-24 sm:bottom-28 right-4 sm:right-8 z-30 hidden sm:flex items-center gap-2.5 bg-school-navy-dark/70 backdrop-blur-md p-2 rounded-xl border border-white/15">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              onClick={() => setCurrent(idx)}
              className={`relative w-16 h-11 rounded-lg overflow-hidden transition-all duration-300 cursor-pointer ${
                idx === current
                  ? 'ring-2 ring-school-gold scale-105 opacity-100'
                  : 'opacity-55 hover:opacity-90'
              }`}
              aria-label={`View campus photo: ${slide.title}`}
            >
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>

        {/* Mobile Dot Indicators */}
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-30 flex sm:hidden items-center space-x-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrent(idx)}
              className={`transition-all duration-300 rounded-full cursor-pointer ${
                idx === current ? 'w-8 h-2.5 bg-school-gold' : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Floating Glassmorphic Campus Highlights Bar */}
      <div className="relative z-30 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 sm:-mt-16 pb-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 bg-white/95 backdrop-blur-md rounded-2xl shadow-card-hover border border-slate-200/80 p-4 sm:p-5">
          <div className="flex items-center gap-3 p-2">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-school-emerald flex items-center justify-center flex-shrink-0 border border-emerald-100">
              <Trees className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-school-navy">Lush Green Campus</p>
              <p className="text-[11px] text-school-slate-muted">Eco-friendly Samalkha grounds</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-school-gold-dark flex items-center justify-center flex-shrink-0 border border-amber-100">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-school-navy">Safe Transport</p>
              <p className="text-[11px] text-school-slate-muted">Dedicated school bus fleet</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-school-blue flex items-center justify-center flex-shrink-0 border border-blue-100">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-school-navy">Grades I to XII</p>
              <p className="text-[11px] text-school-slate-muted">Science, Commerce & Arts</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-2">
            <div className="w-11 h-11 rounded-xl bg-school-navy text-school-gold flex items-center justify-center flex-shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-bold text-school-navy">Session {settings.academic_year}</p>
              <p className="text-[11px] text-school-emerald font-semibold">{settings.admission_open ? 'Admissions Open' : 'Enrollment Info'}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
