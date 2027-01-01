import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ArrowRight, Eye, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GalleryItem } from '../../types';
import { defaultGallery } from '../../data/defaultData';
import { fetchPublicGallery } from '../../services/api';
import { Lightbox } from '../common/Lightbox';
import { FadeInReveal } from '../common/MotionPrimitives';

export const GalleryPreview: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);

  useEffect(() => {
    fetchPublicGallery().then((data) => {
      if (data !== null) setGalleryItems(data);
      else setGalleryItems(defaultGallery);
    });
  }, []);

  const categories = ['All', 'Campus', 'Academics', 'Sports', 'Cultural'];

  const filteredItems = activeCategory === 'All'
    ? galleryItems
    : galleryItems.filter((item) => item.category === activeCategory);

  return (
    <section className="py-20 bg-school-cream border-t border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <FadeInReveal direction="up" className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold uppercase tracking-wider mb-3">
              <Camera className="w-3.5 h-3.5 text-school-gold-dark" />
              <span>Campus Memories & Photo Showcase</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-school-navy tracking-tight">
              Life at Nav Jyoti School
            </h2>
            <p className="mt-2 text-school-slate text-base max-w-2xl">
              Explore our real campus grounds, morning assemblies, green gardens, classroom learning, and student celebrations.
            </p>
          </div>

          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-school-navy hover:bg-school-blue text-white font-semibold text-xs uppercase tracking-wider transition-all shadow-sm hover:shadow-md self-start md:self-auto cursor-pointer"
          >
            <span>Complete Photo Gallery</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </FadeInReveal>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2.5 min-h-[40px] rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                activeCategory === cat
                  ? 'bg-school-navy text-white shadow-card'
                  : 'bg-white text-school-slate border border-slate-200 hover:border-school-gold/60 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Photo-Oriented Bento / Editorial Grid */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 auto-rows-[240px]">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item, index) => {
              const isFeatured = index === 0 && filteredItems.length >= 4;
              const isWide = index === 3 && filteredItems.length >= 5;
              return (
                <motion.div
                  layout
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => setLightboxIndex(index)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setLightboxIndex(index);
                    }
                  }}
                  aria-label={`View photo: ${item.title}`}
                  className={`group relative rounded-2xl overflow-hidden cursor-pointer shadow-card hover:shadow-card-hover transition-all duration-300 bg-slate-200 border border-white ${
                    isFeatured ? 'sm:col-span-2 sm:row-span-2' : isWide ? 'sm:col-span-2' : ''
                  }`}
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-school-navy-dark/90 via-school-navy/25 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

                  {/* Featured Campus Tag */}
                  {isFeatured && (
                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-school-gold text-school-navy text-[11px] font-bold uppercase tracking-wider shadow">
                      <Sparkles className="w-3 h-3" />
                      <span>Featured Campus View</span>
                    </div>
                  )}

                  {/* View Overlay Icon */}
                  <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-200">
                    <Eye className="w-4 h-4" />
                  </div>

                  {/* Caption */}
                  <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-school-gold bg-black/45 backdrop-blur-xs px-2.5 py-1 rounded-full border border-white/10">
                      {item.category}
                    </span>
                    <h3 className={`font-serif font-bold text-white mt-2 group-hover:text-school-gold-light transition-colors ${
                      isFeatured ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                    }`}>
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="text-xs text-slate-200/90 mt-1 line-clamp-2">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <Lightbox
          items={filteredItems}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(newIdx) => setLightboxIndex(newIdx)}
        />
      )}
    </section>
  );
};
