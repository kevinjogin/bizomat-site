-- BIZOMAT Intelligence, Phase 3: research from public datasets and voluntary surveys (docs/intelligence/README.md).
-- Additive: new intel_ tables, their indexes and append-only guards. Reverse: migrations-reverse/0048_intelligence.sql.
--
-- No ERP data is read for research: nothing here refers to any erp_, fin_, crm_, mt_ or whs_ table, and operational ERP
-- benchmarking is not built (it needs its own explicit opt-in and an approved data handling design).

-- The public data source register: what a dataset is, who published it, under which licence, and BIZOMAT's review.
CREATE TABLE intel_sources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 200),
  publisher TEXT NOT NULL CHECK (length(publisher) BETWEEN 2 AND 200),
  url TEXT NOT NULL CHECK (length(url) <= 500 AND url LIKE 'https://%'),
  dataset_name TEXT NOT NULL DEFAULT '' CHECK (length(dataset_name) <= 200),
  published_on TEXT CHECK (published_on IS NULL OR (length(published_on) = 10 AND published_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')),
  data_period TEXT NOT NULL DEFAULT '' CHECK (length(data_period) <= 120),
  licence TEXT NOT NULL CHECK (length(licence) BETWEEN 2 AND 200),
  permitted_use TEXT NOT NULL DEFAULT '' CHECK (length(permitted_use) <= 1000),
  collected_on TEXT CHECK (collected_on IS NULL OR (length(collected_on) = 10 AND collected_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')),
  version TEXT NOT NULL DEFAULT '' CHECK (length(version) <= 60),
  notes TEXT NOT NULL DEFAULT '' CHECK (length(notes) <= 2000),
  limitations TEXT NOT NULL DEFAULT '' CHECK (length(limitations) <= 2000),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_review', 'approved', 'rejected', 'retired')),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at INTEGER,
  review_note TEXT NOT NULL DEFAULT '' CHECK (length(review_note) <= 1000),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX intel_sources_status ON intel_sources(status, updated_at);

-- Surveys: voluntary, with their stated purpose, owner, dates, the consent text by version, and the smallest group a
-- result may describe.
CREATE TABLE intel_surveys (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 200),
  purpose TEXT NOT NULL CHECK (length(purpose) BETWEEN 20 AND 2000),
  owner_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'closed')),
  opens_on TEXT NOT NULL CHECK (length(opens_on) = 10 AND opens_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  closes_on TEXT NOT NULL CHECK (length(closes_on) = 10 AND closes_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  consent_version INTEGER NOT NULL DEFAULT 1 CHECK (consent_version >= 1),
  consent_text TEXT NOT NULL CHECK (length(consent_text) BETWEEN 20 AND 4000),
  data_use TEXT NOT NULL DEFAULT '' CHECK (length(data_use) <= 2000),
  retention TEXT NOT NULL DEFAULT '' CHECK (length(retention) <= 500),
  min_group INTEGER NOT NULL DEFAULT 10 CHECK (min_group BETWEEN 5 AND 100),
  -- an optional, separate invitation to hear from BIZOMAT; never a condition of taking part
  marketing_question TEXT NOT NULL DEFAULT '' CHECK (length(marketing_question) <= 300),
  opened_at INTEGER,
  opened_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  closed_at INTEGER,
  closed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  CHECK (closes_on >= opens_on)
);
CREATE INDEX intel_surveys_status ON intel_surveys(status, closes_on);

CREATE TABLE intel_questions (
  id TEXT PRIMARY KEY,
  survey_id TEXT NOT NULL REFERENCES intel_surveys(id) ON DELETE CASCADE,
  position INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('single_choice', 'multi_choice', 'yes_no', 'scale', 'number', 'text')),
  text TEXT NOT NULL CHECK (length(text) BETWEEN 3 AND 500),
  help TEXT NOT NULL DEFAULT '' CHECK (length(help) <= 500),
  -- why the research needs this answer (collect only what the purpose needs)
  needed_for TEXT NOT NULL CHECK (length(needed_for) BETWEEN 3 AND 300),
  required INTEGER NOT NULL DEFAULT 0 CHECK (required IN (0, 1)),
  options_json TEXT NOT NULL DEFAULT '[]',
  min_value REAL,
  max_value REAL,
  CHECK (min_value IS NULL OR max_value IS NULL OR max_value >= min_value)
);
CREATE INDEX intel_questions_survey ON intel_questions(survey_id, position);

-- One response per person and survey. Withdrawing deletes the answers and keeps only that consent was given and
-- withdrawn (intel_consents). respondent_company_id: a company the person chose to answer for (optional).
CREATE TABLE intel_responses (
  id TEXT PRIMARY KEY,
  survey_id TEXT NOT NULL REFERENCES intel_surveys(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  respondent_company_id TEXT,
  consent_version INTEGER NOT NULL,
  consented_at INTEGER NOT NULL,
  submitted_at INTEGER NOT NULL,
  withdrawn_at INTEGER,
  UNIQUE (survey_id, user_id)
);
CREATE INDEX intel_responses_survey ON intel_responses(survey_id, withdrawn_at);

CREATE TABLE intel_answers (
  response_id TEXT NOT NULL REFERENCES intel_responses(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES intel_questions(id) ON DELETE CASCADE,
  value_text TEXT NOT NULL DEFAULT '' CHECK (length(value_text) <= 2000),
  value_num REAL,
  PRIMARY KEY (response_id, question_id)
);
CREATE INDEX intel_answers_question ON intel_answers(question_id);

-- The consent register: every consent given or withdrawn, for taking part and (separately) for marketing, by version
-- and time. Append only.
CREATE TABLE intel_consents (
  id TEXT PRIMARY KEY,
  survey_id TEXT NOT NULL REFERENCES intel_surveys(id) ON DELETE CASCADE,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  kind TEXT NOT NULL CHECK (kind IN ('participation', 'marketing')),
  action TEXT NOT NULL CHECK (action IN ('given', 'withdrawn')),
  consent_version INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX intel_consents_survey ON intel_consents(survey_id, created_at);
CREATE INDEX intel_consents_user ON intel_consents(user_id, created_at);
CREATE TRIGGER intel_consents_append_only BEFORE UPDATE OF id, survey_id, kind, action, consent_version, created_at ON intel_consents BEGIN SELECT RAISE(ABORT, 'INTEL_AUDIT: the consent register is append-only'); END;

-- Research publications and their review: draft, source review, data validation, privacy review, approval, published,
-- superseded. Each step records who took it and when; the preparer never approves their own publication.
CREATE TABLE intel_publications (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE CHECK (length(slug) BETWEEN 3 AND 80 AND slug NOT GLOB '*[^a-z0-9-]*'),
  title TEXT NOT NULL CHECK (length(title) BETWEEN 3 AND 200),
  summary TEXT NOT NULL DEFAULT '' CHECK (length(summary) <= 600),
  body TEXT NOT NULL DEFAULT '' CHECK (length(body) <= 20000),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'source_review', 'data_validation', 'privacy_review', 'approval', 'published', 'superseded')),
  data_period TEXT NOT NULL DEFAULT '' CHECK (length(data_period) <= 120),
  definitions TEXT NOT NULL DEFAULT '' CHECK (length(definitions) <= 5000),
  methodology TEXT NOT NULL DEFAULT '' CHECK (length(methodology) <= 5000),
  limitations TEXT NOT NULL DEFAULT '' CHECK (length(limitations) <= 3000),
  sample_size INTEGER CHECK (sample_size IS NULL OR sample_size >= 0),
  survey_id TEXT REFERENCES intel_surveys(id),
  -- the survey results as published: worked out at data validation, small groups suppressed, frozen at approval
  results_json TEXT NOT NULL DEFAULT '{}',
  published_on TEXT CHECK (published_on IS NULL OR (length(published_on) = 10 AND published_on GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]')),
  prepared_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  source_reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  source_reviewed_at INTEGER,
  data_validated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  data_validated_at INTEGER,
  privacy_reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  privacy_reviewed_at INTEGER,
  approved_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  approved_at INTEGER,
  published_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  published_at INTEGER,
  supersedes_id TEXT REFERENCES intel_publications(id),
  superseded_at INTEGER,
  return_note TEXT NOT NULL DEFAULT '' CHECK (length(return_note) <= 1000),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  CHECK (status NOT IN ('published', 'superseded') OR (published_at IS NOT NULL AND approved_by IS NOT NULL AND length(methodology) > 0))
);
CREATE INDEX intel_publications_status ON intel_publications(status, updated_at);

CREATE TABLE intel_publication_sources (
  publication_id TEXT NOT NULL REFERENCES intel_publications(id) ON DELETE CASCADE,
  source_id TEXT NOT NULL REFERENCES intel_sources(id),
  note TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 300),
  PRIMARY KEY (publication_id, source_id)
);
CREATE INDEX intel_publication_sources_source ON intel_publication_sources(source_id);
