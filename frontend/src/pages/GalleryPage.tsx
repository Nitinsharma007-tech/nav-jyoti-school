import React, { useState, useEffect } from 'react';
import { PageBanner } from '../components/common/PageBanner';
import { defaultGallery } from '../data/defaultData';
import { fetchPublicGallery } from '../services/api';
import { GalleryItem } from '../types';
import { Camera, Eye, Info, Sparkles } from 'lucide-react';
import { Lightbox } from '../components/common/Lightbox';

export const GalleryPage: React.FC = () => {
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
    <div>
      <PageBanner
        title="Photo Gallery"
        subtitle="A visual retrospective of educational moments, sports meets, and cultural celebrations."
        breadcrumbs={[{ label: 'Photo Gallery' }]}
        badge="Campus Moments"
      />

      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          {/* Categories Filter */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                  activeCategory === cat
                    ? 'bg-school-navy text-white shadow-md'
                    : 'bg-slate-100 text-school-slate hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Photo Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, index) => (
              <div
                key={item.id}
                onClick={() => setLightboxIndex(index)}
                className="group relative h-72 sm:h-80 rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-card-hover transition-all duration-300 bg-slate-100 border border-slate-200"
              >
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-school-navy-dark/90 via-school-navy/30 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

                {/* View Icon */}
                <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <Eye className="w-5 h-5" />
                </div>

                {/* Caption Information */}
                <div className="absolute bottom-0 inset-x-0 p-6 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-school-gold bg-black/40 px-2.5 py-1 rounded">
                    {item.category}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-white mt-2 group-hover:text-school-gold transition-colors">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                      {item.caption}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Institutional Consent Note */}
          <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 max-w-3xl mx-auto flex items-start gap-3">
            <Info className="w-5 h-5 text-school-blue flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Institutional Photography Notice:</strong> Only school-approved photographs from verified educational, sporting, and cultural activities are published on the official school website. Appropriate parental and institutional consent is respected in accordance with school privacy policies.
            </p>
          </div>

        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <Lightbox
          items={filteredItems}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(newIdx) => setLightboxIndex(newIdx)}
        />
      )}
    </div>
  );
};
