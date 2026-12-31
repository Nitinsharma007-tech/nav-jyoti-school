import { SchoolSettings, Notice, SchoolEvent, GalleryItem, StaffMember, Testimonial } from '../types';

export const defaultSettings: SchoolSettings = {
  school_name: "Nav Jyoti Sr. Sec. School",
  tagline: "Imagine, Participate, Create",
  location: "Samalkha, Karnal, Haryana, India",
  address: "Nav Jyoti Sr. Sec. School Campus, Samalkha, District Karnal, Haryana - 132101, India",
  email: "navjyoti.samalkha@gmail.com",
  phone: "+91 (Contact Available on Request)", // Configurable placeholder
  alternate_phone: "",
  office_hours: "Monday to Saturday: 8:00 AM – 2:30 PM (Sunday Closed)",
  google_map_embed_url: "https://maps.google.com/maps?q=Nav+Jyoti+Public+School+Samalkha,+JW7H%2B75W,+Birachpur,+Haryana+132037&t=&z=16&ie=UTF8&iwloc=&output=embed",
  facebook_url: "https://facebook.com",
  instagram_url: "https://instagram.com",
  youtube_url: "https://youtube.com",
  twitter_url: "",
  admission_open: true,
  academic_year: "2026 - 2027",
  hero_headline: "Inspiring Academic Distinction & Moral Integrity",
  hero_subheading: "Empowering students in Samalkha with modern learning methodologies, strong moral foundations, and supportive faculty mentorship."
};

export const defaultHeroSlides = [
  {
    id: 1,
    image: "/images/campus/campus-overview-buses.jpg",
    badge: "Welcome to Our Campus",
    title: "Nav Jyoti Sr. Sec. School",
    subtitle: "A legacy of educational dedication, green campus serenity, and student empowerment in Samalkha, Karnal.",
    ctaPrimary: "Explore Admissions",
    ctaPrimaryLink: "/admissions/enquiry",
    ctaSecondary: "About Our School",
    ctaSecondaryLink: "/about"
  },
  {
    id: 2,
    image: "/images/campus/campus-assembly.jpg",
    badge: "Discipline & Values",
    title: "Morning Assembly & Character Building",
    subtitle: "Cultivating unity, mindfulness, and foundational values every morning on our lush green campus lawn.",
    ctaPrimary: "View Academics",
    ctaPrimaryLink: "/academics",
    ctaSecondary: "Contact Administration",
    ctaSecondaryLink: "/contact"
  },
  {
    id: 3,
    image: "/images/campus/campus-aerial-garden.jpg",
    badge: "Safe & Green Campus",
    title: "Landscaped Gardens & Safe Transport",
    subtitle: "A vibrant, eco-friendly learning environment with dedicated school buses and well-maintained academic wings.",
    ctaPrimary: "Discover Facilities",
    ctaPrimaryLink: "/facilities",
    ctaSecondary: "Admissions Process",
    ctaSecondaryLink: "/admissions/procedure"
  }
];

export const defaultLeadership = {
  director: {
    name: "Mr. Pawan Kumar",
    designation: "Director",
    image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80",
    quote: "True education is the harmonious development of the physical, mental, and moral faculties of a student.",
    message: "At Nav Jyoti Sr. Sec. School, our persistent endeavor is to provide an enriching and disciplined atmosphere where every learner is encouraged to pursue excellence. We believe that character, diligence, and empathy form the bedrock of lasting achievement in life. Our team works hand in hand with parents to build a strong future for our young generation."
  },
  principal: {
    name: "Mrs. Sulekha Sharma",
    designation: "Principal",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80",
    quote: "Every child possesses unique strengths. Our duty as educators is to discover, nurture, and elevate those gifts.",
    message: "Welcome to Nav Jyoti Sr. Sec. School. Education here is designed to be joyful, challenging, and deeply transformative. We emphasize conceptual understanding, curiosity, discipline, and mutual respect among students. We invite all parents and guardians to partner with us in this shared educational journey."
  }
};

