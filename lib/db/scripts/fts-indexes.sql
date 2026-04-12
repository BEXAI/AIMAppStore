CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE OR REPLACE FUNCTION immutable_unaccent(text) RETURNS text AS $$
  SELECT unaccent($1);
$$ LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE;

ALTER TABLE listings ADD COLUMN IF NOT EXISTS search_tsv tsvector GENERATED ALWAYS AS (
  setweight(to_tsvector('english', immutable_unaccent(coalesce(title, ''))), 'A') ||
  setweight(to_tsvector('english', immutable_unaccent(coalesce(description, ''))), 'B')
) STORED;

ALTER TABLE wiki_articles ADD COLUMN IF NOT EXISTS search_tsv tsvector GENERATED ALWAYS AS (
  setweight(to_tsvector('english', immutable_unaccent(coalesce(title, ''))), 'A') ||
  setweight(to_tsvector('english', immutable_unaccent(coalesce(summary, ''))), 'B') ||
  setweight(to_tsvector('english', immutable_unaccent(coalesce(content, ''))), 'C')
) STORED;

ALTER TABLE glossary_terms ADD COLUMN IF NOT EXISTS search_tsv tsvector GENERATED ALWAYS AS (
  setweight(to_tsvector('english', immutable_unaccent(coalesce(term, ''))), 'A') ||
  setweight(to_tsvector('english', immutable_unaccent(coalesce(definition, ''))), 'B')
) STORED;

CREATE INDEX IF NOT EXISTS listings_fts_idx ON listings USING gin (search_tsv);
CREATE INDEX IF NOT EXISTS wiki_articles_fts_idx ON wiki_articles USING gin (search_tsv);
CREATE INDEX IF NOT EXISTS glossary_terms_fts_idx ON glossary_terms USING gin (search_tsv);
