-- CampusDesk Round 2 additive migration. Safe to run against the existing Task 1 database.
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('STUDENT','PROFESSOR','ADMIN'));
CREATE TABLE IF NOT EXISTS courses (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), code VARCHAR(30) NOT NULL UNIQUE,
 title VARCHAR(180) NOT NULL, description TEXT NOT NULL DEFAULT '',
 professor_id UUID NOT NULL REFERENCES users(id), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS course_students (
 course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
 student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), PRIMARY KEY(course_id,student_id)
);
ALTER TABLE assignments ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE SET NULL;
ALTER TABLE assignments ADD COLUMN IF NOT EXISTS submission_type VARCHAR(12) NOT NULL DEFAULT 'GROUP';
ALTER TABLE assignments DROP CONSTRAINT IF EXISTS assignments_submission_type_check;
ALTER TABLE assignments ADD CONSTRAINT assignments_submission_type_check CHECK (submission_type IN ('INDIVIDUAL','GROUP'));
ALTER TABLE student_groups ADD COLUMN IF NOT EXISTS leader_id UUID REFERENCES users(id) ON DELETE SET NULL;
UPDATE student_groups g SET leader_id = (SELECT gm.user_id FROM group_members gm WHERE gm.group_id=g.id ORDER BY gm.joined_at LIMIT 1) WHERE leader_id IS NULL;
ALTER TABLE submissions ALTER COLUMN group_id DROP NOT NULL;
ALTER TABLE submissions ALTER COLUMN confirmed_by DROP NOT NULL;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS student_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS submission_type VARCHAR(12) NOT NULL DEFAULT 'GROUP';
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'ACKNOWLEDGED';
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS acknowledged_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS acknowledged_at TIMESTAMPTZ;
UPDATE submissions SET acknowledged_by=confirmed_by, acknowledged_at=confirmed_at WHERE acknowledged_by IS NULL;
UPDATE submissions SET submission_type='GROUP',status='ACKNOWLEDGED' WHERE group_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS submissions_group_unique ON submissions(assignment_id,group_id) WHERE group_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS submissions_student_unique ON submissions(assignment_id,student_id) WHERE student_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_course_students_student ON course_students(student_id);
CREATE INDEX IF NOT EXISTS idx_assignments_course ON assignments(course_id);
