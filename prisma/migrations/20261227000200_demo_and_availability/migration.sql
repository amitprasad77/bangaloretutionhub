-- Tutor availability preferences
ALTER TABLE "tutor_profiles" ADD COLUMN IF NOT EXISTS "availability" TEXT;

-- Track paid demo classes (first demo is free)
ALTER TABLE "enquiry_tutor_matches" ADD COLUMN IF NOT EXISTS "demoPaid" BOOLEAN NOT NULL DEFAULT false;

-- Class lookup by date for dashboards and calendars
CREATE INDEX IF NOT EXISTS "classes_tutor_date_idx" ON "classes" ("tutorId", "date");
CREATE INDEX IF NOT EXISTS "classes_booking_date_idx" ON "classes" ("bookingId", "date");
CREATE INDEX IF NOT EXISTS "bookings_parent_status_idx" ON "bookings" ("parentId", "status");
CREATE INDEX IF NOT EXISTS "bookings_tutor_status_idx" ON "bookings" ("tutorId", "status");
CREATE INDEX IF NOT EXISTS "payments_booking_status_idx" ON "payments" ("bookingId", "status");
CREATE INDEX IF NOT EXISTS "notifications_user_created_idx" ON "notifications" ("userId", "createdAt");
