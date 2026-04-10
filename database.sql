-- Digital Volunteer Network Database
-- Import this file in phpMyAdmin or run via MySQL CLI

CREATE DATABASE IF NOT EXISTS volunteer_network;
USE volunteer_network;

-- Admins Table
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Volunteers Table
CREATE TABLE IF NOT EXISTS volunteers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  skills TEXT,
  location VARCHAR(100),
  bio TEXT,
  availability VARCHAR(100) DEFAULT NULL,
  experience VARCHAR(100) DEFAULT NULL,
  status ENUM('active','inactive','pending') DEFAULT 'active',
  avatar VARCHAR(10) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tasks Table
CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  category VARCHAR(100),
  required_skill VARCHAR(200) DEFAULT NULL,
  priority ENUM('low','medium','high','urgent') DEFAULT 'medium',
  status ENUM('pending','in_progress','completed','cancelled') DEFAULT 'pending',
  assigned_to INT,
  assigned_by INT,
  due_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (assigned_to) REFERENCES volunteers(id) ON DELETE SET NULL,
  FOREIGN KEY (assigned_by) REFERENCES admins(id) ON DELETE SET NULL
);

-- Insert default admin (password: password)
INSERT INTO admins (name, email, password) VALUES 
('Admin User', 'admin@volunteer.net', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Insert sample volunteers (password: password)
INSERT INTO volunteers (name, email, password, phone, skills, location, bio, availability, experience, avatar) VALUES
('Priya Sharma', 'priya@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91-9876543210', 'Teaching, Tutoring, Social Media, Content Writing, Community Organising', 'Chandigarh', 'Passionate educator with 5 years of teaching experience.', 'Weekdays', 'Intermediate', 'PS'),
('Rahul Verma', 'rahul@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91-9876543211', 'Web Development, Graphic Design, Mobile Apps, Video Editing, Photography', 'Delhi', 'Tech enthusiast who loves building digital tools for social good.', 'Weekends', 'Experienced', 'RV'),
('Anjali Mehta', 'anjali@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '+91-9876543212', 'First Aid, Medical Assistance, Mental Health Support, Elder Care, Nutrition Advice', 'Mumbai', 'Healthcare professional dedicated to community wellness.', 'Flexible', 'Experienced', 'AM');

-- Insert sample tasks
INSERT INTO tasks (title, description, category, required_skill, priority, status, assigned_to, assigned_by, due_date) VALUES
('Conduct Digital Literacy Workshop', 'Teach basic computer and internet skills to 20 students at Govt School, Sector 22.', 'Education', 'Teaching', 'high', 'pending', 1, 1, DATE_ADD(CURDATE(), INTERVAL 7 DAY)),
('Design Social Media Campaign', 'Create graphics and posts for our annual fundraiser campaign across Instagram and Facebook.', 'Community', 'Graphic Design', 'medium', 'in_progress', 2, 1, DATE_ADD(CURDATE(), INTERVAL 5 DAY)),
('Community Health Camp', 'Assist doctors with registration, patient flow management during health camp.', 'Healthcare', 'First Aid', 'urgent', 'pending', 3, 1, DATE_ADD(CURDATE(), INTERVAL 3 DAY));

-- MIGRATION NOTE: If DB already exists, run:
-- ALTER TABLE volunteers ADD COLUMN availability VARCHAR(100) DEFAULT NULL AFTER bio;
-- ALTER TABLE volunteers ADD COLUMN experience VARCHAR(100) DEFAULT NULL AFTER availability;
-- ALTER TABLE tasks ADD COLUMN required_skill VARCHAR(200) DEFAULT NULL AFTER category;
