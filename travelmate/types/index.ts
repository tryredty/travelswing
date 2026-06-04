export interface UserProfile {
  id: number;
  name: string;
  email: string;
  age: number;
  avatar: string;
  nationality: string;
  bio: string;
  style: string[];
  destinations: string[];
  dna: {
    adventure: number;
    culture: number;
    comfort: number;
    social: number;
  };
  verified: boolean;
  verificationLevel: 1 | 2 | 3;
  trips: number;
  countries: number;
  visitedCountries: string[];
  nextTrip?: {
    dest: string;
    dates: string;
    budget: string;
  };
  badges: string[];
  points: number;
  subscription: "free" | "explorer" | "nomad";
  trustCircle: TrustContact[];
  sosActive: boolean;
  locationSharing: boolean;
  img?: string;
  compatibility?: number;
  currentCity?: string;
}

export interface Trip {
  id: string;
  destination: string;
  country: string;
  emoji: string;
  dates: string;
  buddy: UserProfile;
  status: "planning" | "confirmed" | "ongoing" | "completed";
  itinerary?: Itinerary;
  wallet: TravelWallet;
  journal: JournalEntry[];
  checklist: ChecklistItem[];
  flightNumber?: string;
}

export interface Itinerary {
  title: string;
  days: ItineraryDay[];
  budgetEstimate: string;
  bestTips: string[];
  votes: Record<string, "up" | "down">;
  packingList?: string[];
  localPhrases?: { phrase: string; translation: string }[];
  emergencyNumbers?: { service: string; number: string }[];
  bestApps?: { name: string; use: string }[];
}

export interface ItineraryDay {
  day: number;
  theme: string;
  morning: ItinerarySlot;
  afternoon: ItinerarySlot;
  evening: ItinerarySlot;
}

export interface ItinerarySlot {
  activity: string;
  place: string;
  tip: string;
  votes: number;
  userVote?: "up" | "down";
}

export interface TravelWallet {
  total: number;
  spent: number;
  currency: string;
  expenses: Expense[];
}

export interface Expense {
  id: string;
  label: string;
  amount: number;
  paidBy: string;
  split: boolean;
  date: string;
  category: "transport" | "hebergement" | "nourriture" | "activite" | "autre";
}

export interface Message {
  id: string;
  from: "me" | "them";
  text: string;
  time: string;
  read: boolean;
}

export interface Notification {
  id: string;
  type: "match" | "message" | "trip" | "community" | "sos";
  title: string;
  body: string;
  time: string;
  read: boolean;
  avatar?: string;
}

export interface Tip {
  id: string;
  user: string;
  avatar: string;
  destination: string;
  text: string;
  likes: number;
  liked: boolean;
  time: string;
  category: "bons_plans" | "arnaque" | "transport" | "nourriture" | "securite";
}

export interface TrustContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  active: boolean;
}

export interface JournalEntry {
  id: string;
  text: string;
  date: string;
  author: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
  category: string;
}

export interface ForumThread {
  id: string;
  destination: string;
  title: string;
  author: string;
  avatar: string;
  content: string;
  replies: ForumReply[];
  likes: number;
  time: string;
  tags: string[];
}

export interface ForumReply {
  id: string;
  author: string;
  avatar: string;
  text: string;
  time: string;
  likes: number;
}

export interface Challenge {
  id: string;
  emoji: string;
  title: string;
  description: string;
  points: number;
  category: "gastronomie" | "exploration" | "social" | "photo" | "aventure";
  status: "todo" | "inprogress" | "done";
}

export interface LocalGuide {
  id: string;
  name: string;
  avatar: string;
  city: string;
  languages: string[];
  specialty: string;
  pricePerHour: number;
  rating: number;
  reviewCount: number;
  bio: string;
}

export interface Destination {
  name: string;
  country: string;
  emoji: string;
  members: number;
  temp: string;
  vibe: string;
  tips: number;
  img: string;
  trending: boolean;
  description: string;
  topActivities: string[];
  budget: string;
  bestTime: string;
}

export interface Airport {
  code: string;
  name: string;
  city: string;
  zones: AirportZone[];
}

export interface AirportZone {
  id: string;
  label: string;
  detail: string;
  status: string;
  statusColor: string;
  services: string[];
}

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}
