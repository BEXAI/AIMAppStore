import { Navbar, Footer } from "@/components/layout";
import { SeoHead } from "@/components/seo-head";
import { Badge } from "@/components/ui/badge";
import { Rocket, CheckCircle, Clock, Calendar, DollarSign } from "lucide-react";

const timeline = [
  {
    phase: "Week 1",
    title: "Foundation",
    status: "complete",
    items: [
      "Set up GCP project + BigQuery access (free tier)",
      "Set up object storage bucket (GCS or S3)",
      "Run discovery queries against GH Archive to build ranked list of ~10,000 target repos",
      "Confirm license-filter SQL works against sample tables",
    ],
  },
  {
    phase: "Week 2",
    title: "Corpus v0",
    status: "complete",
    items: [
      "Full license-filtered export of READMEs + top source files from ~10K repos",
      "Ingest HF Hub model cards for top ~5,000 models (by downloads)",
      "Ingest ReadTheDocs sources for top ~200 LLM/agent-adjacent projects",
      "Set up Postgres + pgvector",
      "Implement chunking + normalization pipeline",
    ],
  },
  {
    phase: "Week 3",
    title: "Embedding + Search",
    status: "in-progress",
    items: [
      "Rent GPU, run Nomic Embed v2 + Nomic Embed Code over v0 corpus",
      "Store vectors in pgvector",
      "Implement /v1/retrieve endpoint with hybrid search",
      "Build minimal frontend: search box, result list with attribution",
    ],
  },
  {
    phase: "Week 4",
    title: "Legitimization",
    status: "planned",
    items: [
      "Implement /sources, /legal, report-content flow",
      "Write TOS + privacy policy",
      "Get legal review of Stack Exchange ingestion plan",
      "Ingest first Stack Exchange dump with watermark scanning",
    ],
  },
  {
    phase: "Month 2",
    title: "Depth",
    status: "planned",
    items: [
      "Add Common Crawl (scoped to allowlisted doc domains)",
      "Add Wikipedia + Wikidata",
      "Add arXiv metadata",
      "Add GitHub API gap-fill for freshness on high-traffic repos",
      "Add reranker to retrieval pipeline",
    ],
  },
  {
    phase: "Month 3",
    title: "Polish & Launch",
    status: "planned",
    items: [
      "Public launch",
      "Usage analytics, query logging, quality feedback loop",
      "Begin second embedding run with lessons learned",
    ],
  },
];

const costTable = [
  { item: "BigQuery ingestion", oneTime: "$50–$200", recurring: "~$0", notes: "First full scan of github_repos; free tier covers most ongoing queries" },
  { item: "GCS / S3 raw storage", oneTime: "—", recurring: "$5–$20/mo", notes: "Terabyte-scale raw" },
  { item: "GPU for embedding", oneTime: "$100–$500", recurring: "—", notes: "Rented H100 for a few days of batch" },
  { item: "Postgres + pgvector host", oneTime: "—", recurring: "$20–$50/mo", notes: "Managed small instance at first" },
  { item: "Domain + TLS", oneTime: "$15", recurring: "—", notes: "One-time" },
  { item: "CDN (Cloudflare free)", oneTime: "—", recurring: "$0", notes: "Sufficient for v1" },
  { item: "Legal review (Stack Exchange)", oneTime: "$500–$2,000", recurring: "—", notes: "One conversation with an IP lawyer" },
  { item: "Total to credible MVP", oneTime: "~$700–$2,700", recurring: "~$25–$70/mo", notes: "" },
];

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "complete":
      return <CheckCircle className="w-6 h-6 text-green-600" />;
    case "in-progress":
      return <Clock className="w-6 h-6 text-yellow-500" />;
    default:
      return <Calendar className="w-6 h-6 text-muted-foreground" />;
  }
}

function StatusLabel({ status }: { status: string }) {
  switch (status) {
    case "complete":
      return <Badge className="rounded-none bg-green-600 text-white font-mono text-xs">COMPLETE</Badge>;
    case "in-progress":
      return <Badge className="rounded-none bg-yellow-500 text-black font-mono text-xs">IN PROGRESS</Badge>;
    default:
      return <Badge variant="outline" className="rounded-none border-black font-mono text-xs">PLANNED</Badge>;
  }
}

export default function Roadmap() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SeoHead title="Roadmap" description="The AIMAPPSTORE development roadmap — upcoming features, milestones, and plans." path="/roadmap" />
      <Navbar />

      <div className="bg-primary text-white border-b-4 border-black py-16">
        <div className="container mx-auto px-4">
          <div className="inline-flex items-center gap-2 bg-black text-white px-3 py-1 font-mono font-bold text-sm mb-6 border-2 border-black">
            <Rocket className="w-4 h-4" />
            ROADMAP
          </div>
          <h1 className="text-5xl md:text-7xl font-display font-black uppercase mb-4 tracking-tighter">MVP Roadmap</h1>
          <p className="font-mono text-lg text-white/90 max-w-3xl border-l-4 border-black pl-4">
            Bootstrap sequencing and cost envelope for the LLM Context Search Engine. The dominant cost is your time, not infrastructure.
          </p>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-12">
        <section className="mb-16">
          <h2 className="text-3xl font-display font-black uppercase mb-8 border-b-4 border-black pb-4">Build Timeline</h2>
          <div className="relative">
            <div className="absolute left-8 top-0 bottom-0 w-1 bg-black/10 hidden md:block" />
            <div className="space-y-8">
              {timeline.map((phase) => (
                <div key={phase.phase} className="relative flex gap-6">
                  <div className="hidden md:flex flex-col items-center pt-1">
                    <StatusIcon status={phase.status} />
                    <div className="w-1 flex-1 bg-black/10 mt-2" />
                  </div>
                  <div className="flex-1 border-4 border-black bg-card p-6 shadow-sm">
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <span className="font-mono font-bold text-sm bg-black text-white px-3 py-1">{phase.phase}</span>
                      <h3 className="text-xl font-display font-bold">{phase.title}</h3>
                      <StatusLabel status={phase.status} />
                    </div>
                    <ul className="space-y-2">
                      {phase.items.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 font-sans text-sm text-muted-foreground">
                          <span className="text-primary mt-0.5 shrink-0">
                            {phase.status === "complete" ? <CheckCircle className="w-4 h-4 text-green-600" /> : "•"}
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-3xl font-display font-black uppercase mb-8 border-b-4 border-black pb-4 flex items-center gap-3">
            <DollarSign className="w-8 h-8" /> Cost Envelope
          </h2>
          <p className="text-muted-foreground font-sans mb-6">
            Order-of-magnitude estimates for bootstrapping to a credible MVP. Verify each before committing spend.
          </p>
          <div className="border-4 border-black overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-black text-white font-mono text-sm">
                  <th className="text-left p-4">Item</th>
                  <th className="text-left p-4">One-time</th>
                  <th className="text-left p-4">Recurring</th>
                  <th className="text-left p-4">Notes</th>
                </tr>
              </thead>
              <tbody>
                {costTable.map((row, i) => (
                  <tr
                    key={row.item}
                    className={`font-mono text-sm border-t-2 border-black/10 ${i === costTable.length - 1 ? "bg-accent font-bold border-t-4 border-black" : ""}`}
                  >
                    <td className="p-4">{row.item}</td>
                    <td className="p-4">{row.oneTime}</td>
                    <td className="p-4">{row.recurring}</td>
                    <td className="p-4 text-muted-foreground text-xs">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
