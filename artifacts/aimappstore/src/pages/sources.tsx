import { Navbar, Footer } from "@/components/layout";
import { SeoHead } from "@/components/seo-head";
import { Badge } from "@/components/ui/badge";
import { Database, ExternalLink, CheckCircle, Clock, AlertTriangle } from "lucide-react";

const dataSources = [
  {
    name: "GH Archive (BigQuery)",
    description: "Public GitHub event timeline — pushes, PRs, issues, stars — dating back to 2011. Used as the discovery layer to identify high-value repositories.",
    license: "MIT / CC-BY-4.0",
    scale: "8B+ events, 17 TB dataset",
    cost: "Free (1 TB/month free tier)",
    url: "https://www.gharchive.org/",
    priority: "must-have",
    status: "indexed",
  },
  {
    name: "BigQuery github_repos",
    description: "Mirrors contents of millions of public GitHub repos — files, commits, languages, licenses. The backbone of the code snippet corpus.",
    license: "Per-file upstream license",
    scale: "Tens of millions of files",
    cost: "$50–$200 one-time scan",
    url: "https://cloud.google.com/bigquery/public-data",
    priority: "must-have",
    status: "indexed",
  },
  {
    name: "Hugging Face Hub",
    description: "Central registry for open-source ML models and datasets. Model cards contain maintained example code for running and integrating models.",
    license: "Per-model (Apache-2.0, MIT, CC-BY, OpenRAIL)",
    scale: "100K+ models, 10K+ datasets",
    cost: "Free",
    url: "https://huggingface.co/",
    priority: "must-have",
    status: "indexed",
  },
  {
    name: "Stack Exchange Data Dump",
    description: "The highest-quality corpus of 'how do I use tool X' Q&A. CC-BY-SA licensed with attribution requirements on every displayed item.",
    license: "CC-BY-SA 4.0 (share-alike)",
    scale: "~97 GB compressed per quarterly dump",
    cost: "Free",
    url: "https://archive.org/details/stackexchange",
    priority: "must-have",
    status: "pending",
  },
  {
    name: "Common Crawl",
    description: "Monthly crawl of billions of web pages. Used selectively for documentation sites and tutorials from allowlisted domains.",
    license: "Per-page (domain allowlist required)",
    scale: "Petabytes, 2–3B pages/month",
    cost: "Free data, compute costs apply",
    url: "https://commoncrawl.org/",
    priority: "nice-to-have",
    status: "planned",
  },
  {
    name: "arXiv Bulk Access",
    description: "Preprint server for CS, ML, physics. Abstracts and metadata are safe to redistribute; full-text requires per-paper license check.",
    license: "Per-paper (abstracts freely available)",
    scale: "2M+ papers",
    cost: "Free API, requester-pays S3",
    url: "https://arxiv.org/",
    priority: "nice-to-have",
    status: "planned",
  },
  {
    name: "Wikipedia / Wikidata",
    description: "General-knowledge grounding. Clean, attributed, well-licensed content for entity-level questions.",
    license: "CC-BY-SA 4.0 / CC0 (Wikidata)",
    scale: "6M+ articles, 100 GB+ Wikidata",
    cost: "Free",
    url: "https://dumps.wikimedia.org/",
    priority: "nice-to-have",
    status: "planned",
  },
  {
    name: "Software Heritage",
    description: "Archives source code from GitHub, GitLab, PyPI, etc. with stable cryptographic identifiers for citation and attribution.",
    license: "Per-file upstream license",
    scale: "Hundreds of millions of projects",
    cost: "Free",
    url: "https://www.softwareheritage.org/",
    priority: "nice-to-have",
    status: "planned",
  },
  {
    name: "GitHub REST + GraphQL API",
    description: "Sanctioned programmatic access for freshness and gap-filling — fetching current versions of files and READMEs when BigQuery snapshot is stale.",
    license: "GitHub ToS (content per-repo license)",
    scale: "5,000 req/hour authenticated",
    cost: "Free within rate limits",
    url: "https://docs.github.com/en/rest",
    priority: "nice-to-have",
    status: "planned",
  },
  {
    name: "ReadTheDocs / devdocs.io",
    description: "Canonical documentation for open-source projects. Scoped ingestion of top ~200 LLM/agent-adjacent projects.",
    license: "Per-project (CC-BY, MIT, Apache-2.0)",
    scale: "Tens of thousands of projects",
    cost: "Free",
    url: "https://readthedocs.org/",
    priority: "must-have",
    status: "pending",
  },
];

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "indexed":
      return (
        <Badge className="rounded-none border-black bg-green-600 text-white font-mono text-xs gap-1">
          <CheckCircle className="w-3 h-3" /> Indexed
        </Badge>
      );
    case "pending":
      return (
        <Badge className="rounded-none border-black bg-yellow-500 text-black font-mono text-xs gap-1">
          <Clock className="w-3 h-3" /> Pending
        </Badge>
      );
    default:
      return (
        <Badge variant="outline" className="rounded-none border-black font-mono text-xs gap-1">
          <AlertTriangle className="w-3 h-3" /> Planned
        </Badge>
      );
  }
}

