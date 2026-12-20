-- Reversible teardown for the KathaRift generation queue.
-- Also clears the legacy story-studio tables so a rollback of a database
-- that still carries them leaves only the Better Auth tables behind.
DROP TABLE IF EXISTS katharift_generations;
DROP TABLE IF EXISTS kr_skill_traces;
DROP TABLE IF EXISTS kr_connections;
DROP TABLE IF EXISTS kr_exports;
DROP TABLE IF EXISTS kr_worker_events;
DROP TABLE IF EXISTS kr_worker_sessions;
DROP TABLE IF EXISTS kr_jobs;
DROP TABLE IF EXISTS kr_timeline_revisions;
DROP TABLE IF EXISTS kr_settings_revisions;
DROP TABLE IF EXISTS kr_story_patches;
DROP TABLE IF EXISTS kr_story_revisions;
DROP TABLE IF EXISTS kr_projects;
