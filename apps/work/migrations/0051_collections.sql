-- Batch B1 of the Epicor-benchmark plan, second release (11 Dec 2026): the collections worklist in Finance. Each
-- follow-up of an overdue customer (a call, an email, a letter, a promise to pay, a dispute) with its note, the date the
-- customer promised to pay and the next follow-up date. Append only: a later note supersedes an earlier one.
CREATE TABLE fin_collection_notes (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES fin_orgs(id) ON DELETE CASCADE,
  contact_id TEXT NOT NULL,
  doc_id TEXT,
  action TEXT NOT NULL CHECK (action IN ('call', 'email', 'letter', 'promise', 'dispute', 'other')),
  note TEXT NOT NULL CHECK (length(note) BETWEEN 1 AND 1000),
  promised_date TEXT CHECK (promised_date IS NULL OR promised_date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  next_date TEXT CHECK (next_date IS NULL OR next_date GLOB '[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (org_id, contact_id) REFERENCES fin_contacts(org_id, id) ON DELETE CASCADE,
  FOREIGN KEY (org_id, doc_id) REFERENCES fin_docs(org_id, id)
);
CREATE INDEX fin_collection_notes_contact ON fin_collection_notes(org_id, contact_id, created_at);
