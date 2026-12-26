-- CampusEvents seed data (development / preview)
-- Run AFTER schema.sql.

-- Demo admin
INSERT INTO users (id, name, email, password_hash, role, department)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'Dr. Priya Nair',
  'priya.nair@university.edu',
  -- bcrypt hash of 'Admin@1234' — replace before production
  '$2b$12$demohashadminadminadminadminadminadminadminadminadmin',
  'admin',
  'Student Affairs'
);

-- Demo student
INSERT INTO users (id, name, email, password_hash, role, department, year)
VALUES (
  'b0000000-0000-0000-0000-000000000001',
  'Arjun Sharma',
  'arjun.sharma@university.edu',
  -- bcrypt hash of 'Student@1234'
  '$2b$12$demohashstudentstudentstudentstudentstudentstudentstu',
  'student',
  'Computer Science',
  3
);

-- Sample event
INSERT INTO events (
  id, title, description, long_description, category,
  start_at, end_at, location, building,
  capacity, price, image_url, tags, organizer, featured, status,
  created_by
) VALUES (
  'e0000000-0000-0000-0000-000000000001',
  'TechFest 2025: AI & the Future',
  'Two days of keynotes, hackathons and workshops on artificial intelligence.',
  'Full description here…',
  'Tech',
  '2025-02-14 09:00:00+05:30',
  '2025-02-15 18:00:00+05:30',
  'Main Auditorium',
  'Academic Complex',
  1200, 0,
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
  ARRAY['AI','Hackathon','Keynote'],
  'CSE Student Association',
  TRUE, 'upcoming',
  'a0000000-0000-0000-0000-000000000001'
);
