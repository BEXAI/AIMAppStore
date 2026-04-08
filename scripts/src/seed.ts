import { db, pool } from "@workspace/db";
import { categoriesTable, listingsTable, tagsTable, wikiArticlesTable } from "@workspace/db";

async function seed() {
  console.log("Seeding database...");

  const existing = await db.select().from(categoriesTable).limit(1);

  if (existing.length > 0) {
    console.log("Database already seeded. Skipping.");
    await pool.end();
    return;
  }

  await db.insert(categoriesTable).values([
    { slug: "ai-agents", name: "AI Agents", description: "Autonomous AI agents that perform tasks, research, and analysis", icon: "Bot", count: 3 },
    { slug: "kalshi-bots", name: "Kalshi Bots", description: "Trading bots and prediction market agents for Kalshi", icon: "TrendingUp", count: 2 },
    { slug: "vibe-coded-apps", name: "Vibe-Coded Apps", description: "Applications built with AI-assisted vibe coding", icon: "Sparkles", count: 3 },
    { slug: "ai-assistants", name: "AI Assistants", description: "Personal and professional AI assistants and copilots", icon: "MessageSquare", count: 2 },
  ]);

  await db.insert(listingsTable).values([
    {
      title: "AutoResearcher Pro",
      slug: "autoresearcher-pro-1",
      description: "An autonomous research agent that browses the web, reads papers, and synthesizes findings into structured reports.",
      longDescription: "AutoResearcher Pro is a fully autonomous AI research agent...",
      categorySlug: "ai-agents",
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
    },
    {
      title: "Kalshi Alpha Bot",
      slug: "kalshi-alpha-bot-2",
      description: "A sophisticated prediction market trading bot for Kalshi with ML-based probability estimation, bankroll management, and automated execution.",
      longDescription: "Kalshi Alpha Bot connects to the Kalshi API and monitors hundreds of markets simultaneously...",
      categorySlug: "kalshi-bots",
      tags: ["kalshi", "trading", "prediction-markets", "python"],
      price: "149.00",
      isFree: false,
      imageUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800",
      sellerClerkId: "seed_user_2",
      sellerName: "Marcus Webb",
      starCount: 891,
      isFeatured: true,
      status: "active",
    },
    {
      title: "VibeShop — AI Storefront Builder",
      slug: "vibeshop-ai-storefront-builder-3",
      description: "Describe your store in plain English, and this vibe-coded app builds a full e-commerce storefront with payments, inventory, and SEO.",
      longDescription: "VibeShop takes a natural-language description of your ideal online store...",
      categorySlug: "vibe-coded-apps",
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
    },
    {
      title: "CodeCoach AI",
      slug: "codecoach-ai-4",
      description: "An AI pair programmer and personal coding tutor that explains concepts, reviews code, and helps debug in real-time.",
      longDescription: "CodeCoach AI sits in your IDE as an always-on pair programmer...",
      categorySlug: "ai-assistants",
      tags: ["coding", "education", "cli"],
      isFree: true,
      repoUrl: "https://github.com/example/codecoach",
      imageUrl: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800",
      sellerClerkId: "seed_user_4",
      sellerName: "Jordan Lee",
      starCount: 1203,
      isFeatured: true,
      status: "active",
    },
    {
      title: "NewsHound",
      slug: "newshound-5",
      description: "An AI agent that continuously monitors news sources, detects breaking events, and delivers real-time summaries to Slack or email.",
      categorySlug: "ai-agents",
      tags: ["news", "monitoring", "slack", "real-time"],
      price: "29.00",
      isFree: false,
      imageUrl: "https://images.unsplash.com/photo-1504711434969-e33886168d6c?w=800",
      sellerClerkId: "seed_user_5",
      sellerName: "Dana Park",
      starCount: 456,
      isFeatured: true,
      status: "active",
    },
    {
      title: "MeetMind — Meeting Intelligence",
      slug: "meetmind-meeting-intelligence-6",
      description: "AI-powered meeting assistant that joins video calls, takes notes, extracts action items, and sends follow-ups automatically.",
      categorySlug: "ai-assistants",
      tags: ["meetings", "productivity", "transcription"],
      price: "39.00",
      isFree: false,
      imageUrl: "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=800",
      sellerClerkId: "seed_user_6",
      sellerName: "Taylor Reeves",
      starCount: 789,
      isFeatured: true,
      status: "active",
    },
    {
      title: "BrowserBuddy",
      slug: "browserbuddy-7",
      description: "A chrome-extension AI agent that automates web tasks — fills forms, scrapes data, monitors pages, and runs multi-step browser workflows.",
      categorySlug: "ai-agents",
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
    },
    {
      title: "LegalDraft AI",
      slug: "legaldraft-ai-8",
      description: "Vibe-coded legal document generator: describe your agreement in plain English, get a professionally formatted contract with clauses and annotations.",
      categorySlug: "vibe-coded-apps",
      tags: ["legal", "documents", "nlp", "templates"],
      price: "89.00",
      isFree: false,
      imageUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800",
      sellerClerkId: "seed_user_8",
      sellerName: "Morgan Patel",
      starCount: 312,
      isFeatured: true,
      status: "active",
    },
    {
      title: "Kalshi Sentinel",
      slug: "kalshi-sentinel-9",
      description: "Monitors Kalshi markets for anomalous price movements and sends real-time alerts with AI-generated market analysis.",
      categorySlug: "kalshi-bots",
      tags: ["kalshi", "alerts", "market-analysis", "monitoring"],
      price: "69.00",
      isFree: false,
      imageUrl: "https://images.unsplash.com/photo-1642543492481-44e81e3914a7?w=800",
      sellerClerkId: "seed_user_9",
      sellerName: "Casey Nguyen",
      starCount: 445,
      isFeatured: false,
      status: "active",
    },
    {
      title: "VibeDash — Analytics Dashboard Builder",
      slug: "vibedash-analytics-dashboard-builder-10",
      description: "Describe the metrics you care about and this vibe-coded app creates a real-time analytics dashboard connected to your data sources.",
      categorySlug: "vibe-coded-apps",
      tags: ["analytics", "dashboard", "data-viz", "no-code"],
      isFree: true,
      repoUrl: "https://github.com/example/vibedash",
      imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800",
      sellerClerkId: "seed_user_10",
      sellerName: "Avery Thompson",
      starCount: 234,
      isFeatured: false,
      status: "active",
    },
  ]);

  await db.insert(wikiArticlesTable).values([
    {
      slug: "what-are-ai-agents",
      title: "What Are AI Agents?",
      summary: "A comprehensive overview of autonomous AI agents — what they are, how they work, and why they matter.",
      content: "# What Are AI Agents?\n\nAI agents are autonomous software systems that can perceive their environment, make decisions, and take actions to achieve specific goals...",
      category: "AI Agents",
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
      content: "# Kalshi Prediction Markets Guide\n\nKalshi is a CFTC-regulated exchange where you can trade on the outcome of events...",
      category: "Prediction Markets",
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
      content: "# Vibe Coding Explained\n\nVibe coding is a paradigm where developers describe what they want in natural language, and AI builds it...",
      category: "Development",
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
      content: "# AI Agent Frameworks Comparison\n\nChoosing the right framework for building AI agents is crucial...",
      category: "AI Agents",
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
      content: "# Building Kalshi Trading Bots\n\nThis guide walks you through building a trading bot for Kalshi...",
      category: "Prediction Markets",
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
      content: "# AI Assistants: The Complete Overview\n\nAI assistants range from simple chatbots to sophisticated copilots...",
      category: "AI Assistants",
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
      content: "# Building Your First AI Agent\n\nThis hands-on tutorial guides you through creating an AI agent...",
      category: "Tutorials",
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
      content: "# The LLM Landscape in 2025\n\nThe large language model ecosystem continues to evolve rapidly...",
      category: "AI Research",
      tags: ["llm", "gpt", "claude", "models", "2025"],
      icon: "Brain",
      relatedSlugs: ["what-are-ai-agents", "ai-assistants-overview"],
      viewCount: 18340,
    },
  ]);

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
    );
  }

  console.log(`Seed complete: 4 categories, 10 listings, ${allTags.size} tags, 8 wiki articles`);
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
