-- notes2/init.sql
CREATE DATABASE IF NOT EXISTS notes2_db CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE notes2_db;

CREATE TABLE IF NOT EXISTS notes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO notes (title, content) VALUES
  ('Welcome', 'This is a simple notes app. Edit or delete this note.'),
  ('Example', 'Create new notes using the box above.');