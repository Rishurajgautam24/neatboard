-- FTS Setup for NeatBoard Jobs Table
-- Run after Prisma migration creates the jobs table

-- Add computed tsvector column to jobs table for full-text search
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS search_vector tsvector
  GENERATED ALWAYS AS (
    to_tsvector('english',
      coalesce(title, '') || ' ' ||
      coalesce(department, '') || ' ' ||
      coalesce(description, '')
    )
  ) STORED;

-- GIN index for fast FTS queries
CREATE INDEX IF NOT EXISTS jobs_search_vector_gin
  ON jobs USING GIN(search_vector);
