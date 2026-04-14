CREATE EXTENSION IF NOT EXISTS unaccent;

CREATE OR REPLACE FUNCTION immutable_unaccent(text) RETURNS text AS $$
  SELECT unaccent($1);
$$ LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE;

ALTER TABLE listings ADD COLUMN IF NOT EXISTS search_tsv tsvector;
ALTER TABLE wiki_articles ADD COLUMN IF NOT EXISTS search_tsv tsvector;
ALTER TABLE glossary_terms ADD COLUMN IF NOT EXISTS search_tsv tsvector;

CREATE OR REPLACE FUNCTION listings_search_tsv_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_tsv :=
    setweight(to_tsvector('english', immutable_unaccent(coalesce(NEW.title, ''))), 'A') ||
    setweight(to_tsvector('english', immutable_unaccent(coalesce(NEW.description, ''))), 'B');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION wiki_articles_search_tsv_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_tsv :=
    setweight(to_tsvector('english', immutable_unaccent(coalesce(NEW.title, ''))), 'A') ||
    setweight(to_tsvector('english', immutable_unaccent(coalesce(NEW.summary, ''))), 'B') ||
    setweight(to_tsvector('english', immutable_unaccent(coalesce(NEW.content, ''))), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION glossary_terms_search_tsv_trigger() RETURNS trigger AS $$
BEGIN
  NEW.search_tsv :=
    setweight(to_tsvector('english', immutable_unaccent(coalesce(NEW.term, ''))), 'A') ||
    setweight(to_tsvector('english', immutable_unaccent(coalesce(NEW.definition, ''))), 'B');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS listings_search_tsv_update ON listings;
CREATE TRIGGER listings_search_tsv_update
  BEFORE INSERT OR UPDATE ON listings
  FOR EACH ROW EXECUTE FUNCTION listings_search_tsv_trigger();

DROP TRIGGER IF EXISTS wiki_articles_search_tsv_update ON wiki_articles;
CREATE TRIGGER wiki_articles_search_tsv_update
  BEFORE INSERT OR UPDATE ON wiki_articles
  FOR EACH ROW EXECUTE FUNCTION wiki_articles_search_tsv_trigger();

DROP TRIGGER IF EXISTS glossary_terms_search_tsv_update ON glossary_terms;
CREATE TRIGGER glossary_terms_search_tsv_update
  BEFORE INSERT OR UPDATE ON glossary_terms
  FOR EACH ROW EXECUTE FUNCTION glossary_terms_search_tsv_trigger();

UPDATE listings SET search_tsv =
  setweight(to_tsvector('english', immutable_unaccent(coalesce(title, ''))), 'A') ||
  setweight(to_tsvector('english', immutable_unaccent(coalesce(description, ''))), 'B')
WHERE search_tsv IS NULL;

UPDATE wiki_articles SET search_tsv =
  setweight(to_tsvector('english', immutable_unaccent(coalesce(title, ''))), 'A') ||
  setweight(to_tsvector('english', immutable_unaccent(coalesce(summary, ''))), 'B') ||
  setweight(to_tsvector('english', immutable_unaccent(coalesce(content, ''))), 'C')
WHERE search_tsv IS NULL;

UPDATE glossary_terms SET search_tsv =
  setweight(to_tsvector('english', immutable_unaccent(coalesce(term, ''))), 'A') ||
  setweight(to_tsvector('english', immutable_unaccent(coalesce(definition, ''))), 'B')
WHERE search_tsv IS NULL;

CREATE INDEX IF NOT EXISTS listings_fts_idx ON listings USING gin (search_tsv);
CREATE INDEX IF NOT EXISTS wiki_articles_fts_idx ON wiki_articles USING gin (search_tsv);
CREATE INDEX IF NOT EXISTS glossary_terms_fts_idx ON glossary_terms USING gin (search_tsv);
