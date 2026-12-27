-- Full-text search index on tutor bio and qualification
CREATE INDEX IF NOT EXISTS "tutor_profiles_bio_fts_idx"
  ON "tutor_profiles"
  USING GIN (to_tsvector('english', coalesce("bio", '') || ' ' || coalesce("qualification", '')));

-- GIN indexes for array filters (subjects, areas, boards)
CREATE INDEX IF NOT EXISTS "tutor_profiles_subjects_idx" ON "tutor_profiles" USING GIN ("subjects");
CREATE INDEX IF NOT EXISTS "tutor_profiles_areas_idx" ON "tutor_profiles" USING GIN ("areas");
CREATE INDEX IF NOT EXISTS "tutor_profiles_boards_idx" ON "tutor_profiles" USING GIN ("boards");
CREATE INDEX IF NOT EXISTS "enquiries_subjects_idx" ON "enquiries" USING GIN ("subjects");

-- Name search for areas
CREATE INDEX IF NOT EXISTS "areas_name_idx" ON "areas" (lower("name"));
