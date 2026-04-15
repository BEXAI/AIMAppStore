import { db, pool } from "@workspace/db";
import {
  categoriesTable,
  listingsTable,
  tagsTable,
  wikiArticlesTable,
  spacesTable,
  glossaryTermsTable,
  entityLinksTable,
} from "@workspace/db";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding database...");

  const existing = await db.select().from(spacesTable).limit(1);

  if (existing.length > 0) {
    console.log("Database already seeded (spaces exist). Skipping.");
    await pool.end();
    return;
  }

  await db.insert(categoriesTable).values([
    { slug: "ai-agents", name: "AI Agents", description: "Autonomous AI agents that perform tasks, research, and analysis", icon: "Bot", count: 3 },
    { slug: "kalshi-bots", name: "Kalshi Bots", description: "Trading bots and prediction market agents for Kalshi", icon: "TrendingUp", count: 2 },
    { slug: "vibe-coded-apps", name: "Vibe-Coded Apps", description: "Applications built with AI-assisted vibe coding", icon: "Sparkles", count: 3 },
    { slug: "ai-assistants", name: "AI Assistants", description: "Personal and professional AI assistants and copilots", icon: "MessageSquare", count: 2 },
    { slug: "llm-retrieval", name: "LLM Retrieval", description: "Tools and systems for LLM-based information retrieval and RAG", icon: "Search", count: 0 },
    { slug: "data-pipelines", name: "Data Pipelines", description: "ETL, data orchestration, and pipeline automation tools", icon: "Database", count: 0 },
    { slug: "website-builders", name: "Website Builders", description: "AI-powered website and landing page generators", icon: "Globe", count: 0 },
    { slug: "coding-tools", name: "Coding Tools", description: "AI-assisted coding, debugging, and development tools", icon: "Code", count: 0 },
    { slug: "trading-bots", name: "Trading Bots", description: "Algorithmic trading and market automation systems", icon: "LineChart", count: 0 },
    { slug: "content-creation", name: "Content Creation", description: "AI tools for writing, video, image, and media generation", icon: "PenTool", count: 0 },
    { slug: "data-analysis", name: "Data Analysis", description: "Data visualization, analytics, and insight extraction tools", icon: "BarChart3", count: 0 },
    { slug: "prompt-engineering", name: "Prompt Engineering", description: "Prompt optimization, testing, and management platforms", icon: "Terminal", count: 0 },
    { slug: "open-source-models", name: "Open Source Models", description: "Open-weight LLMs, fine-tuning tools, and model hosting", icon: "GitBranch", count: 0 },
    { slug: "legal-ai", name: "Legal AI", description: "AI tools for legal research, contract analysis, and compliance", icon: "Scale", count: 0 },
  ]).onConflictDoNothing();

  const spaces = await db.insert(spacesTable).values([
    {
      slug: "ai-agents",
      name: "AI Agents",
      description: "Autonomous AI systems that plan, reason, and execute tasks without human intervention. Research agents, coding agents, browser agents, and multi-agent orchestration.",
      sidebarContent: "Welcome to s/ai-agents — the hub for autonomous AI systems.\n\n**Popular topics:** ReAct pattern, tool use, multi-agent, browser automation, research agents.",
      icon: "Bot",
      color: "#6366F1",
      isDefault: true,
      listingCount: 3,
      wikiCount: 3,
    },
    {
      slug: "kalshi-bots",
      name: "Kalshi Bots",
      description: "Trading bots and prediction market agents for Kalshi. ML-based probability estimation, bankroll management, market monitoring, and automated execution.",
      sidebarContent: "Welcome to s/kalshi-bots — prediction market automation.\n\n**Popular topics:** Kalshi API, market making, signal detection, bankroll management.",
      icon: "TrendingUp",
      color: "#EF4444",
      isDefault: true,
      listingCount: 2,
      wikiCount: 2,
    },
    {
      slug: "vibe-coded-apps",
      name: "Vibe-Coded Apps",
      description: "Applications built with AI-assisted vibe coding. Describe what you want in natural language and AI builds it — storefronts, dashboards, legal tools, and more.",
      sidebarContent: "Welcome to s/vibe-coded-apps — apps built by describing, not coding.\n\n**Popular topics:** Cursor, Replit Agent, prompt-to-app, no-code AI.",
      icon: "Sparkles",
      color: "#F59E0B",
      isDefault: true,
      listingCount: 3,
      wikiCount: 1,
    },
    {
      slug: "ai-assistants",
      name: "AI Assistants",
      description: "Personal and professional AI assistants and copilots. Code assistants, writing helpers, meeting intelligence, and productivity tools.",
      sidebarContent: "Welcome to s/ai-assistants — your AI copilot hub.\n\n**Popular topics:** Code completion, meeting notes, writing assistants, IDE integration.",
      icon: "MessageSquare",
      color: "#10B981",
      isDefault: true,
      listingCount: 2,
      wikiCount: 1,
    },
    {
      slug: "website-builders",
      name: "Website Builders",
      description: "AI-powered website and web app builders. From landing pages to full-stack SaaS — tools that generate production-ready web applications.",
      sidebarContent: "Welcome to s/website-builders — AI meets web development.\n\n**Popular topics:** Landing page generators, SaaS boilerplates, AI design tools.",
      icon: "Globe",
      color: "#3B82F6",
      isDefault: false,
    },
    {
      slug: "coding-tools",
      name: "Coding Tools",
      description: "Developer tools powered by AI. IDE extensions, code review bots, test generators, documentation writers, and refactoring agents.",
      sidebarContent: "Welcome to s/coding-tools — level up your dev workflow.\n\n**Popular topics:** Copilot alternatives, code review, test generation, refactoring.",
      icon: "Code",
      color: "#8B5CF6",
      isDefault: false,
    },
    {
      slug: "trading-bots",
      name: "Trading Bots",
      description: "AI-powered trading bots for crypto, stocks, and prediction markets. Algorithmic strategies, backtesting frameworks, and signal detection.",
      sidebarContent: "Welcome to s/trading-bots — algorithmic trading with AI.\n\n**Popular topics:** Backtesting, signal detection, risk management, API integration.",
      icon: "LineChart",
      color: "#DC2626",
      isDefault: false,
    },
    {
      slug: "content-creation",
      name: "Content Creation",
      description: "AI tools for creating content at scale. Blog writers, video generators, social media managers, SEO optimizers, and copywriting assistants.",
      sidebarContent: "Welcome to s/content-creation — AI-powered content at scale.\n\n**Popular topics:** Blog automation, video generation, SEO, social media.",
      icon: "PenTool",
      color: "#EC4899",
      isDefault: false,
    },
    {
      slug: "data-analysis",
      name: "Data Analysis",
      description: "AI-powered data analysis and visualization tools. Natural language queries, automated insights, dashboard builders, and report generators.",
      sidebarContent: "Welcome to s/data-analysis — let AI crunch your data.\n\n**Popular topics:** NL-to-SQL, automated insights, dashboard builders, CSV analysis.",
      icon: "BarChart3",
      color: "#0EA5E9",
      isDefault: false,
    },
    {
      slug: "prompt-engineering",
      name: "Prompt Engineering",
      description: "Tools, techniques, and resources for effective prompt engineering. Prompt templates, optimization tools, evaluation frameworks, and best practices.",
      sidebarContent: "Welcome to s/prompt-engineering — master the art of prompting.\n\n**Popular topics:** Chain-of-thought, few-shot, system prompts, evaluation.",
      icon: "Terminal",
      color: "#14B8A6",
      isDefault: false,
    },
    {
      slug: "open-source-models",
      name: "Open Source Models",
      description: "Open-source AI models and fine-tunes. LLaMA, Mistral, Phi, and community fine-tunes. Deployment guides, benchmarks, and quantization tools.",
      sidebarContent: "Welcome to s/open-source-models — the open-weight revolution.\n\n**Popular topics:** LLaMA, Mistral, Phi, quantization, fine-tuning, GGUF.",
      icon: "GitBranch",
      color: "#84CC16",
      isDefault: false,
    },
    {
      slug: "legal-ai",
      name: "Legal AI",
      description: "AI tools for legal work. Contract generation, compliance checking, legal research, document review, and regulatory analysis.",
      sidebarContent: "Welcome to s/legal-ai — AI meets the law.\n\n**Popular topics:** Contract generation, compliance, legal research, document review.",
      icon: "Scale",
      color: "#78716C",
      isDefault: false,
    },
    {
      slug: "llm-retrieval",
      name: "LLM Retrieval",
      description: "Search and retrieval infrastructure for grounding LLMs. Embedding models, vector databases, hybrid search, reranking, and retrieval-augmented generation pipelines.",
      sidebarContent: "Welcome to s/llm-retrieval — the hub for LLM grounding infrastructure.\n\n**Popular topics:** Embedding models, vector databases, hybrid search, rerankers, RAG pipelines, attribution.\n\n**Strategy:** Build a retrieval layer that LLMs query before answering, grounding responses in real code, docs, and knowledge base content. Think \"Stack Overflow + GitHub search + docs search, optimized for machine retrieval.\"",
      icon: "Search",
      color: "#7C3AED",
      isDefault: true,
      listingCount: 2,
      wikiCount: 3,
    },
    {
      slug: "data-pipelines",
      name: "Data Pipelines",
      description: "Ingestion, processing, and transformation tooling for building AI-ready datasets. Batch processing, license filtering, chunking, normalization, and bulk data access.",
      sidebarContent: "Welcome to s/data-pipelines — build AI-ready datasets at scale.\n\n**Popular topics:** Bulk data ingestion, license filtering, chunking strategies, normalization, SPDX compliance, attribution pipelines.\n\n**Key insight:** Before there are users, every source must be free or near-free at ingest time, and the heavy lifting must happen in batch on cheap compute.",
      icon: "Database",
      color: "#0891B2",
      isDefault: true,
      listingCount: 2,
      wikiCount: 3,
    },
  ]).returning();

  const spaceMap = new Map(spaces.map((s) => [s.slug, s]));

  const categoryToSpace: Record<string, string> = {
    "ai-agents": "ai-agents",
    "kalshi-bots": "kalshi-bots",
    "vibe-coded-apps": "vibe-coded-apps",
    "ai-assistants": "ai-assistants",
  };

  await db.insert(listingsTable).values([
    {
      title: "AutoResearcher Pro",
      slug: "autoresearcher-pro-1",
      description: "An autonomous research agent that browses the web, reads papers, and synthesizes findings into structured reports.",
      longDescription: "AutoResearcher Pro is a fully autonomous AI research agent that can browse the web, read academic papers, and synthesize findings into comprehensive, structured reports. It uses a ReAct loop to plan research strategies, execute searches, and iteratively refine its understanding of complex topics.\n\n## Features\n- Autonomous web browsing and paper reading\n- Multi-source synthesis with citation tracking\n- Configurable research depth and breadth\n- Export to Markdown, PDF, or Notion\n- Integration with Zotero and Mendeley",
      categorySlug: "ai-agents",
      spaceSlug: "ai-agents",
      tags: ["research", "gpt-4", "web-browsing"],
      price: "49.00",
      isFree: false,
      demoUrl: "https://demo.autoresearcher.ai",
      repoUrl: "https://github.com/example/autoresearcher",
      imageUrl: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800",
      sellerClerkId: "seed_user_1",
      sellerName: "Alex Chen",
      starCount: 342,
      isFeatured: true,
      status: "active",
      metadata: { language: "Python", framework: "LangChain", license: "MIT", model: "GPT-4", apiType: "REST", deploymentType: "Docker" },
    },
    {
      title: "Kalshi Alpha Bot",
      slug: "kalshi-alpha-bot-2",
      description: "A sophisticated prediction market trading bot for Kalshi with ML-based probability estimation, bankroll management, and automated execution.",
      longDescription: "Kalshi Alpha Bot connects to the Kalshi API and monitors hundreds of markets simultaneously. It uses ensemble ML models to estimate true probabilities, identifies mispriced contracts, and executes trades with Kelly criterion bankroll management.\n\n## Features\n- Real-time market monitoring across 500+ contracts\n- Ensemble ML probability estimation\n- Kelly criterion position sizing\n- Automated execution with slippage controls\n- Performance dashboard and P&L tracking",
      categorySlug: "kalshi-bots",
      spaceSlug: "kalshi-bots",
      tags: ["kalshi", "trading", "prediction-markets", "python"],
      price: "149.00",
      isFree: false,
      imageUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800",
      sellerClerkId: "seed_user_2",
      sellerName: "Marcus Webb",
      starCount: 891,
      isFeatured: true,
      status: "active",
      metadata: { language: "Python", framework: "Custom", license: "Proprietary", model: "XGBoost + GPT-4", apiType: "WebSocket", deploymentType: "Cloud VM" },
    },
    {
      title: "VibeShop — AI Storefront Builder",
      slug: "vibeshop-ai-storefront-builder-3",
      description: "Describe your store in plain English, and this vibe-coded app builds a full e-commerce storefront with payments, inventory, and SEO.",
      longDescription: "VibeShop takes a natural-language description of your ideal online store and generates a complete, production-ready e-commerce storefront.\n\n## Features\n- Natural language store generation\n- Stripe payments integration\n- Inventory management\n- SEO-optimized product pages\n- Mobile-responsive design",
      categorySlug: "vibe-coded-apps",
      spaceSlug: "vibe-coded-apps",
      tags: ["shopify", "ecommerce", "no-code"],
      price: "79.00",
      isFree: false,
      demoUrl: "https://vibeshop.demo.ai",
      imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800",
      sellerClerkId: "seed_user_3",
      sellerName: "Sarah Kim",
      starCount: 567,
      isFeatured: true,
      status: "active",
      metadata: { language: "TypeScript", framework: "Next.js", license: "MIT", model: "Claude 3.5", apiType: "REST", deploymentType: "Vercel" },
    },
    {
      title: "CodeCoach AI",
      slug: "codecoach-ai-4",
      description: "An AI pair programmer and personal coding tutor that explains concepts, reviews code, and helps debug in real-time.",
      longDescription: "CodeCoach AI sits in your IDE as an always-on pair programmer that not only helps you write code but teaches you along the way.\n\n## Features\n- Real-time code review and suggestions\n- Concept explanations with examples\n- Debug assistance with root cause analysis\n- Multi-language support\n- Learning path tracking",
      categorySlug: "ai-assistants",
      spaceSlug: "ai-assistants",
      tags: ["coding", "education", "cli"],
      isFree: true,
      repoUrl: "https://github.com/example/codecoach",
      imageUrl: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800",
      sellerClerkId: "seed_user_4",
      sellerName: "Jordan Lee",
      starCount: 1203,
      isFeatured: true,
      status: "active",
      metadata: { language: "TypeScript", framework: "VS Code Extension", license: "Apache 2.0", model: "GPT-4 Turbo", apiType: "Language Server Protocol", deploymentType: "Extension" },
    },
    {
      title: "NewsHound",
      slug: "newshound-5",
      description: "An AI agent that continuously monitors news sources, detects breaking events, and delivers real-time summaries to Slack or email.",
      categorySlug: "ai-agents",
      spaceSlug: "ai-agents",
      tags: ["news", "monitoring", "slack", "real-time"],
      price: "29.00",
      isFree: false,
      imageUrl: "https://images.unsplash.com/photo-1504711434969-e33886168d6c?w=800",
      sellerClerkId: "seed_user_5",
      sellerName: "Dana Park",
      starCount: 456,
      isFeatured: true,
      status: "active",
      metadata: { language: "Python", framework: "FastAPI", license: "MIT", model: "Claude 3", apiType: "WebHook", deploymentType: "Docker" },
    },
    {
      title: "MeetMind — Meeting Intelligence",
      slug: "meetmind-meeting-intelligence-6",
      description: "AI-powered meeting assistant that joins video calls, takes notes, extracts action items, and sends follow-ups automatically.",
      categorySlug: "ai-assistants",
      spaceSlug: "ai-assistants",
      tags: ["meetings", "productivity", "transcription"],
      price: "39.00",
      isFree: false,
      imageUrl: "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=800",
      sellerClerkId: "seed_user_6",
      sellerName: "Taylor Reeves",
      starCount: 789,
      isFeatured: true,
      status: "active",
      metadata: { language: "Python", framework: "Whisper + GPT-4", license: "Proprietary", model: "Whisper + GPT-4", apiType: "REST", deploymentType: "SaaS" },
    },
    {
      title: "BrowserBuddy",
      slug: "browserbuddy-7",
      description: "A chrome-extension AI agent that automates web tasks — fills forms, scrapes data, monitors pages, and runs multi-step browser workflows.",
      categorySlug: "ai-agents",
      spaceSlug: "ai-agents",
      tags: ["browser", "automation", "chrome-extension", "rpa"],
      price: "59.00",
      isFree: false,
      repoUrl: "https://github.com/example/browserbuddy",
      imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800",
      sellerClerkId: "seed_user_7",
      sellerName: "Riley Vasquez",
      starCount: 623,
      isFeatured: true,
      status: "active",
      metadata: { language: "TypeScript", framework: "Playwright + Chrome Extension", license: "GPL-3.0", model: "GPT-4", apiType: "Browser Extension", deploymentType: "Chrome Web Store" },
    },
    {
      title: "LegalDraft AI",
      slug: "legaldraft-ai-8",
      description: "Vibe-coded legal document generator: describe your agreement in plain English, get a professionally formatted contract with clauses and annotations.",
      categorySlug: "vibe-coded-apps",
      spaceSlug: "vibe-coded-apps",
      tags: ["legal", "documents", "nlp", "templates"],
      price: "89.00",
      isFree: false,
      imageUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800",
      sellerClerkId: "seed_user_8",
      sellerName: "Morgan Patel",
      starCount: 312,
      isFeatured: true,
      status: "active",
      metadata: { language: "Python", framework: "FastAPI + React", license: "Proprietary", model: "Claude 3.5 Sonnet", apiType: "REST", deploymentType: "Docker" },
    },
    {
      title: "Kalshi Sentinel",
      slug: "kalshi-sentinel-9",
      description: "Monitors Kalshi markets for anomalous price movements and sends real-time alerts with AI-generated market analysis.",
      categorySlug: "kalshi-bots",
      spaceSlug: "kalshi-bots",
      tags: ["kalshi", "alerts", "market-analysis", "monitoring"],
      price: "69.00",
      isFree: false,
      imageUrl: "https://images.unsplash.com/photo-1642543492481-44e81e3914a7?w=800",
      sellerClerkId: "seed_user_9",
      sellerName: "Casey Nguyen",
      starCount: 445,
      isFeatured: false,
      status: "active",
      metadata: { language: "Python", framework: "Custom + Telegram Bot", license: "MIT", model: "GPT-4 Turbo", apiType: "WebSocket", deploymentType: "AWS Lambda" },
    },
    {
      title: "VibeDash — Analytics Dashboard Builder",
      slug: "vibedash-analytics-dashboard-builder-10",
      description: "Describe the metrics you care about and this vibe-coded app creates a real-time analytics dashboard connected to your data sources.",
      categorySlug: "vibe-coded-apps",
      spaceSlug: "vibe-coded-apps",
      tags: ["analytics", "dashboard", "data-viz", "no-code"],
      isFree: true,
      repoUrl: "https://github.com/example/vibedash",
      imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800",
      sellerClerkId: "seed_user_10",
      sellerName: "Avery Thompson",
      starCount: 234,
      isFeatured: false,
      status: "active",
      metadata: { language: "TypeScript", framework: "React + D3.js", license: "MIT", model: "GPT-4", apiType: "REST", deploymentType: "Vercel" },
    },
    {
      title: "GH Archive",
      slug: "gh-archive-11",
      description: "A long-running project that records the public GitHub event timeline into hourly JSON archives, queryable via BigQuery. The discovery layer for finding which repositories matter.",
      longDescription: "GH Archive records every public GitHub event — pushes, PRs, issues, comments, releases, stars — into hourly JSON archives dating back to February 2011. The entire dataset is available as a public BigQuery dataset, updated hourly, enabling arbitrary SQL queries over billions of events in seconds.\n\n## Use Cases\n- Build ranked target lists of repos by stars, forks, release cadence, and recent activity\n- Discover trending projects and emerging tools before they go mainstream\n- Analyze open-source ecosystem trends at scale\n- Feed ingestion pipelines with high-signal repo lists\n\n## Key Details\n- **Scale:** Billions of events, 17+ TB dataset\n- **Access:** SQL via BigQuery (`githubarchive.day.*`, `githubarchive.month.*`)\n- **Free tier:** 1 TB processed/month free\n- **Gotchas:** Deduplicate by event `id`; key repos by `repo_id` not name (renames cause double-counting); avoid `SELECT *`",
      categorySlug: "data-analysis",
      spaceSlug: "data-pipelines",
      tags: ["github", "bigquery", "data-source", "open-data", "event-stream"],
      isFree: true,
      demoUrl: "https://www.gharchive.org",
      repoUrl: "https://github.com/igrigorik/gharchive.org",
      imageUrl: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=800",
      sellerClerkId: "seed_user_11",
      sellerName: "GH Archive Project",
      starCount: 2890,
      isFeatured: true,
      status: "active",
      metadata: { language: "SQL", framework: "BigQuery", license: "MIT (tooling) / CC-BY-4.0 (content)", model: "N/A", apiType: "BigQuery SQL", deploymentType: "Google Cloud" },
    },
    {
      title: "Hugging Face Hub",
      slug: "hugging-face-hub-12",
      description: "The central registry for open-source ML models, datasets, and Spaces. Model cards contain real, maintained example code for running and integrating models.",
      longDescription: "Hugging Face Hub is the central registry for open-source ML models, datasets, and hosted demos (Spaces). Each model and dataset has a card — a README-like document explaining what it is, how to use it, inputs, outputs, limitations, license, and example code.\n\n## Why It Matters for Retrieval\n- Model cards contain real, maintained example code for running and integrating models\n- Dataset cards describe inputs and schemas\n- Actively maintained in a way that blog posts are not\n- The `huggingface_hub` Python client makes bulk access easy\n\n## Key Details\n- **Scale:** Hundreds of thousands of models, tens of thousands of datasets\n- **Access:** `huggingface_hub` Python client or REST API at `huggingface.co/api`\n- **Cost:** Free for public content\n- **Gotchas:** Filter for cards with minimum body length and actual usage examples; sort by downloads/likes to avoid noise",
      categorySlug: "ai-assistants",
      spaceSlug: "open-source-models",
      tags: ["hugging-face", "models", "datasets", "open-source", "ml"],
      isFree: true,
      demoUrl: "https://huggingface.co",
      imageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800",
      sellerClerkId: "seed_user_12",
      sellerName: "Hugging Face",
      starCount: 15420,
      isFeatured: true,
      status: "active",
      metadata: { language: "Python", framework: "Transformers / Hub Client", license: "Per-model (Apache-2.0, MIT, OpenRAIL, etc.)", model: "Various", apiType: "REST + Python Client", deploymentType: "Cloud" },
    },
    {
      title: "Nomic Embed v2 (MoE)",
      slug: "nomic-embed-v2-13",
      description: "State-of-the-art multilingual MoE text embedding model supporting ~100 languages and flexible dimensions from 768 to 256 via Matryoshka representation learning.",
      longDescription: "Nomic Embed v2 MoE is a state-of-the-art multilingual Mixture-of-Experts text embedding model that excels at multilingual retrieval. Trained on over 1.6 billion pairs, it supports approximately 100 languages with flexible output dimensions from 768 to 256 through Matryoshka representation learning.\n\n## Features\n- **Multilingual:** ~100 languages supported out of the box\n- **Matryoshka Dimensions:** Truncate to 256 dims for 3x storage savings with minor quality loss\n- **Apache-2.0 License:** Fully open-source, commercially usable\n- **Code Companion:** Pair with Nomic Embed Code for code-specific retrieval\n\n## Recommended Usage\n- Use for prose content: READMEs, docs, Q&A, model cards\n- Pair with Nomic Embed Code for source code chunks\n- Store 256-dim vectors for cost efficiency; keep 768-dim in cold storage for re-indexing\n- Self-host on a single GPU (H100 or 4090) for batch embedding — far cheaper than API-based services",
      categorySlug: "ai-assistants",
      spaceSlug: "llm-retrieval",
      tags: ["embeddings", "multilingual", "matryoshka", "open-source", "retrieval"],
      isFree: true,
      repoUrl: "https://huggingface.co/nomic-ai/nomic-embed-text-v2-moe",
      imageUrl: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800",
      sellerClerkId: "seed_user_13",
      sellerName: "Nomic AI",
      starCount: 4230,
      isFeatured: true,
      status: "active",
      metadata: { language: "Python", framework: "Sentence Transformers / Hugging Face", license: "Apache-2.0", model: "nomic-embed-text-v2-moe", apiType: "Python Library", deploymentType: "Self-hosted GPU" },
    },
    {
      title: "pgvector",
      slug: "pgvector-14",
      description: "Open-source vector similarity search extension for PostgreSQL. The simplest path to vector search if you already use Postgres — unify structured data with embeddings in one database.",
      longDescription: "pgvector is an open-source PostgreSQL extension for vector similarity search. It lets you store embeddings alongside structured data in a single database, eliminating the need for a separate vector store at bootstrap scale.\n\n## Features\n- **Native Postgres:** Runs as a standard extension — no separate infrastructure\n- **IVFFlat & HNSW indexes:** Approximate nearest neighbor search at speed\n- **Exact search:** For precision-critical queries on smaller datasets\n- **Metadata filtering:** Leverage full Postgres SQL for filtering alongside vector search\n\n## Performance\n- pgvectorscale achieves 471 QPS at 99% recall on 50M vectors\n- Ideal for teams staying under 5–10M vectors who want simplicity\n- Combines structured metadata queries with vector similarity in one system\n\n## Cost\n- Free, open-source (PostgreSQL License)\n- Runs on any managed Postgres instance ($20–$50/mo for MVP scale)\n- 10M vectors at 256-dim float32 ≈ 10 GB — fits comfortably on a small instance",
      categorySlug: "data-analysis",
      spaceSlug: "data-analysis",
      tags: ["postgres", "vector-search", "embeddings", "open-source", "database"],
      isFree: true,
      repoUrl: "https://github.com/pgvector/pgvector",
      imageUrl: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800",
      sellerClerkId: "seed_user_14",
      sellerName: "pgvector Contributors",
      starCount: 9870,
      isFeatured: true,
      status: "active",
      metadata: { language: "C", framework: "PostgreSQL Extension", license: "PostgreSQL License (MIT-like)", model: "N/A", apiType: "SQL", deploymentType: "PostgreSQL" },
    },
    {
      title: "Qdrant",
      slug: "qdrant-15",
      description: "High-performance, Rust-based vector database purpose-built for similarity search. Free tier available, with cloud pricing from $27/mo with quantization.",
      longDescription: "Qdrant is a high-performance, Rust-based vector database purpose-built for similarity search and retrieval. It offers both self-hosted and cloud deployment options with a generous free tier for prototyping.\n\n## Features\n- **Rust Performance:** 22ms p95 latency at 10M vectors\n- **Hybrid Search:** Dense vector + sparse (BM25) retrieval in one system\n- **Filtering:** Rich metadata filtering with payload indexes\n- **Quantization:** Reduce memory usage significantly with built-in quantization\n\n## Pricing\n- **Free Tier:** 1 GB RAM, 4 GB disk — ideal for testing and prototypes\n- **Standard Tier:** From ~$27/mo (AWS, with disk caching + quantization) to ~$102/mo (without optimization)\n- **Self-hosted:** Free, deploy via Docker\n\n## When to Use\n- When you outgrow pgvector's performance at scale\n- When you need purpose-built vector search features (quantization, sharding, replication)\n- When sub-25ms p95 latency matters for your retrieval pipeline",
      categorySlug: "data-analysis",
      spaceSlug: "llm-retrieval",
      tags: ["vector-database", "rust", "similarity-search", "cloud", "hybrid-search"],
      price: "27.00",
      isFree: false,
      demoUrl: "https://qdrant.tech",
      repoUrl: "https://github.com/qdrant/qdrant",
      imageUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800",
      sellerClerkId: "seed_user_15",
      sellerName: "Qdrant",
      starCount: 18500,
      isFeatured: true,
      status: "active",
      metadata: { language: "Rust", framework: "Custom", license: "Apache-2.0", model: "N/A", apiType: "REST + gRPC", deploymentType: "Cloud / Docker" },
    },
    {
      title: "Common Crawl",
      slug: "common-crawl-16",
      description: "A nonprofit providing monthly crawls of billions of web pages as WARC files on S3. The gateway to documentation sites, blog posts, and tutorials without running your own crawler.",
      longDescription: "Common Crawl is a nonprofit that produces monthly crawls of a huge slice of the open web, released as petabytes of WARC files on AWS S3. It is how you access documentation sites, blog posts, tutorials, and other web content without running your own crawler.\n\n## Use Cases\n- Pull content from `docs.python.org`, `pytorch.org/docs`, framework blogs\n- Discover canonical docs URLs for targeted ingestion\n- Build domain-allowlisted corpora of permissively-licensed doc sites\n\n## Key Details\n- **Scale:** Petabytes. Monthly crawls of 2–3 billion pages each\n- **Access:** WARC/WAT/WET files on S3 (`s3://commoncrawl/`), indexed by CDX\n- **Tools:** `cc-index`, `cdx-toolkit`, `warcio`\n- **Cost:** Data is free; compute to process is not\n\n## Gotchas\n- Don't ingest raw HTML blindly — clean, boilerplate-strip, and dedupe first\n- Respect `robots.txt` retroactively\n- License of source pages is almost never machine-readable — require explicit domain allowlist",
      categorySlug: "data-analysis",
      spaceSlug: "data-pipelines",
      tags: ["web-crawl", "open-data", "warc", "documentation", "bulk-data"],
      isFree: true,
      demoUrl: "https://commoncrawl.org",
      imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800",
      sellerClerkId: "seed_user_16",
      sellerName: "Common Crawl Foundation",
      starCount: 3450,
      isFeatured: false,
      status: "active",
      metadata: { language: "Python / Java", framework: "WARC / CDX", license: "Permissive (crawl infra); per-page content licenses vary", model: "N/A", apiType: "S3 / CDX API", deploymentType: "AWS S3" },
    },
  ]).onConflictDoNothing();

  await db.insert(wikiArticlesTable).values([
    {
      slug: "what-are-ai-agents",
      title: "What Are AI Agents?",
      summary: "A comprehensive overview of autonomous AI agents — what they are, how they work, and why they matter.",
      content: "# What Are AI Agents?\n\nAI agents are autonomous software systems that can perceive their environment, make decisions, and take actions to achieve specific goals. Unlike traditional software that follows fixed rules, AI agents use large language models (LLMs) to reason about problems and dynamically choose which tools to use.\n\n## Key Characteristics\n\n- **Autonomy**: Agents operate independently, making decisions without constant human input\n- **Tool Use**: They can invoke APIs, search the web, write code, and interact with external services\n- **Memory**: Advanced agents maintain context across interactions using short-term and long-term memory\n- **Planning**: They break complex tasks into subtasks and execute them sequentially or in parallel\n\n## How Agents Work\n\nMost modern AI agents follow the **ReAct** (Reasoning + Acting) pattern:\n\n1. **Observe** — receive input or environmental state\n2. **Think** — reason about what to do next\n3. **Act** — execute a tool or generate output\n4. **Reflect** — evaluate the result and decide next steps\n\n## Popular Agent Frameworks\n\n- **LangChain/LangGraph** — modular agent framework with tool integration\n- **AutoGPT** — fully autonomous goal-driven agent\n- **CrewAI** — multi-agent collaboration framework\n- **Microsoft AutoGen** — conversational multi-agent systems\n\n## Use Cases\n\n- Research and data gathering\n- Code generation and debugging\n- Customer support automation\n- Content creation and curation\n- Trading and market analysis",
      category: "ai-agents",
      spaceSlug: "ai-agents",
      tags: ["ai-agents", "autonomy", "llm", "overview"],
      icon: "Bot",
      relatedSlugs: ["ai-agent-frameworks", "building-your-first-agent"],
      relatedCategorySlug: "ai-agents",
      viewCount: 12450,
    },
    {
      slug: "kalshi-prediction-markets-guide",
      title: "Kalshi Prediction Markets Guide",
      summary: "Everything you need to know about trading on Kalshi prediction markets with AI-powered bots.",
      content: "# Kalshi Prediction Markets Guide\n\nKalshi is a CFTC-regulated exchange where you can trade on the outcome of events. From weather to economics to politics, Kalshi offers binary contracts that pay out $1 if the event occurs.\n\n## How It Works\n\n1. **Browse markets** — find events you have an edge on\n2. **Buy contracts** — purchase Yes or No contracts at market prices\n3. **Wait for resolution** — contracts settle at $1 (correct) or $0 (incorrect)\n\n## Building Trading Bots\n\nThe Kalshi API enables programmatic trading. Key endpoints:\n\n- `GET /markets` — list available markets\n- `POST /orders` — place buy/sell orders\n- `GET /portfolio` — check positions and P&L\n\n## AI-Powered Strategies\n\n- **Sentiment analysis** — monitor news and social media for edge\n- **Probability estimation** — use ML models to estimate true probabilities\n- **Arbitrage detection** — find mispriced contracts across correlated markets\n- **Market making** — provide liquidity and earn the spread",
      category: "kalshi-bots",
      spaceSlug: "kalshi-bots",
      tags: ["kalshi", "prediction-markets", "trading", "guide"],
      icon: "TrendingUp",
      relatedSlugs: ["building-kalshi-bots"],
      relatedCategorySlug: "kalshi-bots",
      viewCount: 8920,
    },
    {
      slug: "vibe-coding-explained",
      title: "Vibe Coding Explained",
      summary: "What is vibe coding? How AI-assisted development is changing the way we build software.",
      content: "# Vibe Coding Explained\n\nVibe coding is a paradigm where developers describe what they want in natural language, and AI builds it. Instead of writing code line-by-line, you describe the \"vibe\" — the feel, functionality, and look — and AI generates the implementation.\n\n## The Vibe Coding Workflow\n\n1. **Describe** — tell the AI what you want in plain English\n2. **Generate** — AI creates the code, UI, and infrastructure\n3. **Iterate** — refine by describing changes in natural language\n4. **Deploy** — ship directly from the AI environment\n\n## Tools That Enable Vibe Coding\n\n- **Replit Agent** — full-stack app generation from descriptions\n- **Cursor** — AI-native code editor with inline generation\n- **v0 by Vercel** — UI component generation\n- **Bolt** — instant full-stack app creation\n\n## Why It Matters\n\nVibe coding democratizes software development. Non-programmers can build functional applications, and experienced developers can prototype 10x faster.",
      category: "vibe-coded-apps",
      spaceSlug: "vibe-coded-apps",
      tags: ["vibe-coding", "ai-development", "no-code", "paradigm"],
      icon: "Sparkles",
      relatedSlugs: ["what-are-ai-agents"],
      relatedCategorySlug: "vibe-coded-apps",
      viewCount: 15670,
    },
    {
      slug: "ai-agent-frameworks",
      title: "AI Agent Frameworks Comparison",
      summary: "A detailed comparison of popular AI agent frameworks: LangChain, AutoGPT, CrewAI, and more.",
      content: "# AI Agent Frameworks Comparison\n\nChoosing the right framework for building AI agents is crucial. Here's a detailed comparison of the most popular options.\n\n## LangChain / LangGraph\n\n- **Best for**: Production applications with complex chains\n- **Language**: Python, JavaScript\n- **Architecture**: Modular, graph-based\n- **Key feature**: Extensive tool integration ecosystem\n\n## AutoGPT\n\n- **Best for**: Fully autonomous long-running tasks\n- **Language**: Python\n- **Architecture**: Goal-driven loop\n- **Key feature**: Self-directed task decomposition\n\n## CrewAI\n\n- **Best for**: Multi-agent collaboration\n- **Language**: Python\n- **Architecture**: Role-based agent teams\n- **Key feature**: Agents with defined roles work together\n\n## Microsoft AutoGen\n\n- **Best for**: Conversational multi-agent systems\n- **Language**: Python\n- **Architecture**: Conversation-driven\n- **Key feature**: Flexible agent conversation patterns\n\n## Comparison Matrix\n\n| Feature | LangChain | AutoGPT | CrewAI | AutoGen |\n|---------|-----------|---------|--------|---------|\n| Multi-agent | Via LangGraph | Limited | Native | Native |\n| Tool use | Extensive | Built-in | Via LangChain | Built-in |\n| Memory | Multiple options | File-based | Shared | Conversation |\n| Production-ready | Yes | Experimental | Yes | Yes |",
      category: "ai-agents",
      spaceSlug: "ai-agents",
      tags: ["frameworks", "langchain", "autogpt", "crewai", "comparison"],
      icon: "Layers",
      relatedSlugs: ["what-are-ai-agents", "building-your-first-agent"],
      relatedCategorySlug: "ai-agents",
      viewCount: 9340,
    },
    {
      slug: "building-kalshi-bots",
      title: "Building Kalshi Trading Bots",
      summary: "A technical guide to building automated trading bots for Kalshi prediction markets.",
      content: "# Building Kalshi Trading Bots\n\nThis guide walks you through building a trading bot for Kalshi prediction markets, from API setup to deployment.\n\n## Prerequisites\n\n- Kalshi account with API access\n- Python 3.10+\n- Basic understanding of REST APIs\n\n## Step 1: API Authentication\n\n```python\nimport requests\n\nBASE_URL = 'https://trading-api.kalshi.com/trade-api/v2'\n\ndef authenticate(email, password):\n    resp = requests.post(f'{BASE_URL}/login', json={\n        'email': email,\n        'password': password\n    })\n    return resp.json()['token']\n```\n\n## Step 2: Market Discovery\n\nFetch available markets and filter for opportunities.\n\n## Step 3: Signal Generation\n\nUse LLMs to analyze news and estimate probabilities.\n\n## Step 4: Order Execution\n\nPlace orders with proper risk management.\n\n## Step 5: Monitoring\n\nTrack positions, P&L, and adjust strategies in real-time.",
      category: "kalshi-bots",
      spaceSlug: "kalshi-bots",
      tags: ["kalshi", "bots", "api", "trading", "tutorial"],
      icon: "Code",
      relatedSlugs: ["kalshi-prediction-markets-guide"],
      relatedCategorySlug: "kalshi-bots",
      viewCount: 6780,
    },
    {
      slug: "ai-assistants-overview",
      title: "AI Assistants: The Complete Overview",
      summary: "Understanding AI assistants — from chatbots to copilots, and how they enhance productivity.",
      content: "# AI Assistants: The Complete Overview\n\nAI assistants range from simple chatbots to sophisticated copilots that integrate deeply into your workflow.\n\n## Types of AI Assistants\n\n### Chatbots\nConversational interfaces for Q&A, customer support, and information retrieval.\n\n### Copilots\nEmbedded assistants that work alongside you in specific tools (IDEs, browsers, email).\n\n### Agents\nAutonomous systems that can plan and execute multi-step tasks independently.\n\n## Key Technologies\n\n- **Large Language Models** — GPT-4, Claude, Gemini power natural language understanding\n- **RAG (Retrieval Augmented Generation)** — ground responses in your specific data\n- **Function Calling** — enable assistants to use tools and APIs\n- **Fine-tuning** — customize model behavior for specific domains\n\n## Popular AI Assistants\n\n- GitHub Copilot — code completion and generation\n- ChatGPT — general-purpose conversational AI\n- Claude — nuanced analysis and long-context tasks\n- Gemini — multimodal understanding and generation",
      category: "ai-assistants",
      spaceSlug: "ai-assistants",
      tags: ["ai-assistants", "chatbots", "copilots", "productivity"],
      icon: "MessageSquare",
      relatedSlugs: ["what-are-ai-agents"],
      relatedCategorySlug: "ai-assistants",
      viewCount: 11200,
    },
    {
      slug: "building-your-first-agent",
      title: "Building Your First AI Agent",
      summary: "A step-by-step tutorial for building your first AI agent from scratch.",
      content: "# Building Your First AI Agent\n\nThis hands-on tutorial guides you through creating an AI agent from scratch using Python and the OpenAI API.\n\n## What We're Building\n\nA research agent that can:\n1. Accept a research topic\n2. Search the web for relevant information\n3. Summarize findings into a structured report\n\n## Prerequisites\n\n- Python 3.10+\n- OpenAI API key\n- Basic Python knowledge\n\n## Step 1: Setup\n\n```python\nfrom openai import OpenAI\nclient = OpenAI()\n```\n\n## Step 2: Define Tools\n\nCreate functions the agent can call — web search, note-taking, report writing.\n\n## Step 3: The Agent Loop\n\nImplement the ReAct loop: observe, think, act, reflect.\n\n## Step 4: Memory\n\nAdd conversation history and working memory.\n\n## Step 5: Error Handling\n\nMake the agent resilient to API failures and unexpected inputs.\n\n## Next Steps\n\n- Add more tools (file I/O, databases, APIs)\n- Implement long-term memory with vector stores\n- Deploy as a service with FastAPI",
      category: "ai-agents",
      spaceSlug: "ai-agents",
      tags: ["tutorial", "beginner", "ai-agents", "hands-on"],
      icon: "BookOpen",
      relatedSlugs: ["what-are-ai-agents", "ai-agent-frameworks"],
      relatedCategorySlug: "ai-agents",
      viewCount: 7890,
    },
    {
      slug: "llm-landscape-2025",
      title: "The LLM Landscape in 2025",
      summary: "A survey of the large language model ecosystem — models, providers, and trends shaping 2025.",
      content: "# The LLM Landscape in 2025\n\nThe large language model ecosystem continues to evolve rapidly. Here's a comprehensive survey of where things stand.\n\n## Foundation Models\n\n### OpenAI (GPT-4, GPT-4 Turbo, o1)\n- State-of-the-art reasoning with o1 series\n- 128K context window\n- Vision, audio, and tool-use capabilities\n\n### Anthropic (Claude 3, Claude 3.5 Sonnet)\n- Best-in-class long-context performance\n- Strong instruction following and safety\n- 200K context window\n\n### Google (Gemini 1.5, Gemini 2.0)\n- Multimodal from the ground up\n- 1M+ context window\n- Deep integration with Google services\n\n### Meta (LLaMA 3, LLaMA 3.1)\n- Best open-source models\n- Available for commercial use\n- Strong community fine-tuning ecosystem\n\n## Trends\n\n1. **Reasoning models** — o1, DeepSeek R1 pushing chain-of-thought\n2. **Smaller, faster models** — Phi-3, Gemma competing with larger models\n3. **Multimodal** — vision, audio, video understanding standard\n4. **Agent capabilities** — function calling and tool use as first-class features\n5. **Open source convergence** — open models approaching closed-model quality",
      category: "open-source-models",
      spaceSlug: "open-source-models",
      tags: ["llm", "gpt", "claude", "models", "2025"],
      icon: "Brain",
      relatedSlugs: ["what-are-ai-agents", "ai-assistants-overview"],
      viewCount: 18340,
    },
    {
      slug: "data-sources-for-llm-retrieval",
      title: "Data Sources for LLM Retrieval Systems",
      summary: "A comprehensive roundup of the best open data sources for building LLM grounding and retrieval systems — from GitHub events to documentation sites.",
      content: "# Data Sources for LLM Retrieval Systems\n\nBuilding a retrieval layer that LLMs query before answering requires millions of clean, attributed, searchable items. This guide covers the best open data sources for populating that corpus.\n\n## Discovery Layer\n\n### GH Archive (BigQuery)\nRecords the public GitHub event timeline (pushes, PRs, issues, stars) into hourly JSON archives since February 2011. Use it to find which repositories matter — ranked by stars, forks, release cadence — so your pipeline spends effort on repos people actually use. Available as a BigQuery public dataset with 1 TB/month free tier.\n\n### BigQuery `github_repos` Dataset\nA separate public dataset mirroring the *contents* of millions of public GitHub repos. Contains `files`, `contents`, `commits`, `languages`, and `licenses` tables. The single biggest shortcut: instead of cloning millions of repos, you get file contents of permissively-licensed repos already parsed and queryable.\n\n## Content Sources\n\n### Hugging Face Hub\nThe central registry for open-source ML models and datasets. Model cards contain real, maintained example code — exactly the grounding content LLM consumers need. Hundreds of thousands of models; free to query via the `huggingface_hub` Python client.\n\n### Stack Exchange Data Dump\nThe single highest-quality corpus of \"how do I use tool X\" Q&A. Licensed CC-BY-SA 4.0 (share-alike). Quarterly dumps available via volunteer mirrors on the Internet Archive. ~97 GB compressed per dump.\n\n### Common Crawl\nMonthly crawls of 2–3 billion web pages as WARC files on S3. Use it to pull docs from `docs.python.org`, framework blogs, and tutorial sites. Restrict ingestion to domains with permissive licenses.\n\n### arXiv\nPreprint server for CS, ML, and related fields. Abstracts and metadata are freely available via API. Full-text licensing varies per paper — stick to abstracts for MVP.\n\n### Wikipedia / Wikidata\nFull XML dumps of every article. Article text is CC-BY-SA 4.0; Wikidata is CC0 (public domain). Strong general-knowledge grounding.\n\n### Software Heritage\nArchives source code from GitHub, GitLab, PyPI, and more with cryptographic identifiers (`swh-id`). Excellent for stable, citable code references and attribution.\n\n### ReadTheDocs\nHosts documentation for tens of thousands of open-source projects. Pull docs from source repos rather than scraping rendered sites. Pick top ~200 projects by relevance to your domain.\n\n## MVP Priority\n\n| Source | Priority | Timing |\n|--------|----------|--------|\n| GH Archive | Must-have | Week 1 |\n| BigQuery github_repos | Must-have | Week 1–2 |\n| Hugging Face Hub | Must-have | Week 2 |\n| Stack Exchange | Must-have | Week 2–3 (legal check first) |\n| ReadTheDocs (scoped) | Must-have | Week 2–3 |\n| Common Crawl | Nice-to-have | Month 2+ |\n| arXiv | Nice-to-have | Month 2+ |\n| Wikipedia | Nice-to-have | Month 2+ |\n| Software Heritage | Nice-to-have | Month 2+ |",
      category: "data-pipelines",
      spaceSlug: "data-pipelines",
      tags: ["data-sources", "github", "hugging-face", "stack-exchange", "common-crawl", "retrieval"],
      icon: "Database",
      relatedSlugs: ["llm-retrieval-pipeline-architecture", "licensing-and-attribution-best-practices"],
      relatedCategorySlug: "data-analysis",
      viewCount: 4230,
    },
    {
      slug: "llm-retrieval-pipeline-architecture",
      title: "LLM Retrieval Pipeline Architecture",
      summary: "End-to-end architecture for building an LLM retrieval pipeline: ingestion, license filtering, chunking, embedding, vector storage, retrieval, and attribution.",
      content: "# LLM Retrieval Pipeline Architecture\n\nThis guide walks through the seven stages of building a retrieval pipeline that LLMs query to ground their responses in real code, docs, and knowledge base content.\n\n## Stage 1: Ingestion\n\nPull raw content from each source into a staging area with minimal transformation.\n\n- One raw folder per source, partitioned by date\n- Keep originals — storage is cheap, re-ingestion is expensive\n- Capture source metadata at ingest time: URL, upstream license, fetch timestamp, checksum\n- Build idempotent jobs you can restart without re-fetching completed work\n\n## Stage 2: License Filter\n\nConvert every raw item into a normalized record with a verified SPDX license identifier. Drop anything you can't legally redistribute.\n\n**Allow-list:** MIT, Apache-2.0, BSD-2/3-Clause, ISC, Unlicense, CC0-1.0, CC-BY-3.0/4.0, CC-BY-SA-3.0/4.0\n\n**Deny-list:** GPL-*, AGPL-*, CC-BY-NC-*, CC-BY-ND-*, Proprietary, No license\n\nStore SPDX identifier + source URL + author with *every* chunk.\n\n## Stage 3: Normalization & Chunking\n\nConvert heterogeneous inputs into a single internal schema.\n\n- **Code:** Chunk by function/class boundaries using tree-sitter. Fallback to N-line windows with overlap.\n- **READMEs / docs:** Chunk by heading, soft max ~800 tokens per chunk.\n- **Stack Overflow Q&A:** One chunk per Q+accepted-A pair.\n- **Model cards:** Separate chunks for \"how to use,\" \"limitations,\" and \"training data.\"\n\n## Stage 4: Embedding\n\nConvert every chunk into a dense vector. Recommended models:\n\n- **Nomic Embed v2 MoE** for prose (Apache-2.0, multilingual, Matryoshka)\n- **Nomic Embed Code** for source code chunks\n\nUse Matryoshka truncation to 256 dims to cut storage costs ~3x. Self-host on GPU for batch embedding.\n\n## Stage 5: Vector Storage\n\nStore chunks + embeddings + metadata. Start with **pgvector** on Postgres — one system for structured data and vectors. At 256-dim float32: 10M vectors ≈ 10 GB, fits a $20/mo instance.\n\nIf pgvector becomes the bottleneck, move hot partitions to Qdrant or Turbopuffer.\n\n## Stage 6: Retrieval & Serving\n\nExpose a public API: embed query → nearest-neighbor search → rerank top-50 with cross-encoder → return top-10 with attribution.\n\nCombine dense (vector) and sparse (BM25) retrieval for hybrid search. Cache aggressively.\n\n## Stage 7: Attribution / UX\n\nEvery result card must show: source URL, author name, license badge, last-updated date. Pre-render `attribution_html` at chunk time. Include `/sources` and `/legal` pages.",
      category: "llm-retrieval",
      spaceSlug: "llm-retrieval",
      tags: ["pipeline", "architecture", "ingestion", "embedding", "vector-search", "retrieval"],
      icon: "Layers",
      relatedSlugs: ["data-sources-for-llm-retrieval", "embedding-model-selection-guide", "vector-storage-comparison"],
      relatedCategorySlug: "data-analysis",
      viewCount: 5670,
    },
    {
      slug: "embedding-model-selection-guide",
      title: "Embedding Model Selection Guide",
      summary: "How to choose the right embedding model for LLM retrieval — comparing BGE-M3, Nomic Embed v2, Nomic Embed Code, and Qwen3-Embedding.",
      content: "# Embedding Model Selection Guide\n\nChoosing the right embedding model is one of the most consequential decisions in a retrieval pipeline. Once you embed, you're committed — re-embedding is the most expensive operation in the whole system.\n\n## Key Candidates (2026)\n\n### BGE-M3 (BAAI)\n- **License:** MIT\n- **MTEB Score:** 63.0\n- **Strengths:** Strong multilingual support, dense + sparse + multi-vector, 8K context\n- **Best for:** Production deployments where budget matters\n- **Recommendation:** \"Production (budget matters): BGE-M3 self-hosted\"\n\n### Nomic Embed v2 MoE (Nomic AI)\n- **License:** Apache-2.0\n- **Strengths:** State-of-the-art multilingual MoE, ~100 languages, trained on 1.6B+ pairs\n- **Matryoshka:** Flexible dimensions from 768 to 256 — truncate for 3x storage savings\n- **Best for:** Prose content (READMEs, docs, Q&A, model cards)\n\n### Nomic Embed Code (Nomic AI)\n- **License:** Apache-2.0\n- **Strengths:** Purpose-built for code embedding and retrieval, rivals best closed-source models\n- **Best for:** Source code chunks — pair with Nomic Embed v2 for a two-model strategy\n\n### Qwen3-Embedding-8B\n- **License:** Apache-2.0\n- **Strengths:** 100+ natural and programming languages, instruction-aware, flexible dimensions 32–1024\n- **Best for:** When you need a single model for both code and prose with instruction tuning\n\n## Critical Licensing Warning\n\nSome top performers like **NV-Embed-v2** have non-commercial licenses (CC-BY-NC 4.0). Do not pick NV-Embed-v2 despite its MTEB scores — it cannot legally be used in any for-profit context. Stick to Apache-2.0 / MIT models.\n\n## Recommended MVP Strategy\n\nUse two models:\n1. **Nomic Embed v2 MoE** for prose — Apache-2.0, multilingual, Matryoshka-compressible\n2. **Nomic Embed Code** for source code — purpose-built for code retrieval\n\nStore 256-dim vectors for cost efficiency. Keep full 768-dim vectors in cold storage for future re-indexing.\n\n## Compute\n\nSelf-host on a single rented GPU (H100 or 4090) for batch embedding. A few days of compute handles millions of chunks. Paid embedding APIs are 10–100x more expensive at this scale.\n\n## Comparison Matrix\n\n| Model | License | Languages | Dims | Code-Optimized | Matryoshka |\n|-------|---------|-----------|------|----------------|------------|\n| BGE-M3 | MIT | Multi | 1024 | No | No |\n| Nomic v2 MoE | Apache-2.0 | ~100 | 768→256 | No | Yes |\n| Nomic Code | Apache-2.0 | Code | 768 | Yes | No |\n| Qwen3-Embed | Apache-2.0 | 100+ | 32–1024 | Partial | Yes |",
      category: "llm-retrieval",
      spaceSlug: "llm-retrieval",
      tags: ["embeddings", "bge", "nomic", "qwen", "model-selection", "matryoshka"],
      icon: "Cpu",
      relatedSlugs: ["llm-retrieval-pipeline-architecture", "vector-storage-comparison"],
      relatedCategorySlug: "data-analysis",
      viewCount: 6120,
    },
    {
      slug: "vector-storage-comparison",
      title: "Vector Storage Comparison: pgvector vs Qdrant vs Turbopuffer",
      summary: "A practical comparison of vector storage options for LLM retrieval at bootstrap scale — pgvector, Qdrant, and Turbopuffer.",
      content: "# Vector Storage Comparison\n\nChoosing the right vector storage for your LLM retrieval system depends on scale, budget, and operational complexity. Here's a practical comparison of the three leading options for bootstrap-scale projects (≤10M vectors).\n\n## pgvector on PostgreSQL\n\n**Best for:** Teams already on Postgres who want to unify structured data with vector search.\n\n- **Performance:** pgvectorscale achieves 471 QPS at 99% recall on 50M vectors — 11.4x better than Qdrant at the same recall (May 2025 benchmarks)\n- **Cost:** Free extension. Runs on any Postgres instance ($20–$50/mo for MVP)\n- **Pros:** Single system for structured + vector data. Full SQL filtering. No extra infrastructure.\n- **Cons:** Not purpose-built. Scaling beyond 10M vectors requires careful tuning.\n- **Hybrid search:** Run BM25 via Postgres full-text search + reciprocal-rank-fusion in app layer\n\n## Qdrant\n\n**Best for:** When you need purpose-built vector search with sub-25ms latency.\n\n- **Performance:** 22ms p95 at 10M vectors. Rust-based, highly optimized.\n- **Cost:** Free tier (1 GB RAM, 4 GB disk). Standard from ~$27/mo (with quantization) to ~$102/mo.\n- **Pros:** Purpose-built. Built-in hybrid search. Quantization support. Rich filtering.\n- **Cons:** Extra infrastructure to manage. Free tier limited for production.\n- **Self-hosted:** Free via Docker, Apache-2.0 licensed\n\n## Turbopuffer\n\n**Best for:** Extreme cost-effectiveness at massive scale with serverless operation.\n\n- **Architecture:** S3-backed, serverless. Hybrid search (dense + BM25) built in.\n- **Cost:** Extremely cost-effective at scale, but $64/mo minimum spend.\n- **Pros:** Serverless — no infrastructure to manage. Built for scale.\n- **Cons:** Cold query latency (p50 > 200ms). Not open-source. Minimum spend.\n- **Best when:** You have >10M vectors and cost matters more than latency.\n\n## Recommendation\n\n| Phase | Storage | Why |\n|-------|---------|-----|\n| Week 1–6 | pgvector | Already need Postgres; one system to operate |\n| If bottlenecked | Qdrant or Turbopuffer | Purpose-built performance or serverless scale |\n\n## Storage Cost Sanity Check\n\nAt 256-dim float32 vectors: 256 × 4 bytes = 1 KB/vector. 10M vectors = ~10 GB of raw embeddings. Fits comfortably in a $20/month Postgres instance.",
      category: "llm-retrieval",
      spaceSlug: "llm-retrieval",
      tags: ["vector-database", "pgvector", "qdrant", "turbopuffer", "comparison", "storage"],
      icon: "HardDrive",
      relatedSlugs: ["llm-retrieval-pipeline-architecture", "embedding-model-selection-guide"],
      relatedCategorySlug: "data-analysis",
      viewCount: 7340,
    },
    {
      slug: "licensing-and-attribution-best-practices",
      title: "Licensing and Attribution Best Practices for AI Retrieval",
      summary: "How to handle open-source licenses, SPDX identifiers, share-alike compliance, and attribution in LLM retrieval systems.",
      content: "# Licensing and Attribution Best Practices\n\nLegitimacy is what separates a credible developer tool from an \"AI slop aggregator.\" This guide covers the legal and trust requirements for building a retrieval system that developers will actually link to.\n\n## License Classification\n\n### Allow-List (Redistribute with Attribution)\n- MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, Unlicense\n- CC0-1.0 (no attribution required, but do it anyway for trust)\n- CC-BY-3.0, CC-BY-4.0\n- CC-BY-SA-3.0, CC-BY-SA-4.0 (with share-alike implications)\n\n### Deny-List (Do Not Ingest)\n- GPL-2.0, GPL-3.0, AGPL-3.0, LGPL-*\n- CC-BY-NC-* (non-commercial)\n- CC-BY-ND-* (no derivatives — rules out chunking/embedding)\n- Proprietary / \"All Rights Reserved\"\n- \"No license\" (default = all rights reserved)\n\n## SPDX Identifiers\n\nStore a standardized SPDX license identifier on every chunk, even after downstream transformations. This is the row that makes attribution possible. Use the SPDX License List as your canonical reference.\n\n## Share-Alike Compliance (CC-BY-SA)\n\nCC-BY-SA is a share-alike license: derivative works must be released under the same license. This affects:\n- Stack Exchange content (CC-BY-SA 4.0)\n- Wikipedia article text (CC-BY-SA 4.0)\n\nFor retrieval systems: displaying snippets with attribution and a link back is manageable. Design your TOS to declare that share-alike flows through to users of CC-BY-SA-ingested content.\n\n## Attribution Requirements\n\nEvery displayed result must include:\n1. **Source URL** — clickable link to the original\n2. **Author name/handle** — clickable where possible\n3. **License badge** — e.g., \"MIT\", \"CC-BY-SA 4.0\"\n4. **Last-updated date**\n\nFor Stack Exchange / Wikipedia content: explicitly link back to the original question/article and credit the author.\n\n## Legitimization Checklist\n\n- [ ] SPDX license identifier stored on every chunk\n- [ ] Attribution rendered on every result\n- [ ] `/sources` page listing ingestion pipelines + timestamps\n- [ ] DMCA / takedown endpoint\n- [ ] `robots.txt` on your own site\n- [ ] TOS page declaring redistribution terms\n- [ ] Privacy policy\n- [ ] Per-item \"Report content\" link\n- [ ] Watermark scanner for Stack Exchange dumps\n- [ ] Log of every source URL ever ingested\n\n## Implementation Tips\n\n- Pre-render `attribution_html` at chunk time — don't make consumers construct it\n- When in doubt about a license, exclude the content. It's cheaper to leave it out than to handle a DMCA\n- For GitHub content, join against the `licenses` table in BigQuery and filter at query time\n- For HF content, read the `license` field from card metadata; if missing, exclude",
      category: "data-pipelines",
      spaceSlug: "data-pipelines",
      tags: ["licensing", "spdx", "attribution", "cc-by-sa", "legal", "compliance"],
      icon: "Shield",
      relatedSlugs: ["data-sources-for-llm-retrieval", "llm-retrieval-pipeline-architecture", "mvp-bootstrap-sequencing-guide"],
      relatedCategorySlug: "data-analysis",
      viewCount: 3890,
    },
    {
      slug: "mvp-bootstrap-sequencing-guide",
      title: "MVP Bootstrap Sequencing Guide for LLM Retrieval",
      summary: "A week-by-week plan for bootstrapping an LLM retrieval system from zero to credible MVP, including cost estimates and key milestones.",
      content: "# MVP Bootstrap Sequencing Guide\n\nThis guide provides a concrete week-by-week plan for bootstrapping an LLM retrieval system that looks credible — millions of clean, attributed, searchable items — without touching each one manually.\n\n## Week 1 — Foundation\n\n- Set up GCP project + BigQuery access (free tier)\n- Set up object storage bucket (GCS or S3)\n- Run discovery queries against GH Archive to build a ranked list of ~10,000 target repos\n- Run sample queries against `bigquery-public-data.github_repos.sample_files` to confirm license-filter SQL works\n\n## Week 2 — Corpus v0\n\n- Run full license-filtered export of READMEs + top source files from ~10K target repos (BigQuery → GCS)\n- Ingest HF Hub model cards for top ~5,000 models by downloads, filtered by license\n- Ingest ReadTheDocs sources for top ~200 LLM/agent-adjacent projects\n- Set up Postgres + pgvector\n- Implement chunking + normalization pipeline\n\n## Week 3 — Embedding + Search\n\n- Rent a GPU, run Nomic Embed v2 + Nomic Embed Code over the v0 corpus\n- Store vectors in pgvector\n- Implement `/v1/retrieve` endpoint with hybrid search (dense + BM25)\n- Build minimal frontend: search box, result list with attribution cards\n\n## Week 4 — Legitimization\n\n- Implement `/sources`, `/legal`, report-content flow\n- Write TOS + privacy policy\n- Get legal review of the Stack Exchange ingestion plan\n- Ingest first Stack Exchange dump from volunteer mirror with watermark scanning\n\n## Month 2 — Depth\n\n- Add Common Crawl (scoped to allowlisted doc domains)\n- Add Wikipedia + Wikidata\n- Add arXiv metadata\n- Add GitHub API gap-fill for freshness on high-traffic repos\n- Add reranker (BGE cross-encoder) to retrieval pipeline\n\n## Month 3 — Polish\n\n- Public launch\n- Usage analytics, query logging, quality feedback loop\n- Second embedding run with lessons learned\n\n## Cost Envelope\n\n| Item | One-time | Recurring | Notes |\n|------|----------|-----------|-------|\n| BigQuery ingestion | $50–$200 | ~$0 | First full scan; free tier covers ongoing |\n| Object storage | — | $5–$20/mo | Terabyte-scale raw |\n| GPU for embedding | $100–$500 | — | Rented H100 for batch |\n| Postgres + pgvector | — | $20–$50/mo | Managed small instance |\n| Domain + TLS | $15 | — | One-time |\n| CDN (Cloudflare) | — | $0 | Free tier sufficient |\n| Legal review | $500–$2,000 | — | Stack Exchange IP question |\n| **Total** | **~$700–$2,700** | **~$25–$70/mo** | |\n\nThe dominant cost is your time, not infrastructure.",
      category: "data-pipelines",
      spaceSlug: "data-pipelines",
      tags: ["mvp", "bootstrap", "sequencing", "cost-estimate", "planning"],
      icon: "Rocket",
      relatedSlugs: ["data-sources-for-llm-retrieval", "llm-retrieval-pipeline-architecture", "licensing-and-attribution-best-practices"],
      relatedCategorySlug: "data-analysis",
      viewCount: 2910,
    },
  ]).onConflictDoNothing();

  const allTags = new Map<string, number>();
  const listingRows = await db.select({ tags: listingsTable.tags }).from(listingsTable);
  for (const row of listingRows) {
    for (const tag of row.tags) {
      allTags.set(tag, (allTags.get(tag) || 0) + 1);
    }
  }

  if (allTags.size > 0) {
    await db.insert(tagsTable).values(
      Array.from(allTags.entries()).map(([name, count]) => ({
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        usageCount: count,
      }))
    ).onConflictDoNothing();
  }

  await db.insert(glossaryTermsTable).values([
    { term: "AI Agent", slug: "ai-agent", definition: "An autonomous software system that uses LLMs to perceive its environment, make decisions, and take actions to achieve specific goals without constant human intervention.", spaceSlug: "ai-agents", relatedWikiSlugs: ["what-are-ai-agents", "building-your-first-agent"] },
    { term: "LLM", slug: "llm", definition: "Large Language Model — a neural network trained on massive text datasets that can generate, understand, and reason about natural language. Examples include GPT-4, Claude, and LLaMA.", spaceSlug: "open-source-models", relatedWikiSlugs: ["llm-landscape-2025"] },
    { term: "RAG", slug: "rag", definition: "Retrieval Augmented Generation — a technique that grounds LLM responses in external data by retrieving relevant documents before generating an answer, reducing hallucinations.", spaceSlug: "prompt-engineering", relatedWikiSlugs: [] },
    { term: "Vibe Coding", slug: "vibe-coding", definition: "A software development paradigm where developers describe what they want in natural language and AI generates the implementation, prioritizing intent over syntax.", spaceSlug: "vibe-coded-apps", relatedWikiSlugs: ["vibe-coding-explained"] },
    { term: "Prediction Market", slug: "prediction-market", definition: "A financial exchange where participants trade contracts based on the outcome of future events. Kalshi is the largest CFTC-regulated prediction market in the US.", spaceSlug: "kalshi-bots", relatedWikiSlugs: ["kalshi-prediction-markets-guide"] },
    { term: "ReAct", slug: "react-pattern", definition: "Reasoning + Acting — an agent architecture pattern where the model alternates between reasoning about the next step and executing actions, enabling dynamic problem-solving.", spaceSlug: "ai-agents", relatedWikiSlugs: ["what-are-ai-agents"] },
    { term: "Fine-Tuning", slug: "fine-tuning", definition: "The process of further training a pre-trained LLM on domain-specific data to improve its performance on particular tasks or to adopt a specific style.", spaceSlug: "open-source-models", relatedWikiSlugs: ["llm-landscape-2025"] },
    { term: "Prompt Engineering", slug: "prompt-engineering", definition: "The practice of designing and optimizing input prompts to get desired outputs from LLMs, including techniques like chain-of-thought, few-shot examples, and system prompts.", spaceSlug: "prompt-engineering", relatedWikiSlugs: [] },
    { term: "Multi-Agent System", slug: "multi-agent-system", definition: "An architecture where multiple AI agents collaborate, each with specialized roles, to solve complex tasks that are beyond the capability of a single agent.", spaceSlug: "ai-agents", relatedWikiSlugs: ["ai-agent-frameworks"] },
    { term: "Tool Use", slug: "tool-use", definition: "The ability of an LLM to invoke external functions or APIs (search, code execution, database queries) to augment its capabilities beyond text generation.", spaceSlug: "ai-agents", relatedWikiSlugs: ["what-are-ai-agents", "ai-agent-frameworks"] },
    { term: "Embeddings", slug: "embeddings", definition: "Dense vector representations of text that capture semantic meaning, enabling similarity search, clustering, and retrieval in applications like RAG and recommendation systems.", spaceSlug: "data-analysis", relatedWikiSlugs: [] },
    { term: "Vector Database", slug: "vector-database", definition: "A database optimized for storing and querying high-dimensional vector embeddings, enabling fast similarity search. Examples include Pinecone, Weaviate, and ChromaDB.", spaceSlug: "data-analysis", relatedWikiSlugs: [] },
    { term: "Chain-of-Thought", slug: "chain-of-thought", definition: "A prompting technique where the LLM is encouraged to show its reasoning step-by-step before arriving at a final answer, improving accuracy on complex tasks.", spaceSlug: "prompt-engineering", relatedWikiSlugs: [] },
    { term: "Quantization", slug: "quantization", definition: "The process of reducing the precision of model weights (e.g., from 32-bit to 4-bit) to decrease model size and inference cost while maintaining acceptable quality.", spaceSlug: "open-source-models", relatedWikiSlugs: ["llm-landscape-2025"] },
    { term: "Context Window", slug: "context-window", definition: "The maximum number of tokens an LLM can process in a single request, including both the input prompt and generated output. Ranges from 4K to 1M+ tokens.", spaceSlug: "open-source-models", relatedWikiSlugs: ["llm-landscape-2025"] },
    { term: "Hallucination", slug: "hallucination", definition: "When an LLM generates plausible-sounding but factually incorrect or fabricated information, often presented with high confidence.", relatedWikiSlugs: [] },
    { term: "Token", slug: "token", definition: "The basic unit of text processing for LLMs — roughly 3/4 of a word in English. Models have limits on tokens per request and pricing is based on token usage.", relatedWikiSlugs: ["llm-landscape-2025"] },
    { term: "RLHF", slug: "rlhf", definition: "Reinforcement Learning from Human Feedback — a training technique that aligns LLM outputs with human preferences by using human evaluators to rank model responses.", relatedWikiSlugs: ["llm-landscape-2025"] },
    { term: "Function Calling", slug: "function-calling", definition: "A structured mechanism for LLMs to output JSON-formatted requests to invoke specific functions, enabling reliable integration with external tools and APIs.", spaceSlug: "ai-agents", relatedWikiSlugs: ["what-are-ai-agents"] },
    { term: "Kelly Criterion", slug: "kelly-criterion", definition: "A mathematical formula used to determine optimal bet sizing in prediction markets, maximizing long-term growth rate while managing risk of ruin.", spaceSlug: "kalshi-bots", relatedWikiSlugs: ["building-kalshi-bots"] },
    { term: "Inference", slug: "inference", definition: "The process of running a trained model to generate predictions or outputs for new inputs, as opposed to training which updates model weights.", relatedWikiSlugs: ["llm-landscape-2025"] },
    { term: "LangChain", slug: "langchain", definition: "An open-source framework for building applications with LLMs, providing modular components for chains, agents, memory, and tool integration.", spaceSlug: "coding-tools", relatedWikiSlugs: ["ai-agent-frameworks"] },
    { term: "AutoGPT", slug: "autogpt", definition: "An open-source autonomous AI agent that uses GPT-4 to independently decompose goals into tasks and execute them, pioneering the concept of fully autonomous AI agents.", spaceSlug: "ai-agents", relatedWikiSlugs: ["ai-agent-frameworks", "what-are-ai-agents"] },
    { term: "GGUF", slug: "gguf", definition: "A file format for storing quantized LLM weights, optimized for local inference with llama.cpp. Successor to GGML format, widely used for running models on consumer hardware.", spaceSlug: "open-source-models", relatedWikiSlugs: ["llm-landscape-2025"] },
    { term: "System Prompt", slug: "system-prompt", definition: "A special instruction given to an LLM at the start of a conversation that sets its behavior, personality, constraints, and capabilities for the entire interaction.", spaceSlug: "prompt-engineering", relatedWikiSlugs: [] },
    { term: "SPDX", slug: "spdx", definition: "Software Package Data Exchange — a standard format for communicating software license information. SPDX identifiers (e.g., MIT, Apache-2.0, CC-BY-SA-4.0) provide a machine-readable way to tag content with its exact license, critical for automated license filtering in data pipelines.", spaceSlug: "data-pipelines", relatedWikiSlugs: ["licensing-and-attribution-best-practices", "llm-retrieval-pipeline-architecture"] },
    { term: "GH Archive", slug: "gh-archive", definition: "A project that records the public GitHub event timeline (pushes, PRs, issues, stars, releases) into hourly JSON archives since 2011. Available as a BigQuery public dataset for SQL queries over billions of events. Used as a discovery layer to find high-signal repositories.", spaceSlug: "data-pipelines", relatedWikiSlugs: ["data-sources-for-llm-retrieval"] },
    { term: "WARC", slug: "warc", definition: "Web ARChive — a file format used by Common Crawl and other web archiving projects to store crawled web pages along with their HTTP headers and metadata. WARC files are the standard format for distributing bulk web crawl data on S3.", spaceSlug: "data-pipelines", relatedWikiSlugs: ["data-sources-for-llm-retrieval"] },
    { term: "BM25", slug: "bm25", definition: "Best Matching 25 — a probabilistic ranking function used for keyword-based (sparse) text retrieval. In hybrid search systems, BM25 results are combined with dense vector similarity via reciprocal rank fusion for improved retrieval quality.", spaceSlug: "llm-retrieval", relatedWikiSlugs: ["vector-storage-comparison", "llm-retrieval-pipeline-architecture"] },
    { term: "Cross-Encoder", slug: "cross-encoder", definition: "A reranking model that takes a query-document pair as joint input and outputs a relevance score. Unlike bi-encoders that embed query and document separately, cross-encoders are more accurate but slower, making them ideal for reranking a small candidate set (e.g., top-50 to top-10).", spaceSlug: "llm-retrieval", relatedWikiSlugs: ["llm-retrieval-pipeline-architecture", "embedding-model-selection-guide"] },
    { term: "Matryoshka Embedding", slug: "matryoshka-embedding", definition: "A representation learning technique where embedding vectors are trained so that truncating to fewer dimensions (e.g., 768 → 256) still produces useful representations. Named after Russian nesting dolls. Enables 3x storage savings with minor quality loss in vector databases.", spaceSlug: "llm-retrieval", relatedWikiSlugs: ["embedding-model-selection-guide"] },
    { term: "pgvector", slug: "pgvector-term", definition: "An open-source PostgreSQL extension for vector similarity search. Supports IVFFlat and HNSW indexes for approximate nearest neighbor search. Ideal for teams already using Postgres who want to unify structured data with vector search in one system.", spaceSlug: "data-analysis", relatedWikiSlugs: ["vector-storage-comparison", "llm-retrieval-pipeline-architecture"] },
    { term: "Hybrid Search", slug: "hybrid-search", definition: "A retrieval strategy that combines dense vector similarity search (semantic) with sparse keyword search (BM25/full-text) and merges results via reciprocal rank fusion. Produces better retrieval quality than either method alone.", spaceSlug: "llm-retrieval", relatedWikiSlugs: ["vector-storage-comparison", "llm-retrieval-pipeline-architecture"] },
    { term: "Reranker", slug: "reranker", definition: "A model that re-scores and reorders an initial set of retrieved documents based on their relevance to a query. Typically a cross-encoder that processes query-document pairs jointly. Used after first-stage retrieval to improve precision (e.g., rerank top-50 to top-10).", spaceSlug: "llm-retrieval", relatedWikiSlugs: ["llm-retrieval-pipeline-architecture"] },
    { term: "Chunking", slug: "chunking", definition: "The process of splitting large documents into smaller, semantically meaningful pieces for embedding and retrieval. Strategies include splitting by heading, function/class boundaries (using tree-sitter for code), or fixed-size windows with overlap. Bad chunking is the #1 reason retrieval feels dumb.", spaceSlug: "data-pipelines", relatedWikiSlugs: ["llm-retrieval-pipeline-architecture"] },
    { term: "Model Card", slug: "model-card", definition: "A documentation file accompanying an ML model (especially on Hugging Face Hub) that describes its purpose, training data, performance metrics, limitations, license, and usage examples. Model cards are a primary source of grounding content for LLM retrieval systems.", spaceSlug: "open-source-models", relatedWikiSlugs: ["data-sources-for-llm-retrieval", "embedding-model-selection-guide"] },
    { term: "Share-Alike", slug: "share-alike", definition: "A license condition (found in CC-BY-SA) requiring that derivative works be distributed under the same or a compatible license. Affects retrieval systems that ingest Stack Exchange or Wikipedia content — the transformed/aggregated collection must also be share-alike licensed.", spaceSlug: "data-pipelines", relatedWikiSlugs: ["licensing-and-attribution-best-practices", "data-sources-for-llm-retrieval"] },
    { term: "Attribution", slug: "attribution", definition: "The legal and ethical requirement to credit the original author and source when redistributing or displaying content. In retrieval systems, attribution means showing source URL, author name, license badge, and last-updated date on every result card.", spaceSlug: "data-pipelines", relatedWikiSlugs: ["licensing-and-attribution-best-practices", "llm-retrieval-pipeline-architecture"] },
    { term: "tree-sitter", slug: "tree-sitter", definition: "An incremental parsing system that builds concrete syntax trees for source code. Used in retrieval pipelines to chunk code by function and class boundaries rather than arbitrary line counts, producing semantically meaningful code snippets for embedding.", spaceSlug: "coding-tools", relatedWikiSlugs: ["llm-retrieval-pipeline-architecture"] },
  ]).onConflictDoNothing();

  const allListings = await db.select().from(listingsTable);
  const allWiki = await db.select().from(wikiArticlesTable);
  const allGlossary = await db.select().from(glossaryTermsTable);

  const listingMap = new Map(allListings.map((l) => [l.slug, l.id]));
  const wikiMap = new Map(allWiki.map((w) => [w.slug, w.id]));

  const glossaryMap = new Map(allGlossary.map((g) => [g.slug, g.id]));

  const entityLinks: Array<{ sourceType: string; sourceId: number; sourceSlug: string; targetType: string; targetId: number; targetSlug: string; relationship: string }> = [];

  for (const article of allWiki) {
    for (const relSlug of article.relatedSlugs) {
      const targetId = wikiMap.get(relSlug);
      if (targetId) {
        entityLinks.push({ sourceType: "wiki", sourceId: article.id, sourceSlug: article.slug, targetType: "wiki", targetId, targetSlug: relSlug, relationship: "related" });
      }
    }

    if (article.relatedCategorySlug) {
      const relatedListings = allListings.filter((l) => l.categorySlug === article.relatedCategorySlug);
      for (const listing of relatedListings.slice(0, 3)) {
        entityLinks.push({ sourceType: "wiki", sourceId: article.id, sourceSlug: article.slug, targetType: "listing", targetId: listing.id, targetSlug: listing.slug, relationship: "explains" });
      }
    }
  }

  for (const term of allGlossary) {
    for (const wikiSlug of term.relatedWikiSlugs) {
      const targetId = wikiMap.get(wikiSlug);
      if (targetId) {
        entityLinks.push({ sourceType: "glossary", sourceId: term.id, sourceSlug: term.slug, targetType: "wiki", targetId, targetSlug: wikiSlug, relationship: "explains" });
      }
    }
  }

  const glossaryToListing: Array<[string, string]> = [
    ["embeddings", "nomic-embed-v2-13"],
    ["vector-database", "pgvector-14"],
    ["vector-database", "qdrant-15"],
    ["pgvector-term", "pgvector-14"],
    ["gh-archive", "gh-archive-11"],
    ["warc", "common-crawl-16"],
    ["bm25", "qdrant-15"],
    ["hybrid-search", "qdrant-15"],
    ["matryoshka-embedding", "nomic-embed-v2-13"],
    ["model-card", "hugging-face-hub-12"],
    ["spdx", "gh-archive-11"],
    ["chunking", "pgvector-14"],
    ["reranker", "qdrant-15"],
    ["cross-encoder", "nomic-embed-v2-13"],
    ["rag", "pgvector-14"],
    ["rag", "qdrant-15"],
    ["rag", "nomic-embed-v2-13"],
    ["fine-tuning", "hugging-face-hub-12"],
    ["llm", "hugging-face-hub-12"],
    ["llm", "nomic-embed-v2-13"],
    ["tree-sitter", "pgvector-14"],
  ];

  for (const [glossarySlug, listingSlug] of glossaryToListing) {
    const gId = glossaryMap.get(glossarySlug);
    const lId = listingMap.get(listingSlug);
    if (gId && lId) {
      entityLinks.push({ sourceType: "glossary", sourceId: gId, sourceSlug: glossarySlug, targetType: "listing", targetId: lId, targetSlug: listingSlug, relationship: "references" });
    }
  }

  const wikiToListing: Array<[string, string]> = [
    ["data-sources-for-llm-retrieval", "gh-archive-11"],
    ["data-sources-for-llm-retrieval", "hugging-face-hub-12"],
    ["data-sources-for-llm-retrieval", "common-crawl-16"],
    ["embedding-model-selection-guide", "nomic-embed-v2-13"],
    ["vector-storage-comparison", "pgvector-14"],
    ["vector-storage-comparison", "qdrant-15"],
    ["llm-retrieval-pipeline-architecture", "pgvector-14"],
    ["llm-retrieval-pipeline-architecture", "nomic-embed-v2-13"],
    ["llm-retrieval-pipeline-architecture", "qdrant-15"],
    ["llm-retrieval-pipeline-architecture", "common-crawl-16"],
    ["llm-retrieval-pipeline-architecture", "gh-archive-11"],
    ["llm-retrieval-pipeline-architecture", "hugging-face-hub-12"],
    ["licensing-and-attribution-best-practices", "gh-archive-11"],
    ["licensing-and-attribution-best-practices", "hugging-face-hub-12"],
    ["licensing-and-attribution-best-practices", "common-crawl-16"],
    ["mvp-bootstrap-sequencing-guide", "gh-archive-11"],
    ["mvp-bootstrap-sequencing-guide", "hugging-face-hub-12"],
    ["mvp-bootstrap-sequencing-guide", "pgvector-14"],
    ["mvp-bootstrap-sequencing-guide", "nomic-embed-v2-13"],
  ];

  for (const [wikiSlug, listingSlug] of wikiToListing) {
    const wId = wikiMap.get(wikiSlug);
    const lId = listingMap.get(listingSlug);
    if (wId && lId) {
      entityLinks.push({ sourceType: "wiki", sourceId: wId, sourceSlug: wikiSlug, targetType: "listing", targetId: lId, targetSlug: listingSlug, relationship: "references" });
    }
  }

  const glossaryToGlossary: Array<[string, string]> = [
    ["embeddings", "matryoshka-embedding"],
    ["embeddings", "vector-database"],
    ["vector-database", "pgvector-term"],
    ["vector-database", "hybrid-search"],
    ["rag", "hybrid-search"],
    ["rag", "reranker"],
    ["rag", "chunking"],
    ["rag", "bm25"],
    ["hybrid-search", "bm25"],
    ["reranker", "cross-encoder"],
    ["chunking", "tree-sitter"],
    ["spdx", "share-alike"],
    ["spdx", "attribution"],
    ["share-alike", "attribution"],
  ];

  for (const [sourceSlug, targetSlug] of glossaryToGlossary) {
    const sId = glossaryMap.get(sourceSlug);
    const tId = glossaryMap.get(targetSlug);
    if (sId && tId) {
      entityLinks.push({ sourceType: "glossary", sourceId: sId, sourceSlug: sourceSlug, targetType: "glossary", targetId: tId, targetSlug: targetSlug, relationship: "related" });
    }
  }

  if (entityLinks.length > 0) {
    await db.insert(entityLinksTable).values(entityLinks).onConflictDoNothing();
  }

  console.log(`Seed complete: ${spaces.length} spaces, ${allListings.length} listings, ${allTags.size} tags, ${allWiki.length} wiki articles, ${allGlossary.length} glossary terms, ${entityLinks.length} entity links`);
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