export const defaultNotices: Notice[] = [
  {
    id: 1,
    title: "Admissions Open for Academic Session 2026-2027",
    content: "Registrations and admission enquiries are currently accepted for the upcoming academic session. Parents may fill out the online admission enquiry form or visit the school administrative office during office hours.",
    category: "Admission",
    published_date: "2026-11-15",
    is_pinned: true,
    attachment_name: "Admission_Guidelines_2026.pdf"
  },
  {
    id: 2,
    title: "Parent-Teacher Interaction Meeting Schedule",
    content: "The upcoming Parent-Teacher Meeting will be conducted on the last Saturday of this month between 9:00 AM and 1:00 PM. Parents are encouraged to discuss student academic progress and attendance.",
    category: "Academic",
    published_date: "2026-11-10",
    is_pinned: true
  },
  {
    id: 3,
    title: "Annual Sports and Athletics Meet Notice",
    content: "Preparations and selections for the upcoming inter-house sports events will commence next week. Interested students should register with their physical education instructors.",
    category: "Event",
    published_date: "2026-11-05"
  },
  {
    id: 4,
    title: "Winter School Timings Implementation",
    content: "Please note that winter administrative and instructional timings will take effect starting next Monday. School gates open at 8:15 AM and disperse at 2:15 PM.",
    category: "General",
    published_date: "2026-10-28"
  }
];

export const defaultEvents: SchoolEvent[] = [
  {
    id: 1,
    title: "Annual Cultural Day & Prize Distribution",
    description: "An evening celebrating student talents in music, drama, folk dances, and academic merit awards.",
    date: "December 18, 2026",
    time: "10:00 AM - 2:00 PM",
    location: "School Main Auditorium",
    category: "Cultural",
    image_url: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80",
    is_upcoming: true
  },
  {
    id: 2,
    title: "Science & Technology Model Exhibition",
    description: "Students display working models, experiments, and creative scientific concepts across physics, chemistry, and biology.",
    date: "December 05, 2026",
    time: "9:30 AM - 1:30 PM",
    location: "Science Laboratories & Exhibition Hall",
    category: "Academic",
    image_url: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=800&q=80",
    is_upcoming: true
  },
  {
    id: 3,
    title: "Inter-House Athletics & Sports Tournament",
    description: "Sprint races, relay events, tug of war, and team matches fostering sportsmanship and teamwork.",
    date: "November 25, 2026",
    time: "8:30 AM - 3:00 PM",
    location: "School Sports Ground",
    category: "Sports",
    image_url: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=800&q=80",
    is_upcoming: true
  }
];

export const defaultGallery: GalleryItem[] = [
  {
    id: 1,
    title: "Morning Assembly on the Campus Lawn",
    category: "Campus",
    image_url: "/images/campus/campus-assembly.jpg",
    caption: "Students and teachers gathered on the green lawn for daily morning assembly and value-based guidance."
  },
  {
    id: 2,
    title: "Main Academic Block & School Buses",
    category: "Campus",
    image_url: "/images/campus/campus-overview-buses.jpg",
    caption: "Panoramic view of the school building, landscaped gardens, and dedicated yellow school buses."
  },
  {
    id: 3,
    title: "Campus Gardens & Paver Pathways",
    category: "Campus",
    image_url: "/images/campus/campus-aerial-garden.jpg",
    caption: "Lush greenery, manicured hedges, and clean pathways leading to the classrooms."
  },
  {
    id: 4,
    title: "Green Playground & Campus Courtyard",
    category: "Campus",
    image_url: "/images/campus/campus-lawn-building.jpg",
    caption: "Spacious open lawn and shaded trees providing a refreshing outdoor environment for students."
  },
  {
    id: 5,
    title: "Modern Science Laboratories",
    category: "Academics",
    image_url: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80",
    caption: "Equipped science practical lab for observational learning."
  },
  {
    id: 6,
    title: "School Library & Reading Zone",
    category: "Academics",
    image_url: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=80",
    caption: "A quiet space stocked with reference books, periodicals, and literature."
  },
  {
    id: 7,
    title: "Sports Day Track Events",
    category: "Sports",
    image_url: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=80",
    caption: "Students participating enthusiastically in sprint competitions."
  },
  {
    id: 8,
    title: "Annual Day Cultural Dance",
    category: "Cultural",
    image_url: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1200&q=80",
    caption: "Traditional folk dance presentation by senior secondary students."
  }
];

