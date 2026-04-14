-- Migration: Add bulk import job system
-- Status: Draft

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'bulk_import_status') THEN
        CREATE TYPE public.bulk_import_status AS ENUM ('pending', 'processing', 'completed', 'failed');
    END IF;
END $$;

-- Table for tracking bulk import jobs
CREATE TABLE IF NOT EXISTS public.bulk_import_jobs (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  status          public.bulk_import_status NOT NULL DEFAULT 'pending',
  total_urls      int         NOT NULL DEFAULT 0,
  processed_urls  int         NOT NULL DEFAULT 0,
  created_count   int         NOT NULL DEFAULT 0,
  failed_count    int         NOT NULL DEFAULT 0,
  skipped_count   int         NOT NULL DEFAULT 0,
  started_at      timestamptz,
  finished_at     timestamptz,
  last_error      text,
  created_by      uuid        REFERENCES auth.users (id),
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- Table for tracking individual items (mostly for errors)
CREATE TABLE IF NOT EXISTS public.bulk_import_job_items (
  id              uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id          uuid        NOT NULL REFERENCES public.bulk_import_jobs (id) ON DELETE CASCADE,
  source_url      text        NOT NULL,
  video_id        text,
  status          text        NOT NULL DEFAULT 'pending', -- 'pending', 'success', 'error', 'skipped'
  error_message   text,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.bulk_import_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bulk_import_job_items ENABLE ROW LEVEL SECURITY;

-- Policies (Admins only)
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage bulk import jobs') THEN
        CREATE POLICY "Admins can manage bulk import jobs"
          ON public.bulk_import_jobs
          FOR ALL
          TO authenticated
          USING (public.is_admin());
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Admins can manage bulk import job items') THEN
        CREATE POLICY "Admins can manage bulk import job items"
          ON public.bulk_import_job_items
          FOR ALL
          TO authenticated
          USING (public.is_admin());
    END IF;
END $$;

-- Trigger for update_at
CREATE TRIGGER bulk_import_jobs_updated_at
  BEFORE UPDATE ON public.bulk_import_jobs
  FOR EACH ROW EXECUTE PROCEDURE moddatetime (updated_at);
