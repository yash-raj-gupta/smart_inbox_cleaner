-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Gmail Accounts table
CREATE TABLE gmail_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  google_email text NOT NULL UNIQUE,
  access_token text NOT NULL,
  refresh_token text NOT NULL,
  token_expiry timestamptz,
  scopes text[],
  last_history_id text,
  sync_status text NOT NULL DEFAULT 'active',
  last_synced_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Gmail Labels table
CREATE TABLE gmail_labels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gmail_account_id uuid NOT NULL REFERENCES gmail_accounts(id) ON DELETE CASCADE,
  gmail_label_id text NOT NULL,
  name text NOT NULL,
  type text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gmail_account_id, gmail_label_id)
);

-- Email Threads table
CREATE TABLE email_threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gmail_account_id uuid NOT NULL REFERENCES gmail_accounts(id) ON DELETE CASCADE,
  gmail_thread_id text NOT NULL,
  subject text,
  participants jsonb,
  snippet text,
  last_message_at timestamptz,
  thread_summary text,
  importance_score integer,
  action_required boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gmail_account_id, gmail_thread_id)
);

-- Emails table
CREATE TABLE emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gmail_account_id uuid NOT NULL REFERENCES gmail_accounts(id) ON DELETE CASCADE,
  gmail_message_id text NOT NULL,
  gmail_thread_id text NOT NULL,
  internal_date timestamptz,
  from_name text,
  from_email text,
  to_emails jsonb,
  cc_emails jsonb,
  subject text,
  snippet text,
  body_text text,
  body_html_sanitized text,
  label_ids jsonb,
  is_unread boolean DEFAULT true,
  is_starred boolean DEFAULT false,
  category text,
  ai_summary text,
  ai_priority text,
  ai_requires_action boolean,
  ai_action_items jsonb,
  ai_confidence numeric,
  processing_status text DEFAULT 'pending',
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gmail_account_id, gmail_message_id)
);

-- Daily Summaries table
CREATE TABLE daily_summaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gmail_account_id uuid NOT NULL REFERENCES gmail_accounts(id) ON DELETE CASCADE,
  summary_date date NOT NULL,
  total_emails integer NOT NULL DEFAULT 0,
  important_count integer NOT NULL DEFAULT 0,
  action_required_count integer NOT NULL DEFAULT 0,
  newsletter_count integer NOT NULL DEFAULT 0,
  summary_text text NOT NULL,
  action_digest_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (gmail_account_id, summary_date)
);

-- AI Runs table
CREATE TABLE ai_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gmail_account_id uuid NOT NULL REFERENCES gmail_accounts(id) ON DELETE CASCADE,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  prompt_version text NOT NULL,
  model_name text NOT NULL,
  input_payload jsonb,
  output_payload jsonb,
  status text NOT NULL,
  latency_ms integer,
  error_text text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Sync Runs table
CREATE TABLE sync_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  gmail_account_id uuid NOT NULL REFERENCES gmail_accounts(id) ON DELETE CASCADE,
  sync_type text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  status text NOT NULL DEFAULT 'running',
  emails_scanned integer NOT NULL DEFAULT 0,
  emails_new integer NOT NULL DEFAULT 0,
  emails_updated integer NOT NULL DEFAULT 0,
  error_text text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for performance
CREATE INDEX idx_emails_gmail_account_id ON emails(gmail_account_id);
CREATE INDEX idx_emails_gmail_thread_id ON emails(gmail_thread_id);
CREATE INDEX idx_emails_internal_date ON emails(internal_date);
CREATE INDEX idx_emails_processing_status ON emails(processing_status);
CREATE INDEX idx_emails_category ON emails(category);
CREATE INDEX idx_emails_ai_priority ON emails(ai_priority);
CREATE INDEX idx_emails_ai_requires_action ON emails(ai_requires_action);

CREATE INDEX idx_email_threads_gmail_account_id ON email_threads(gmail_account_id);
CREATE INDEX idx_email_threads_last_message_at ON email_threads(last_message_at);

CREATE INDEX idx_daily_summaries_gmail_account_id ON daily_summaries(gmail_account_id);
CREATE INDEX idx_daily_summaries_summary_date ON daily_summaries(summary_date);

CREATE INDEX idx_ai_runs_entity ON ai_runs(entity_type, entity_id);
CREATE INDEX idx_sync_runs_gmail_account_id ON sync_runs(gmail_account_id);
CREATE INDEX idx_sync_runs_started_at ON sync_runs(started_at);

-- Update trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_gmail_accounts_updated_at BEFORE UPDATE ON gmail_accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_gmail_labels_updated_at BEFORE UPDATE ON gmail_labels
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_email_threads_updated_at BEFORE UPDATE ON email_threads
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_emails_updated_at BEFORE UPDATE ON emails
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_daily_summaries_updated_at BEFORE UPDATE ON daily_summaries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
