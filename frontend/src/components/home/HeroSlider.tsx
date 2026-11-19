import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, GraduationCap } from 'lucide-react';
import { defaultHeroSlides } from '../../data/defaultData';

export const HeroSlider: React.FC = () => {
  const [current, setCurrent] = useState(0);
  const slides = defaultHeroSlides;

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="relative w-full h-[580px] sm:h-[640px] lg:h-[720px] overflow-hidden bg-school-navy select-none">
      {/* Slides */}
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            index === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          {/* Background Image with Zoom subtle effect */}
          <img
            src={slide.image}
            alt={slide.title}
            className={`w-full h-full object-cover transition-transform duration-7000 ease-out ${
              index === current ? 'scale-105' : 'scale-100'
            }`}
          />

          {/* Deep Navy/Black Gradient Overlay for High Contrast Legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-school-navy-dark/95 via-school-navy/80 to-school-navy-dark/50" />
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/20 to-black/60" />

          {/* Slide Content */}
          <div className="relative z-20 max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center">
            <div className="max-w-2xl lg:max-w-3xl text-white">
              
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-school-gold/20 border border-school-gold/50 text-school-gold text-xs sm:text-sm font-semibold uppercase tracking-wider mb-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                <span className="w-2 h-2 rounded-full bg-school-gold animate-ping"></span>
                <span>{slide.badge}</span>
              </div>

              {/* Title */}
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight tracking-tight shadow-sm mb-4">
                {slide.title}
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-xl text-slate-200 font-light leading-relaxed mb-8 max-w-2xl">
                {slide.subtitle}
              </p>

              {/* CTA Action Buttons */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to={slide.ctaPrimaryLink}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-gradient-to-r from-school-gold to-school-gold-light hover:from-school-gold-light hover:to-school-gold text-school-navy font-bold text-sm uppercase tracking-wider shadow-lg hover:shadow-gold-glow transition-all duration-200"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{slide.ctaPrimary}</span>
                </Link>

                <Link
                  to={slide.ctaSecondaryLink}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-white/10 hover:bg-white/20 text-white font-semibold text-sm tracking-wide border border-white/30 backdrop-blur-xs transition-all duration-200"
                >
                  <span>{slide.ctaSecondary}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

            </div>
          </div>
        </div>
      ))}

      {/* Slider Controls */}
      <button
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/30 hover:bg-black/60 text-white/80 hover:text-white border border-white/20 transition-all hidden sm:flex"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      <button
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/30 hover:bg-black/60 text-white/80 hover:text-white border border-white/20 transition-all hidden sm:flex"
        aria-label="Next Slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center space-x-2.5">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`transition-all duration-300 rounded-full ${
              idx === current ? 'w-8 h-2.5 bg-school-gold' : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
