import pg from "pg";

const { Client } = pg;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL must be set to seed the database.");
}

const client = new Client({ connectionString });

// Pre-hashed bcrypt passwords (cost 10)
const adminHash = "$2b$10$T.cW.2UiHdrIkh1Hr2QfD.d4bTt6gRj4lSXW20tuqWAQKK5pP46Rm";
const lecturerHash = "$2b$10$EgHE2wu7Rb7/A/hvIhDBh.MdDa2J00xudatjgdsTK9lVIbGU94YXy";
const studentHash = "$2b$10$0F0t1NWsaLyh0LgkhwHX7OoIyP3kFUmaVA0T3u4hfDetiTuNWuywG";

async function seed() {
  await client.connect();
  console.log("Connected to database...");

  await client.query(`
    INSERT INTO users (email, name, password_hash, role, is_active) VALUES
    ('admin@bhu.edu', 'Admin User', '${adminHash}', 'admin', true),
    ('dr.smith@bhu.edu', 'Dr. John Smith', '${lecturerHash}', 'lecturer', true),
    ('dr.jones@bhu.edu', 'Dr. Sarah Jones', '${lecturerHash}', 'lecturer', true),
    ('alice@student.bhu.edu', 'Alice Johnson', '${studentHash}', 'student', true),
    ('bob@student.bhu.edu', 'Bob Williams', '${studentHash}', 'student', true),
    ('carol@student.bhu.edu', 'Carol Davis', '${studentHash}', 'student', true)
    ON CONFLICT (email) DO NOTHING;
  `);
  console.log("✓ Users seeded");

  await client.query(`
    INSERT INTO courses (title, code, description, lecturer_id) VALUES
    ('Introduction to Computer Science', 'CS101', 'Fundamentals of computing, algorithms, and programming.', (SELECT id FROM users WHERE email='dr.smith@bhu.edu')),
    ('Data Structures & Algorithms', 'CS201', 'Arrays, linked lists, trees, graphs, and complexity analysis.', (SELECT id FROM users WHERE email='dr.smith@bhu.edu')),
    ('Calculus I', 'MTH101', 'Limits, derivatives, and integrals.', (SELECT id FROM users WHERE email='dr.jones@bhu.edu')),
    ('Linear Algebra', 'MTH201', 'Vectors, matrices, and linear transformations.', (SELECT id FROM users WHERE email='dr.jones@bhu.edu'))
    ON CONFLICT (code) DO NOTHING;
  `);
  console.log("✓ Courses seeded");

  await client.query(`
    INSERT INTO enrollments (student_id, course_id)
    SELECT u.id, c.id FROM users u, courses c
    WHERE (u.email='alice@student.bhu.edu' AND c.code IN ('CS101','MTH101'))
       OR (u.email='bob@student.bhu.edu' AND c.code IN ('CS101','CS201'))
       OR (u.email='carol@student.bhu.edu' AND c.code IN ('MTH101','MTH201'))
    ON CONFLICT DO NOTHING;
  `);
  console.log("✓ Enrollments seeded");

  await client.query(`
    INSERT INTO announcements (title, content, course_id, created_by) VALUES
    ('Welcome to Semester 2!', 'Welcome back students. Please check your course schedules.', NULL, (SELECT id FROM users WHERE email='admin@bhu.edu')),
    ('CS101 Lab Session', 'Lab session moved to Room B12 this Friday.', (SELECT id FROM courses WHERE code='CS101'), (SELECT id FROM users WHERE email='dr.smith@bhu.edu')),
    ('MTH101 Quiz Next Week', 'There will be a short quiz on derivatives next Monday.', (SELECT id FROM courses WHERE code='MTH101'), (SELECT id FROM users WHERE email='dr.jones@bhu.edu'));
  `);
  console.log("✓ Announcements seeded");

  await client.end();
  console.log("\n✅ Database seeded successfully!");
  console.log("\nDemo accounts:");
  console.log("  Admin:    admin@bhu.edu / admin123");
  console.log("  Lecturer: dr.smith@bhu.edu / lecturer123");
  console.log("  Student:  alice@student.bhu.edu / student123");
}

seed().catch(err => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
