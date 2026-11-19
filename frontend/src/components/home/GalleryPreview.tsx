import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ArrowRight, Eye } from 'lucide-react';
import { GalleryItem } from '../../types';
import { defaultGallery } from '../../data/defaultData';
import { Lightbox } from '../common/Lightbox';

export const GalleryPreview: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = ['All', 'Campus', 'Academics', 'Sports', 'Cultural'];

  const filteredItems = activeCategory === 'All'
    ? defaultGallery
    : defaultGallery.filter((item) => item.category === activeCategory);

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold uppercase tracking-wider mb-3">
              <Camera className="w-3.5 h-3.5 text-school-gold" />
              <span>Campus Memories</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-school-navy tracking-tight">
              Life at Nav Jyoti School
            </h2>
            <p className="mt-2 text-school-slate text-base">
              A glimpse into our campus activities, classroom learning, and cultural achievements.
            </p>
          </div>

          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-school-navy hover:bg-school-blue text-white font-semibold text-xs uppercase tracking-wider transition-colors self-start md:self-auto"
          >
            <span>Complete Photo Gallery</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                activeCategory === cat
                  ? 'bg-school-navy text-white shadow-xs'
                  : 'bg-slate-100 text-school-slate hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Image Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, index) => (
            <div
              key={item.id}
              onClick={() => setLightboxIndex(index)}
              className="group relative h-64 sm:h-72 rounded-xl overflow-hidden cursor-pointer shadow-xs hover:shadow-card-hover transition-all duration-300 bg-slate-100"
            >
              <img
                src={item.image_url}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-school-navy-dark/90 via-school-navy/30 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

              {/* View Overlay Icon */}
              <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Eye className="w-4 h-4" />
              </div>

              {/* Caption */}
              <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-school-gold bg-black/40 px-2 py-0.5 rounded">
                  {item.category}
                </span>
                <h3 className="font-serif text-base sm:text-lg font-bold text-white mt-1 group-hover:text-school-gold transition-colors">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="text-xs text-slate-300 mt-1 line-clamp-1">
                    {item.caption}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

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
