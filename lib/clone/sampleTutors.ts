export type SampleTutor = {
  id: string;
  name: string;
  verified: boolean;
  category: string;
  subjects: string[];
  area: string;
  locations: string[];
  mode: "home" | "online" | "both";
  experience: string;
  qualification: string;
  tagline: string;
  createdAt: string;
};

export const SAMPLE_TUTORS: SampleTutor[] = [
  {
    id: "ananya-rao",
    name: "Ananya Rao",
    verified: true,
    category: "Maths and Science",
    subjects: ["Maths", "Physics", "Science"],
    area: "Koramangala",
    locations: ["Koramangala", "HSR Layout", "Indiranagar"],
    mode: "both",
    experience: "6 years",
    qualification: "M.Sc Mathematics, B.Ed",
    tagline: "Concept-first maths coaching for Classes 8 to 12.",
    createdAt: "2026-12-18T10:00:00.000Z",
  },
  {
    id: "rahul-verma",
    name: "Rahul Verma",
    verified: false,
    category: "Science and Chemistry",
    subjects: ["Science", "Chemistry", "Physics"],
    area: "Whitefield",
    locations: ["Whitefield", "Marathahalli", "Bellandur"],
    mode: "home",
    experience: "3 years",
    qualification: "B.Tech Chemical Engineering",
    tagline: "Friendly science lessons with weekly problem practice.",
    createdAt: "2026-12-22T10:00:00.000Z",
  },
  {
    id: "meera-iyer",
    name: "Meera Iyer",
    verified: true,
    category: "English and Social Science",
    subjects: ["English", "Social Science", "History"],
    area: "Indiranagar",
    locations: ["Indiranagar", "Koramangala", "Jayanagar"],
    mode: "online",
    experience: "8 years",
    qualification: "M.A English, B.Ed",
    tagline: "Writing, comprehension and answer framing for school boards.",
    createdAt: "2026-11-28T10:00:00.000Z",
  },
  {
    id: "arjun-nair",
    name: "Arjun Nair",
    verified: true,
    category: "Computer Science and Maths",
    subjects: ["Computers", "Maths", "Science"],
    area: "HSR Layout",
    locations: ["HSR Layout", "Bellandur", "Koramangala"],
    mode: "both",
    experience: "5 years",
    qualification: "B.E Computer Science",
    tagline: "Coding basics and maths with a practical, project-led approach.",
    createdAt: "2026-12-05T10:00:00.000Z",
  },
  {
    id: "sneha-patil",
    name: "Sneha Patil",
    verified: false,
    category: "Biology and Science",
    subjects: ["Biology", "Science", "EVS"],
    area: "Jayanagar",
    locations: ["Jayanagar", "JP Nagar", "Bannerghatta Road"],
    mode: "home",
    experience: "2 years",
    qualification: "M.Sc Biology",
    tagline: "Diagram-led biology classes with regular revision tests.",
    createdAt: "2026-12-24T10:00:00.000Z",
  },
  {
    id: "vikram-singh",
    name: "Vikram Singh",
    verified: true,
    category: "Commerce",
    subjects: ["Accounts", "Business Studies", "Economics"],
    area: "JP Nagar",
    locations: ["JP Nagar", "Jayanagar", "Banashankari"],
    mode: "both",
    experience: "10 years",
    qualification: "M.Com, CA Inter",
    tagline: "Accounts and commerce support for Classes 11, 12 and degree.",
    createdAt: "2026-11-15T10:00:00.000Z",
  },
  {
    id: "priya-menon",
    name: "Priya Menon",
    verified: false,
    category: "Languages",
    subjects: ["Hindi", "Sanskrit", "Malayalam"],
    area: "Yelahanka",
    locations: ["Yelahanka", "Malleshwaram", "Rajajinagar"],
    mode: "online",
    experience: "1 year",
    qualification: "M.A Hindi",
    tagline: "Patient language coaching with spoken practice and grammar drills.",
    createdAt: "2026-12-26T10:00:00.000Z",
  },
  {
    id: "karthik-reddy",
    name: "Karthik Reddy",
    verified: true,
    category: "Kannada and Social Science",
    subjects: ["Kannada", "Social Science", "EVS"],
    area: "Electronic City",
    locations: ["Electronic City", "Bellandur", "Sarjapur Road"],
    mode: "home",
    experience: "7 years",
    qualification: "M.A Kannada, B.Ed",
    tagline: "State Board focused classes with clear notes and exam practice.",
    createdAt: "2026-12-10T10:00:00.000Z",
  },
];
