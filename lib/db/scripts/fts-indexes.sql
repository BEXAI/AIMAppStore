CREATE INDEX IF NOT EXISTS listings_fts_idx ON listings USING gin (
  (setweight(to_tsvector('english', coalesce(title, '')), 'A') || setweight(to_tsvector('english', coalesce(description, '')), 'B'))
);

CREATE INDEX IF NOT EXISTS wiki_articles_fts_idx ON wiki_articles USING gin (
  (setweight(to_tsvector('english', coalesce(title, '')), 'A') || setweight(to_tsvector('english', coalesce(summary, '')), 'B') || setweight(to_tsvector('english', coalesce(content, '')), 'C'))
);

CREATE INDEX IF NOT EXISTS glossary_terms_fts_idx ON glossary_terms USING gin (
  (setweight(to_tsvector('english', coalesce(term, '')), 'A') || setweight(to_tsvector('english', coalesce(definition, '')), 'B'))
);
