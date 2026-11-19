import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface Breadcrumb {
  label: string;
  path?: string;
}

interface PageBannerProps {
  title: string;
  subtitle?: string;
  breadcrumbs: Breadcrumb[];
  badge?: string;
}

export const PageBanner: React.FC<PageBannerProps> = ({
  title,
  subtitle,
  breadcrumbs,
  badge
}) => {
  return (
    <div className="relative bg-school-navy text-white py-14 sm:py-20 overflow-hidden border-b-4 border-school-gold">
      {/* Background Graphic Accents */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#D6AD60_1px,transparent_1px)] [background-size:20px_20px]"></div>
      <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-school-blue/20 blur-3xl"></div>
      <div className="absolute -left-20 -top-20 w-96 h-96 rounded-full bg-school-gold/10 blur-3xl"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Bar */}
        <nav className="flex items-center space-x-2 text-xs sm:text-sm text-slate-300 mb-4">
          <Link to="/" className="flex items-center gap-1 hover:text-school-gold transition-colors">
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>

          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              {crumb.path ? (
                <Link to={crumb.path} className="hover:text-school-gold transition-colors">
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-school-gold font-medium">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>

        {/* Badge */}
        {badge && (
          <div className="inline-block px-3 py-1 rounded-full bg-school-gold/20 border border-school-gold/40 text-school-gold text-xs font-semibold uppercase tracking-wider mb-3">
            {badge}
          </div>
        )}

        {/* Page Title */}
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight max-w-3xl">
          {title}
        </h1>

        {/* Subtitle */}
        {subtitle && (
          <p className="mt-3 text-slate-300 text-base sm:text-lg max-w-2xl font-normal leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};
