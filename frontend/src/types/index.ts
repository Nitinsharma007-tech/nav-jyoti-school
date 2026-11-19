export interface SchoolSettings {
  school_name: string;
  tagline: string;
  location: string;
  address: string;
  email: string;
  phone: string;
  alternate_phone?: string;
  office_hours: string;
  google_map_embed_url?: string;
  facebook_url?: string;
  instagram_url?: string;
  youtube_url?: string;
  twitter_url?: string;
  admission_open: boolean;
  academic_year: string;
  hero_headline?: string;
  hero_subheading?: string;
}

export interface Notice {
  id: number | string;
  title: string;
  content: string;
  category: 'Academic' | 'Admission' | 'Event' | 'Examination' | 'General';
  published_date: string;
  is_pinned?: boolean;
  attachment_url?: string;
  attachment_name?: string;
}

export interface SchoolEvent {
  id: number | string;
  title: string;
  description: string;
  date: string;
  time?: string;
  location: string;
  category: 'Sports' | 'Cultural' | 'Academic' | 'Celebration';
  image_url: string;
  is_upcoming: boolean;
}

export interface GalleryItem {
  id: number | string;
  title: string;
  category: 'Campus' | 'Functions' | 'Sports' | 'Cultural' | 'Academics';
  image_url: string;
  caption?: string;
  date?: string;
}

export interface StaffMember {
  id: number | string;
  name: string;
  designation: string;
  department: string;
  qualification: string;
  experience?: string;
  photo_url: string;
  bio?: string;
}

export interface Testimonial {
  id: number | string;
  author_name: string;
  relation: string; // e.g. "Parent of Class X Student"
  quote: string;
  avatar_url?: string;
  rating?: number;
}

export interface ContactEnquirySubmission {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export interface AdmissionEnquirySubmission {
  parent_name: string;
  student_name: string;
  dob: string;
  class_applying_for: string;
  phone: string;
  email: string;
  previous_school?: string;
  message?: string;
}
