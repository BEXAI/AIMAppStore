import { db, pool } from "@workspace/db";
import {
  wikiArticlesTable,
  glossaryTermsTable,
  listingsTable,
  spacesTable,
} from "@workspace/db";
import { eq, sql } from "drizzle-orm";

async function seedContentExpansion() {
  console.log("Content expansion seed starting...");

  const existingSpaces = await db.select().from(spacesTable).limit(1);
  if (existingSpaces.length === 0) {
    console.error("No spaces found. Run the base seed first: pnpm --filter @workspace/scripts run seed");
    await pool.end();
    process.exitCode = 1;
    return;
  }

  const newWikiArticles = [
    {
      slug: "ai-coding-assistants-compared",
      title: "AI Coding Assistants Compared: Copilot vs Cursor vs Cody",
      summary: "A detailed comparison of the leading AI coding assistants — GitHub Copilot, Cursor, and Sourcegraph Cody — covering features, pricing, model support, and IDE integration.",
      content: `## Overview

AI coding assistants have become essential tools for modern software development. They provide inline code completion, chat-based code generation, automated refactoring, and context-aware suggestions. This guide compares the three most popular options as of 2025.

## GitHub Copilot

GitHub Copilot was the first mainstream AI coding assistant, launched by GitHub and OpenAI in 2021.

### Key Features
- Inline code suggestions powered by OpenAI Codex and GPT-4
- Chat interface integrated into VS Code and JetBrains IDEs
- Copilot Workspace for multi-file task planning
- Enterprise features including code referencing and IP indemnity

### Pricing
- Individual: $10/month
- Business: $19/user/month
- Enterprise: $39/user/month

## Cursor

Cursor is a standalone AI-first IDE built on VS Code that emphasizes deep codebase understanding.

### Key Features
- Full codebase indexing with @ mentions for files, symbols, and docs
- Multi-file editing with Composer mode
- Support for multiple models (GPT-4, Claude 3.5, custom)
- Built-in terminal with AI assistance

### Pricing
- Free tier with limited completions
- Pro: $20/month with unlimited completions
- Business: $40/user/month

## Sourcegraph Cody

Cody by Sourcegraph focuses on large codebase understanding through its code graph technology.

### Key Features
- Deep code graph context from Sourcegraph indexing
- Multi-repo context awareness
- IDE extensions for VS Code and JetBrains
- Custom model selection including Claude and GPT-4

### Pricing
- Free tier available
- Pro: $9/month
- Enterprise: custom pricing

## Which Should You Choose?

- **GitHub Copilot** is best for teams already on GitHub who want seamless integration
- **Cursor** excels for individual developers who want the most powerful AI-first editing experience
- **Cody** shines for organizations with large, multi-repository codebases

## See Also

Related glossary terms: [LLM](/glossary/llm), [fine-tuning](/glossary/fine-tuning), [context window](/glossary/context-window)`,
      category: "guide",
      spaceSlug: "coding-tools",
      tags: ["copilot", "cursor", "cody", "ide", "comparison"],
      icon: "Code",
      relatedSlugs: ["building-your-first-agent", "vibe-coding-explained"],
    },
    {
      slug: "ai-code-review-tools",
      title: "AI Code Review Tools: Automating Pull Request Quality",
      summary: "How AI-powered code review tools work, the leading options available, and best practices for integrating automated review into your CI/CD pipeline.",
      content: `## What Is AI Code Review?

AI code review tools analyze pull requests and code changes using large language models to identify bugs, security vulnerabilities, performance issues, and style violations — before a human reviewer sees the code.

## How They Work

1. **Diff Analysis**: The tool receives the git diff of changed files
2. **Context Gathering**: It loads surrounding code, project configuration, and coding standards
3. **LLM Review**: A language model analyzes the changes against best practices
4. **Comment Generation**: The tool posts inline comments on the PR with specific suggestions
5. **Iteration**: Some tools can re-review after changes are made

## Leading Tools

### CodeRabbit
- Automated PR reviews with inline comments
- Learns from team preferences over time
- Supports GitHub, GitLab, and Bitbucket

### Qodo (formerly CodiumAI)
- Focuses on test generation alongside review
- Suggests test cases for changed code
- IDE integration for pre-commit review

### Amazon CodeGuru
- AWS-native code review service
- Specializes in Java and Python
- Detects security vulnerabilities and performance anti-patterns

### Sourcery
- Python-focused code quality tool
- Suggests refactoring improvements
- Enforces coding standards automatically

## Best Practices

- **Don't replace human review entirely** — use AI as a first pass
- **Configure rules for your codebase** — generic rules create noise
- **Review the AI's suggestions** — false positives erode trust
- **Track metrics** — measure time-to-merge and defect rates before and after adoption

## See Also

Related terms: [AI agent](/glossary/ai-agent), [function calling](/glossary/function-calling), [tool use](/glossary/tool-use)`,
      category: "guide",
      spaceSlug: "coding-tools",
      tags: ["code-review", "ci-cd", "pull-requests", "automation"],
      icon: "GitPullRequest",
      relatedSlugs: ["ai-coding-assistants-compared", "ai-test-generation"],
    },
    {
      slug: "ai-test-generation",
      title: "AI Test Generation: Automated Testing with LLMs",
      summary: "How AI test generation works, tools that automatically write unit and integration tests, and strategies for maintaining test quality with LLM assistance.",
      content: `## The Testing Problem

Most software projects have inadequate test coverage. Writing tests is time-consuming, often repetitive, and frequently deprioritized. AI test generation aims to solve this by automatically creating tests from existing code.

## How AI Test Generation Works

### Static Analysis Approach
1. Parse the source code's AST (abstract syntax tree)
2. Identify functions, methods, and their signatures
3. Generate test cases covering different input combinations
4. Validate generated tests actually compile and run

### LLM-Based Approach
1. Feed the source code to a language model
2. The model generates test cases based on its understanding of the code's intent
3. Tests are validated by running them against the actual code
4. Failed tests are iteratively refined

## Leading Tools

### Qodo TestGPT
- Generates meaningful test suites from code analysis
- Covers edge cases and boundary conditions
- Supports Python, JavaScript, TypeScript, Java

### Diffblue Cover
- Java-focused automated unit test generation
- Integrates with CI/CD pipelines
- Maintains tests as code changes

### CodiumAI
- IDE-integrated test suggestion
- Generates tests alongside code review
- Supports multiple languages

## Strategies for Quality

- **Always review generated tests** — AI can write tests that pass but don't test meaningful behavior
- **Use mutation testing** to validate test effectiveness
- **Focus AI tests on boilerplate** — let humans write tests for complex business logic
- **Maintain a test style guide** so AI-generated tests match your conventions

## See Also

Related terms: [AI agent](/glossary/ai-agent), [LLM](/glossary/llm), [function calling](/glossary/function-calling)`,
      category: "guide",
      spaceSlug: "coding-tools",
      tags: ["testing", "automation", "unit-tests", "ci-cd"],
      icon: "TestTube",
      relatedSlugs: ["ai-code-review-tools", "ai-coding-assistants-compared"],
    },
    {
      slug: "ai-content-writing-tools",
      title: "AI Content Writing Tools: From Blog Posts to Marketing Copy",
      summary: "A comprehensive guide to AI writing tools that generate blog posts, marketing copy, social media content, and long-form articles — how they work, top options, and best practices.",
      content: `## The AI Writing Revolution

AI writing tools use large language models to generate human-quality text for a wide range of content types. In 2025, these tools have moved beyond simple text generation to become full content production platforms with SEO optimization, brand voice customization, and multi-channel publishing.

## How AI Writing Tools Work

1. **Input**: The user provides a topic, keywords, tone, target audience, and content brief
2. **Generation**: An LLM produces a draft based on the input and its training data
3. **Optimization**: The tool applies SEO best practices, readability scoring, and brand voice adjustments
4. **Editing**: The user refines the draft with AI-assisted editing tools
5. **Publishing**: Some tools publish directly to CMS platforms

## Top AI Writing Tools

### Jasper
- Enterprise-grade AI content platform
- Brand voice and style guide enforcement
- Marketing campaign workflows
- Integrations with Google Docs, Notion, and WordPress

### Copy.ai
- Focuses on marketing and sales copy
- Workflow automation for content pipelines
- Team collaboration features

### Writer
- Enterprise AI writing platform
- Custom language model training on company data
- Compliance and brand governance
- API for integration into existing workflows

### Writesonic
- Blog and article generation
- SEO optimization built-in
- AI image generation included
- Supports 25+ languages

## Content Types

- **Blog posts and articles** — long-form educational content
- **Social media posts** — platform-specific short-form content
- **Email campaigns** — subject lines, body copy, and CTAs
- **Product descriptions** — e-commerce copy at scale
- **Ad copy** — headlines, descriptions, and variations for A/B testing

## Best Practices

- **Always fact-check AI-generated content** — LLMs can hallucinate statistics and citations
- **Edit for your brand voice** — raw AI output sounds generic
- **Use AI for first drafts, not final versions** — human editing is still essential
- **Maintain a content brief** to give the AI clear direction

## See Also

Related terms: [LLM](/glossary/llm), [hallucination](/glossary/hallucination), [system prompt](/glossary/system-prompt)`,
      category: "guide",
      spaceSlug: "content-creation",
      tags: ["writing", "marketing", "blog", "copywriting", "seo"],
      icon: "PenTool",
      relatedSlugs: ["ai-video-generation", "ai-image-generation-tools"],
    },
    {
      slug: "ai-video-generation",
      title: "AI Video Generation: From Text to Video in Minutes",
      summary: "How AI video generation works — from text-to-video models like Sora and Runway to automated video editing tools — covering capabilities, limitations, and practical use cases.",
      content: `## What Is AI Video Generation?

AI video generation uses deep learning models to create video content from text descriptions, images, or existing footage. In 2025, the technology has advanced from short clips to multi-minute videos with consistent characters, coherent narratives, and professional production quality.

## Types of AI Video Generation

### Text-to-Video
Generate video from a text prompt describing the desired scene, characters, and action.

**Key models:**
- **OpenAI Sora** — generates up to 60-second videos with realistic motion and physics
- **Runway Gen-3 Alpha** — creative video generation with style control
- **Pika Labs** — focused on short-form social media video content
- **Stability AI Stable Video** — open-weight video generation model

### Image-to-Video
Animate still images into short video clips with natural motion.

### Video-to-Video
Transform existing footage by changing style, adding effects, or modifying elements while preserving structure.

## Practical Use Cases

- **Marketing videos** — product demos, explainers, social media ads
- **Education** — animated explainers, lecture visualizations
- **Prototyping** — rapid visualization of concepts before full production
- **Social media** — short-form content for TikTok, Instagram Reels, YouTube Shorts

## Current Limitations

- **Consistency** — maintaining character and scene consistency across cuts
- **Duration** — most models max out at 10-60 seconds per generation
- **Fine control** — precise movements and timing are difficult to specify
- **Cost** — high-quality generation requires significant compute

## See Also

Related terms: [inference](/glossary/inference), [fine-tuning](/glossary/fine-tuning)`,
      category: "guide",
      spaceSlug: "content-creation",
      tags: ["video", "generation", "sora", "runway", "text-to-video"],
      icon: "Video",
      relatedSlugs: ["ai-content-writing-tools", "ai-image-generation-tools"],
    },
    {
      slug: "ai-image-generation-tools",
      title: "AI Image Generation: DALL-E, Midjourney, and Stable Diffusion",
      summary: "Comparing the leading AI image generation tools — DALL-E 3, Midjourney, Stable Diffusion, and Flux — their strengths, pricing, and best use cases for different creative workflows.",
      content: `## The State of AI Image Generation

AI image generation has become a mature tool for designers, marketers, and content creators. The major platforms — DALL-E 3, Midjourney, Stable Diffusion, and Flux — each have distinct strengths and tradeoffs.

## Platform Comparison

### DALL-E 3 (OpenAI)
- Integrated into ChatGPT and the OpenAI API
- Excels at following detailed text prompts accurately
- Built-in content policy and safety filters
- Pricing: included with ChatGPT Plus ($20/month) or per-image via API

### Midjourney
- Highest aesthetic quality for artistic and photorealistic images
- Discord-based interface (web UI in beta)
- Strong community and prompt-sharing ecosystem
- Pricing: $10-60/month depending on generation speed and limits

### Stable Diffusion (Stability AI)
- Open-source, can run locally on consumer GPUs
- Highly customizable via fine-tuning and LoRA adapters
- Large ecosystem of community models and extensions
- Pricing: free (self-hosted) or via API services

### Flux (Black Forest Labs)
- State-of-the-art open-weight model with high prompt adherence
- Excellent at text rendering within images
- Multiple sizes: Flux.1 [schnell], [dev], and [pro]
- Pricing: free (self-hosted) or via API

## Use Cases

- **Marketing materials** — social media graphics, ad creatives, hero images
- **Product mockups** — visualize products before manufacturing
- **Content illustration** — blog post images, article headers
- **Design exploration** — rapid concept iteration for creative direction
- **UI/UX design** — placeholder images and design system assets

## Best Practices

- **Write detailed prompts** — more detail usually means better results
- **Use negative prompts** (where supported) to exclude unwanted elements
- **Generate multiple variations** and select the best
- **Consider ethical implications** — avoid generating deceptive or harmful content
- **Check licensing** — understand commercial use rights for each platform

## See Also

Related terms: [inference](/glossary/inference), [fine-tuning](/glossary/fine-tuning), [embeddings](/glossary/embeddings)`,
      category: "guide",
      spaceSlug: "content-creation",
      tags: ["image-generation", "dall-e", "midjourney", "stable-diffusion", "flux"],
      icon: "Image",
      relatedSlugs: ["ai-video-generation", "ai-content-writing-tools"],
    },
    {
      slug: "natural-language-to-sql",
      title: "Natural Language to SQL: Querying Databases with AI",
      summary: "How NL-to-SQL systems convert plain English questions into SQL queries, the leading tools available, and techniques for accurate and safe query generation.",
      content: `## What Is NL-to-SQL?

Natural Language to SQL (NL-to-SQL) systems allow users to ask questions about their data in plain English and receive accurate SQL queries in response. Instead of writing \`SELECT COUNT(*) FROM orders WHERE status = 'completed' AND created_at > '2025-01-01'\`, a user can ask "How many orders were completed this year?"

## How It Works

1. **Schema Understanding**: The system learns the database schema — tables, columns, relationships, and data types
2. **Query Interpretation**: An LLM interprets the natural language question in the context of the schema
3. **SQL Generation**: The model generates a syntactically correct SQL query
4. **Validation**: The query is validated against the schema and optionally executed in a sandbox
5. **Result Presentation**: Results are formatted into tables, charts, or natural language summaries

## Leading Tools

### Vanna.ai
- Open-source NL-to-SQL with RAG-based accuracy improvement
- Learns from your specific database and query patterns
- Supports PostgreSQL, MySQL, BigQuery, Snowflake

### DuckDB + LLM
- Local-first approach using DuckDB for query execution
- Works with CSV, Parquet, and JSON files directly
- No cloud dependency

### Dataherald
- Enterprise NL-to-SQL with fine-tuned accuracy
- Multi-database support
- API-first design for embedding in applications

## Accuracy Challenges

- **Ambiguous questions** — "revenue" could mean different things in different contexts
- **Complex joins** — multi-table queries are harder to generate correctly
- **Aggregation logic** — GROUP BY, HAVING, and window functions are error-prone
- **Domain-specific terms** — industry jargon needs to be mapped to column names

## Best Practices

- **Always review generated SQL before executing** against production databases
- **Provide schema context** including column descriptions and sample values
- **Use read-only database connections** to prevent accidental writes
- **Build a verified query library** to improve accuracy over time

## See Also

Related terms: [RAG](/glossary/rag), [LLM](/glossary/llm), [vector database](/glossary/vector-database)`,
      category: "guide",
      spaceSlug: "data-analysis",
      tags: ["sql", "natural-language", "databases", "querying"],
      icon: "Database",
      relatedSlugs: ["ai-data-visualization", "automated-data-pipelines"],
    },
    {
      slug: "ai-data-visualization",
      title: "AI-Powered Data Visualization: Automated Charts and Dashboards",
      summary: "How AI transforms raw data into meaningful visualizations — automated chart selection, narrative generation, and interactive dashboard creation tools.",
      content: `## Beyond Manual Charting

Traditional data visualization requires analysts to choose chart types, configure axes, select colors, and write labels manually. AI-powered visualization tools automate these decisions, generating appropriate charts from data and even explaining what the data shows.

## How AI Visualization Works

1. **Data Profiling**: The system analyzes column types, distributions, and relationships
2. **Chart Recommendation**: AI selects the most appropriate visualization type
3. **Auto-Configuration**: Axes, labels, colors, and legends are configured automatically
4. **Narrative Generation**: Natural language descriptions explain key insights
5. **Interactive Refinement**: Users can adjust the visualization through natural language commands

## Key Tools

### Julius AI
- Upload CSV/Excel and get instant visualizations
- Natural language Q&A over your data
- Supports Python code generation for custom analysis

### Tableau AI
- AI-powered "Ask Data" feature for natural language queries
- Automated insight detection and anomaly highlighting
- Enterprise-grade dashboard platform

### Observable
- JavaScript-based reactive data visualization
- AI-assisted chart creation
- Community notebook sharing

### ChatGPT Code Interpreter
- Upload data and request visualizations in conversation
- Generates Python matplotlib/seaborn charts
- Iterative refinement through chat

## Best Practices

- **Know your audience** — executives want different charts than analysts
- **Choose the right chart type** — bar charts for comparison, line charts for trends, scatter plots for correlation
- **Avoid chart junk** — 3D effects, excessive colors, and decorations obscure the data
- **Include context** — titles, annotations, and baselines help readers interpret the data

## See Also

Related terms: [embeddings](/glossary/embeddings), [LLM](/glossary/llm)`,
      category: "guide",
      spaceSlug: "data-analysis",
      tags: ["visualization", "charts", "dashboards", "analytics"],
      icon: "BarChart3",
      relatedSlugs: ["natural-language-to-sql", "automated-data-pipelines"],
    },
    {
      slug: "automated-data-pipelines",
      title: "Automated Data Pipelines with AI: ETL, ELT, and Beyond",
      summary: "How AI is transforming data pipeline development — from AI-generated ETL code to self-healing pipelines and intelligent data quality monitoring.",
      content: `## The Data Pipeline Challenge

Data pipelines — the systems that extract, transform, and load (ETL) data between systems — are notoriously fragile. They break when source schemas change, when data volumes spike, and when edge cases appear. AI is helping solve these problems.

## AI in Data Pipelines

### AI-Generated Transformations
Instead of writing SQL or Python transformation code manually, describe what you want in natural language:
- "Join the orders and customers tables, calculate total revenue per customer segment, and load into the analytics warehouse"
- The AI generates the transformation code, including error handling

### Self-Healing Pipelines
AI monitors pipeline health and automatically:
- Detects schema changes in source systems
- Adapts transformation logic to accommodate changes
- Alerts on data quality anomalies
- Suggests fixes for failing jobs

### Intelligent Data Quality
AI-powered data quality tools learn normal data patterns and flag anomalies:
- Statistical distribution shifts
- Missing data patterns
- Referential integrity violations
- Format and type inconsistencies

## Key Tools

### Fivetran
- Managed ELT with 300+ connectors
- AI-powered schema drift handling
- Automatic pipeline maintenance

### dbt + AI
- SQL-based transformation with AI-assisted development
- Copilot for generating dbt models
- Automated documentation and testing

### Airbyte
- Open-source ELT platform
- 300+ connectors
- AI-assisted connector development

## Best Practices

- **Start with ELT over ETL** — load raw data first, transform later
- **Version control your transformations** — treat pipeline code like application code
- **Monitor data quality continuously** — don't wait for downstream errors
- **Test with production-like data** — synthetic data misses real-world edge cases

## See Also

Related terms: [RAG](/glossary/rag), [vector database](/glossary/vector-database), [embeddings](/glossary/embeddings)`,
      category: "guide",
      spaceSlug: "data-analysis",
      tags: ["etl", "data-pipelines", "automation", "data-quality"],
      icon: "Workflow",
      relatedSlugs: ["natural-language-to-sql", "ai-data-visualization"],
    },
    {
      slug: "ai-contract-generation",
      title: "AI Contract Generation: Automating Legal Document Creation",
      summary: "How AI contract generation tools work, the leading platforms available, and considerations for using AI-generated legal documents safely and effectively.",
      content: `## What Is AI Contract Generation?

AI contract generation uses large language models to draft legal documents — contracts, NDAs, terms of service, privacy policies, and employment agreements — from natural language descriptions or templates. The technology aims to make legal document creation faster and more accessible.

## How It Works

1. **Input**: The user describes the agreement type, parties, key terms, and special conditions
2. **Template Selection**: The system selects an appropriate legal template or structure
3. **Clause Generation**: An LLM generates clause language based on the input and legal precedent in its training data
4. **Review Highlighting**: Key terms, obligations, and potential issues are highlighted for human review
5. **Iteration**: The user can modify specific clauses through natural language instructions

## Leading Platforms

### Harvey AI
- Enterprise legal AI platform
- Used by major law firms including Allen & Overy
- Contract drafting, review, and analysis
- Fine-tuned on legal corpora

### Ironclad
- Contract lifecycle management with AI
- Automated contract generation from templates
- Negotiation assistance and redlining
- Enterprise workflow integration

### Spellbook (Rally)
- AI contract drafting assistant
- Integrated into Microsoft Word
- Suggests clauses and identifies risks
- Trained on legal agreements

### LawGeex
- AI-powered contract review
- Automated compliance checking
- Risk identification and scoring
- Benchmark against industry standards

## Important Considerations

- **AI-generated contracts are not legal advice** — always have a licensed attorney review important agreements
- **Jurisdiction matters** — legal requirements vary by state and country
- **Training data limitations** — models may not reflect recent legal changes
- **Confidentiality** — be cautious about uploading sensitive documents to cloud-based AI tools

## See Also

Related terms: [LLM](/glossary/llm), [hallucination](/glossary/hallucination), [system prompt](/glossary/system-prompt)`,
      category: "guide",
      spaceSlug: "legal-ai",
      tags: ["contracts", "legal", "document-generation", "compliance"],
      icon: "FileText",
      relatedSlugs: ["ai-legal-research", "ai-compliance-tools"],
    },
    {
      slug: "ai-legal-research",
      title: "AI Legal Research: Finding Case Law and Statutes with LLMs",
      summary: "How AI is transforming legal research — from natural language case law search to automated brief drafting and citation verification.",
      content: `## Traditional vs AI Legal Research

Traditional legal research involves manually searching through databases like Westlaw and LexisNexis using Boolean queries and citation tracking. AI legal research tools allow attorneys to describe what they're looking for in plain language and receive relevant cases, statutes, and analysis.

## How AI Legal Research Works

1. **Natural Language Query**: The attorney describes the legal question in plain English
2. **Semantic Search**: The system searches across case law, statutes, and secondary sources using embeddings
3. **Relevance Ranking**: Results are ranked by relevance to the specific legal question
4. **Analysis Generation**: The AI provides summaries, distinguishes cases, and identifies key holdings
5. **Citation Verification**: The system checks that cited cases haven't been overruled

## Leading Platforms

### CoCounsel (Thomson Reuters)
- AI legal research assistant
- Integrated with Westlaw
- Document review and summarization
- Deposition preparation assistance

### Lexis+ AI
- Natural language legal research
- Hallucination-resistant with linked citations
- Brief analysis and argument building

### Casetext
- AI-powered legal research platform
- Parallel search across jurisdictions
- Brief drafting assistance

### vLex
- Global legal research with AI
- Coverage across 130+ jurisdictions
- Automated legal analysis

## Key Challenges

- **Hallucinated citations** — LLMs can generate plausible but non-existent case citations
- **Recency** — models may not include the latest decisions
- **Jurisdictional nuance** — legal principles vary significantly across jurisdictions
- **Confidentiality** — client information must be protected

## Best Practices

- **Always verify citations** — never submit AI-generated citations without checking
- **Cross-reference multiple sources** — don't rely solely on AI analysis
- **Understand the model's training cutoff** — recent developments may not be covered
- **Maintain client confidentiality** — anonymize queries when using cloud-based tools

## See Also

Related terms: [RAG](/glossary/rag), [embeddings](/glossary/embeddings), [hallucination](/glossary/hallucination)`,
      category: "guide",
      spaceSlug: "legal-ai",
      tags: ["legal-research", "case-law", "litigation", "citations"],
      icon: "Search",
      relatedSlugs: ["ai-contract-generation", "ai-compliance-tools"],
    },
    {
      slug: "ai-compliance-tools",
      title: "AI Compliance and Regulatory Analysis Tools",
      summary: "How AI tools help organizations navigate regulatory compliance — from automated policy checking to regulatory change monitoring and risk assessment.",
      content: `## The Compliance Challenge

Organizations face an ever-growing web of regulations — GDPR, CCPA, SOX, HIPAA, PCI-DSS, and hundreds of industry-specific rules. AI compliance tools help organizations understand, implement, and monitor regulatory requirements at scale.

## How AI Compliance Tools Work

### Regulatory Monitoring
AI systems continuously scan regulatory sources for new rules, amendments, and guidance that affect the organization.

### Gap Analysis
The tools compare current policies and procedures against regulatory requirements to identify gaps and non-compliance risks.

### Policy Generation
AI generates compliant policies, procedures, and documentation based on regulatory requirements and organizational context.

### Continuous Monitoring
Automated systems monitor business processes and transactions for compliance violations in real-time.

## Leading Platforms

### Ascent
- AI-powered regulatory knowledge platform
- Maps regulations to business obligations
- Automated regulatory change management

### Compliance.ai
- Regulatory change management
- Automated impact assessment
- Integration with GRC platforms

### Clausematch
- AI-powered policy management
- Regulatory mapping and gap analysis
- Automated policy drafting and updates

## Key Use Cases

- **Financial services** — SEC, FINRA, and banking regulations
- **Healthcare** — HIPAA compliance monitoring
- **Data privacy** — GDPR, CCPA, and global privacy laws
- **Cybersecurity** — NIST, SOC 2, and ISO 27001 compliance

## See Also

Related terms: [AI agent](/glossary/ai-agent), [LLM](/glossary/llm)`,
      category: "guide",
      spaceSlug: "legal-ai",
      tags: ["compliance", "regulation", "risk", "governance"],
      icon: "Shield",
      relatedSlugs: ["ai-contract-generation", "ai-legal-research"],
    },
    {
      slug: "open-source-llm-landscape",
      title: "The Open Source LLM Landscape: LLaMA, Mistral, Phi, and Beyond",
      summary: "A comprehensive overview of the open-source LLM ecosystem — model families, capabilities, licensing, and how to choose the right model for your use case.",
      content: `## Why Open Source LLMs Matter

Open-source large language models have democratized access to powerful AI. Organizations can run these models on their own infrastructure, fine-tune them for specific tasks, and avoid vendor lock-in. As of 2025, open models rival commercial APIs for many use cases.

## Major Model Families

### Meta LLaMA 3
- Sizes: 8B, 70B, 405B parameters
- License: Meta Community License (permissive for most commercial use)
- Strengths: strong reasoning, coding, and multilingual capabilities
- Best for: general-purpose applications, fine-tuning base

### Mistral
- Key models: Mistral 7B, Mixtral 8x7B (MoE), Mistral Large
- License: Apache 2.0 (community models)
- Strengths: excellent performance-per-parameter, fast inference
- Best for: cost-efficient deployment, edge computing

### Microsoft Phi
- Sizes: Phi-3-mini (3.8B), Phi-3-small (7B), Phi-3-medium (14B)
- License: MIT
- Strengths: remarkable capability at small sizes, excellent for mobile/edge
- Best for: resource-constrained environments, on-device inference

### Google Gemma
- Sizes: 2B, 7B, 27B parameters
- License: Gemma Terms of Use (permissive)
- Strengths: strong instruction following, good for fine-tuning
- Best for: Google Cloud integration, research

### Qwen (Alibaba)
- Sizes: 0.5B to 72B parameters
- License: Apache 2.0 / Qwen License
- Strengths: strong multilingual (especially CJK), coding, and math
- Best for: multilingual applications, coding assistants

## How to Choose

| Factor | Recommendation |
|--------|---------------|
| Budget-constrained | Mistral 7B or Phi-3-mini |
| General purpose | LLaMA 3 70B |
| Multilingual | Qwen 72B |
| Edge/mobile | Phi-3-mini (3.8B) |
| Maximum capability | LLaMA 3 405B |

## See Also

Related terms: [LLM](/glossary/llm), [fine-tuning](/glossary/fine-tuning), [quantization](/glossary/quantization), [GGUF](/glossary/gguf)`,
      category: "guide",
      spaceSlug: "open-source-models",
      tags: ["llama", "mistral", "phi", "open-source", "comparison"],
      icon: "GitBranch",
      relatedSlugs: ["llm-landscape-2025", "running-llms-locally", "llm-fine-tuning-guide"],
    },
    {
      slug: "running-llms-locally",
      title: "Running LLMs Locally: A Practical Guide",
      summary: "How to run open-source language models on your own hardware — covering Ollama, llama.cpp, vLLM, and hardware requirements for different model sizes.",
      content: `## Why Run LLMs Locally?

Running LLMs locally offers privacy (data never leaves your machine), no per-token costs, no rate limits, and the ability to fine-tune models for specific tasks. With efficient quantization and inference engines, many powerful models now run on consumer hardware.

## Inference Engines

### Ollama
- **Best for**: Getting started quickly
- One-command model download and serving
- REST API compatible with OpenAI format
- Supports Mac, Linux, and Windows
- Built on llama.cpp

### llama.cpp
- **Best for**: Maximum performance and customization
- C/C++ inference engine, highly optimized
- GGUF format for quantized models
- GPU acceleration via CUDA, Metal, and Vulkan
- Community-maintained with active development

### vLLM
- **Best for**: Production serving with high throughput
- PagedAttention for efficient memory management
- Continuous batching for concurrent requests
- OpenAI-compatible API server
- Optimized for multi-GPU setups

### Text Generation Inference (TGI)
- **Best for**: Hugging Face model serving
- Built by Hugging Face for production deployment
- Optimized for transformer models
- Docker-based deployment

## Hardware Requirements

| Model Size | Quantization | VRAM Required | Example GPU |
|-----------|-------------|---------------|-------------|
| 7B | Q4_K_M | 4-6 GB | RTX 3060 |
| 13B | Q4_K_M | 8-10 GB | RTX 3080 |
| 34B | Q4_K_M | 20-24 GB | RTX 4090 |
| 70B | Q4_K_M | 40-48 GB | 2x RTX 4090 |

## Getting Started with Ollama

\`\`\`bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Run a model
ollama run llama3:8b

# Serve via API
ollama serve
curl http://localhost:11434/api/generate -d '{"model": "llama3:8b", "prompt": "Hello!"}'
\`\`\`

## See Also

Related terms: [LLM](/glossary/llm), [quantization](/glossary/quantization), [GGUF](/glossary/gguf), [inference](/glossary/inference)`,
      category: "tutorial",
      spaceSlug: "open-source-models",
      tags: ["local", "ollama", "llama-cpp", "vllm", "hardware"],
      icon: "Server",
      relatedSlugs: ["open-source-llm-landscape", "llm-fine-tuning-guide"],
    },
    {
      slug: "llm-fine-tuning-guide",
      title: "Fine-Tuning LLMs: LoRA, QLoRA, and Full Fine-Tuning Explained",
      summary: "A practical guide to fine-tuning large language models — when to fine-tune, how LoRA and QLoRA work, dataset preparation, and common pitfalls to avoid.",
      content: `## When to Fine-Tune

Fine-tuning adapts a pre-trained LLM to perform better on specific tasks. Consider fine-tuning when:

- **Prompting isn't enough** — the model doesn't produce the desired output format or quality
- **Domain expertise is needed** — medical, legal, or technical domains with specialized vocabulary
- **Consistent style is required** — brand voice, specific writing styles, or standardized outputs
- **Latency matters** — a smaller fine-tuned model can outperform a larger prompted model

## Fine-Tuning Methods

### Full Fine-Tuning
Updates all model parameters. Produces the best results but requires:
- Significant GPU memory (often multiple A100s)
- Large, high-quality datasets
- Risk of catastrophic forgetting

### LoRA (Low-Rank Adaptation)
Adds small trainable adapter layers while freezing the base model:
- 10-100x fewer trainable parameters
- Can be trained on a single GPU
- Adapters can be swapped at inference time
- Minimal quality loss compared to full fine-tuning

### QLoRA (Quantized LoRA)
Combines 4-bit quantization with LoRA:
- Further reduces memory requirements
- Enables fine-tuning 70B models on a single 48GB GPU
- Slight quality reduction compared to full-precision LoRA

## Dataset Preparation

1. **Collect examples** — 1,000-10,000 high-quality input/output pairs
2. **Format consistently** — use standard formats (Alpaca, ShareGPT, or custom)
3. **Deduplicate** — remove near-duplicate examples
4. **Quality filter** — remove low-quality, incorrect, or contradictory examples
5. **Split** — 90% training, 10% validation

## Common Pitfalls

- **Too few examples** — aim for at least 1,000 high-quality examples
- **Poor data quality** — garbage in, garbage out applies strongly
- **Overfitting** — monitor validation loss and use early stopping
- **Wrong base model** — start with the best base model for your task

## Tools

- **Hugging Face TRL** — training library with SFT, DPO, and RLHF support
- **Axolotl** — configuration-driven fine-tuning framework
- **Unsloth** — 2x faster fine-tuning with 50% less memory
- **LLaMA Factory** — web UI for fine-tuning with 100+ model support

## See Also

Related terms: [fine-tuning](/glossary/fine-tuning), [LLM](/glossary/llm), [RLHF](/glossary/rlhf), [quantization](/glossary/quantization)`,
      category: "tutorial",
      spaceSlug: "open-source-models",
      tags: ["fine-tuning", "lora", "qlora", "training", "datasets"],
      icon: "Wrench",
      relatedSlugs: ["open-source-llm-landscape", "running-llms-locally"],
    },
    {
      slug: "prompt-engineering-fundamentals",
      title: "Prompt Engineering Fundamentals: A Complete Guide",
      summary: "The essential techniques of prompt engineering — from zero-shot and few-shot prompting to chain-of-thought, role prompting, and structured output formatting.",
      content: `## What Is Prompt Engineering?

Prompt engineering is the practice of designing inputs (prompts) to language models that reliably produce desired outputs. It's the primary way to control LLM behavior without modifying the model itself.

## Core Techniques

### Zero-Shot Prompting
Asking the model to perform a task without providing examples:
\`\`\`
Classify the following review as positive, negative, or neutral:
"The product arrived on time but the quality was disappointing."
\`\`\`

### Few-Shot Prompting
Providing examples of desired input/output pairs:
\`\`\`
Review: "Absolutely love it!" → Positive
Review: "Terrible experience, never again." → Negative
Review: "The product arrived on time but the quality was disappointing." → ?
\`\`\`

### Chain-of-Thought (CoT)
Instructing the model to show its reasoning step by step:
\`\`\`
Solve this step by step:
If a train travels at 60 mph for 2.5 hours, then at 80 mph for 1.5 hours, what is the total distance?
\`\`\`

### Role Prompting
Assigning a specific role or persona to the model:
\`\`\`
You are a senior Python developer with 15 years of experience. Review this code for performance issues and security vulnerabilities.
\`\`\`

### Structured Output
Requesting specific output formats:
\`\`\`
Analyze this data and return your findings as JSON with the following structure:
{ "summary": string, "key_findings": string[], "confidence": number }
\`\`\`

## Advanced Techniques

- **Self-consistency** — generate multiple answers and take the majority vote
- **Tree-of-thought** — explore multiple reasoning paths before selecting the best
- **ReAct** — interleave reasoning and action steps for tool-using agents
- **Retrieval-augmented generation (RAG)** — ground responses in retrieved documents

## See Also

Related terms: [prompt engineering](/glossary/prompt-engineering), [chain-of-thought](/glossary/chain-of-thought), [system prompt](/glossary/system-prompt), [RAG](/glossary/rag)`,
      category: "tutorial",
      spaceSlug: "prompt-engineering",
      tags: ["prompts", "techniques", "zero-shot", "few-shot", "chain-of-thought"],
      icon: "Terminal",
      relatedSlugs: ["advanced-prompt-patterns", "prompt-evaluation-frameworks"],
    },
    {
      slug: "advanced-prompt-patterns",
      title: "Advanced Prompt Patterns: ReAct, Tree-of-Thought, and Self-Ask",
      summary: "Deep dive into advanced prompting strategies — ReAct for tool-using agents, Tree-of-Thought for complex reasoning, and Self-Ask for multi-hop question answering.",
      content: `## Beyond Basic Prompting

While zero-shot and few-shot prompting handle many tasks, complex problems require more sophisticated prompt patterns. These patterns structure the model's reasoning process to improve accuracy, reduce hallucination, and enable tool use.

## ReAct (Reasoning + Acting)

ReAct interleaves reasoning traces with action steps, allowing models to use tools while thinking:

\`\`\`
Question: What is the population of the capital of France?

Thought: I need to find the capital of France, then look up its population.
Action: Search("capital of France")
Observation: Paris is the capital of France.
Thought: Now I need to find the population of Paris.
Action: Search("population of Paris 2025")
Observation: The population of Paris is approximately 2.1 million (city proper).
Thought: I now have the answer.
Answer: The population of Paris, the capital of France, is approximately 2.1 million (city proper).
\`\`\`

## Tree-of-Thought (ToT)

Tree-of-Thought explores multiple reasoning paths simultaneously, evaluating each before committing:

1. Generate multiple initial approaches to the problem
2. Evaluate each approach for feasibility
3. Expand the most promising branches
4. Continue until a solution is found
5. Select the best path

## Self-Ask

Self-Ask breaks complex questions into sub-questions that are answered individually:

\`\`\`
Question: Did the director of Jaws also direct a movie about dinosaurs?
Sub-question: Who directed Jaws?
Answer: Steven Spielberg directed Jaws.
Sub-question: Did Steven Spielberg direct a movie about dinosaurs?
Answer: Yes, Steven Spielberg directed Jurassic Park (1993).
Final answer: Yes, Steven Spielberg directed both Jaws and Jurassic Park.
\`\`\`

## When to Use Each Pattern

| Pattern | Best For |
|---------|----------|
| ReAct | Tool-using agents, information retrieval |
| Tree-of-Thought | Complex reasoning, math, planning |
| Self-Ask | Multi-hop questions, fact composition |
| Chain-of-Thought | Step-by-step reasoning, math |

## See Also

Related terms: [ReAct pattern](/glossary/react-pattern), [chain-of-thought](/glossary/chain-of-thought), [AI agent](/glossary/ai-agent)`,
      category: "tutorial",
      spaceSlug: "prompt-engineering",
      tags: ["react", "tree-of-thought", "self-ask", "advanced", "reasoning"],
      icon: "Brain",
      relatedSlugs: ["prompt-engineering-fundamentals", "prompt-evaluation-frameworks"],
    },
    {
      slug: "prompt-evaluation-frameworks",
      title: "Prompt Evaluation Frameworks: Measuring and Improving Prompt Quality",
      summary: "How to systematically evaluate and improve prompts — covering evaluation metrics, A/B testing frameworks, automated scoring, and continuous prompt optimization.",
      content: `## Why Evaluate Prompts?

Small changes in prompt wording can cause dramatic shifts in output quality. Without systematic evaluation, prompt engineering is guesswork. Evaluation frameworks bring rigor to the process.

## Evaluation Approaches

### Human Evaluation
- Gold standard for quality assessment
- Expensive and slow to scale
- Best for establishing baselines and validating automated metrics

### LLM-as-Judge
- Use a powerful LLM to evaluate outputs from another model
- Fast and scalable
- Correlates well with human judgments for many tasks
- Can be biased toward verbose or formal responses

### Reference-Based Metrics
- Compare outputs against known-correct answers
- Metrics: exact match, BLEU, ROUGE, BERTScore
- Limited to tasks with clear correct answers

### Task-Specific Metrics
- Code generation: pass@k (does the code execute correctly?)
- Classification: accuracy, precision, recall, F1
- Summarization: factual consistency, coverage, conciseness

## Leading Tools

### Promptfoo
- Open-source prompt testing and evaluation
- Define test cases and expected outputs
- Compare multiple prompts side-by-side
- CI/CD integration for automated prompt testing

### LangSmith
- LangChain's prompt evaluation platform
- Trace and debug LLM calls
- Dataset management for evaluation
- Comparison across models and prompts

### Braintrust
- Enterprise prompt evaluation
- Human evaluation workflows
- Automated scoring pipelines
- A/B testing for production prompts

## Best Practices

- **Build evaluation datasets early** — even 50 good examples help
- **Version control your prompts** — track changes and their effects
- **Test across models** — prompts that work well on GPT-4 may fail on smaller models
- **Monitor in production** — user feedback reveals issues automated metrics miss

## See Also

Related terms: [prompt engineering](/glossary/prompt-engineering), [LLM](/glossary/llm), [hallucination](/glossary/hallucination)`,
      category: "guide",
      spaceSlug: "prompt-engineering",
      tags: ["evaluation", "testing", "metrics", "optimization"],
      icon: "Gauge",
      relatedSlugs: ["prompt-engineering-fundamentals", "advanced-prompt-patterns"],
    },
    {
      slug: "algorithmic-trading-with-ai",
      title: "Algorithmic Trading with AI: Strategies, Tools, and Risks",
      summary: "How AI is used in algorithmic trading — from ML-based signal detection to LLM-powered market analysis, backtesting frameworks, and risk management strategies.",
      content: `## AI in Trading

Artificial intelligence has transformed algorithmic trading from rule-based systems to adaptive, learning systems that can process vast amounts of data and identify patterns humans miss.

## AI Trading Strategies

### Sentiment Analysis
- NLP models analyze news, social media, and earnings calls
- Real-time sentiment scoring of market-moving events
- LLMs summarize and interpret complex financial documents

### Pattern Recognition
- ML models identify technical patterns in price/volume data
- Deep learning for time series prediction
- Anomaly detection for unusual market behavior

### Alternative Data
- Satellite imagery analysis (parking lots, shipping, agriculture)
- Web scraping for supply chain signals
- Social media trend detection

### Reinforcement Learning
- Agents learn optimal trading policies through simulation
- Adapt to changing market conditions
- Balance exploration (new strategies) with exploitation (proven ones)

## Backtesting Frameworks

### Backtrader (Python)
- Event-driven backtesting framework
- Multiple data feeds and time frames
- Built-in performance analytics

### Zipline (Python)
- Quantopian's open-source backtesting library
- Minute-level and daily data support
- Integration with Alpaca for live trading

### QuantConnect (LEAN)
- Cloud-based backtesting and live trading
- Multi-asset class support
- C# and Python

## Risk Management

- **Position sizing** — never risk more than 1-2% of capital on a single trade
- **Stop losses** — automated exit when losses exceed thresholds
- **Diversification** — spread risk across uncorrelated strategies
- **Drawdown limits** — halt trading when cumulative losses reach predefined levels
- **Paper trading** — test new strategies with simulated money before going live

## See Also

Related terms: [Kelly criterion](/glossary/kelly-criterion), [prediction market](/glossary/prediction-market)`,
      category: "guide",
      spaceSlug: "trading-bots",
      tags: ["trading", "algorithms", "backtesting", "risk-management"],
      icon: "TrendingUp",
      relatedSlugs: ["crypto-trading-bots", "prediction-market-strategies"],
    },
    {
      slug: "crypto-trading-bots",
      title: "Crypto Trading Bots: Automated Cryptocurrency Trading",
      summary: "How crypto trading bots work, the most popular bot platforms, common strategies, and the unique challenges of automated trading in cryptocurrency markets.",
      content: `## Why Crypto Trading Bots?

Cryptocurrency markets operate 24/7, making them ideal for automated trading. Bots can monitor markets continuously, execute trades instantly, and remove emotional decision-making.

## Common Strategies

### Grid Trading
- Places buy and sell orders at regular price intervals
- Profits from price oscillation within a range
- Works well in sideways markets

### DCA (Dollar-Cost Averaging)
- Buys fixed amounts at regular intervals
- Reduces impact of volatility
- Simple to implement and understand

### Arbitrage
- Exploits price differences across exchanges
- Requires fast execution and low fees
- Margins have shrunk as markets have matured

### Market Making
- Provides liquidity by placing bids and asks
- Profits from the spread between buy and sell prices
- Requires sophisticated inventory management

## Popular Platforms

### 3Commas
- Cloud-based bot platform
- Grid, DCA, and signal-based bots
- Smart trade terminal with trailing features

### Hummingbot
- Open-source market making and arbitrage
- Supports 40+ exchanges
- Community-driven strategy development

### Freqtrade
- Open-source Python trading bot
- Backtesting and hyperparameter optimization
- Telegram integration for monitoring

## Crypto-Specific Challenges

- **Exchange API rate limits** — each exchange has different limits
- **Slippage** — low liquidity pairs can have significant price impact
- **Exchange downtime** — exchanges go offline during high volatility
- **Regulatory uncertainty** — bot trading regulations vary by jurisdiction
- **MEV (on-chain)** — front-running and sandwich attacks on DEXs

## See Also

Related terms: [Kelly criterion](/glossary/kelly-criterion), [prediction market](/glossary/prediction-market)`,
      category: "guide",
      spaceSlug: "trading-bots",
      tags: ["crypto", "trading", "bots", "dca", "grid-trading"],
      icon: "Bitcoin",
      relatedSlugs: ["algorithmic-trading-with-ai", "prediction-market-strategies"],
    },
    {
      slug: "prediction-market-strategies",
      title: "Prediction Market Bot Strategies: From Kalshi to Polymarket",
      summary: "Strategies for building automated prediction market trading bots — covering market analysis, probability estimation, and execution on platforms like Kalshi and Polymarket.",
      content: `## What Are Prediction Markets?

Prediction markets allow participants to trade contracts based on the outcomes of future events. Prices reflect the crowd's estimated probability of an event occurring. Popular platforms include Kalshi (CFTC-regulated) and Polymarket (crypto-based).

## Bot Strategy Categories

### Statistical Modeling
- Build probabilistic models from historical data
- Compare model probabilities against market prices
- Trade when your model disagrees with the market by a significant margin

### News and Event Monitoring
- LLMs continuously monitor news feeds
- Detect market-relevant events before they're priced in
- Trade on information advantage from faster processing

### Market Microstructure
- Analyze order book dynamics and trade flow
- Identify large orders and institutional positioning
- Provide liquidity in illiquid markets

### Ensemble Approaches
- Combine multiple independent models
- Weight models by their historical accuracy
- Diversify signal sources to reduce correlation

## Building a Kalshi Bot

1. **API Integration**: Connect to the Kalshi REST and WebSocket APIs
2. **Market Scanning**: Monitor all active markets for opportunities
3. **Signal Generation**: Run your models to estimate fair probabilities
4. **Edge Detection**: Identify markets where your estimate differs significantly from market price
5. **Position Sizing**: Use Kelly criterion to determine optimal bet size
6. **Execution**: Place orders with appropriate limit prices
7. **Monitoring**: Track P&L, positions, and model performance

## Key Considerations

- **Market liquidity** — thin markets may not accommodate large positions
- **Fee structure** — fees impact profitability, especially for frequent trading
- **Regulatory compliance** — Kalshi is CFTC-regulated; Polymarket has different rules
- **Event resolution** — understand exactly how events are settled

## See Also

Related terms: [Kelly criterion](/glossary/kelly-criterion), [prediction market](/glossary/prediction-market)`,
      category: "guide",
      spaceSlug: "trading-bots",
      tags: ["prediction-markets", "kalshi", "polymarket", "strategies"],
      icon: "Target",
      relatedSlugs: ["algorithmic-trading-with-ai", "crypto-trading-bots", "building-kalshi-bots"],
    },
    {
      slug: "ai-website-builders-compared",
      title: "AI Website Builders Compared: V0, Bolt, Lovable, and More",
      summary: "A detailed comparison of AI-powered website builders — V0 by Vercel, Bolt.new, Lovable, and other tools that generate production-ready websites from text descriptions.",
      content: `## The AI Website Builder Revolution

AI website builders transform text descriptions into functional, deployable websites. Instead of coding from scratch or dragging components in a visual editor, you describe what you want and AI builds it.

## Platform Comparison

### V0 by Vercel
- Generates React components and full pages from text prompts
- Based on shadcn/ui component library
- Outputs clean, production-ready Next.js code
- Iterative refinement through conversation
- Free tier with limited generations

### Bolt.new (StackBlitz)
- Full-stack application generation in the browser
- Runs Node.js entirely in the browser via WebContainers
- Supports React, Vue, Angular, Svelte
- Real-time preview as code is generated
- Deploy directly from the browser

### Lovable (formerly GPT Engineer)
- Generates full-stack applications from descriptions
- Supabase integration for backend and auth
- GitHub sync for version control
- Iterative development through natural language

### Replit Agent
- Full-stack application development agent
- Packages, deploys, and manages the entire application
- Database provisioning and management
- Domain mapping and deployment

## Feature Comparison

| Feature | V0 | Bolt.new | Lovable | Replit |
|---------|-----|---------|---------|--------|
| Frontend | React/Next.js | Multi-framework | React | Multi-framework |
| Backend | API routes | Node.js | Supabase | Full-stack |
| Database | - | - | Supabase | PostgreSQL |
| Auth | - | - | Supabase Auth | Clerk/Replit Auth |
| Deployment | Vercel | StackBlitz | Custom | Replit |
| Iteration | Chat | Chat | Chat | Chat |

## Use Cases

- **Landing pages** — marketing sites, product pages, portfolios
- **Internal tools** — admin dashboards, CRUD apps, data viewers
- **MVPs** — rapid prototype to validate ideas
- **Side projects** — personal tools and utilities

## See Also

Related terms: [vibe coding](/glossary/vibe-coding), [LLM](/glossary/llm)`,
      category: "guide",
      spaceSlug: "website-builders",
      tags: ["v0", "bolt", "lovable", "website-builder", "comparison"],
      icon: "Globe",
      relatedSlugs: ["ai-landing-page-generators", "ai-fullstack-generators"],
    },
    {
      slug: "ai-landing-page-generators",
      title: "AI Landing Page Generators: Build Converting Pages in Minutes",
      summary: "Tools that generate high-converting landing pages from text descriptions — covering design, copywriting, SEO optimization, and conversion rate optimization with AI.",
      content: `## What Are AI Landing Page Generators?

AI landing page generators create complete, conversion-optimized web pages from minimal input. You provide your product, audience, and goals; the AI handles design, copywriting, and optimization.

## How They Work

1. **Input**: Product description, target audience, conversion goal
2. **Copy Generation**: AI writes headlines, subheadings, CTAs, and body copy
3. **Design Selection**: The tool selects or generates appropriate layouts and visuals
4. **Optimization**: A/B test variants are generated automatically
5. **Deployment**: One-click publishing to custom domains

## Key Tools

### Unbounce Smart Builder
- AI-powered landing page creation and optimization
- Automatic A/B testing with Smart Traffic
- Conversion intelligence recommendations
- Template library with AI customization

### Mixo
- AI landing page generation from a single sentence
- Email collection and waitlist management
- SEO-optimized output
- Instant deployment

### Durable
- AI website builder focused on small businesses
- Generates complete business websites in seconds
- Built-in CRM and invoicing
- SEO and analytics included

## Best Practices for Conversion

- **One clear CTA per page** — don't dilute attention
- **Above-the-fold clarity** — visitors should understand your value prop in 5 seconds
- **Social proof** — testimonials, logos, and numbers build trust
- **Mobile-first design** — 60%+ of traffic is mobile
- **Fast load times** — every second of delay reduces conversions by 7%

## See Also

Related terms: [vibe coding](/glossary/vibe-coding), [LLM](/glossary/llm)`,
      category: "guide",
      spaceSlug: "website-builders",
      tags: ["landing-pages", "conversion", "marketing", "seo"],
      icon: "Layout",
      relatedSlugs: ["ai-website-builders-compared", "ai-fullstack-generators"],
    },
    {
      slug: "ai-fullstack-generators",
      title: "AI Full-Stack App Generators: From Idea to Deployed Application",
      summary: "How AI full-stack generators create complete web applications — covering database design, API generation, frontend scaffolding, authentication, and deployment.",
      content: `## Full-Stack Generation

AI full-stack generators go beyond landing pages to create complete web applications with databases, APIs, authentication, and deployment. They represent the cutting edge of vibe coding.

## How Full-Stack Generation Works

1. **Requirements Gathering**: Describe your application in natural language
2. **Architecture Design**: AI selects the appropriate tech stack and architecture
3. **Database Schema**: Tables, relationships, and indexes are generated
4. **API Layer**: REST or GraphQL endpoints are created with proper validation
5. **Frontend**: Pages, components, and navigation are built
6. **Authentication**: User auth is configured (email, OAuth, social login)
7. **Deployment**: The application is packaged and deployed to cloud infrastructure

## Platforms

### Replit Agent
- Complete development environment with AI agent
- PostgreSQL database provisioning
- Authentication via Clerk or Replit Auth
- One-click deployment with custom domains
- Iterative development through natural language

### Vercel v0 + Next.js
- React component and page generation
- API route creation
- Vercel deployment integration
- Iterative refinement through conversation

### Supabase + Lovable
- Supabase backend with AI-generated frontend
- Real-time subscriptions
- Row-level security policies
- Edge functions for custom logic

## When to Use Full-Stack Generators

- **MVPs and prototypes** — validate ideas before investing in custom development
- **Internal tools** — CRUD apps, dashboards, admin panels
- **Side projects** — personal tools without development overhead
- **Learning** — understand full-stack architecture by seeing AI-generated examples

## Limitations

- **Complex business logic** — AI struggles with nuanced domain rules
- **Performance optimization** — generated code may not be optimized for scale
- **Custom integrations** — unusual third-party integrations may need manual work
- **Long-term maintenance** — generated code needs to be understood for ongoing development

## See Also

Related terms: [vibe coding](/glossary/vibe-coding), [AI agent](/glossary/ai-agent), [LLM](/glossary/llm)`,
      category: "guide",
      spaceSlug: "website-builders",
      tags: ["full-stack", "deployment", "saas", "crud", "generation"],
      icon: "Layers",
      relatedSlugs: ["ai-website-builders-compared", "ai-landing-page-generators", "vibe-coding-explained"],
    },
    {
      slug: "multi-agent-orchestration",
      title: "Multi-Agent Orchestration: Coordinating Teams of AI Agents",
      summary: "How multi-agent systems work — from agent communication protocols to orchestration patterns, frameworks like AutoGen and CrewAI, and real-world deployment challenges.",
      content: `## What Is Multi-Agent Orchestration?

Multi-agent orchestration coordinates multiple specialized AI agents to solve complex tasks collaboratively. Instead of one general-purpose agent, a team of focused agents — each with specific roles, tools, and expertise — work together under an orchestrator.

## Orchestration Patterns

### Sequential Pipeline
Agents process tasks in a defined order, each passing output to the next:
\`\`\`
Researcher → Writer → Editor → Publisher
\`\`\`

### Hierarchical
A manager agent delegates subtasks to worker agents and synthesizes results:
\`\`\`
Manager
├── Researcher
├── Coder
└── Reviewer
\`\`\`

### Debate / Adversarial
Multiple agents argue different positions; a judge agent selects the best answer. Reduces errors through adversarial checking.

### Swarm
Agents self-organize based on task requirements. No central controller.

## Leading Frameworks

### AutoGen (Microsoft)
- Multi-agent conversation framework
- Human-in-the-loop support
- Flexible agent configuration
- Code execution sandbox

### CrewAI
- Role-based agent teams
- Task delegation and management
- Built-in tool integration
- Sequential and parallel execution

### LangGraph
- Graph-based agent orchestration
- State machines for complex workflows
- Built on LangChain
- Supports cycles and conditionals

## Challenges

- **Communication overhead** — agents can get stuck in loops
- **Error propagation** — one agent's mistake affects downstream agents
- **Cost** — multiple LLM calls per task increase API costs
- **Debugging** — tracing errors across agents is complex
- **Coordination** — ensuring agents don't duplicate or contradict each other

## See Also

Related terms: [multi-agent system](/glossary/multi-agent-system), [AI agent](/glossary/ai-agent), [ReAct pattern](/glossary/react-pattern)`,
      category: "guide",
      spaceSlug: "ai-agents",
      tags: ["multi-agent", "orchestration", "autogen", "crewai", "langgraph"],
      icon: "Network",
      relatedSlugs: ["what-are-ai-agents", "building-your-first-agent", "ai-agent-frameworks"],
    },
    {
      slug: "rag-pipeline-architecture",
      title: "RAG Pipeline Architecture: Building Retrieval-Augmented Generation Systems",
      summary: "How to architect a production RAG pipeline — covering document processing, chunking strategies, embedding selection, vector stores, retrieval methods, and response generation.",
      content: `## What Is RAG?

Retrieval-Augmented Generation (RAG) grounds LLM responses in external knowledge by retrieving relevant documents before generating an answer. This reduces hallucination and enables the model to access information beyond its training data.

## RAG Pipeline Components

### 1. Document Processing
- Parse documents (PDF, HTML, Markdown, DOCX)
- Extract text, tables, and images
- Handle multi-modal content

### 2. Chunking
Split documents into smaller pieces for embedding:
- **Fixed-size chunks** — simple, consistent, may break context
- **Semantic chunking** — split at paragraph/section boundaries
- **Recursive chunking** — hierarchical splitting by structure
- **Sliding window** — overlapping chunks to preserve context

### 3. Embedding
Convert text chunks into dense vector representations:
- OpenAI text-embedding-3-small/large
- Nomic Embed v2
- BGE/E5 open-source models
- Cohere Embed v3

### 4. Vector Storage
Store and index embeddings for fast similarity search:
- **Pinecone** — managed, serverless
- **Weaviate** — open-source, hybrid search
- **Qdrant** — open-source, high performance
- **pgvector** — PostgreSQL extension
- **Chroma** — simple, developer-friendly

### 5. Retrieval
Find relevant chunks for a given query:
- **Dense retrieval** — cosine similarity on embeddings
- **Sparse retrieval** — BM25/TF-IDF keyword matching
- **Hybrid** — combine dense and sparse scores
- **Reranking** — use a cross-encoder to reorder results

### 6. Generation
Construct a prompt with retrieved context and generate a response:
- Include source citations
- Handle cases where no relevant context is found
- Manage context window limits

## Best Practices

- **Chunk size matters** — 256-512 tokens usually works well
- **Include metadata** — source URL, title, and date help with filtering
- **Use hybrid search** — combining dense and sparse retrieval improves accuracy
- **Rerank results** — a cross-encoder reranker significantly improves relevance
- **Evaluate end-to-end** — measure answer quality, not just retrieval metrics

## See Also

Related terms: [RAG](/glossary/rag), [embeddings](/glossary/embeddings), [vector database](/glossary/vector-database)`,
      category: "guide",
      spaceSlug: "ai-agents",
      tags: ["rag", "retrieval", "embeddings", "vector-search", "architecture"],
      icon: "Database",
      relatedSlugs: ["what-are-ai-agents", "multi-agent-orchestration"],
    },
    {
      slug: "vibe-coding-best-practices",
      title: "Vibe Coding Best Practices: Getting the Most from AI Code Generation",
      summary: "Practical tips for effective vibe coding — how to write better prompts for AI coding agents, iterate on generated code, and ship production-quality applications.",
      content: `## What Makes Vibe Coding Effective?

Vibe coding works best when you treat the AI as a collaborator, not a magic wand. The quality of your output depends heavily on how clearly you describe what you want.

## Best Practices

### Start with a Clear Description
- Describe the end result, not the implementation
- Include the target audience and use case
- Specify design preferences (minimalist, bold, playful)
- Mention specific technologies if you have preferences

### Iterate Incrementally
- Start with the core feature, then add complexity
- Ask for one change at a time when refining
- Save working versions before requesting big changes
- Use screenshots or mockups as reference when possible

### Review Generated Code
- Check for security issues (exposed API keys, SQL injection)
- Verify error handling exists
- Test edge cases the AI might not have considered
- Ensure responsive design works across devices

### Common Pitfalls
- **Vague prompts** — "make it better" gives worse results than specific feedback
- **Too many changes at once** — overwhelms the AI and produces inconsistent results
- **Ignoring the stack** — understand what the AI chose and why before modifying
- **No testing** — always test generated code before deploying

## When Vibe Coding Shines
- MVPs and prototypes
- Internal tools and admin dashboards
- Landing pages and marketing sites
- Side projects and personal tools

## When to Write Code Manually
- Complex business logic with many edge cases
- Performance-critical systems
- Security-sensitive applications
- Large existing codebases with strict conventions

## See Also

Related terms: [vibe coding](/glossary/vibe-coding), [LLM](/glossary/llm)`,
      category: "tutorial",
      spaceSlug: "vibe-coded-apps",
      tags: ["best-practices", "prompts", "iteration", "productivity"],
      icon: "Sparkles",
      relatedSlugs: ["vibe-coding-explained", "ai-fullstack-generators"],
    },
    {
      slug: "vibe-coded-app-showcase",
      title: "Vibe-Coded App Showcase: Real Applications Built with AI",
      summary: "A curated collection of real applications built primarily through vibe coding — from e-commerce stores to SaaS dashboards — demonstrating what's possible with AI code generation.",
      content: `## Real Vibe-Coded Applications

These applications were built primarily through natural language descriptions with AI coding agents. They demonstrate the breadth and quality achievable with modern vibe coding tools.

## E-Commerce

### AI-Generated Storefronts
Several entrepreneurs have launched functioning online stores built entirely through vibe coding:
- Product catalogs with search and filtering
- Stripe payment integration
- Inventory management dashboards
- Customer email notifications
- Mobile-responsive designs

### Key Insight
E-commerce is a sweet spot for vibe coding because the patterns are well-established and AI models have extensive training data on shopping cart implementations.

## SaaS Dashboards

### Analytics Platforms
Data visualization dashboards built through vibe coding:
- Real-time chart rendering with D3.js or Recharts
- Database connections and query builders
- User authentication and role management
- Export to CSV/PDF functionality

### CRM Tools
Customer relationship management tools:
- Contact management with search
- Deal pipeline tracking
- Email integration
- Activity logging

## Internal Tools

### Admin Panels
Back-office tools for managing business operations:
- CRUD interfaces for database tables
- User management and permissions
- Audit logs and activity tracking
- Bulk operations and data import

## Lessons from the Showcase

1. **Well-defined domains work best** — e-commerce, CRUD apps, and dashboards are ideal
2. **Iteration is key** — most apps required 10-20 rounds of refinement
3. **Design quality has improved** — modern AI coding tools produce professional-looking UIs
4. **Backend complexity is the bottleneck** — frontend generation is more reliable than backend logic

## See Also

Related terms: [vibe coding](/glossary/vibe-coding), [vibe-coded app](/glossary/vibe-coded-app)`,
      category: "guide",
      spaceSlug: "vibe-coded-apps",
      tags: ["showcase", "examples", "real-world", "saas", "ecommerce"],
      icon: "Star",
      relatedSlugs: ["vibe-coding-explained", "vibe-coding-best-practices"],
    },
    {
      slug: "ai-writing-assistants-guide",
      title: "AI Writing Assistants: From Grammar to Ghost-Writing",
      summary: "A guide to AI writing assistants — from grammar checkers like Grammarly to full ghost-writing tools, covering how they work, their capabilities, and limitations.",
      content: `## The Spectrum of AI Writing Assistance

AI writing assistants range from simple grammar checkers to sophisticated ghost-writing tools that produce entire articles. Understanding where each tool falls on this spectrum helps you choose the right one.

## Categories

### Grammar and Style Checkers
Tools that correct and improve existing text:
- **Grammarly** — grammar, spelling, tone, and clarity
- **ProWritingAid** — detailed writing style analysis
- **LanguageTool** — open-source multilingual checker
- **Hemingway Editor** — readability and simplicity

### AI Copilots
Tools that suggest completions and alternatives as you write:
- **Notion AI** — writing assistance within Notion documents
- **Google Docs AI** — smart compose and suggestions
- **Microsoft Copilot** — AI assistance in Word and Outlook

### Full Generation Tools
Tools that produce complete content from prompts:
- **Jasper** — marketing-focused content generation
- **Copy.ai** — sales and marketing copy
- **Writer** — enterprise content with brand governance
- **ChatGPT** — general-purpose writing assistant

## Use Cases by Role

### Marketers
- Blog post drafts and outlines
- Social media content calendars
- Email campaign copy
- Ad creative variations

### Developers
- Documentation and README files
- Commit messages and PR descriptions
- Technical blog posts
- API documentation

### Business Professionals
- Meeting summaries and follow-ups
- Report generation
- Presentation outlines
- Email drafting

## See Also

Related terms: [LLM](/glossary/llm), [system prompt](/glossary/system-prompt)`,
      category: "guide",
      spaceSlug: "ai-assistants",
      tags: ["writing", "grammar", "productivity", "copilot"],
      icon: "PenTool",
      relatedSlugs: ["ai-assistants-overview", "ai-personal-productivity"],
    },
    {
      slug: "ai-personal-productivity",
      title: "AI Personal Productivity Tools: Automate Your Workflow",
      summary: "How AI productivity tools help individuals manage tasks, emails, calendars, and information — from meeting transcription to automated scheduling and smart note-taking.",
      content: `## The AI Productivity Stack

Modern knowledge workers spend hours on repetitive tasks that AI can automate: sorting emails, scheduling meetings, taking notes, and organizing information. AI productivity tools handle these tasks so you can focus on high-value work.

## Key Categories

### Meeting Intelligence
AI tools that attend, transcribe, and summarize meetings:
- **Otter.ai** — real-time transcription with speaker identification
- **Fireflies.ai** — meeting recording, transcription, and action item extraction
- **Granola** — AI meeting notepad that enhances your notes
- **tl;dv** — meeting recorder with AI highlights

### Email Management
AI tools that help manage email overload:
- **SaneBox** — AI email filtering and prioritization
- **Superhuman** — fast email client with AI triage
- **Shortwave** — AI-powered email with smart bundling

### Note-Taking and Knowledge Management
AI-enhanced tools for organizing information:
- **Notion AI** — AI writing and organization within Notion
- **Mem** — AI-powered note-taking with automatic organization
- **Reflect** — networked note-taking with AI assistance

### Task and Calendar Management
AI tools for scheduling and task prioritization:
- **Reclaim.ai** — AI calendar optimization
- **Motion** — AI-powered task and calendar management
- **Clockwise** — intelligent calendar management

## Building Your AI Stack

1. **Start with one tool** — don't overwhelm yourself with multiple new tools
2. **Choose based on your biggest pain point** — meetings, email, or task management
3. **Give it two weeks** — AI tools need time to learn your preferences
4. **Review and adjust** — check if the tool is actually saving you time

## See Also

Related terms: [AI agent](/glossary/ai-agent), [tool use](/glossary/tool-use)`,
      category: "guide",
      spaceSlug: "ai-assistants",
      tags: ["productivity", "meetings", "email", "calendar", "notes"],
      icon: "Clock",
      relatedSlugs: ["ai-assistants-overview", "ai-writing-assistants-guide"],
    },
    {
      slug: "kalshi-api-integration-guide",
      title: "Kalshi API Integration Guide: Building Market Data Pipelines",
      summary: "A technical guide to integrating with the Kalshi API — authentication, market data retrieval, order management, WebSocket feeds, and building automated data pipelines.",
      content: `## Kalshi API Overview

Kalshi provides a comprehensive REST API and WebSocket feed for programmatic access to its prediction market platform. This guide covers the essential integration patterns for building bots and data pipelines.

## Authentication

Kalshi uses API key-based authentication:
1. Generate an API key from your Kalshi account settings
2. Include the key in request headers
3. Rate limits apply per API key (check current docs for limits)

## Market Data

### REST Endpoints
- **List markets** — get all active markets with filtering
- **Market details** — orderbook, pricing, and settlement info
- **Historical data** — past prices and volumes
- **Portfolio** — current positions and balances

### WebSocket Feed
Real-time data via WebSocket connection:
- Orderbook updates (Level 2 data)
- Trade executions
- Market status changes
- Position updates

## Building a Data Pipeline

1. **Market Discovery**: Periodically poll the markets endpoint to find new markets
2. **Price Monitoring**: Subscribe to WebSocket feeds for real-time price updates
3. **Data Storage**: Store historical prices in a time-series database
4. **Signal Generation**: Run your models against the collected data
5. **Execution**: Place orders via the REST API when signals trigger

## Order Management

### Order Types
- **Limit orders** — specify price and quantity
- **Market orders** — execute immediately at best available price

### Best Practices
- Always use limit orders for better price control
- Implement position tracking to avoid over-exposure
- Set maximum loss limits per market and overall
- Log all orders for post-trade analysis

## Common Pitfalls

- **Rate limiting** — respect API rate limits or risk being throttled
- **Market settlement** — understand settlement rules for each market type
- **Liquidity** — check orderbook depth before placing large orders
- **Fee structure** — account for fees in your profitability calculations

## See Also

Related terms: [prediction market](/glossary/prediction-market), [Kelly criterion](/glossary/kelly-criterion)`,
      category: "tutorial",
      spaceSlug: "kalshi-bots",
      tags: ["kalshi", "api", "integration", "data-pipeline", "websocket"],
      icon: "Code",
      relatedSlugs: ["building-kalshi-bots", "kalshi-prediction-markets-guide"],
    },
  ];

  const newGlossaryTerms = [
    { term: "Agentic AI", slug: "agentic-ai", definition: "An AI paradigm where systems autonomously plan, decide, and act to achieve goals with minimal human intervention. Agentic AI systems can use tools, access external data, and adapt their strategies based on feedback, unlike traditional chatbots that simply respond to prompts.", spaceSlug: "ai-agents", relatedWikiSlugs: ["what-are-ai-agents", "multi-agent-orchestration"] },
    { term: "AutoGen", slug: "autogen", definition: "A multi-agent conversation framework by Microsoft Research that enables building LLM applications with multiple agents that can converse, use tools, and collaborate to solve complex tasks. AutoGen supports human-in-the-loop workflows and customizable agent behaviors.", spaceSlug: "ai-agents", relatedWikiSlugs: ["multi-agent-orchestration", "ai-agent-frameworks"] },
    { term: "Backtesting", slug: "backtesting", definition: "The process of testing a trading strategy on historical data to evaluate its performance before deploying it with real capital. Good backtesting accounts for transaction costs, slippage, survivorship bias, and look-ahead bias.", spaceSlug: "trading-bots", relatedWikiSlugs: ["algorithmic-trading-with-ai", "crypto-trading-bots"] },
    { term: "BM25", slug: "bm25", definition: "A probabilistic information retrieval algorithm that ranks documents by term frequency and inverse document frequency. BM25 is the standard sparse retrieval method used alongside dense vector search in hybrid RAG pipelines.", spaceSlug: "prompt-engineering", relatedWikiSlugs: ["rag-pipeline-architecture"] },
    { term: "Chunking", slug: "chunking", definition: "The process of splitting documents into smaller pieces (chunks) for embedding and retrieval in RAG systems. Common strategies include fixed-size chunking, semantic chunking at paragraph boundaries, recursive splitting, and sliding window with overlap.", spaceSlug: "prompt-engineering", relatedWikiSlugs: ["rag-pipeline-architecture"] },
    { term: "Code Completion", slug: "code-completion", definition: "An AI feature that suggests code as a developer types, predicting the next lines or blocks of code based on the current context. Modern code completion uses LLMs trained on code repositories to provide contextually relevant suggestions.", spaceSlug: "coding-tools", relatedWikiSlugs: ["ai-coding-assistants-compared"] },
    { term: "Content Pipeline", slug: "content-pipeline", definition: "An automated workflow for creating, optimizing, and publishing content at scale using AI tools. A typical content pipeline includes topic research, outline generation, draft writing, SEO optimization, editing, and multi-channel publishing.", spaceSlug: "content-creation", relatedWikiSlugs: ["ai-content-writing-tools"] },
    { term: "CrewAI", slug: "crewai", definition: "An open-source framework for building multi-agent AI systems where agents are organized into 'crews' with defined roles, goals, and tools. CrewAI supports sequential and parallel task execution with automatic delegation between agents.", spaceSlug: "ai-agents", relatedWikiSlugs: ["multi-agent-orchestration", "ai-agent-frameworks"] },
    { term: "Cross-Encoder", slug: "cross-encoder", definition: "A neural network architecture that processes a query and document together as a single input, producing a relevance score. Cross-encoders are more accurate than bi-encoders for ranking but too slow for initial retrieval, so they're used as rerankers in RAG pipelines.", spaceSlug: "prompt-engineering", relatedWikiSlugs: ["rag-pipeline-architecture"] },
    { term: "DCA Bot", slug: "dca-bot", definition: "A Dollar-Cost Averaging bot that automatically purchases a fixed dollar amount of an asset at regular intervals, regardless of price. DCA bots are popular in crypto trading for reducing the impact of volatility and removing emotional decision-making.", spaceSlug: "trading-bots", relatedWikiSlugs: ["crypto-trading-bots", "algorithmic-trading-with-ai"] },
    { term: "Diffusion Model", slug: "diffusion-model", definition: "A generative AI model that creates images (or other media) by learning to reverse a gradual noising process. Starting from random noise, the model iteratively denoises to produce coherent output. Used in DALL-E 3, Stable Diffusion, Midjourney, and video generation tools.", spaceSlug: "content-creation", relatedWikiSlugs: ["ai-image-generation-tools", "ai-video-generation"] },
    { term: "ETL/ELT", slug: "etl-elt", definition: "Extract-Transform-Load (ETL) and Extract-Load-Transform (ELT) are data integration patterns. ETL transforms data before loading into the target; ELT loads raw data first, then transforms in place. ELT has become dominant with modern cloud data warehouses.", spaceSlug: "data-analysis", relatedWikiSlugs: ["automated-data-pipelines"] },
    { term: "Few-Shot Learning", slug: "few-shot-learning", definition: "A prompting technique where a small number of input-output examples are provided in the prompt to guide the model's behavior. Few-shot learning enables LLMs to perform new tasks without fine-tuning by demonstrating the desired pattern through examples.", spaceSlug: "prompt-engineering", relatedWikiSlugs: ["prompt-engineering-fundamentals"] },
    { term: "Grid Trading", slug: "grid-trading", definition: "A trading strategy that places buy and sell orders at regular price intervals around a base price, profiting from price oscillation within a range. Grid bots work best in sideways markets and can be automated with configurable grid spacing and position sizes.", spaceSlug: "trading-bots", relatedWikiSlugs: ["crypto-trading-bots", "algorithmic-trading-with-ai"] },
    { term: "Headless CMS", slug: "headless-cms", definition: "A content management system that provides content through an API without a built-in frontend. Headless CMS platforms like Contentful, Sanity, and Strapi pair well with AI website builders, allowing AI to generate frontends that pull content from the CMS.", spaceSlug: "website-builders", relatedWikiSlugs: ["ai-website-builders-compared", "ai-fullstack-generators"] },
    { term: "Hybrid Search", slug: "hybrid-search", definition: "A retrieval approach that combines dense vector search (semantic similarity) with sparse keyword search (BM25/TF-IDF) to improve retrieval accuracy. Hybrid search captures both semantic meaning and exact keyword matches, outperforming either method alone.", spaceSlug: "prompt-engineering", relatedWikiSlugs: ["rag-pipeline-architecture"] },
    { term: "JSON-LD", slug: "json-ld", definition: "JavaScript Object Notation for Linked Data — a method of encoding structured data using JSON. Used extensively for SEO and web search enrichment via schema.org vocabulary, JSON-LD helps search engines and AI systems understand page content semantically.", spaceSlug: "website-builders", relatedWikiSlugs: ["ai-website-builders-compared"] },
    { term: "LangGraph", slug: "langgraph", definition: "A library by LangChain for building stateful, multi-agent applications as graphs. LangGraph enables complex agent workflows with cycles, conditionals, and persistent state — going beyond simple chains to support agentic applications that can loop and branch.", spaceSlug: "ai-agents", relatedWikiSlugs: ["multi-agent-orchestration", "ai-agent-frameworks"] },
    { term: "LoRA", slug: "lora", definition: "Low-Rank Adaptation — a parameter-efficient fine-tuning technique that adds small trainable adapter matrices to frozen model layers. LoRA reduces fine-tuning memory requirements by 10-100x compared to full fine-tuning while maintaining comparable quality. Multiple LoRA adapters can be swapped at inference time.", spaceSlug: "open-source-models", relatedWikiSlugs: ["llm-fine-tuning-guide", "open-source-llm-landscape"] },
    { term: "Market Making", slug: "market-making", definition: "A trading strategy that provides liquidity by continuously placing both buy and sell orders on an exchange. Market makers profit from the bid-ask spread but face inventory risk. AI-powered market making bots dynamically adjust spreads based on volatility and inventory levels.", spaceSlug: "trading-bots", relatedWikiSlugs: ["crypto-trading-bots", "algorithmic-trading-with-ai"] },
    { term: "Matryoshka Embeddings", slug: "matryoshka-embeddings", definition: "An embedding training technique (Matryoshka Representation Learning) that produces vectors where the first N dimensions form a valid, lower-dimensional embedding. This allows truncating 768-dim vectors to 256-dim for storage savings with minimal quality loss.", spaceSlug: "open-source-models", relatedWikiSlugs: ["rag-pipeline-architecture"] },
    { term: "Model Card", slug: "model-card", definition: "A documentation standard for machine learning models that describes the model's intended use, training data, performance metrics, limitations, and ethical considerations. Model cards are standard on Hugging Face Hub and help users understand whether a model is appropriate for their use case.", spaceSlug: "open-source-models", relatedWikiSlugs: ["open-source-llm-landscape"] },
    { term: "NL-to-SQL", slug: "nl-to-sql", definition: "Natural Language to SQL — systems that convert plain English questions into SQL database queries. NL-to-SQL tools use LLMs with schema awareness to generate syntactically correct queries, enabling non-technical users to query databases without knowing SQL.", spaceSlug: "data-analysis", relatedWikiSlugs: ["natural-language-to-sql"] },
    { term: "QLoRA", slug: "qlora", definition: "Quantized LoRA — a technique that combines 4-bit model quantization with Low-Rank Adaptation fine-tuning. QLoRA enables fine-tuning large models (up to 70B parameters) on a single consumer GPU by quantizing the base model weights to 4-bit precision while training LoRA adapters in full precision.", spaceSlug: "open-source-models", relatedWikiSlugs: ["llm-fine-tuning-guide"] },
    { term: "Reranker", slug: "reranker", definition: "A model that re-scores and reorders search results for relevance to a query. In RAG pipelines, a reranker (typically a cross-encoder) takes the top results from initial retrieval and produces more accurate relevance scores, significantly improving answer quality.", spaceSlug: "prompt-engineering", relatedWikiSlugs: ["rag-pipeline-architecture"] },
    { term: "Schema Drift", slug: "schema-drift", definition: "Unexpected changes in the structure (schema) of data sources, such as added, removed, or renamed columns. AI-powered data pipeline tools can detect schema drift automatically and adapt transformations or alert operators before downstream failures occur.", spaceSlug: "data-analysis", relatedWikiSlugs: ["automated-data-pipelines"] },
    { term: "Structured Output", slug: "structured-output", definition: "A prompting technique that instructs an LLM to return responses in a specific format such as JSON, XML, YAML, or markdown tables. Modern LLM APIs also support JSON mode or function calling to enforce structured output programmatically.", spaceSlug: "prompt-engineering", relatedWikiSlugs: ["prompt-engineering-fundamentals"] },
    { term: "Text-to-Video", slug: "text-to-video", definition: "AI models that generate video content from text descriptions. Leading text-to-video models include OpenAI Sora, Runway Gen-3, and Pika Labs. The technology generates short video clips with increasingly realistic motion, physics, and scene consistency.", spaceSlug: "content-creation", relatedWikiSlugs: ["ai-video-generation"] },
    { term: "Unsloth", slug: "unsloth", definition: "An open-source library that makes LLM fine-tuning 2x faster with 50% less memory by optimizing the training loop and memory management. Unsloth supports LoRA and QLoRA fine-tuning for popular model architectures including LLaMA, Mistral, and Phi.", spaceSlug: "open-source-models", relatedWikiSlugs: ["llm-fine-tuning-guide"] },
    { term: "V0", slug: "v0", definition: "An AI-powered UI generation tool by Vercel that creates React components and full web pages from text descriptions. V0 uses the shadcn/ui component library and outputs clean, production-ready Next.js code that can be iteratively refined through conversation.", spaceSlug: "website-builders", relatedWikiSlugs: ["ai-website-builders-compared"] },
    { term: "Vibe-Coded App", slug: "vibe-coded-app", definition: "An application built primarily through natural language descriptions rather than traditional manual coding. The developer describes desired features and behavior; an AI coding agent (like Replit Agent, Cursor, or Bolt) generates the implementation. The term emphasizes the shift from writing code to directing an AI collaborator.", spaceSlug: "vibe-coded-apps", relatedWikiSlugs: ["vibe-coding-explained", "ai-fullstack-generators"] },
  ];

  const newListings = [
    {
      title: "CursorBot IDE",
      slug: "cursorbot-ide-14",
      description: "AI-first code editor with full codebase understanding, multi-file editing, and inline chat — powered by GPT-4 and Claude.",
      categorySlug: "ai-assistants",
      spaceSlug: "coding-tools",
      tags: ["ide", "code-completion", "multi-file", "refactoring"],
      isFree: false,
      price: "20.00",
      sellerClerkId: "seed_user_14",
      sellerName: "Cursor Inc",
      starCount: 2340,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "TypeScript", framework: "Electron", license: "Proprietary", model: "GPT-4 + Claude", apiType: "Language Server", deploymentType: "Desktop" },
    },
    {
      title: "CodeRabbit",
      slug: "coderabbit-15",
      description: "AI-powered code review bot that automatically reviews pull requests, posts inline comments, and learns your team's coding standards.",
      categorySlug: "ai-assistants",
      spaceSlug: "coding-tools",
      tags: ["code-review", "pull-requests", "github", "gitlab"],
      isFree: false,
      price: "15.00",
      sellerClerkId: "seed_user_15",
      sellerName: "CodeRabbit AI",
      starCount: 1456,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "TypeScript", framework: "GitHub App", license: "Proprietary", model: "GPT-4", apiType: "GitHub API", deploymentType: "SaaS" },
    },
    {
      title: "Jasper AI Writer",
      slug: "jasper-ai-writer-16",
      description: "Enterprise AI content platform for marketing teams — blog posts, social media, ad copy, and email campaigns with brand voice enforcement.",
      categorySlug: "ai-assistants",
      spaceSlug: "content-creation",
      tags: ["writing", "marketing", "blog", "social-media"],
      isFree: false,
      price: "49.00",
      sellerClerkId: "seed_user_16",
      sellerName: "Jasper AI",
      starCount: 1890,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "TypeScript", framework: "React", license: "Proprietary", model: "GPT-4 + Custom", apiType: "REST", deploymentType: "SaaS" },
    },
    {
      title: "Runway ML",
      slug: "runway-ml-17",
      description: "AI-powered video generation and editing platform — text-to-video, image-to-video, motion tracking, and creative AI tools for filmmakers.",
      categorySlug: "vibe-coded-apps",
      spaceSlug: "content-creation",
      tags: ["video", "generation", "editing", "creative"],
      isFree: false,
      price: "15.00",
      sellerClerkId: "seed_user_17",
      sellerName: "Runway AI",
      starCount: 3210,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "Python", framework: "Custom ML", license: "Proprietary", model: "Gen-3 Alpha", apiType: "REST", deploymentType: "SaaS" },
    },
    {
      title: "Julius AI",
      slug: "julius-ai-18",
      description: "AI data analyst that turns CSV uploads and database connections into instant visualizations, insights, and natural language Q&A over your data.",
      categorySlug: "ai-assistants",
      spaceSlug: "data-analysis",
      tags: ["data", "visualization", "csv", "analytics"],
      isFree: false,
      price: "20.00",
      sellerClerkId: "seed_user_18",
      sellerName: "Julius AI",
      starCount: 1567,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "Python", framework: "React + Python", license: "Proprietary", model: "GPT-4", apiType: "REST", deploymentType: "SaaS" },
    },
    {
      title: "Vanna.ai",
      slug: "vanna-ai-19",
      description: "Open-source NL-to-SQL tool that learns your database schema and query patterns to accurately translate natural language questions into SQL.",
      categorySlug: "ai-agents",
      spaceSlug: "data-analysis",
      tags: ["sql", "natural-language", "database", "open-source"],
      isFree: true,
      repoUrl: "https://github.com/vanna-ai/vanna",
      sellerClerkId: "seed_user_19",
      sellerName: "Vanna AI",
      starCount: 2340,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "Python", framework: "Custom", license: "MIT", model: "Various", apiType: "Python SDK", deploymentType: "Self-hosted" },
    },
    {
      title: "Harvey AI",
      slug: "harvey-ai-20",
      description: "Enterprise legal AI platform for contract drafting, legal research, document review, and compliance analysis — used by top law firms.",
      categorySlug: "ai-assistants",
      spaceSlug: "legal-ai",
      tags: ["legal", "contracts", "compliance", "enterprise"],
      isFree: false,
      price: "199.00",
      sellerClerkId: "seed_user_20",
      sellerName: "Harvey AI",
      starCount: 1230,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "Python", framework: "Custom", license: "Proprietary", model: "Fine-tuned GPT-4", apiType: "REST", deploymentType: "SaaS" },
    },
    {
      title: "Spellbook Legal",
      slug: "spellbook-legal-21",
      description: "AI contract drafting assistant integrated into Microsoft Word — suggests clauses, identifies risks, and accelerates legal document creation.",
      categorySlug: "ai-assistants",
      spaceSlug: "legal-ai",
      tags: ["contracts", "drafting", "word", "legal"],
      isFree: false,
      price: "99.00",
      sellerClerkId: "seed_user_21",
      sellerName: "Rally Legal",
      starCount: 890,
      isFeatured: false,
      status: "active" as const,
      metadata: { language: "TypeScript", framework: "Word Add-in", license: "Proprietary", model: "GPT-4 + Custom", apiType: "Microsoft Graph", deploymentType: "SaaS" },
    },
    {
      title: "Ollama",
      slug: "ollama-22",
      description: "Run open-source LLMs locally with a single command — supports LLaMA, Mistral, Phi, Gemma, and 100+ models with an OpenAI-compatible API.",
      categorySlug: "ai-agents",
      spaceSlug: "open-source-models",
      tags: ["local", "inference", "llm", "open-source"],
      isFree: true,
      repoUrl: "https://github.com/ollama/ollama",
      demoUrl: "https://ollama.ai",
      sellerClerkId: "seed_user_22",
      sellerName: "Ollama",
      starCount: 8920,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "Go", framework: "llama.cpp", license: "MIT", model: "Various", apiType: "REST (OpenAI-compatible)", deploymentType: "Local" },
    },
    {
      title: "Unsloth",
      slug: "unsloth-23",
      description: "2x faster LLM fine-tuning with 50% less memory — supports LoRA and QLoRA for LLaMA, Mistral, Phi, and more on consumer GPUs.",
      categorySlug: "ai-agents",
      spaceSlug: "open-source-models",
      tags: ["fine-tuning", "lora", "qlora", "optimization"],
      isFree: true,
      repoUrl: "https://github.com/unslothai/unsloth",
      sellerClerkId: "seed_user_23",
      sellerName: "Unsloth AI",
      starCount: 4560,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "Python", framework: "PyTorch + Custom", license: "Apache 2.0", model: "Various", apiType: "Python SDK", deploymentType: "Local" },
    },
    {
      title: "Promptfoo",
      slug: "promptfoo-24",
      description: "Open-source prompt testing and evaluation framework — define test cases, compare prompts side-by-side, and integrate prompt testing into CI/CD.",
      categorySlug: "ai-agents",
      spaceSlug: "prompt-engineering",
      tags: ["evaluation", "testing", "prompts", "ci-cd"],
      isFree: true,
      repoUrl: "https://github.com/promptfoo/promptfoo",
      demoUrl: "https://www.promptfoo.dev",
      sellerClerkId: "seed_user_24",
      sellerName: "Promptfoo",
      starCount: 3120,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "TypeScript", framework: "Node.js", license: "MIT", model: "Various", apiType: "CLI + REST", deploymentType: "Local/CI" },
    },
    {
      title: "Freqtrade",
      slug: "freqtrade-25",
      description: "Open-source crypto trading bot with backtesting, strategy optimization, and paper trading — supports 30+ exchanges via ccxt.",
      categorySlug: "ai-agents",
      spaceSlug: "trading-bots",
      tags: ["crypto", "backtesting", "trading", "open-source"],
      isFree: true,
      repoUrl: "https://github.com/freqtrade/freqtrade",
      demoUrl: "https://www.freqtrade.io",
      sellerClerkId: "seed_user_25",
      sellerName: "Freqtrade",
      starCount: 5670,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "Python", framework: "Custom", license: "GPL-3.0", model: "Various ML", apiType: "REST + Telegram", deploymentType: "Docker/Local" },
    },
    {
      title: "Hummingbot",
      slug: "hummingbot-26",
      description: "Open-source market making and arbitrage bot for crypto exchanges — supports 40+ exchanges with customizable strategies and community templates.",
      categorySlug: "ai-agents",
      spaceSlug: "trading-bots",
      tags: ["market-making", "arbitrage", "crypto", "open-source"],
      isFree: true,
      repoUrl: "https://github.com/hummingbot/hummingbot",
      sellerClerkId: "seed_user_26",
      sellerName: "Hummingbot Foundation",
      starCount: 4230,
      isFeatured: false,
      status: "active" as const,
      metadata: { language: "Python", framework: "Custom", license: "Apache 2.0", model: "N/A", apiType: "REST + WebSocket", deploymentType: "Docker/Local" },
    },
    {
      title: "V0 by Vercel",
      slug: "v0-vercel-27",
      description: "AI-powered UI generator that creates React components and full pages from text descriptions using shadcn/ui — outputs clean, production-ready Next.js code.",
      categorySlug: "vibe-coded-apps",
      spaceSlug: "website-builders",
      tags: ["react", "nextjs", "ui", "generation"],
      isFree: false,
      price: "20.00",
      demoUrl: "https://v0.dev",
      sellerClerkId: "seed_user_27",
      sellerName: "Vercel",
      starCount: 6780,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "TypeScript", framework: "Next.js + shadcn/ui", license: "Proprietary", model: "Custom", apiType: "Web", deploymentType: "Vercel" },
    },
    {
      title: "Bolt.new",
      slug: "bolt-new-28",
      description: "Full-stack AI app builder that runs entirely in the browser — generates, previews, and deploys web applications using WebContainers technology.",
      categorySlug: "vibe-coded-apps",
      spaceSlug: "website-builders",
      tags: ["full-stack", "browser", "webcontainers", "deployment"],
      isFree: false,
      price: "20.00",
      demoUrl: "https://bolt.new",
      sellerClerkId: "seed_user_28",
      sellerName: "StackBlitz",
      starCount: 5430,
      isFeatured: true,
      status: "active" as const,
      metadata: { language: "TypeScript", framework: "Various", license: "Proprietary", model: "Claude + Custom", apiType: "Web", deploymentType: "StackBlitz" },
    },
  ];

  const sidebarUpdates: Record<string, string> = {
    "ai-agents": `Welcome to **s/ai-agents** — the hub for autonomous AI systems.

**Key topics:**
- [What Are AI Agents?](/wiki/what-are-ai-agents) — fundamentals of autonomous AI
- [AI Agent Frameworks](/wiki/ai-agent-frameworks) — LangChain, AutoGen, CrewAI
- [Multi-Agent Orchestration](/wiki/multi-agent-orchestration) — coordinating teams of agents
- [RAG Pipeline Architecture](/wiki/rag-pipeline-architecture) — building retrieval systems
- [Building Your First Agent](/wiki/building-your-first-agent) — step-by-step tutorial

**Popular tags:** react-pattern, tool-use, multi-agent, browser-automation, research`,

    "kalshi-bots": `Welcome to **s/kalshi-bots** — prediction market automation.

**Key topics:**
- [Kalshi Prediction Markets Guide](/wiki/kalshi-prediction-markets-guide) — how Kalshi works
- [Building Kalshi Bots](/wiki/building-kalshi-bots) — getting started with automation
- [Kalshi API Integration Guide](/wiki/kalshi-api-integration-guide) — building data pipelines

**Popular tags:** kalshi, prediction-markets, trading, probability, bankroll

**Getting started?** Read our prediction markets guide, then learn to build your first bot.`,

    "vibe-coded-apps": `Welcome to **s/vibe-coded-apps** — apps built by describing, not coding.

**Key topics:**
- [Vibe Coding Explained](/wiki/vibe-coding-explained) — what is vibe coding?
- [Vibe Coding Best Practices](/wiki/vibe-coding-best-practices) — tips for effective AI coding
- [Vibe-Coded App Showcase](/wiki/vibe-coded-app-showcase) — real apps built with AI

**Popular tags:** cursor, replit-agent, prompt-to-app, no-code, bolt

**Getting started?** Read our explainer, then check out the showcase for inspiration.`,

    "ai-assistants": `Welcome to **s/ai-assistants** — your AI copilot hub.

**Key topics:**
- [AI Assistants Overview](/wiki/ai-assistants-overview) — landscape of AI assistants
- [AI Writing Assistants Guide](/wiki/ai-writing-assistants-guide) — grammar to ghost-writing
- [AI Personal Productivity](/wiki/ai-personal-productivity) — automate your workflow

**Popular tags:** code-completion, meeting-notes, writing-assistants, productivity

**Getting started?** Explore our overview to find the right AI assistant for your workflow.`,

    "llm-retrieval": `Welcome to **s/llm-retrieval** — the hub for LLM grounding infrastructure.

**Key topics:**
- [RAG Pipeline Architecture](/wiki/rag-pipeline-architecture) — building retrieval systems
- [The LLM Landscape in 2025](/wiki/llm-landscape-2025) — models and providers
- Embedding models and vector databases
- Hybrid search combining dense and sparse retrieval

**Popular tags:** embeddings, vector-search, reranking, hybrid-search, attribution

**Strategy:** Build a retrieval layer that LLMs query before answering, grounding responses in real code, docs, and knowledge base content.`,

    "data-pipelines": `Welcome to **s/data-pipelines** — build AI-ready datasets at scale.

**Key topics:**
- [Automated Data Pipelines](/wiki/automated-data-pipelines) — ETL, ELT, and self-healing
- [Natural Language to SQL](/wiki/natural-language-to-sql) — querying databases with AI
- Bulk data ingestion and license filtering
- Chunking strategies and normalization

**Popular tags:** ingestion, chunking, normalization, licensing, batch-processing

**Key insight:** Before there are users, every source must be free or near-free at ingest time, and the heavy lifting must happen in batch on cheap compute.`,

    "coding-tools": `Welcome to **s/coding-tools** — AI-powered developer tools and workflows.

**Key topics:**
- [AI Coding Assistants Compared](/wiki/ai-coding-assistants-compared) — Copilot vs Cursor vs Cody
- [AI Code Review Tools](/wiki/ai-code-review-tools) — automated PR quality
- [AI Test Generation](/wiki/ai-test-generation) — automated testing with LLMs

**Popular tags:** code-completion, refactoring, testing, ci-cd, ide

**Getting started?** Check out our comparison guide to find the right AI coding tool for your workflow.`,

    "content-creation": `Welcome to **s/content-creation** — AI tools for creating content at scale.

**Key topics:**
- [AI Content Writing Tools](/wiki/ai-content-writing-tools) — blog posts to marketing copy
- [AI Video Generation](/wiki/ai-video-generation) — text-to-video with Sora, Runway
- [AI Image Generation](/wiki/ai-image-generation-tools) — DALL-E, Midjourney, Stable Diffusion

**Popular tags:** writing, video, image-generation, marketing, seo

**Trending:** AI video generation is transforming content creation — from short-form social clips to full marketing videos.`,

    "data-analysis": `Welcome to **s/data-analysis** — let AI crunch your data.

**Key topics:**
- [Natural Language to SQL](/wiki/natural-language-to-sql) — query databases in plain English
- [AI Data Visualization](/wiki/ai-data-visualization) — automated charts and dashboards
- [Automated Data Pipelines](/wiki/automated-data-pipelines) — ETL, ELT, and self-healing pipelines

**Popular tags:** sql, visualization, dashboards, etl, csv-analysis

**Getting started?** Try NL-to-SQL tools to query your databases without writing SQL.`,

    "legal-ai": `Welcome to **s/legal-ai** — AI meets the law.

**Key topics:**
- [AI Contract Generation](/wiki/ai-contract-generation) — automated legal documents
- [AI Legal Research](/wiki/ai-legal-research) — finding case law with LLMs
- [AI Compliance Tools](/wiki/ai-compliance-tools) — regulatory analysis

**Popular tags:** contracts, legal-research, compliance, regulation

**Important:** AI-generated legal documents are not legal advice. Always have a licensed attorney review important agreements.`,

    "open-source-models": `Welcome to **s/open-source-models** — the open-weight revolution.

**Key topics:**
- [Open Source LLM Landscape](/wiki/open-source-llm-landscape) — LLaMA, Mistral, Phi, and more
- [Running LLMs Locally](/wiki/running-llms-locally) — Ollama, llama.cpp, vLLM
- [Fine-Tuning Guide](/wiki/llm-fine-tuning-guide) — LoRA, QLoRA, and full fine-tuning

**Popular tags:** llama, mistral, quantization, fine-tuning, gguf, local-inference

**Quick start:** Install [Ollama](https://ollama.ai) and run \`ollama run llama3:8b\` to try open-source LLMs locally.`,

    "prompt-engineering": `Welcome to **s/prompt-engineering** — master the art of prompting.

**Key topics:**
- [Prompt Engineering Fundamentals](/wiki/prompt-engineering-fundamentals) — zero-shot, few-shot, CoT
- [Advanced Prompt Patterns](/wiki/advanced-prompt-patterns) — ReAct, Tree-of-Thought, Self-Ask
- [Prompt Evaluation Frameworks](/wiki/prompt-evaluation-frameworks) — measuring prompt quality

**Popular tags:** chain-of-thought, few-shot, system-prompts, evaluation, rag

**Getting started?** Read our fundamentals guide, then level up with advanced patterns.`,

    "trading-bots": `Welcome to **s/trading-bots** — algorithmic trading with AI.

**Key topics:**
- [Algorithmic Trading with AI](/wiki/algorithmic-trading-with-ai) — strategies, tools, risks
- [Crypto Trading Bots](/wiki/crypto-trading-bots) — automated cryptocurrency trading
- [Prediction Market Strategies](/wiki/prediction-market-strategies) — Kalshi and Polymarket bots

**Popular tags:** backtesting, crypto, prediction-markets, risk-management, dca

**Warning:** Trading bots involve financial risk. Always paper trade before deploying with real capital.`,

    "website-builders": `Welcome to **s/website-builders** — AI meets web development.

**Key topics:**
- [AI Website Builders Compared](/wiki/ai-website-builders-compared) — V0, Bolt, Lovable, Replit
- [AI Landing Page Generators](/wiki/ai-landing-page-generators) — converting pages in minutes
- [AI Full-Stack Generators](/wiki/ai-fullstack-generators) — idea to deployed application

**Popular tags:** v0, bolt, landing-pages, full-stack, saas

**Getting started?** Try V0 for quick UI components or Replit Agent for full-stack applications.`,
  };

  console.log("Inserting wiki articles...");
  for (const article of newWikiArticles) {
    try {
      await db.insert(wikiArticlesTable).values(article).onConflictDoNothing();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message.slice(0, 80) : String(e);
      console.log(`  Wiki article '${article.slug}' skipped: ${msg}`);
    }
  }
  console.log(`  Inserted up to ${newWikiArticles.length} wiki articles`);

  console.log("Inserting glossary terms...");
  for (const term of newGlossaryTerms) {
    try {
      await db.insert(glossaryTermsTable).values(term).onConflictDoNothing();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message.slice(0, 80) : String(e);
      console.log(`  Glossary term '${term.slug}' skipped: ${msg}`);
    }
  }
  console.log(`  Inserted up to ${newGlossaryTerms.length} glossary terms`);

  console.log("Inserting listings...");
  for (const listing of newListings) {
    try {
      await db.insert(listingsTable).values(listing).onConflictDoNothing();
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message.slice(0, 80) : String(e);
      console.log(`  Listing '${listing.slug}' skipped: ${msg}`);
    }
  }
  console.log(`  Inserted up to ${newListings.length} listings`);

  console.log("Updating space sidebar content...");
  for (const [slug, content] of Object.entries(sidebarUpdates)) {
    await db.update(spacesTable)
      .set({ sidebarContent: content })
      .where(eq(spacesTable.slug, slug));
    console.log(`  Updated sidebar for ${slug}`);
  }

  console.log("Updating space counts...");
  await db.execute(sql`
    UPDATE spaces SET
      wiki_count = (SELECT COUNT(*) FROM wiki_articles WHERE wiki_articles.space_slug = spaces.slug),
      listing_count = (SELECT COUNT(*) FROM listings WHERE listings.space_slug = spaces.slug AND listings.status = 'active')
  `);
  console.log("  Space counts updated");

  const wikiCount = await db.execute(sql`SELECT COUNT(*) as count FROM wiki_articles`);
  const glossaryCount = await db.execute(sql`SELECT COUNT(*) as count FROM glossary_terms`);
  const listingCount = await db.execute(sql`SELECT COUNT(*) as count FROM listings WHERE status = 'active'`);
  console.log("\n--- Final Counts ---");
  console.log(`Wiki articles: ${wikiCount.rows[0].count}`);
  console.log(`Glossary terms: ${glossaryCount.rows[0].count}`);
  console.log(`Active listings: ${listingCount.rows[0].count}`);

  console.log("\n--- Per-Space Validation ---");
  const spaceCounts = await db.execute(sql`
    SELECT s.slug,
      (SELECT COUNT(*) FROM wiki_articles WHERE wiki_articles.space_slug = s.slug) as wiki_count,
      (SELECT COUNT(*) FROM listings WHERE listings.space_slug = s.slug AND listings.status = 'active') as listing_count,
      CASE WHEN s.sidebar_content IS NOT NULL AND LENGTH(s.sidebar_content) > 50 THEN true ELSE false END as has_sidebar
    FROM spaces s
    ORDER BY s.slug
  `);
  let failures = 0;
  for (const row of spaceCounts.rows) {
    const wc = Number(row.wiki_count);
    const lc = Number(row.listing_count);
    const ok = wc >= 3 ? "OK" : "FAIL";
    if (ok === "FAIL") failures++;
    console.log(`  ${row.slug}: wiki=${wc} (${ok}) listings=${lc} sidebar=${row.has_sidebar}`);
  }
  if (failures > 0) {
    console.error(`\nVALIDATION FAILED: ${failures} space(s) have fewer than 3 wiki articles`);
    process.exitCode = 1;
  } else {
    console.log("\nAll spaces have >= 3 wiki articles. Validation passed.");
  }

  await pool.end();
  console.log("\nContent expansion seed complete!");
}

seedContentExpansion().catch(console.error);