function PriorityBadge({ priority }: { priority: string }) {
  if (priority === "must-have") {
    return <Badge className="rounded-none bg-primary text-white font-mono text-xs">MUST-HAVE</Badge>;
  }
  return <Badge variant="outline" className="rounded-none border-black font-mono text-xs">NICE-TO-HAVE</Badge>;
}

export default function Sources() {
  const indexed = dataSources.filter((s) => s.status === "indexed").length;
  const pending = dataSources.filter((s) => s.status === "pending").length;
  const planned = dataSources.filter((s) => s.status === "planned").length;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead title="Data Sources" description="Transparent data sourcing for AIMAPPSTORE — where our content comes from." path="/sources" />
      <Navbar />

      <div className="bg-black text-white border-b-4 border-black py-16">
        <div className="container mx-auto px-4">
          <div className="inline-flex items-center gap-2 bg-primary text-white px-3 py-1 font-mono font-bold text-sm mb-6 border-2 border-primary">
            <Database className="w-4 h-4" />
            DATA PROVENANCE
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-black uppercase mb-4 tracking-tighter">Sources</h1>
          <p className="font-mono text-lg md:text-xl text-white/80 max-w-3xl border-l-4 border-primary pl-4">
            Every piece of content on this platform is traceable to its original source. We only ingest data we can legally redistribute with proper attribution.
          </p>
          <div className="flex gap-6 mt-8 font-mono text-sm">
            <div className="bg-green-600 text-white px-3 py-2 border-2 border-green-400">
              <span className="font-bold text-2xl">{indexed}</span> Indexed
            </div>
            <div className="bg-yellow-500 text-black px-3 py-2 border-2 border-yellow-400">
              <span className="font-bold text-2xl">{pending}</span> Pending
            </div>
            <div className="bg-white/10 text-white px-3 py-2 border-2 border-white/20">
              <span className="font-bold text-2xl">{planned}</span> Planned
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="space-y-6">
          {dataSources.map((source) => (
            <div key={source.name} className="border-4 border-black bg-card p-6 md:p-8 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-display font-bold">{source.name}</h2>
                  <StatusBadge status={source.status} />
                  <PriorityBadge priority={source.priority} />
                </div>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 font-mono text-sm text-primary hover:underline"
                >
                  <ExternalLink className="w-4 h-4" /> Visit Source
                </a>
              </div>
              <p className="text-muted-foreground font-sans mb-6">{source.description}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-sm">
                <div className="border-2 border-black/10 p-3">
                  <span className="text-muted-foreground block text-xs mb-1">LICENSE</span>
                  <span className="font-bold">{source.license}</span>
                </div>
                <div className="border-2 border-black/10 p-3">
                  <span className="text-muted-foreground block text-xs mb-1">SCALE</span>
                  <span className="font-bold">{source.scale}</span>
                </div>
                <div className="border-2 border-black/10 p-3">
                  <span className="text-muted-foreground block text-xs mb-1">COST</span>
                  <span className="font-bold">{source.cost}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
