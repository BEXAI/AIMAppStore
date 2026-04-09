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