export const defaultStaff: StaffMember[] = [
  {
    id: 1,
    name: "Faculty Profiles Managed via Admin",
    designation: "Certified Senior Faculty",
    department: "Academic Departments",
    qualification: "Post Graduate / B.Ed / M.Ed",
    photo_url: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80",
    bio: "Our educators bring dedicated subject mastery and pedagogical experience to guide students."
  }
];

export const defaultTestimonials: Testimonial[] = [
  {
    id: 1,
    author_name: "Parent Community Member",
    relation: "Parent of Secondary School Student",
    quote: "Nav Jyoti Sr. Sec. School has provided our child with consistent academic discipline and encouraging teachers. The focus on values alongside study has been remarkable.",
    rating: 5
  },
  {
    id: 2,
    author_name: "Parent Community Member",
    relation: "Parent of Middle Wing Student",
    quote: "The administrative responsiveness and dedication of Mrs. Sulekha Sharma and the teaching staff in Samalkha make this school a trustworthy institution for our family.",
    rating: 5
  }
];

export const academicStages = [
  {
    id: "primary",
    title: "Primary Wing (Grades I – V)",
    description: "Focusing on fundamental literacy, numeracy, creative expression, environmental awareness, and foundational social skills in a secure environment.",
    subjects: ["English", "Hindi", "Mathematics", "Environmental Studies (EVS)", "Art & Craft", "Physical Education"],
    highlights: ["Playful and conceptual learning", "Activity-oriented sessions", "Values and moral storytelling"]
  },
  {
    id: "middle",
    title: "Middle Wing (Grades VI – VIII)",
    description: "Deepening conceptual understanding, scientific enquiry, language proficiency, and analytical problem-solving skills.",
    subjects: ["English", "Hindi", "Mathematics", "General Science", "Social Studies", "Computer Education", "Sanskrit/Regional Language"],
    highlights: ["Science laboratory demonstrations", "Project-based assignments", "Inter-house competitions"]
  },
  {
    id: "secondary",
    title: "Secondary Wing (Grades IX – X)",
    description: "Rigorous academic preparation, board curriculum readiness, conceptual reinforcement, and personality development.",
    subjects: ["English Language & Literature", "Hindi Course", "Mathematics", "Science (Physics, Chemistry, Biology)", "Social Science", "Information Technology"],
    highlights: ["Periodic diagnostic assessments", "Doubt-clearing workshops", "Remedial and enrichment support"]
  },
  {
    id: "senior-secondary",
    title: "Senior Secondary Wing (Grades XI – XII)",
    description: "Comprehensive streams equipping students for higher education entrance exams, universities, and professional pathways.",
    subjects: ["Science Stream (PCM/PCB)", "Commerce Stream", "Humanities / Arts Stream"],
    highlights: ["Specialized faculty mentorship", "Practical lab experiments", "Career counseling and university guidance"]
  }
];

export const schoolFacilities = [
  {
    title: "Spacious Classrooms",
    description: "Well-ventilated, naturally lit, and ergonomically furnished learning rooms designed for student comfort and attentive learning.",
    icon: "BookOpen"
  },
  {
    title: "Science Laboratories",
    description: "Practical experiment facilities for Physics, Chemistry, and Biology to foster hands-on empirical understanding.",
    icon: "FlaskConical"
  },
  {
    title: "Resourceful Library",
    description: "Curated collection of academic books, reference encyclopedias, children's literature, and reading periodicals.",
    icon: "Library"
  },
  {
    title: "Computer & Digital Literacy",
    description: "Computer lab providing fundamental digital skills, software literacy, and structured educational computing.",
    icon: "Monitor"
  },
  {
    title: "Sports & Physical Ground",
    description: "Outdoor recreation field encouraging athletics, cricket, badminton, volleyball, and physical fitness drills.",
    icon: "Trophy"
  },
  {
    title: "Safe Transport Facility",
    description: "School bus and transport routes covering designated pick-up and drop points across Samalkha and adjoining areas.",
    icon: "Bus"
  },
  {
    title: "Safety & Security",
    description: "Campus perimeter control, CCTV surveillance in key areas, and trained staff ensuring student well-being.",
    icon: "ShieldCheck"
  },
  {
    title: "Purified Drinking Water",
    description: "Continuous availability of RO-filtered hygienic drinking water and sanitary facilities maintained with regular inspection.",
    icon: "Droplets"
  }
];
