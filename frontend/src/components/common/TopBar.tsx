import React from 'react';
import { Mail, MapPin, Phone, Bell, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSchoolSettings } from '../../context/SchoolSettingsContext';

export const TopBar: React.FC = () => {
  const { settings } = useSchoolSettings();
  return (
    <div className="bg-school-navy text-slate-200 text-xs py-2 border-b border-school-navy-light/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-2">
        {/* Left Side: Contact & Location */}
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 sm:gap-6 text-slate-300">
          <a 
            href={`mailto:${settings.email}`} 
            className="flex items-center gap-1.5 hover:text-school-gold transition-colors"
            title="School Official Email"
          >
            <Mail className="w-3.5 h-3.5 text-school-gold" />
            <span>{settings.email}</span>
          </a>

          <div className="hidden sm:flex items-center gap-1.5 text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-school-gold" />
            <span>{settings.location}</span>
          </div>

          {settings.phone && (
            <div className="flex items-center gap-1.5 text-slate-300">
              <Phone className="w-3.5 h-3.5 text-school-gold" />
              <span>{settings.phone}</span>
            </div>
          )}
        </div>

        {/* Right Side: Announcements & Quick Admin Link */}
        <div className="flex items-center gap-4 text-xs">
          <div className="hidden lg:flex items-center gap-2 bg-school-navy-light/50 px-2.5 py-0.5 rounded-full border border-school-gold/20">
            <Bell className="w-3 h-3 text-school-gold animate-pulse" />
            <span className="text-school-gold font-medium">Session {settings.academic_year}:</span>
            <span className="text-slate-200">Admissions Open for all grades</span>
          </div>

          <Link
            to="/admin/login"
            className="flex items-center gap-1 text-slate-400 hover:text-school-gold transition-colors pl-2 border-l border-slate-700"
            title="Authorized Staff Portal"
          >
            <Shield className="w-3 h-3 text-school-gold/80" />
            <span>Staff Portal</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
