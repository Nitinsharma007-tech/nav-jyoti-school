import React, { createContext, useContext, useEffect, useState } from 'react';
import { defaultSettings, defaultLeadership } from '../data/defaultData';
import { fetchPublicSettings } from '../services/api';

export interface LiveSchoolSettings {
  school_name: string;
  tagline: string;
  location: string;
  address: string;
  email: string;
  phone: string;
  office_hours: string;
  google_map_embed_url: string;
  admission_open: boolean;
  academic_year: string;
  annual_calendar_pdf_url?: string;
  achievers_json?: string;
  director_name: string;
  director_image: string;
  director_quote: string;
  director_message: string;
  principal_name: string;
  principal_image: string;
  principal_quote: string;
  principal_message: string;
  hero_headline: string;
  hero_subheading: string;
  [key: string]: any;
}

const initialSettings: LiveSchoolSettings = {
  ...defaultSettings,
  google_map_embed_url: defaultSettings.google_map_embed_url || '',
  annual_calendar_pdf_url: '',
  achievers_json: '[]',
  hero_headline: defaultSettings.hero_headline || '',
  hero_subheading: defaultSettings.hero_subheading || '',
  director_name: defaultLeadership.director.name,
  director_image: defaultLeadership.director.image,
  director_quote: defaultLeadership.director.quote,
  director_message: defaultLeadership.director.message,
  principal_name: defaultLeadership.principal.name,
  principal_image: defaultLeadership.principal.image,
  principal_quote: defaultLeadership.principal.quote,
  principal_message: defaultLeadership.principal.message,
};

interface SchoolSettingsContextValue {
  settings: LiveSchoolSettings;
  refreshSettings: () => Promise<void>;
}

const SchoolSettingsContext = createContext<SchoolSettingsContextValue>({
  settings: initialSettings,
  refreshSettings: async () => {},
});

export const SchoolSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<LiveSchoolSettings>(initialSettings);

  const refreshSettings = async () => {
    const data = await fetchPublicSettings();
    if (data) {
      setSettings((prev) => ({
        ...prev,
        ...data,
      }));
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  return (
    <SchoolSettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SchoolSettingsContext.Provider>
  );
};

export const useSchoolSettings = () => useContext(SchoolSettingsContext);
