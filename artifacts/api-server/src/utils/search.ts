import { sql, type SQL } from "drizzle-orm";

export function buildPrefixTsquery(search: string): SQL {
  const sanitized = search.replace(/[^\w\s\u00C0-\u024F-]/g, " ").trim();
  const words = sanitized.split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return sql`plainto_tsquery('english', immutable_unaccent(${search}))`;
  }
  if (words.length === 1) {
    return sql`(plainto_tsquery('english', immutable_unaccent(${search})) || to_tsquery('simple', immutable_unaccent(${words[0]}) || ':*'))`;
  }
  const prefixExpr = words.reduce<SQL | null>((acc, w, i) => {
    const part = sql`immutable_unaccent(${w}) || ':*'`;
    if (i === 0) return part;
    return sql`${acc} || ' & ' || ${part}`;
  }, null)!;
  return sql`(plainto_tsquery('english', immutable_unaccent(${search})) || to_tsquery('simple', ${prefixExpr}))`;
}
