import { User, Registration } from '../types';

export const sampleUsers: User[] = [
  {
    id: 'u1',
    name: 'Arjun Sharma',
    email: 'arjun.sharma@university.edu',
    role: 'student',
    department: 'Computer Science',
    year: 3,
    createdAt: '2024-08-01T10:00:00',
  },
  {
    id: 'admin1',
    name: 'Dr. Priya Nair',
    email: 'priya.nair@university.edu',
    role: 'admin',
    department: 'Student Affairs',
    createdAt: '2023-01-15T09:00:00',
  },
];

// Demo logged-in student
export const demoStudent: User = sampleUsers[0];
export const demoAdmin: User = sampleUsers[1];

export const sampleRegistrations: Registration[] = [
  {
    id: 'r1',
    eventId: '1',
    userId: 'u1',
    registeredAt: '2025-01-20T14:30:00',
    status: 'confirmed',
    ticketCode: 'CE-TF25-00847',
    attended: false,
  },
  {
    id: 'r2',
    eventId: '2',
    userId: 'u1',
    registeredAt: '2025-01-22T10:15:00',
    status: 'confirmed',
    ticketCode: 'CE-KF25-01544',
    attended: false,
  },
  {
    id: 'r3',
    eventId: '6',
    userId: 'u1',
    registeredAt: '2025-01-25T09:00:00',
    status: 'confirmed',
    ticketCode: 'CE-CF25-00622',
    attended: false,
  },
];

export const favouriteEventIds = ['1', '2', '5', '6'];
