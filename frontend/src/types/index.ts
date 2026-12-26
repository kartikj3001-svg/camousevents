export type EventCategory =
  | 'Academic'
  | 'Cultural'
  | 'Sports'
  | 'Tech'
  | 'Workshop'
  | 'Social'
  | 'Career'
  | 'Arts';

export interface Event {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  category: EventCategory;
  date: string; // ISO string
  endDate: string;
  location: string;
  building: string;
  capacity: number;
  registeredCount: number;
  price: number; // 0 = free
  imageUrl: string;
  tags: string[];
  organizer: string;
  featured: boolean;
  status: 'upcoming' | 'ongoing' | 'past' | 'cancelled';
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  avatarUrl?: string;
  department?: string;
  year?: number;
  createdAt: string;
}

export interface Registration {
  id: string;
  eventId: string;
  userId: string;
  registeredAt: string;
  status: 'confirmed' | 'waitlisted' | 'cancelled';
  ticketCode: string;
  attended: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
}

export interface FilterState {
  search: string;
  category: EventCategory | 'All';
  date: 'any' | 'today' | 'this-week' | 'this-month';
  price: 'any' | 'free' | 'paid';
  sort: 'date-asc' | 'date-desc' | 'popular' | 'name';
}
