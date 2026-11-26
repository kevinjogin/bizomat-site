-- Reverse of migrations/0048_intelligence.sql. Run only after a database copy, with this release's code rolled back (or
-- the flags intelligence_enabled and intelligence_public switched off).
--
-- Lost: the public data source register, every survey with its questions, responses, answers and consent register, and
-- every research publication with its review record. Export the consent register first: it is the evidence that each
-- response was given with consent. The Marketplace history (mkt_events, area 'research') keeps its lines.
DROP INDEX IF EXISTS intel_publication_sources_source;
DROP TABLE IF EXISTS intel_publication_sources;
DROP INDEX IF EXISTS intel_publications_status;
DROP TABLE IF EXISTS intel_publications;
DROP TRIGGER IF EXISTS intel_consents_append_only;
DROP INDEX IF EXISTS intel_consents_user;
DROP INDEX IF EXISTS intel_consents_survey;
DROP TABLE IF EXISTS intel_consents;
DROP INDEX IF EXISTS intel_answers_question;
DROP TABLE IF EXISTS intel_answers;
DROP INDEX IF EXISTS intel_responses_survey;
DROP TABLE IF EXISTS intel_responses;
DROP INDEX IF EXISTS intel_questions_survey;
DROP TABLE IF EXISTS intel_questions;
DROP INDEX IF EXISTS intel_surveys_status;
DROP TABLE IF EXISTS intel_surveys;
DROP INDEX IF EXISTS intel_sources_status;
DROP TABLE IF EXISTS intel_sources;
