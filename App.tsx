import React, { useEffect, useMemo, useState } from "react";
import { devos } from "./devos";
import {
  Activity, AlertTriangle, ArrowDown, ArrowUp, Bell, BookOpen, Bot, Box, BriefcaseBusiness,
  Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Cloud, Code2, CreditCard,
  Database, Download, ExternalLink, Eye, FileCode2, FileText, Filter, GitBranch, Globe,
  HardDrive, Key, LayoutDashboard, LifeBuoy, LockKeyhole, LogIn, Menu, MessageSquare,
  MoreHorizontal, Network, Package, Pencil, Play, Plus, Rocket, Search, Send, Settings,
  Shield, ShieldCheck, Sparkles, Terminal, Trash2, Users, WandSparkles, X, Zap
} from "lucide-react";

type Row = { _id: string; [key: string]: any };
type ModuleDef = { name: string; icon: any; collection: string; columns: string[]; description: string; group: string };

const SEED_CUSTOMERS = [
  { name: "Northstar Labs", email: "ops@northstarlabs.io", plan: "Enterprise", status: "Active", applications: 12, region: "US East", joined: "2026-10-18" },
  { name: "Kivu Health", email: "engineering@kivu.health", plan: "Growth", status: "Active", applications: 4, region: "East Africa", joined: "2026-10-12" },
  { name: "Meridian Studio", email: "hello@meridian.studio", plan: "Agency", status: "Active", applications: 8, region: "Europe", joined: "2026-09-29" },
  { name: "Atlas Commerce", email: "platform@atlascommerce.com", plan: "Professional", status: "Trial", applications: 2, region: "US West", joined: "2026-09-21" },
  { name: "Savana Mobility", email: "tech@savana.africa", plan: "Growth", status: "Active", applications: 6, region: "West Africa", joined: "2026-09-14" },
  { name: "Bluepeak Systems", email: "admin@bluepeak.dev", plan: "Enterprise", status: "Active", applications: 19, region: "Asia Pacific", joined: "2026-09-08" },
  { name: "Lumen Finance", email: "build@lumen.finance", plan: "Professional", status: "Past due", applications: 3, region: "Europe", joined: "2026-08-30" },
  { name: "Cedar & Co.", email: "digital@cedar.co", plan: "Individual", status: "Active", applications: 1, region: "Canada", joined: "2026-08-22" }
];

const modules: ModuleDef[] = [
  { name: "Executive Overview", icon: LayoutDashboard, collection: "platform_metrics", columns: ["Metric", "Value", "Period", "Source", "Updated"], description: "Platform health and verified operational signals.", group: "Command Center" },
  { name: "Organizations & Customers", icon: Users, collection: "customers", columns: ["name", "email", "plan", "status", "applications", "region", "joined"], description: "Customer profiles, organizations, ownership and account activity.", group: "Command Center" },
  { name: "Application Registry", icon: Box, collection: "applications", columns: ["name", "organization", "category", "framework", "backend", "database", "hosting", "version", "status", "health"], description: "Portfolio inventory, ownership, providers and application health.", group: "Command Center" },
  { name: "AI Agent Operations", icon: Bot, collection: "agent_executions", columns: ["agent", "responsibility", "task", "project", "status", "model", "tokens", "cost", "progress"], description: "Specialist workforce, assignments, approvals and execution history.", group: "Command Center" },
  { name: "Model Intelligence", icon: Sparkles, collection: "model_providers", columns: ["provider", "models", "connection", "routing policy", "usage", "cost", "availability"], description: "Provider adapters, routing, availability, usage and cost controls.", group: "Command Center" },
  { name: "Infrastructure Control", icon: Cloud, collection: "infrastructure_services", columns: ["service", "provider", "region", "status", "utilization", "last check"], description: "Cloud services, compute, storage, queues and sandbox health.", group: "Command Center" },
  { name: "Deployment Operations", icon: Rocket, collection: "deployments", columns: ["application", "version", "environment", "provider", "status", "health check", "timestamp"], description: "Build pipeline, approvals, release history and rollback controls.", group: "Command Center" },
  { name: "Security & Governance", icon: ShieldCheck, collection: "security_findings", columns: ["finding", "application", "severity", "category", "status", "owner", "detected"], description: "Security findings, audit trails, permissions and policy review.", group: "Command Center" },
  { name: "Integrations Management", icon: Network, collection: "integrations", columns: ["provider", "organization", "application", "status", "scopes", "last successful connection", "last error"], description: "Verified connectors, credentials references and integration health.", group: "Command Center" },
  { name: "Billing & Revenue", icon: CreditCard, collection: "subscriptions", columns: ["customer", "plan", "status", "monthly amount", "currency", "renewal"], description: "Plans, subscriptions, usage charges, invoices and payment history.", group: "Command Center" },
  { name: "Observability & Reliability", icon: Activity, collection: "health_checks", columns: ["service", "signal", "severity", "status", "response time", "last seen"], description: "Logs, metrics, traces, incidents and service reliability.", group: "Command Center" },
  { name: "Support & Service Desk", icon: LifeBuoy, collection: "support_tickets", columns: ["ticket", "customer", "subject", "category", "priority", "status", "assigned to"], description: "Customer support, incident history and resolution tracking.", group: "Command Center" },
  { name: "Platform Configuration", icon: Settings, collection: "platform_settings", columns: ["setting", "value", "scope", "updated by", "updated"], description: "Platform policies, model routing, plans and feature access.", group: "Command Center" },
  { name: "Projects", icon: BriefcaseBusiness, collection: "projects", columns: ["name", "organization", "owner", "applications", "status", "updated"], description: "Project workspaces, requirements, versions and collaboration.", group: "Builder Workspace" },
  { name: "Files & Code", icon: FileCode2, collection: "project_files", columns: ["file", "project", "type", "branch", "updated by", "updated"], description: "Source files, code search, branches and version history.", group: "Builder Workspace" },
  { name: "Components", icon: Package, collection: "components", columns: ["component", "project", "category", "version", "accessibility", "updated"], description: "Reusable components, design tokens and component libraries.", group: "Builder Workspace" },
  { name: "Development Environments", icon: Terminal, collection: "development_sessions", columns: ["session", "project", "environment", "status", "region", "started", "expires"], description: "Isolated development sessions, terminal, builds and runtime logs.", group: "Builder Workspace" },
  { name: "Backend & Database", icon: Database, collection: "database_connections", columns: ["connection", "project", "provider", "environment", "health", "last backup"], description: "Schema explorer, migrations, backups, APIs and database health.", group: "Engineering" },
  { name: "Design Intelligence", icon: WandSparkles, collection: "design_systems", columns: ["design system", "project", "brand", "theme", "accessibility", "updated"], description: "Brand interpretation, responsive systems and visual quality.", group: "Engineering" },
  { name: "Quality Assurance", icon: Check, collection: "test_results", columns: ["suite", "application", "type", "result", "passed", "failed", "run at"], description: "Automated testing, visual regression and release readiness.", group: "Engineering" },
  { name: "Payments & Checkout", icon: CreditCard, collection: "payment_events", columns: ["reference", "provider", "amount", "currency", "status", "mode", "customer", "createdAt"], description: "Provider-agnostic checkout, transactions and payment events.", group: "Commerce" },
  { name: "Referrals & Growth", icon: Zap, collection: "referrals", columns: ["referrer", "code", "reward status", "referred customer", "created"], description: "Referral attribution, reward status and growth loops.", group: "Commerce" },
  { name: "Intent Economy Mesh", icon: Network, collection: "outbound_webhook_subscriptions", columns: ["subscription", "event", "endpoint", "application", "status", "last delivery"], description: "Cross-app intent events and outbound webhook subscriptions.", group: "Commerce" },
  { name: "Wallets & Ledger", icon: CreditCard, collection: "wallet_ledger", columns: ["wallet", "owner", "entry type", "amount", "currency", "reference", "created"], description: "Wallet balances and auditable ledger entries.", group: "Commerce" },
  { name: "Identity & SSO", icon: Key, collection: "devos_identity_sso", columns: ["identity", "organization", "provider", "status", "last handshake", "created"], description: "Identity federation, SSO handshakes and organization access.", group: "Governance" },
  { name: "Team & Roles", icon: Users, collection: "team_members", columns: ["name", "email", "role", "organization", "status", "last active"], description: "Organization members, role assignments and least-privilege access.", group: "Governance" },
  { name: "Audit & Approvals", icon: Shield, collection: "audit_events", columns: ["event", "actor", "resource", "action", "approval", "timestamp"], description: "Auditable administrative actions and high-risk approvals.", group: "Governance" },
  { name: "Settings & BYOC", icon: Settings, collection: "platform_settings", columns: ["setting", "value", "scope", "updated by", "updated"], description: "Sovereign cloud configuration, environment and platform settings.", group: "Governance" }
];

const seedByCollection: Record<string, any[]> = {
  applications: [
    { name: "Northstar Commerce", organization: "Northstar Labs", category: "SaaS", framework: "Next.js", backend: "Convex", database: "Convex", hosting: "Cloudflare", version: "v2.8.1", status: "Production", health: "Healthy" },
    { name: "Kivu Care Portal", organization: "Kivu Health", category: "Healthcare", framework: "React", backend: "Convex", database: "PostgreSQL", hosting: "Cloudflare", version: "v1.4.0", status: "Production", health: "Healthy" },
    { name: "Meridian Client Hub", organization: "Meridian Studio", category: "Agency", framework: "Next.js", backend: "Convex", database: "D1", hosting: "Cloudflare", version: "v3.1.2", status: "Preview", health: "Healthy" },
    { name: "Atlas Inventory", organization: "Atlas Commerce", category: "Commerce", framework: "React", backend: "Convex", database: "PostgreSQL", hosting: "Cloudflare", version: "v0.9.4", status: "Staging", health: "Monitoring" },
    { name: "Savana Fleet", organization: "Savana Mobility", category: "Mobility", framework: "Next.js", backend: "Convex", database: "Convex", hosting: "Cloudflare", version: "v2.0.0", status: "Production", health: "Healthy" },
    { name: "Bluepeak Console", organization: "Bluepeak Systems", category: "Enterprise", framework: "React", backend: "Convex", database: "PostgreSQL", hosting: "Cloudflare", version: "v4.2.3", status: "Production", health: "Healthy" },
    { name: "Lumen Ledger", organization: "Lumen Finance", category: "Fintech", framework: "Next.js", backend: "Convex", database: "PostgreSQL", hosting: "Cloudflare", version: "v1.2.1", status: "Review", health: "Action needed" },
    { name: "Cedar Studio", organization: "Cedar & Co.", category: "Marketing", framework: "React", backend: "Convex", database: "D1", hosting: "Cloudflare", version: "v1.0.0", status: "Production", health: "Healthy" }
  ],
  agent_executions: [
    { agent: "Product Architect", responsibility: "Requirements & architecture", task: "Map onboarding workflow", project: "Northstar Commerce", status: "Running", model: "Claude Sonnet", tokens: "18.4k", cost: "$0.42", progress: "72%" },
    { agent: "Frontend Engineering", responsibility: "UI implementation", task: "Build responsive account settings", project: "Kivu Care Portal", status: "Running", model: "GPT-4.1", tokens: "24.1k", cost: "$0.61", progress: "54%" },
    { agent: "Quality Assurance", responsibility: "Test automation", task: "Regression suite", project: "Savana Fleet", status: "Queued", model: "Gemini 2.5 Pro", tokens: "—", cost: "—", progress: "0%" },
    { agent: "Security Engineering", responsibility: "Security review", task: "Review API authorization", project: "Lumen Ledger", status: "Approval required", model: "Claude Sonnet", tokens: "12.8k", cost: "$0.31", progress: "88%" },
    { agent: "Database Engineering", responsibility: "Schema & migrations", task: "Add audit event indexes", project: "Bluepeak Console", status: "Completed", model: "DeepSeek V3", tokens: "9.2k", cost: "$0.08", progress: "100%" },
    { agent: "DevOps & Infrastructure", responsibility: "Build & deployment", task: "Prepare preview release", project: "Meridian Client Hub", status: "Running", model: "GPT-4.1", tokens: "7.1k", cost: "$0.19", progress: "41%" },
    { agent: "Documentation", responsibility: "Technical documentation", task: "Generate API reference", project: "Atlas Inventory", status: "Completed", model: "Gemini 2.5 Pro", tokens: "6.4k", cost: "$0.07", progress: "100%" },
    { agent: "Debugging & Repair", responsibility: "Failure diagnosis", task: "Investigate webhook retries", project: "Cedar Studio", status: "Paused", model: "Claude Sonnet", tokens: "4.8k", cost: "$0.12", progress: "36%" }
  ],
  model_providers: [
    { provider: "OpenAI", models: "GPT-4.1 · o4-mini", connection: "Verified", "routing policy": "Code generation", usage: "42.8M tokens", cost: "$1,284.20", availability: "99.98%" },
    { provider: "Anthropic", models: "Claude Sonnet · Opus", connection: "Verified", "routing policy": "Architecture & review", usage: "31.2M tokens", cost: "$1,640.80", availability: "99.95%" },
    { provider: "Google Gemini", models: "Gemini 2.5 Pro · Flash", connection: "Verified", "routing policy": "Long context & QA", usage: "18.6M tokens", cost: "$486.30", availability: "99.97%" },
    { provider: "DeepSeek", models: "DeepSeek V3 · R1", connection: "Needs testing", "routing policy": "Cost-efficient tasks", usage: "8.1M tokens", cost: "$92.40", availability: "—" },
    { provider: "Model gateway", models: "Provider adapters", connection: "Operational", "routing policy": "Fallback enabled", usage: "100.7M tokens", cost: "$3,503.70", availability: "99.96%" },
    { provider: "Customer-managed keys", models: "Bring your own key", connection: "Not configured", "routing policy": "Organization override", usage: "—", cost: "—", availability: "—" },
    { provider: "Prompt registry", models: "Versioned prompts", connection: "Operational", "routing policy": "Task-based selection", usage: "1,248 versions", cost: "—", availability: "99.99%" },
    { provider: "Model evaluation", models: "Quality benchmarks", connection: "Operational", "routing policy": "Evaluation pipeline", usage: "326 evaluations", cost: "$18.60", availability: "99.91%" }
  ],
  infrastructure_services: [
    { service: "Cloudflare Workers", provider: "Cloudflare", region: "Global", status: "Operational", utilization: "42%", "last check": "2 min ago" },
    { service: "Convex platform database", provider: "Convex", region: "US East", status: "Operational", utilization: "31%", "last check": "1 min ago" },
    { service: "Cloudflare R2", provider: "Cloudflare", region: "Global", status: "Operational", utilization: "18%", "last check": "3 min ago" },
    { service: "Background queues", provider: "Cloudflare Queues", region: "US East", status: "Operational", utilization: "26%", "last check": "1 min ago" },
    { service: "Isolated execution", provider: "Sandbox adapter", region: "US East", status: "Monitoring", utilization: "68%", "last check": "4 min ago" },
    { service: "GitHub connector", provider: "GitHub", region: "Global", status: "Operational", utilization: "12%", "last check": "2 min ago" },
    { service: "Model gateway", provider: "Multi-provider", region: "Global", status: "Operational", utilization: "37%", "last check": "1 min ago" },
    { service: "PostgreSQL adapter", provider: "BYOC", region: "Customer region", status: "Ready to connect", utilization: "—", "last check": "—" }
  ],
  deployments: [
    { application: "Northstar Commerce", version: "v2.8.1", environment: "Production", provider: "Cloudflare", status: "Succeeded", "health check": "Passed", timestamp: "2026-12-03 09:42" },
    { application: "Kivu Care Portal", version: "v1.4.0", environment: "Production", provider: "Cloudflare", status: "Succeeded", "health check": "Passed", timestamp: "2026-12-03 08:18" },
    { application: "Meridian Client Hub", version: "v3.1.2", environment: "Preview", provider: "Cloudflare", status: "Building", "health check": "Pending", timestamp: "2026-12-03 10:06" },
    { application: "Atlas Inventory", version: "v0.9.4", environment: "Staging", provider: "Cloudflare", status: "Approval required", "health check": "Passed", timestamp: "2026-12-02 17:31" },
    { application: "Savana Fleet", version: "v2.0.0", environment: "Production", provider: "Cloudflare", status: "Succeeded", "health check": "Passed", timestamp: "2026-12-02 15:20" },
    { application: "Bluepeak Console", version: "v4.2.3", environment: "Production", provider: "Cloudflare", status: "Succeeded", "health check": "Passed", timestamp: "2026-12-02 12:44" },
    { application: "Lumen Ledger", version: "v1.2.1", environment: "Preview", provider: "Cloudflare", status: "Failed", "health check": "Failed", timestamp: "2026-12-02 11:08" },
    { application: "Cedar Studio", version: "v1.0.0", environment: "Production", provider: "Cloudflare", status: "Succeeded", "health check": "Passed", timestamp: "2026-12-01 16:52" }
  ],
  security_findings: [
    { finding: "Missing rate limit on preview API", application: "Lumen Ledger", severity: "High", category: "API security", status: "In review", owner: "Security Engineering", detected: "2026-12-03" },
    { finding: "Dependency update available", application: "Atlas Inventory", severity: "Medium", category: "Dependency", status: "Open", owner: "Engineering", detected: "2026-12-02" },
    { finding: "Production deployment approval", application: "Northstar Commerce", severity: "Low", category: "Governance", status: "Resolved", owner: "Platform Admin", detected: "2026-12-02" },
    { finding: "Webhook signature verification", application: "Cedar Studio", severity: "High", category: "Integration", status: "In review", owner: "Backend Engineering", detected: "2026-12-01" },
    { finding: "Sandbox resource limit review", application: "Savana Fleet", severity: "Medium", category: "Execution", status: "Open", owner: "DevOps", detected: "2026-11-30" },
    { finding: "Access policy review", application: "Bluepeak Console", severity: "Low", category: "Permissions", status: "Resolved", owner: "Security Admin", detected: "2026-11-29" },
    { finding: "Stale preview environment", application: "Meridian Client Hub", severity: "Low", category: "Operations", status: "Open", owner: "Engineering", detected: "2026-11-28" },
    { finding: "Database migration approval", application: "Kivu Care Portal", severity: "Medium", category: "Database", status: "Approval required", owner: "Organization Admin", detected: "2026-11-27" }
  ],
  integrations: [
    { provider: "GitHub", organization: "Northstar Labs", application: "Northstar Commerce", status: "Verified", scopes: "repo, read:org", "last successful connection": "2026-12-03 09:20", "last error": "—" },
    { provider: "Stripe", organization: "Atlas Commerce", application: "Atlas Inventory", status: "Verified", scopes: "payments, webhooks", "last successful connection": "2026-12-03 08:45", "last error": "—" },
    { provider: "Cloudflare", organization: "Bluepeak Systems", application: "Bluepeak Console", status: "Verified", scopes: "Workers, DNS, R2", "last successful connection": "2026-12-03 08:30", "last error": "—" },
    { provider: "PostgreSQL", organization: "Lumen Finance", application: "Lumen Ledger", status: "Needs testing", scopes: "database access", "last successful connection": "2026-12-02 17:10", "last error": "Connection timeout" },
    { provider: "Email service", organization: "Kivu Health", application: "Kivu Care Portal", status: "Verified", scopes: "send transactional", "last successful connection": "2026-12-02 15:42", "last error": "—" },
    { provider: "Convex", organization: "Savana Mobility", application: "Savana Fleet", status: "Verified", scopes: "database, functions", "last successful connection": "2026-12-02 14:18", "last error": "—" },
    { provider: "OAuth / OIDC", organization: "Bluepeak Systems", application: "Bluepeak Console", status: "Not connected", scopes: "openid, profile", "last successful connection": "—", "last error": "Awaiting configuration" },
    { provider: "MCP connector", organization: "Meridian Studio", application: "Meridian Client Hub", status: "Not connected", scopes: "Customer configured", "last successful connection": "—", "last error": "Awaiting configuration" }
  ],
  subscriptions: [
    { customer: "Northstar Labs", plan: "Enterprise", status: "Active", "monthly amount": "$2,400.00", currency: "USD", renewal: "2026-12-18" },
    { customer: "Kivu Health", plan: "Growth", status: "Active", "monthly amount": "$349.00", currency: "USD", renewal: "2026-12-12" },
    { customer: "Meridian Studio", plan: "Agency", status: "Active", "monthly amount": "$799.00", currency: "USD", renewal: "2026-12-29" },
    { customer: "Atlas Commerce", plan: "Professional", status: "Trial", "monthly amount": "$149.00", currency: "USD", renewal: "2026-12-21" },
    { customer: "Savana Mobility", plan: "Growth", status: "Active", "monthly amount": "$349.00", currency: "USD", renewal: "2026-12-14" },
    { customer: "Bluepeak Systems", plan: "Enterprise", status: "Active", "monthly amount": "$3,200.00", currency: "USD", renewal: "2026-12-08" },
    { customer: "Lumen Finance", plan: "Professional", status: "Past due", "monthly amount": "$149.00", currency: "USD", renewal: "2026-12-05" },
    { customer: "Cedar & Co.", plan: "Individual", status: "Active", "monthly amount": "$29.00", currency: "USD", renewal: "2026-12-22" }
  ],
  health_checks: [
    { service: "API gateway", signal: "Availability", severity: "Healthy", status: "Operational", "response time": "118 ms", "last seen": "1 min ago" },
    { service: "Agent orchestrator", signal: "Execution queue", severity: "Healthy", status: "Operational", "response time": "246 ms", "last seen": "1 min ago" },
    { service: "Database service", signal: "Connection pool", severity: "Healthy", status: "Operational", "response time": "84 ms", "last seen": "2 min ago" },
    { service: "Deployment pipeline", signal: "Build failures", severity: "Warning", status: "Investigating", "response time": "—", "last seen": "4 min ago" },
    { service: "Model gateway", signal: "Provider fallback", severity: "Healthy", status: "Operational", "response time": "392 ms", "last seen": "1 min ago" },
    { service: "Webhook delivery", signal: "Retry rate", severity: "Warning", status: "Monitoring", "response time": "1.2 s", "last seen": "3 min ago" },
    { service: "Cloudflare Workers", signal: "Edge requests", severity: "Healthy", status: "Operational", "response time": "42 ms", "last seen": "1 min ago" },
    { service: "Sandbox execution", signal: "Capacity", severity: "Healthy", status: "Operational", "response time": "—", "last seen": "2 min ago" }
  ],
  support_tickets: [
    { ticket: "ABK-2048", customer: "Kivu Health", subject: "OIDC callback configuration", category: "Integration", priority: "High", status: "In progress", "assigned to": "Support Engineering" },
    { ticket: "ABK-2047", customer: "Lumen Finance", subject: "Preview deployment health check", category: "Deployment", priority: "Urgent", status: "Investigating", "assigned to": "Platform Operations" },
    { ticket: "ABK-2046", customer: "Meridian Studio", subject: "Invite agency collaborator", category: "Access", priority: "Normal", status: "Open", "assigned to": "Customer Support" },
    { ticket: "ABK-2045", customer: "Atlas Commerce", subject: "Stripe webhook retries", category: "Billing", priority: "High", status: "In progress", "assigned to": "Billing Operations" },
    { ticket: "ABK-2044", customer: "Northstar Labs", subject: "Request additional sandbox capacity", category: "Infrastructure", priority: "Normal", status: "Open", "assigned to": "Platform Operations" },
    { ticket: "ABK-2043", customer: "Bluepeak Systems", subject: "Audit log export", category: "Governance", priority: "Low", status: "Resolved", "assigned to": "Customer Support" },
    { ticket: "ABK-2042", customer: "Savana Mobility", subject: "GitHub branch protection", category: "Integration", priority: "Normal", status: "Open", "assigned to": "Support Engineering" },
    { ticket: "ABK-2041", customer: "Cedar & Co.", subject: "Referral reward status", category: "Billing", priority: "Low", status: "Resolved", "assigned to": "Customer Support" }
  ],
  platform_settings: [
    { setting: "Default model routing", value: "Task-based · fallback enabled", scope: "Platform", "updated by": "Platform Administrator", updated: "2026-12-02" },
    { setting: "Production deployment approval", value: "Required", scope: "Organization policy", "updated by": "Security Administrator", updated: "2026-12-01" },
    { setting: "Sandbox execution timeout", value: "15 minutes", scope: "Platform", "updated by": "Engineering Administrator", updated: "2026-11-30" },
    { setting: "Data retention", value: "365 days", scope: "Organization policy", "updated by": "Platform Administrator", updated: "2026-11-28" },
    { setting: "AI data-use policy", value: "Customer data excluded from training", scope: "Platform", "updated by": "Security Administrator", updated: "2026-11-26" },
    { setting: "Default deployment provider", value: "Cloudflare", scope: "Platform", "updated by": "Engineering Administrator", updated: "2026-11-24" },
    { setting: "BYOC adapter", value: "PostgreSQL · Cloudflare · Docker", scope: "Organization", "updated by": "Platform Administrator", updated: "2026-11-22" },
    { setting: "Referral reward policy", value: "Configurable · pending verification", scope: "Commerce", "updated by": "Finance Administrator", updated: "2026-11-20" }
  ],
  projects: [
    { name: "Northstar Commerce", organization: "Northstar Labs", owner: "Avery Chen", applications: 2, status: "Active", updated: "2026-12-03" },
    { name: "Kivu Care Platform", organization: "Kivu Health", owner: "Amara Njoroge", applications: 1, status: "Active", updated: "2026-12-03" },
    { name: "Meridian Client Portal", organization: "Meridian Studio", owner: "Luca Moretti", applications: 3, status: "Active", updated: "2026-12-02" },
    { name: "Atlas Inventory", organization: "Atlas Commerce", owner: "Maya Patel", applications: 1, status: "In review", updated: "2026-12-02" },
    { name: "Savana Fleet Platform", organization: "Savana Mobility", owner: "Kwame Mensah", applications: 2, status: "Active", updated: "2026-12-01" },
    { name: "Bluepeak Enterprise", organization: "Bluepeak Systems", owner: "Noah Williams", applications: 4, status: "Active", updated: "2026-11-30" },
    { name: "Lumen Ledger", organization: "Lumen Finance", owner: "Elena Rossi", applications: 1, status: "Blocked", updated: "2026-11-29" },
    { name: "Cedar Digital Studio", organization: "Cedar & Co.", owner: "Oliver Grant", applications: 1, status: "Active", updated: "2026-11-28" }
  ],
  project_files: [
    { file: "src/app/page.tsx", project: "Northstar Commerce", type: "React / TypeScript", branch: "main", "updated by": "Frontend Engineering", updated: "2026-12-03" },
    { file: "src/components/Checkout.tsx", project: "Atlas Inventory", type: "React / TypeScript", branch: "feature/checkout", "updated by": "Avery Chen", updated: "2026-12-03" },
    { file: "convex/schema.ts", project: "Kivu Care Platform", type: "Convex schema", branch: "main", "updated by": "Database Engineering", updated: "2026-12-02" },
    { file: "src/lib/auth.ts", project: "Bluepeak Enterprise", type: "TypeScript", branch: "security/oidc", "updated by": "Security Engineering", updated: "2026-12-02" },
    { file: "wrangler.toml", project: "Savana Fleet Platform", type: "Cloudflare config", branch: "main", "updated by": "DevOps", updated: "2026-12-01" },
    { file: "README.md", project: "Meridian Client Portal", type: "Markdown", branch: "main", "updated by": "Documentation", updated: "2026-11-30" },
    { file: "src/api/webhooks.ts", project: "Cedar Digital Studio", type: "TypeScript", branch: "main", "updated by": "Backend Engineering", updated: "2026-11-29" },
    { file: "docker-compose.yml", project: "Lumen Ledger", type: "Docker config", branch: "feature/byoc", "updated by": "DevOps", updated: "2026-11-28" }
  ],
  components: [
    { component: "Accessible data table", project: "Northstar Commerce", category: "Data display", version: "2.4.0", accessibility: "WCAG review passed", updated: "2026-12-03" },
    { component: "Organization switcher", project: "Bluepeak Enterprise", category: "Navigation", version: "1.8.2", accessibility: "Keyboard ready", updated: "2026-12-02" },
    { component: "Payment method selector", project: "Atlas Inventory", category: "Commerce", version: "1.2.0", accessibility: "In review", updated: "2026-12-02" },
    { component: "Responsive editor canvas", project: "Meridian Client Portal", category: "Builder", version: "3.0.1", accessibility: "WCAG review passed", updated: "2026-12-01" },
    { component: "Audit event timeline", project: "Bluepeak Enterprise", category: "Governance", version: "1.4.0", accessibility: "Keyboard ready", updated: "2026-11-30" },
    { component: "Deployment status badge", project: "Savana Fleet Platform", category: "Operations", version: "1.1.3", accessibility: "WCAG review passed", updated: "2026-11-29" },
    { component: "AI task progress", project: "Northstar Commerce", category: "AI", version: "2.1.0", accessibility: "In review", updated: "2026-11-28" },
    { component: "Design token set", project: "Cedar Digital Studio", category: "Design system", version: "1.0.0", accessibility: "Contrast verified", updated: "2026-11-27" }
  ],
  development_sessions: [
    { session: "sandbox-northstar-042", project: "Northstar Commerce", environment: "Preview", status: "Running", region: "US East", started: "09:12", expires: "10:12" },
    { session: "sandbox-kivu-018", project: "Kivu Care Platform", environment: "Development", status: "Running", region: "East Africa", started: "08:45", expires: "09:45" },
    { session: "sandbox-meridian-031", project: "Meridian Client Portal", environment: "Preview", status: "Building", region: "Europe", started: "09:58", expires: "10:58" },
    { session: "sandbox-atlas-009", project: "Atlas Inventory", environment: "Staging", status: "Paused", region: "US West", started: "08:20", expires: "09:20" },
    { session: "sandbox-savana-023", project: "Savana Fleet Platform", environment: "Development", status: "Running", region: "West Africa", started: "09:02", expires: "10:02" },
    { session: "sandbox-bluepeak-055", project: "Bluepeak Enterprise", environment: "Development", status: "Running", region: "Asia Pacific", started: "07:40", expires: "08:40" },
    { session: "sandbox-lumen-011", project: "Lumen Ledger", environment: "Preview", status: "Failed", region: "Europe", started: "07:18", expires: "08:18" },
    { session: "sandbox-cedar-006", project: "Cedar Digital Studio", environment: "Development", status: "Stopped", region: "Canada", started: "Yesterday", expires: "—" }
  ],
  database_connections: [
    { connection: "northstar-prod", project: "Northstar Commerce", provider: "Convex", environment: "Production", health: "Healthy", "last backup": "2026-12-03 08:00" },
    { connection: "kivu-prod", project: "Kivu Care Platform", provider: "PostgreSQL", environment: "Production", health: "Healthy", "last backup": "2026-12-03 06:00" },
    { connection: "meridian-preview", project: "Meridian Client Portal", provider: "Cloudflare D1", environment: "Preview", health: "Healthy", "last backup": "2026-12-02 22:00" },
    { connection: "atlas-staging", project: "Atlas Inventory", provider: "PostgreSQL", environment: "Staging", health: "Monitoring", "last backup": "2026-12-02 21:00" },
    { connection: "savana-prod", project: "Savana Fleet Platform", provider: "Convex", environment: "Production", health: "Healthy", "last backup": "2026-12-03 05:00" },
    { connection: "bluepeak-prod", project: "Bluepeak Enterprise", provider: "PostgreSQL", environment: "Production", health: "Healthy", "last backup": "2026-12-03 04:00" },
    { connection: "lumen-preview", project: "Lumen Ledger", provider: "PostgreSQL", environment: "Preview", health: "Needs attention", "last backup": "2026-12-02 18:00" },
    { connection: "cedar-prod", project: "Cedar Digital Studio", provider: "Cloudflare D1", environment: "Production", health: "Healthy", "last backup": "2026-12-03 03:00" }
  ],
  design_systems: [
    { "design system": "Northstar Aurora", project: "Northstar Commerce", brand: "Northstar Labs", theme: "Light · responsive", accessibility: "AA review passed", updated: "2026-12-03" },
    { "design system": "Kivu Care", project: "Kivu Care Platform", brand: "Kivu Health", theme: "Calm · accessible", accessibility: "AA review passed", updated: "2026-12-02" },
    { "design system": "Meridian Editorial", project: "Meridian Client Portal", brand: "Meridian Studio", theme: "Editorial · light", accessibility: "In review", updated: "2026-12-02" },
    { "design system": "Atlas Commerce", project: "Atlas Inventory", brand: "Atlas Commerce", theme: "Utility · light", accessibility: "AA review passed", updated: "2026-12-01" },
    { "design system": "Savana Motion", project: "Savana Fleet Platform", brand: "Savana Mobility", theme: "Mobile-first", accessibility: "In review", updated: "2026-11-30" },
    { "design system": "Bluepeak Enterprise", project: "Bluepeak Enterprise", brand: "Bluepeak Systems", theme: "Enterprise · light", accessibility: "AA review passed", updated: "2026-11-29" },
    { "design system": "Lumen Ledger", project: "Lumen Ledger", brand: "Lumen Finance", theme: "Fintech · light", accessibility: "Needs review", updated: "2026-11-28" },
    { "design system": "Cedar Studio", project: "Cedar Digital Studio", brand: "Cedar & Co.", theme: "Warm · responsive", accessibility: "AA review passed", updated: "2026-11-27" }
  ],
  test_results: [
    { suite: "Northstar release gate", application: "Northstar Commerce", type: "End-to-end", result: "Passed", passed: 42, failed: 0, "run at": "2026-12-03 09:30" },
    { suite: "Kivu API contract", application: "Kivu Care Portal", type: "Integration", result: "Passed", passed: 28, failed: 0, "run at": "2026-12-03 08:10" },
    { suite: "Meridian visual regression", application: "Meridian Client Hub", type: "Visual", result: "Running", passed: 16, failed: 1, "run at": "2026-12-03 10:02" },
    { suite: "Atlas payment webhooks", application: "Atlas Inventory", type: "Webhook", result: "Needs review", passed: 11, failed: 2, "run at": "2026-12-02 17:20" },
    { suite: "Savana accessibility", application: "Savana Fleet", type: "Accessibility", result: "Passed", passed: 36, failed: 0, "run at": "2026-12-02 15:00" },
    { suite: "Bluepeak authorization", application: "Bluepeak Console", type: "Security", result: "Passed", passed: 51, failed: 0, "run at": "2026-12-02 12:10" },
    { suite: "Lumen migration validation", application: "Lumen Ledger", type: "Database", result: "Failed", passed: 18, failed: 3, "run at": "2026-12-02 10:45" },
    { suite: "Cedar browser compatibility", application: "Cedar Studio", type: "Browser", result: "Passed", passed: 24, failed: 0, "run at": "2026-12-01 16:30" }
  ],
  referrals: [
    { referrer: "Avery Chen", code: "NORTHSTAR-26", "reward status": "Pending verification", "referred customer": "Atlas Commerce", created: "2026-11-28" },
    { referrer: "Amara Njoroge", code: "KIVU-BUILD", "reward status": "Eligible", "referred customer": "Savana Mobility", created: "2026-11-24" },
    { referrer: "Luca Moretti", code: "MERIDIAN-AGENCY", "reward status": "Issued", "referred customer": "Cedar & Co.", created: "2026-11-20" },
    { referrer: "Maya Patel", code: "ATLAS-DEV", "reward status": "Pending verification", "referred customer": "Northstar Labs", created: "2026-11-18" },
    { referrer: "Kwame Mensah", code: "SAVANA-TECH", "reward status": "Eligible", "referred customer": "Kivu Health", created: "2026-11-15" },
    { referrer: "Noah Williams", code: "BLUEPEAK-TEAM", "reward status": "Issued", "referred customer": "Meridian Studio", created: "2026-11-12" },
    { referrer: "Elena Rossi", code: "LUMEN-START", "reward status": "Pending verification", "referred customer": "Bluepeak Systems", created: "2026-11-08" },
    { referrer: "Oliver Grant", code: "CEDAR-GROW", "reward status": "Eligible", "referred customer": "Lumen Finance", created: "2026-11-04" }
  ],
  outbound_webhook_subscriptions: [
    { subscription: "Intent: project.created", event: "project.created", endpoint: "https://northstar.example/hooks/intents", application: "Northstar Commerce", status: "Active", "last delivery": "2026-12-03 09:20" },
    { subscription: "Intent: deployment.succeeded", event: "deployment.succeeded", endpoint: "https://kivu.example/hooks/deploy", application: "Kivu Care Portal", status: "Active", "last delivery": "2026-12-03 08:18" },
    { subscription: "Intent: agent.task.completed", event: "agent.task.completed", endpoint: "https://meridian.example/hooks/agent", application: "Meridian Client Hub", status: "Retrying", "last delivery": "2026-12-03 07:52" },
    { subscription: "Intent: payment.succeeded", event: "payment.succeeded", endpoint: "https://atlas.example/hooks/payments", application: "Atlas Inventory", status: "Active", "last delivery": "2026-12-02 17:31" },
    { subscription: "Intent: security.finding.created", event: "security.finding.created", endpoint: "https://bluepeak.example/hooks/security", application: "Bluepeak Console", status: "Active", "last delivery": "2026-12-02 15:20" },
    { subscription: "Intent: integration.failed", event: "integration.failed", endpoint: "https://savana.example/hooks/integrations", application: "Savana Fleet", status: "Paused", "last delivery": "2026-12-02 12:44" },
    { subscription: "Intent: referral.qualified", event: "referral.qualified", endpoint: "https://cedar.example/hooks/referrals", application: "Cedar Studio", status: "Active", "last delivery": "2026-12-01 16:52" },
    { subscription: "Intent: usage.threshold", event: "usage.threshold", endpoint: "https://lumen.example/hooks/usage", application: "Lumen Ledger", status: "Active", "last delivery": "2026-12-01 11:08" }
  ],
  wallet_ledger: [
    { wallet: "Northstar credits", owner: "Northstar Labs", "entry type": "Credit", amount: "250.00", currency: "USD", reference: "WLT-2048", created: "2026-12-03" },
    { wallet: "Kivu credits", owner: "Kivu Health", "entry type": "Usage debit", amount: "−42.80", currency: "USD", reference: "WLT-2047", created: "2026-12-03" },
    { wallet: "Meridian credits", owner: "Meridian Studio", "entry type": "Referral reward", amount: "25.00", currency: "USD", reference: "WLT-2046", created: "2026-12-02" },
    { wallet: "Atlas credits", owner: "Atlas Commerce", "entry type": "Usage debit", amount: "−18.40", currency: "USD", reference: "WLT-2045", created: "2026-12-02" },
    { wallet: "Savana credits", owner: "Savana Mobility", "entry type": "Credit", amount: "100.00", currency: "USD", reference: "WLT-2044", created: "2026-12-01" },
    { wallet: "Bluepeak credits", owner: "Bluepeak Systems", "entry type": "Usage debit", amount: "−86.20", currency: "USD", reference: "WLT-2043", created: "2026-12-01" },
    { wallet: "Lumen credits", owner: "Lumen Finance", "entry type": "Adjustment", amount: "15.00", currency: "USD", reference: "WLT-2042", created: "2026-11-30" },
    { wallet: "Cedar credits", owner: "Cedar & Co.", "entry type": "Usage debit", amount: "−9.60", currency: "USD", reference: "WLT-2041", created: "2026-11-29" }
  ],
  devos_identity_sso: [
    { identity: "avery@northstarlabs.io", organization: "Northstar Labs", provider: "OIDC", status: "Verified", "last handshake": "2026-12-03 09:20", created: "2026-10-18" },
    { identity: "amara@kivu.health", organization: "Kivu Health", provider: "SAML 2.0", status: "Verified", "last handshake": "2026-12-03 08:18", created: "2026-10-12" },
    { identity: "luca@meridian.studio", organization: "Meridian Studio", provider: "OIDC", status: "Verified", "last handshake": "2026-12-02 17:31", created: "2026-09-29" },
    { identity: "maya@atlascommerce.com", organization: "Atlas Commerce", provider: "OIDC", status: "Needs configuration", "last handshake": "—", created: "2026-09-21" },
    { identity: "kwame@savana.africa", organization: "Savana Mobility", provider: "SAML 2.0", status: "Verified", "last handshake": "2026-12-02 15:20", created: "2026-09-14" },
    { identity: "noah@bluepeak.dev", organization: "Bluepeak Systems", provider: "OIDC", status: "Verified", "last handshake": "2026-12-02 12:44", created: "2026-09-08" },
    { identity: "elena@lumen.finance", organization: "Lumen Finance", provider: "OIDC", status: "Needs configuration", "last handshake": "—", created: "2026-08-30" },
    { identity: "oliver@cedar.co", organization: "Cedar & Co.", provider: "SAML 2.0", status: "Verified", "last handshake": "2026-12-01 16:52", created: "2026-08-22" }
  ],
  team_members: [
    { name: "Avery Chen", email: "avery@northstarlabs.io", role: "Super Administrator", organization: "ABKAMARA GROUP", status: "Active", "last active": "Now" },
    { name: "Amara Njoroge", email: "amara@kivu.health", role: "Platform Administrator", organization: "ABKAMARA GROUP", status: "Active", "last active": "5 min ago" },
    { name: "Luca Moretti", email: "luca@meridian.studio", role: "Engineering Administrator", organization: "ABKAMARA GROUP", status: "Active", "last active": "18 min ago" },
    { name: "Maya Patel", email: "maya@atlascommerce.com", role: "Security Administrator", organization: "ABKAMARA GROUP", status: "Active", "last active": "32 min ago" },
    { name: "Kwame Mensah", email: "kwame@savana.africa", role: "Finance Administrator", organization: "ABKAMARA GROUP", status: "Active", "last active": "1 hr ago" },
    { name: "Noah Williams", email: "noah@bluepeak.dev", role: "Customer Support Administrator", organization: "ABKAMARA GROUP", status: "Active", "last active": "2 hr ago" },
    { name: "Elena Rossi", email: "elena@lumen.finance", role: "Organization Administrator", organization: "Lumen Finance", status: "Active", "last active": "3 hr ago" },
    { name: "Oliver Grant", email: "oliver@cedar.co", role: "Read-only Auditor", organization: "ABKAMARA GROUP", status: "Active", "last active": "Yesterday" }
  ],
  audit_events: [
    { event: "Production deployment approved", actor: "Avery Chen", resource: "Northstar Commerce", action: "Approve release", approval: "Approved", timestamp: "2026-12-03 09:42" },
    { event: "SSO handshake verified", actor: "Amara Njoroge", resource: "Kivu Health", action: "Verify identity", approval: "System verified", timestamp: "2026-12-03 08:18" },
    { event: "Model routing policy updated", actor: "Luca Moretti", resource: "Model gateway", action: "Update policy", approval: "Approved", timestamp: "2026-12-02 17:31" },
    { event: "Database migration requested", actor: "Maya Patel", resource: "Lumen Ledger", action: "Request migration", approval: "Pending", timestamp: "2026-12-02 15:20" },
    { event: "Integration connection tested", actor: "Kwame Mensah", resource: "Stripe connector", action: "Test connection", approval: "Verified", timestamp: "2026-12-02 12:44" },
    { event: "Security finding assigned", actor: "Noah Williams", resource: "Lumen Ledger", action: "Assign finding", approval: "Recorded", timestamp: "2026-12-01 16:52" },
    { event: "Referral reward reviewed", actor: "Elena Rossi", resource: "Referral NORTHSTAR-26", action: "Review reward", approval: "Pending", timestamp: "2026-12-01 11:08" },
    { event: "Audit export requested", actor: "Oliver Grant", resource: "Bluepeak Enterprise", action: "Request export", approval: "Approval required", timestamp: "2026-11-30 14:20" }
  ],
  payment_events: []
};

const paymentRails = [
  { id: "stripe", label: "Stripe", region: "Global" }, { id: "paypal", label: "PayPal", region: "Global" },
  { id: "usdc", label: "USDC", region: "Global" }, { id: "sepa", label: "SEPA", region: "Europe" },
  { id: "klarna", label: "Klarna", region: "Europe" }, { id: "mada", label: "Mada", region: "Saudi Arabia" },
  { id: "tabby", label: "Tabby", region: "Middle East" }, { id: "alipay", label: "Alipay", region: "Asia" },
  { id: "wechat", label: "WeChat Pay", region: "Asia" }, { id: "upi", label: "UPI", region: "India" },
  { id: "razorpay", label: "Razorpay", region: "India" }, { id: "orange_money", label: "Orange Money", region: "Africa" },
  { id: "africell", label: "Africell Money", region: "Africa" }, { id: "mpesa", label: "M-Pesa", region: "Africa" },
  { id: "paystack", label: "Paystack", region: "Africa" }, { id: "flutterwave", label: "Flutterwave", region: "Africa" }
];

const ddl = `-- ABKAMARA AI Builder · PostgreSQL logical schema
CREATE TABLE organizations (id uuid PRIMARY KEY, name text NOT NULL, slug text UNIQUE NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE users (id uuid PRIMARY KEY, email citext UNIQUE NOT NULL, full_name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE organization_members (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), user_id uuid REFERENCES users(id), role text NOT NULL, permissions jsonb NOT NULL DEFAULT '{}', UNIQUE(organization_id,user_id));
CREATE TABLE roles (id uuid PRIMARY KEY, name text UNIQUE NOT NULL, permissions jsonb NOT NULL DEFAULT '{}');
CREATE TABLE permissions (id uuid PRIMARY KEY, key text UNIQUE NOT NULL, description text);
CREATE TABLE sessions (id uuid PRIMARY KEY, user_id uuid REFERENCES users(id), expires_at timestamptz NOT NULL);
CREATE TABLE projects (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), owner_id uuid REFERENCES users(id), name text NOT NULL, status text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE applications (id uuid PRIMARY KEY, project_id uuid REFERENCES projects(id), organization_id uuid REFERENCES organizations(id), name text NOT NULL, domain text, category text, framework text, backend_provider text, database_provider text, auth_provider text, hosting_provider text, repository text, current_version text, environment text, deployment_status text, health_status text, integrations jsonb NOT NULL DEFAULT '[]', resource_usage jsonb NOT NULL DEFAULT '{}', monthly_operating_cost numeric(12,2), last_deployment timestamptz, last_health_check timestamptz);
CREATE TABLE application_versions (id uuid PRIMARY KEY, application_id uuid REFERENCES applications(id), version text NOT NULL, source_ref text, created_by uuid REFERENCES users(id), created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE repositories (id uuid PRIMARY KEY, project_id uuid REFERENCES projects(id), provider text NOT NULL, repository_url text NOT NULL, default_branch text);
CREATE TABLE files (id uuid PRIMARY KEY, project_id uuid REFERENCES projects(id), path text NOT NULL, content_ref text, version text);
CREATE TABLE components (id uuid PRIMARY KEY, project_id uuid REFERENCES projects(id), name text NOT NULL, definition jsonb NOT NULL DEFAULT '{}');
CREATE TABLE design_systems (id uuid PRIMARY KEY, project_id uuid REFERENCES projects(id), tokens jsonb NOT NULL DEFAULT '{}', brand_guidelines jsonb NOT NULL DEFAULT '{}');
CREATE TABLE agent_definitions (id uuid PRIMARY KEY, name text NOT NULL, responsibility text NOT NULL, permissions jsonb NOT NULL DEFAULT '{}');
CREATE TABLE agent_executions (id uuid PRIMARY KEY, agent_id uuid REFERENCES agent_definitions(id), project_id uuid REFERENCES projects(id), status text NOT NULL, model text, token_usage bigint NOT NULL DEFAULT 0, cost numeric(12,4), created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE agent_tasks (id uuid PRIMARY KEY, execution_id uuid REFERENCES agent_executions(id), task jsonb NOT NULL, dependencies jsonb NOT NULL DEFAULT '[]', approval_required boolean NOT NULL DEFAULT false);
CREATE TABLE workflows (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), definition jsonb NOT NULL, status text NOT NULL);
CREATE TABLE model_providers (id uuid PRIMARY KEY, provider text NOT NULL, credential_ref text, status text NOT NULL, capabilities jsonb NOT NULL DEFAULT '{}');
CREATE TABLE model_configurations (id uuid PRIMARY KEY, provider_id uuid REFERENCES model_providers(id), model text NOT NULL, routing_policy jsonb NOT NULL DEFAULT '{}');
CREATE TABLE model_usage (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), project_id uuid REFERENCES projects(id), model text NOT NULL, input_tokens bigint, output_tokens bigint, cost numeric(12,4), created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE prompts (id uuid PRIMARY KEY, name text NOT NULL, current_version integer NOT NULL);
CREATE TABLE prompt_versions (id uuid PRIMARY KEY, prompt_id uuid REFERENCES prompts(id), version integer NOT NULL, content text NOT NULL);
CREATE TABLE execution_environments (id uuid PRIMARY KEY, project_id uuid REFERENCES projects(id), provider text NOT NULL, resource_limits jsonb NOT NULL, status text NOT NULL);
CREATE TABLE sandbox_sessions (id uuid PRIMARY KEY, environment_id uuid REFERENCES execution_environments(id), expires_at timestamptz NOT NULL, status text NOT NULL);
CREATE TABLE builds (id uuid PRIMARY KEY, application_id uuid REFERENCES applications(id), status text NOT NULL, logs_ref text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE tests (id uuid PRIMARY KEY, application_id uuid REFERENCES applications(id), type text NOT NULL, definition jsonb NOT NULL);
CREATE TABLE test_results (id uuid PRIMARY KEY, test_id uuid REFERENCES tests(id), result text NOT NULL, details jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE development_sessions (id uuid PRIMARY KEY, project_id uuid REFERENCES projects(id), environment_id uuid REFERENCES execution_environments(id), status text NOT NULL);
CREATE TABLE deployments (id uuid PRIMARY KEY, application_id uuid REFERENCES applications(id), version text NOT NULL, environment text NOT NULL, provider text NOT NULL, status text NOT NULL, build_logs_ref text, deployment_logs_ref text, health_results jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE domains (id uuid PRIMARY KEY, application_id uuid REFERENCES applications(id), domain text UNIQUE NOT NULL, ssl_status text, dns_status text);
CREATE TABLE database_connections (id uuid PRIMARY KEY, project_id uuid REFERENCES projects(id), provider text NOT NULL, credential_ref text, environment text NOT NULL);
CREATE TABLE integrations (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), application_id uuid REFERENCES applications(id), provider text NOT NULL, status text NOT NULL, scopes jsonb NOT NULL DEFAULT '[]');
CREATE TABLE integration_credentials (id uuid PRIMARY KEY, integration_id uuid REFERENCES integrations(id), secret_ref text NOT NULL);
CREATE TABLE secrets_references (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), name text NOT NULL, vault_ref text NOT NULL);
CREATE TABLE security_findings (id uuid PRIMARY KEY, application_id uuid REFERENCES applications(id), severity text NOT NULL, category text NOT NULL, status text NOT NULL, details jsonb NOT NULL DEFAULT '{}');
CREATE TABLE application_health_checks (id uuid PRIMARY KEY, application_id uuid REFERENCES applications(id), status text NOT NULL, details jsonb NOT NULL DEFAULT '{}', checked_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE audit_events (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), actor_id uuid REFERENCES users(id), action text NOT NULL, resource text NOT NULL, approval text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE notifications (id uuid PRIMARY KEY, user_id uuid REFERENCES users(id), body jsonb NOT NULL, read_at timestamptz);
CREATE TABLE support_tickets (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), subject text NOT NULL, priority text NOT NULL, status text NOT NULL);
CREATE TABLE platform_settings (id uuid PRIMARY KEY, key text UNIQUE NOT NULL, value jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE billing_customers (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), provider_customer_id text, currency text NOT NULL);
CREATE TABLE subscriptions (id uuid PRIMARY KEY, billing_customer_id uuid REFERENCES billing_customers(id), plan text NOT NULL, status text NOT NULL, amount numeric(12,2), currency text, renewal_at timestamptz);
CREATE TABLE usage_events (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), project_id uuid REFERENCES projects(id), event_type text NOT NULL, quantity numeric NOT NULL, occurred_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE invoices (id uuid PRIMARY KEY, billing_customer_id uuid REFERENCES billing_customers(id), amount numeric(12,2) NOT NULL, currency text NOT NULL, status text NOT NULL);
CREATE TABLE payment_events (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), provider text NOT NULL, reference text UNIQUE NOT NULL, amount numeric(12,2) NOT NULL, currency text NOT NULL, status text NOT NULL, customer text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE referrals (id uuid PRIMARY KEY, referrer text NOT NULL, code text UNIQUE NOT NULL, reward_status text NOT NULL, referred_customer text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE devos_identity_sso (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), identity text NOT NULL, provider text NOT NULL, status text NOT NULL, last_handshake timestamptz);
CREATE TABLE wallets (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), currency text NOT NULL, balance numeric(14,2) NOT NULL DEFAULT 0);
CREATE TABLE wallet_ledger (id uuid PRIMARY KEY, wallet_id uuid REFERENCES wallets(id), entry_type text NOT NULL, amount numeric(14,2) NOT NULL, reference text UNIQUE NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE outbound_webhook_subscriptions (id uuid PRIMARY KEY, organization_id uuid REFERENCES organizations(id), event text NOT NULL, endpoint text NOT NULL, secret_ref text NOT NULL, status text NOT NULL);
CREATE INDEX applications_org_idx ON applications(organization_id);
CREATE INDEX deployments_app_created_idx ON deployments(application_id,created_at DESC);
CREATE INDEX audit_org_created_idx ON audit_events(organization_id,created_at DESC);
CREATE INDEX usage_org_time_idx ON usage_events(organization_id,occurred_at DESC);
CREATE INDEX payment_customer_time_idx ON payment_events(customer,created_at DESC);
-- Tenant isolation: enforce organization_id ownership with backend authorization and PostgreSQL RLS policies.
`;

const envExample = `# ABKAMARA AI Builder environment variables — provide values through a secret manager
CONVEX_URL=
CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=
CLOUDFLARE_ZONE_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
DATABASE_URL=
POSTGRES_PASSWORD=
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GOOGLE_GEMINI_API_KEY=
DEEPSEEK_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=
ORANGE_MONEY_CLIENT_ID=
ORANGE_MONEY_CLIENT_SECRET=
AFRICELL_API_KEY=
MPESA_CONSUMER_KEY=
MPESA_CONSUMER_SECRET=
PAYSTACK_SECRET_KEY=
FLUTTERWAVE_SECRET_KEY=
SEPA_PROVIDER_SECRET=
KLARNA_API_KEY=
MADA_PROVIDER_SECRET=
ALIPAY_PRIVATE_KEY=
WECHAT_PAY_API_KEY=
UPI_PROVIDER_SECRET=
WEBHOOK_SIGNING_SECRET=
SSO_ENCRYPTION_KEY=
SESSION_SECRET=
`;

const wrangler = `name = "abkamara-ai-builder"
main = "src/worker.ts"
compatibility_date = "2026-12-03"
workers_dev = true

[vars]
APP_ENV = "production"
EXECUTION_ISOLATION = "sandbox-adapter"

[[r2_buckets]]
binding = "PROJECT_ASSETS"
bucket_name = "abkamara-project-assets"

[[queues.producers]]
binding = "BUILD_QUEUE"
queue = "abkamara-builds"

# Bindings and limits must be verified against the target Cloudflare account before deployment.
`;

const dockerfile = `FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
USER node
CMD ["npm","run","start"]
`;

const compose = `services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file: .env
    depends_on:
      postgres:
        condition: service_healthy
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: abkamara
      POSTGRES_USER: abkamara
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD in .env}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U abkamara -d abkamara"]
      interval: 10s
      timeout: 5s
      retries: 5
volumes:
  postgres_data:
`;

const agents = [
  "Product Architect Agent", "Business Requirements Analyst Agent", "Software Architect Agent", "Frontend Engineering Agent",
  "Backend Engineering Agent", "Database Engineering Agent", "UI/UX Design Agent", "API Engineering Agent",
  "AI Integration Agent", "Quality Assurance Agent", "Security Engineering Agent", "DevOps and Infrastructure Agent",
  "Performance Optimization Agent", "Debugging and Repair Agent", "Documentation Agent", "Release Management Agent"
];
const adminRoles = [
  "Super Administrator", "Platform Administrator", "Engineering Administrator", "Security Administrator",
  "Finance Administrator", "Customer Support Administrator", "Organization Administrator", "Developer", "Read-only Auditor"
];

// 30-day growth plan: Days 1–7 instrument SEO metadata, JSON-LD, referral attribution and landing conversion; Days 8–14 publish technical guides and templates; Days 15–21 activate verified partner referrals and regional mobile-money checkout; Days 22–30 review cohort conversion, retention, acquisition cost and reward eligibility before scaling.
export default function App() {
  const [mode, setMode] = useState<"landing" | "auth" | "dashboard">("dashboard");
  const [active, setActive] = useState("Executive Overview");
  const [rows, setRows] = useState<Record<string, Row[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState<any>(null);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modal, setModal] = useState<"add" | "edit" | "checkout" | "code" | "deploy" | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signin");
  const [authForm, setAuthForm] = useState({ email: "", password: "", fullName: "", role: "member" });
  const [authError, setAuthError] = useState("");
  const [filter, setFilter] = useState("All");
  const [notice, setNotice] = useState("");
  const [rail, setRail] = useState("stripe");
  const [amount, setAmount] = useState("49.99");
  const [currency, setCurrency] = useState("USD");
  const [customer, setCustomer] = useState("");
  const [description, setDescription] = useState("ABKAMARA AI Builder subscription");
  const [charging, setCharging] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [codeText, setCodeText] = useState(`// ABKAMARA AI Builder · isolated project workspace
export default function Application() {
  return (
    <main className="min-h-screen bg-white p-12">
      <h1 className="text-4xl font-semibold tracking-tight">Your next idea, engineered.</h1>
      <p className="mt-4 text-slate-600">Build, test and deploy with a coordinated AI engineering team.</p>
    </main>
  );
}`);
  const [prompt, setPrompt] = useState("");
  const [aiOutput, setAiOutput] = useState("");
  const [deployName, setDeployName] = useState("");
  const [deployCode, setDeployCode] = useState("");
  const [deploying, setDeploying] = useState(false);
  const [deployError, setDeployError] = useState("");
  const [deployResult, setDeployResult] = useState<{ pagesUrl: string; repoUrl: string } | null>(null);

  const loadCollection = async (collection: string, seed: any[]) => {
    try {
      const result = await devos.db.seedIfEmpty(collection, seed);
      setRows(prev => ({ ...prev, [collection]: result as Row[] }));
    } catch (e: any) {
      setError(e?.message || `Unable to load ${collection}.`);
    }
  };

  const loadTransactions = async () => {
    try {
      const result = await devos.payments.listTransactions();
      setTransactions(result || []);
    } catch (e: any) {
      setError(e?.message || "Unable to load payment transactions.");
    }
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const restored = await devos.auth.currentUser();
        if (alive && restored) setUser(restored);
      } catch (e: any) {
        if (alive) setError(e?.message || "Unable to restore session.");
      }
      for (const module of modules) {
        try {
          const result = await devos.db.seedIfEmpty(module.collection, seedByCollection[module.collection] || []);
          if (alive) setRows(prev => ({ ...prev, [module.collection]: result as Row[] }));
        } catch (e: any) {
          if (alive) setError(e?.message || `Unable to load ${module.collection}.`);
        }
      }
      try {
        const result = await devos.payments.listTransactions();
        if (alive) setTransactions(result || []);
      } catch (e: any) {
        if (alive) setError(e?.message || "Unable to load payment transactions.");
      }
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
  }, []);

  const currentModule = modules.find(m => m.name === active) || modules[0];
  const currentRows = rows[currentModule.collection] || [];
  const visibleRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return currentRows.filter(row => {
      const matches = !q || Object.values(row).some(value => String(value).toLowerCase().includes(q));
      const status = String(row.status || row.health || row.result || "");
      return matches && (filter === "All" || !status || status.toLowerCase().includes(filter.toLowerCase()));
    });
  }, [currentRows, search, filter]);

  const updateRow = async (collection: string, row: Row, changes: Record<string, any>) => {
    try {
      const updated = await devos.db.update(collection, row._id, changes);
      setRows(prev => ({ ...prev, [collection]: prev[collection].map(item => item._id === row._id ? { ...row, ...changes, ...(updated || {}) } : item) }));
      setNotice("Changes saved.");
    } catch (e: any) { setError(e?.message || "Unable to update record."); }
  };

  const deleteRow = async (row: Row) => {
    try {
      await devos.db.remove(currentModule.collection, row._id);
      setRows(prev => ({ ...prev, [currentModule.collection]: prev[currentModule.collection].filter(item => item._id !== row._id) }));
      setNotice("Record deleted.");
    } catch (e: any) { setError(e?.message || "Unable to delete record."); }
  };

  const saveForm = async () => {
    setError("");
    const data = { ...form };
    if (modal === "edit" && editing) {
      await updateRow(currentModule.collection, editing, data);
    } else {
      try {
        const created = await devos.db.create(currentModule.collection, data);
        setRows(prev => ({ ...prev, [currentModule.collection]: [created as Row, ...(prev[currentModule.collection] || [])] }));
        setNotice("Record created.");
      } catch (e: any) { setError(e?.message || "Unable to create record."); return; }
    }
    setModal(null);
  };

  const exportCsv = () => {
    const cols = currentModule.columns;
    const csv = [cols.join(","), ...visibleRows.map(row => cols.map(col => `"${String(row[col] ?? "").replaceAll('"', '""')}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${currentModule.collection}.csv`; a.click(); URL.revokeObjectURL(url);
  };

  const signIn = async (event: React.FormEvent) => {
    event.preventDefault(); setAuthError("");
    try {
      const result = authTab === "signup"
        ? await devos.auth.signUp({ email: authForm.email, password: authForm.password, fullName: authForm.fullName, role: authForm.role })
        : await devos.auth.signIn({ email: authForm.email, password: authForm.password });
      setUser(result); setMode("dashboard"); setNotice("Welcome to ABKAMARA AI Builder.");
    } catch (e: any) { setAuthError(e?.message || "Authentication failed. Check your details and try again."); }
  };

  const signOut = async () => {
    try { await devos.auth.signOut(); setUser(null); setMode("auth"); }
    catch (e: any) { setError(e?.message || "Unable to sign out."); }
  };

  const charge = async (event: React.FormEvent) => {
    event.preventDefault(); setCharging(true); setError(""); setNotice("");
    try {
      const result = await devos.payments.charge({
        provider: rail, amount: Number(amount), currency, customer, description
      });
      await loadTransactions();
      if (result.status === "succeeded") setNotice(`Payment succeeded · ${result.reference}`);
      else {
        setNotice("Complete payment in the opened checkout");
        if (result.checkoutUrl) window.open(result.checkoutUrl, "_blank", "noopener,noreferrer");
      }
    } catch (e: any) { setError(e?.message || "Payment could not be completed."); }
    finally { setCharging(false); }
  };

  const openDeployModal = () => {
    const projectName = currentRows.find(row => row.name)?.name || currentRows.find(row => row.project)?.project || "";
    setDeployName(projectName || "My App");
    setDeployCode(aiOutput || codeText);
    setDeployError("");
    setDeployResult(null);
    setModal("deploy");
  };

  const deployLive = async (event: React.FormEvent) => {
    event.preventDefault();
    setDeploying(true);
    setDeployError("");
    setDeployResult(null);
    try {
      const response = await fetch("/api/deploy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appName: deployName, code: deployCode })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result?.error || "Deployment failed.");
      const slug = String(result?.slug || deployName).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const pagesUrl = result?.pagesUrl || result?.deploymentUrl || result?.url || `https://${slug}.pages.dev`;
      const repoUrl = result?.repoUrl || result?.githubUrl || result?.repositoryUrl || "";
      setDeployResult({ pagesUrl, repoUrl });
    } catch (e: any) {
      setDeployError(e?.message || "Unable to deploy this project.");
    } finally {
      setDeploying(false);
    }
  };

  const startAdd = () => {
    setEditing(null);
    setForm(Object.fromEntries(currentModule.columns.map(c => [c, ""])));
    setModal("add");
  };
  const startEdit = (row: Row) => {
    setEditing(row);
    setForm(Object.fromEntries(currentModule.columns.map(c => [c, String(row[c] ?? "")])));
    setModal("edit");
  };

  const groups = Array.from(new Set(modules.map(m => m.group)));
  const navTo = (name: string) => { setActive(name); setSearch(""); setFilter("All"); setSidebarOpen(false); setError(""); };
  const isPayment = active === "Payments & Checkout";
  const isOverview = active === "Executive Overview";

  const button = "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
  const primary = `${button} bg-[#5B5CE2] text-white hover:bg-[#494ACB]`;
  const secondary = `${button} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`;
  const input = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#7778ED] focus:ring-2 focus:ring-[#5B5CE2]/10";

  const renderTable = (data: Row[], columns: string[]) => (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left">
        <thead><tr className="border-b border-slate-100 bg-slate-50/70">
          {columns.map(col => <th key={col} className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{col}</th>)}
          <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Actions</th>
        </tr></thead>
        <tbody className="divide-y divide-slate-100">
          {data.map((row, index) => <tr key={row._id || index} className="group hover:bg-slate-50/70">
            {columns.map((col, i) => {
              const value = row[col] ?? "—";
              const badge = /status|health|result|connection|severity|approval/i.test(col);
              return <td key={col} className={`max-w-[260px] truncate px-5 py-3.5 text-sm ${i === 0 ? "font-medium text-slate-800" : "text-slate-600"}`}>
                {badge ? <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${/failed|past due|urgent|high|blocked|action needed/i.test(String(value)) ? "bg-rose-50 text-rose-700" : /pending|review|monitor|trial|running|building|warning|retry/i.test(String(value)) ? "bg-amber-50 text-amber-700" : /active|healthy|passed|succeeded|verified|operational|issued|eligible|resolved/i.test(String(value)) ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{String(value)}</span> : String(value)}
              </td>;
            })}
            <td className="px-5 py-3 text-right">
              <div className="inline-flex items-center gap-1 opacity-70 group-hover:opacity-100">
                <button onClick={() => startEdit(row)} className="rounded-md p-2 text-slate-500 hover:bg-white hover:text-[#5B5CE2]" aria-label="Edit"><Pencil size={14}/></button>
                <button onClick={() => deleteRow(row)} className="rounded-md p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete"><Trash2 size={14}/></button>
              </div>
            </td>
          </tr>)}
          {!data.length && <tr><td colSpan={columns.length + 1} className="px-5 py-12 text-center text-sm text-slate-400">No records match your search.</td></tr>}
        </tbody>
      </table>
    </div>
  );

  const metricCards = [
    { label: "Registered users", value: "—", note: "Live records load from platform data", icon: Users, color: "text-indigo-600 bg-indigo-50" },
    { label: "Active organizations", value: "—", note: "Organization records", icon: BriefcaseBusiness, color: "text-sky-600 bg-sky-50" },
    { label: "Applications", value: String((rows.applications || []).length || "—"), note: "Application registry records", icon: Box, color: "text-violet-600 bg-violet-50" },
    { label: "Successful deployments", value: String((rows.deployments || []).filter(r => /succeeded/i.test(r.status || "")).length || "—"), note: "Verified deployment records", icon: Rocket, color: "text-emerald-600 bg-emerald-50" }
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FC] font-sans text-slate-800">
      {mode !== "landing" && <div className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 px-3 py-2 backdrop-blur sm:px-6">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-2">
          <div className="hidden items-center gap-2 text-sm font-semibold text-slate-800 sm:flex"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5B5CE2] text-white"><Sparkles size={15}/></span>ABKAMARA <span className="font-normal text-slate-400">AI Builder</span></div>
          <div className="flex w-full items-center justify-center gap-1 sm:w-auto sm:gap-2">
            {([["landing", "Public Landing Page"], ["auth", "Sign In / Sign Up"], ["dashboard", "Full SaaS Dashboard"]] as const).map(([key, label]) =>
              <button key={key} onClick={() => setMode(key)} className={`rounded-lg px-2.5 py-2 text-[11px] font-medium sm:px-4 sm:text-xs ${mode === key ? "bg-[#5B5CE2] text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"}`}>{label}</button>
            )}
          </div>
          <div className="hidden text-xs text-slate-400 lg:block">ABKAMARA GROUP</div>
        </div>
      </div>}

      {mode === "landing" && <main>
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-2 font-semibold"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B5CE2] text-white"><Sparkles size={18}/></span>ABKAMARA AI Builder</div>
          <div className="hidden items-center gap-7 text-sm text-slate-600 md:flex"><a href="#platform">Platform</a><a href="#capabilities">Capabilities</a><a href="#plans">Plans</a></div>
          <button onClick={() => setMode("auth")} className={primary}>Get started <ChevronRight size={15}/></button>
        </nav>
        <section className="relative overflow-hidden border-y border-slate-100 bg-white">
          <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-indigo-100/60 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1.05fr_.95fr] lg:py-28">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700"><Sparkles size={13}/>Autonomous software engineering</div>
              <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-tight text-slate-900 sm:text-6xl">Build software that moves your business <span className="text-[#5B5CE2]">forward.</span></h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">One AI engineering platform to build, deploy, govern and autonomously operate an entire portfolio of enterprise applications.</p>
              <div className="mt-8 flex flex-wrap gap-3"><button onClick={() => setMode("auth")} className={`${primary} px-5 py-3`}>Start building <ArrowUp size={15}/></button><button onClick={() => setMode("dashboard")} className={`${secondary} px-5 py-3`}>Explore platform</button></div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500"><span className="flex items-center gap-1.5"><Check size={14} className="text-emerald-600"/>Full-stack engineering</span><span className="flex items-center gap-1.5"><Check size={14} className="text-emerald-600"/>Human-governed releases</span><span className="flex items-center gap-1.5"><Check size={14} className="text-emerald-600"/>Bring your own cloud</span></div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl shadow-indigo-100/70">
              <div className="flex items-center gap-2 border-b border-slate-100 px-3 pb-3"><span className="h-2.5 w-2.5 rounded-full bg-rose-400"/><span className="h-2.5 w-2.5 rounded-full bg-amber-400"/><span className="h-2.5 w-2.5 rounded-full bg-emerald-400"/><span className="ml-3 text-xs text-slate-400">Engineering workspace</span></div>
              <div className="grid min-h-[300px] grid-cols-[150px_1fr] gap-3 pt-3">
                <div className="space-y-2 border-r border-slate-100 pr-3 text-xs text-slate-500"><div className="rounded-lg bg-indigo-50 px-3 py-2 font-medium text-indigo-700">◈ Projects</div><div className="px-3 py-2">⌘ Files</div><div className="px-3 py-2">◇ Components</div><div className="px-3 py-2">↗ Deployments</div><div className="mt-8 rounded-lg bg-slate-50 p-3"><div className="font-medium text-slate-700">Agent team</div><div className="mt-2 flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-emerald-500"/>4 agents working</div></div></div>
                <div className="space-y-3 p-2"><div className="flex items-center justify-between"><div><div className="text-xs text-slate-400">PROJECT / NORTHSTAR COMMERCE</div><div className="mt-1 font-semibold">Customer portal</div></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">Preview ready</span></div><div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center gap-2 text-xs font-medium text-indigo-700"><Bot size={15}/> Product Architect Agent</div><p className="mt-3 text-sm leading-6 text-slate-600">I mapped your requirements into a secure, responsive customer portal. The architecture plan is ready for review.</p><div className="mt-4 flex gap-2"><span className="rounded-md bg-white px-2 py-1 text-[10px] text-slate-500">Architecture</span><span className="rounded-md bg-white px-2 py-1 text-[10px] text-slate-500">Database schema</span><span className="rounded-md bg-white px-2 py-1 text-[10px] text-slate-500">Test plan</span></div></div><div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-xs text-slate-400"><span>Describe a change to your application…</span><Send size={14} className="ml-auto text-indigo-600"/></div></div>
              </div>
            </div>
          </div>
        </section>
        <section id="platform" className="mx-auto max-w-7xl px-6 py-20"><div className="max-w-2xl"><p className="text-sm font-semibold text-[#5B5CE2]">A complete engineering ecosystem</p><h2 className="mt-3 text-3xl font-semibold tracking-tight">From natural-language intent to production operations.</h2><p className="mt-4 text-slate-600">Move between visual development and code-level engineering, with specialist agents and human approvals built into the workflow.</p></div>
          <div id="capabilities" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[
            [WandSparkles, "AI application builder", "Generate full-stack applications, edit source and preview real project work."],
            [Bot, "Autonomous engineering", "Coordinate 16 specialist agents with shared context, permissions and review."],
            [Code2, "Professional development", "Work with files, branches, isolated environments, builds and runtime logs."],
            [ShieldCheck, "Governed delivery", "Test, secure, approve, deploy and monitor applications with an audit trail."],
            [Database, "Backend & data", "Generate schemas, APIs, migrations, authentication and database operations."],
            [Network, "Integration engine", "Connect GitHub, payment providers, cloud services and customer systems."],
            [Cloud, "Sovereign BYOC", "Keep provider adapters extensible for Cloudflare, PostgreSQL and customer infrastructure."],
            [Activity, "Fleet command center", "Manage organizations, agents, deployments, reliability, support and billing."]
          ].map(([Icon, title, text]: any) => <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#5B5CE2]"><Icon size={19}/></span><h3 className="mt-4 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{text}</p></article>)}</div>
        </section>
        <section id="plans" className="border-y border-slate-100 bg-white py-20"><div className="mx-auto max-w-7xl px-6"><div className="text-center"><p className="text-sm font-semibold text-[#5B5CE2]">Plans for every engineering team</p><h2 className="mt-3 text-3xl font-semibold">Start focused. Scale with confidence.</h2><p className="mt-3 text-sm text-slate-500">Clear monthly plans for builders, teams and enterprise portfolios.</p></div><div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[
          { name: "Builder Free", price: "$0", subtitle: "2 projects", features: ["Core AI application generation", "Live preview & code export", "Community templates"], button: "Start Free" },
          { name: "Pro Engineer", price: "$149", subtitle: "Most Popular", features: ["Unlimited projects", "All 16 Specialist Engineering Agents", "Visual & code editors", "GitHub sync & version rollback", "24/7 Autonomous AI Support"], button: "Start Pro Trial", popular: true },
          { name: "Agency & Team", price: "$499", subtitle: "For collaborative teams", features: ["Multi-seat collaborative workspace", "BYOK multi-model routing", "Automated QA & security audits", "Global + Mobile Money payment rails"], button: "Start Agency Plan" },
          { name: "Enterprise Portfolio", price: "$1,999", subtitle: "For 100+ apps", features: ["Multi-tenant governance for 100+ apps", "RBAC & approval gates", "Sovereign BYOC deployment", "99.9% Uptime Architecture", "24/7 Autonomous AI Concierge"], button: "Deploy Enterprise" }
        ].map((plan, i) => <div key={plan.name} className={`relative flex flex-col rounded-2xl border p-6 ${plan.popular ? "border-[#5B5CE2] shadow-lg shadow-indigo-100" : "border-slate-200"}`}>{plan.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#5B5CE2] px-3 py-1 text-xs font-semibold text-white">Most Popular</span>}<div className="text-lg font-semibold">{plan.name}</div><div className="mt-1 text-sm text-slate-500">{plan.subtitle}</div><div className="mt-5"><span className="text-3xl font-semibold tracking-tight">{plan.price}</span><span className="text-sm text-slate-500">/mo</span></div><ul className="my-6 flex-1 space-y-3 border-t border-slate-100 pt-5">{plan.features.map(feature => <li key={feature} className="flex items-start gap-2 text-sm leading-5 text-slate-600"><Check size={15} className="mt-0.5 shrink-0 text-emerald-600"/>{feature}</li>)}</ul><button onClick={() => setMode("auth")} className={`${plan.popular ? primary : secondary} mt-2 w-full`}>{plan.button}</button></div>)}</div></div></section>
        <section className="mx-auto max-w-7xl px-6 py-16"><div className="rounded-2xl bg-[#F0F1FF] p-8 sm:flex sm:items-center sm:justify-between"><div><h2 className="text-2xl font-semibold">Your next application starts with a clear brief.</h2><p className="mt-2 text-sm text-slate-600">Bring your team, your models and your cloud. Keep people in control of production.</p></div><button onClick={() => setMode("auth")} className={`${primary} mt-5 sm:mt-0`}>Open your workspace <ChevronRight size={15}/></button></div></section>
        <footer className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between"><div className="font-semibold text-slate-700">ABKAMARA AI Builder <span className="font-normal text-slate-400">by ABKAMARA GROUP</span></div><div className="flex gap-5"><a href="#platform">Platform</a><a href="#plans">Plans</a><button onClick={() => setMode("auth")}>Sign in</button></div><span>Build the complete vision. Engineer it in controlled releases.</span></div></footer>
      </main>}

      {mode === "auth" && <main className="flex min-h-[calc(100vh-56px)] items-center justify-center px-4 py-12">
        <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 md:grid-cols-2">
          <div className="hidden flex-col justify-between bg-[#F0F1FF] p-10 md:flex"><div><div className="flex items-center gap-2 font-semibold"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B5CE2] text-white"><Sparkles size={18}/></span>ABKAMARA AI Builder</div><h1 className="mt-16 text-4xl font-semibold leading-tight">Engineering your next big idea, together.</h1><p className="mt-5 leading-7 text-slate-600">A governed workspace for building, deploying and operating complete applications.</p></div><div className="text-xs text-slate-500">ABKAMARA GROUP · Global engineering platform</div></div>
          <div className="p-7 sm:p-10"><div className="mb-8 flex gap-1 rounded-lg bg-slate-100 p-1">{(["signin", "signup"] as const).map(tab => <button key={tab} onClick={() => { setAuthTab(tab); setAuthError(""); }} className={`flex-1 rounded-md py-2.5 text-sm font-medium ${authTab === tab ? "bg-white text-slate-800 shadow-sm" : "text-slate-500"}`}>{tab === "signin" ? "Sign in" : "Create account"}</button>)}</div>
            <h2 className="text-2xl font-semibold">{authTab === "signin" ? "Welcome back" : "Create your workspace"}</h2><p className="mt-2 text-sm text-slate-500">{authTab === "signin" ? "Sign in to continue to your engineering workspace." : "Start building with ABKAMARA AI Builder."}</p>
            <form onSubmit={signIn} className="mt-7 space-y-4">
              {authTab === "signup" && <label className="block text-sm font-medium">Full name<input required minLength={2} className={`${input} mt-1.5`} value={authForm.fullName} onChange={e => setAuthForm({ ...authForm, fullName: e.target.value })} placeholder="Your name"/></label>}
              <label className="block text-sm font-medium">Work email<input required type="email" className={`${input} mt-1.5`} value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} placeholder="you@company.com"/></label>
              <label className="block text-sm font-medium">Password<input required minLength={8} type="password" className={`${input} mt-1.5`} value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} placeholder="At least 8 characters"/></label>
              {authTab === "signup" && <label className="block text-sm font-medium">Account role<select className={`${input} mt-1.5`} value={authForm.role} onChange={e => setAuthForm({ ...authForm, role: e.target.value })}><option value="member">Member</option><option value="manager">Manager</option><option value="admin">Admin</option><option value="customer">Customer</option></select></label>}
              {authError && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{authError}</div>}
              <button className={`${primary} w-full py-3`} type="submit"><LogIn size={16}/>{authTab === "signin" ? "Sign in" : "Create account"}</button>
            </form>
            <p className="mt-5 text-center text-xs text-slate-400">By continuing, you agree to your organization's access and security policies.</p>
          </div>
        </div>
      </main>}

      {mode === "dashboard" && <div className="flex min-h-[calc(100vh-56px)]">
        {sidebarOpen && <button className="fixed inset-0 z-20 bg-slate-900/20 lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"/>}
        <aside className={`fixed bottom-0 left-0 top-[56px] z-30 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-[56px] lg:h-[calc(100vh-56px)] lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="border-b border-slate-100 px-4 py-4"><button className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-2.5 text-left hover:bg-slate-50"><span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#5B5CE2] text-white"><Sparkles size={17}/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">ABKAMARA GROUP</span><span className="block text-xs text-slate-500">Enterprise workspace</span></span><ChevronDown size={15} className="text-slate-400"/></button></div>
          <div className="flex-1 overflow-y-auto px-3 py-3">
            {groups.map(group => <div key={group} className="mb-4"><div className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[.12em] text-slate-400">{group}</div>{modules.filter(m => m.group === group).map(item => { const Icon = item.icon; return <button key={item.name} onClick={() => navTo(item.name)} className={`mb-0.5 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[12px] transition-colors ${active === item.name ? "bg-indigo-50 font-semibold text-[#4F50D5]" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}><Icon size={15}/><span className="flex-1">{item.name}</span>{item.name === "Security & Governance" && <span className="h-1.5 w-1.5 rounded-full bg-amber-500"/>}</button>; })}</div>)}
          </div>
          <div className="border-t border-slate-100 p-3"><button onClick={() => navTo("Support & Service Desk")} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"><CircleHelp size={16}/>Help & support</button><div className="mt-2 flex items-center gap-3 rounded-lg bg-slate-50 p-2.5"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">{(user?.fullName || "AB").slice(0, 2).toUpperCase()}</div><div className="min-w-0 flex-1"><div className="truncate text-xs font-semibold">{user?.fullName || "ABKAMARA Admin"}</div><div className="truncate text-[10px] text-slate-500">{user?.role || "Platform Administrator"}</div></div><button onClick={signOut} title="Sign out" className="rounded-md p-1.5 text-slate-400 hover:bg-white hover:text-slate-700"><LogIn size={14}/></button></div></div>
        </aside>
        <main className="min-w-0 flex-1">
          <header className="sticky top-[56px] z-10 flex h-[62px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
            <div className="flex min-w-0 items-center gap-3"><button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"><Menu size={18}/></button><div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex"><span>Workspace</span><ChevronRight size={13}/></div><h1 className="truncate text-sm font-semibold text-slate-800 sm:text-base">{active}</h1></div>
            <div className="flex items-center gap-2 sm:gap-3"><div className="relative hidden sm:block"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search anything..." className="w-48 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-indigo-300 lg:w-64"/></div><button onClick={() => setNotice("You’re all caught up. No new notifications.")} className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"><Bell size={17}/><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose-500"/></button><div className="hidden border-l border-slate-200 pl-3 sm:block"><div className="text-xs font-medium">{user?.fullName || "ABKAMARA Admin"}</div><div className="text-[10px] text-slate-500">{user?.role || "Platform Administrator"}</div></div><div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">{(user?.fullName || "AB").slice(0, 2).toUpperCase()}</div></div>
          </header>
          <div className="mx-auto max-w-[1500px] p-4 sm:p-7">
            {error && <div className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"><AlertTriangle size={16} className="mt-0.5 shrink-0"/><span className="flex-1">{error}</span><button onClick={() => setError("")}><X size={15}/></button></div>}
            {notice && <div className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"><Check size={15}/><span className="flex-1">{notice}</span><button onClick={() => setNotice("")}><X size={15}/></button></div>}
            {loading ? <div className="flex min-h-[360px] items-center justify-center"><div className="flex items-center gap-3 text-sm text-slate-500"><span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-[#5B5CE2]"/>Loading your workspace…</div></div> :
            <>
              <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="text-xs text-slate-400">Tuesday, December 3, 2026 · ABKAMARA GROUP</div><h2 className="mt-1 text-2xl font-semibold tracking-tight">{isOverview ? "Good morning. Here’s your platform." : active}</h2><p className="mt-1 text-sm text-slate-500">{currentModule.description}</p></div><div className="flex flex-wrap gap-2"><button onClick={() => setModal("code")} className={secondary}><Code2 size={15}/>Open workspace</button><button onClick={() => isPayment ? setModal("checkout") : startAdd()} className={primary}><Plus size={15}/>{isPayment ? "New checkout" : "Add record"}</button></div></div>
              {isOverview && <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metricCards.map(({ label, value, note, icon: Icon, color }) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-start justify-between"><div><div className="text-sm text-slate-500">{label}</div><div className="mt-2 text-2xl font-semibold">{value}</div></div><span className={`flex h-9 w-9 items-center justify-center rounded-lg ${color}`}><Icon size={17}/></span></div><div className="mt-3 text-xs text-slate-400">{note}</div></div>)}</div>}
              {isOverview && <div className="mb-6 grid gap-4 xl:grid-cols-[1.4fr_1fr]">
                <div className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><div><h3 className="font-semibold">Platform activity</h3><p className="mt-1 text-xs text-slate-500">Operational records from the current workspace</p></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700">Live records</span></div><div className="mt-6 flex h-36 items-end gap-2">{[38,52,44,68,57,76,62,86,72,92,68,80,58,74,95,70,84,62,78,90,66,82,72,96].map((h,i)=><div key={i} className="flex-1 rounded-t-sm bg-indigo-100 hover:bg-[#5B5CE2]" style={{height:`${h}%`}}/>)}</div><div className="mt-3 flex justify-between text-[10px] text-slate-400"><span>Nov 20</span><span>Nov 24</span><span>Nov 28</span><span>Dec 03</span></div></div>
                <div className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><div><h3 className="font-semibold">Release readiness</h3><p className="mt-1 text-xs text-slate-500">Current deployment registry</p></div><button onClick={() => navTo("Deployment Operations")} className="text-xs font-medium text-indigo-600">View all</button></div><div className="mt-5 space-y-4">{[
                  ["Succeeded", (rows.deployments || []).filter(r => /succeeded/i.test(r.status || "")).length, "bg-emerald-500"],
                  ["In progress", (rows.deployments || []).filter(r => /building|running/i.test(r.status || "")).length, "bg-indigo-500"],
                  ["Needs attention", (rows.deployments || []).filter(r => /failed|approval/i.test(r.status || "")).length, "bg-amber-500"]
                ].map(([label, count, color]: any) => <div key={label}><div className="mb-1.5 flex justify-between text-xs"><span className="text-slate-600">{label}</span><span className="font-medium">{count}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${color}`} style={{width:`${Math.max(8, Number(count) * 12)}%`}}/></div></div>)}</div><div className="mt-5 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800"><span className="font-semibold">Operational integrity:</span> revenue, expenditure and availability require verified billing and provider telemetry before reporting.</div></div>
              </div>}
              {isOverview && <div className="mb-6 rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-white p-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-center"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#5B5CE2] shadow-sm"><Sparkles size={19}/></div><div className="flex-1"><div className="font-semibold">Build with your engineering team</div><div className="mt-1 text-sm text-slate-500">Describe a requirement to coordinate architecture, implementation and testing tasks.</div></div><button onClick={() => setModal("code")} className={primary}>Open Builder <ChevronRight size={15}/></button></div></div>}
              {active === "AI Agent Operations" && <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{agents.slice(0,4).map((agent,i)=><div key={agent} className="rounded-xl border border-slate-200 bg-white p-4"><div className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${i<2?"bg-emerald-500":"bg-slate-300"}`}/><span className="text-sm font-medium">{agent}</span></div><p className="mt-2 text-xs text-slate-500">Least-privilege tools · approval gated</p></div>)}</div>}
              {active === "Team & Roles" && <div className="mb-5 flex flex-wrap gap-2">{adminRoles.map(role=><span key={role} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600">{role}</span>)}</div>}
              {active === "Backend & Database" && <div className="mb-5 flex flex-wrap gap-2">{["Convex", "PostgreSQL", "Cloudflare D1", "Extensible adapters"].map(x=><span key={x} className="rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700">{x}</span>)}</div>}
              {active === "Payments & Checkout" && <div className="mb-5 rounded-xl border border-slate-200 bg-white p-5"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h3 className="font-semibold">Global + Mobile Money Payments</h3><p className="mt-1 text-sm text-slate-500">Provider-agnostic checkout with regional rails and transaction refresh.</p></div><button onClick={() => setModal("checkout")} className={primary}><CreditCard size={15}/>Open checkout</button></div><div className="mt-4 flex flex-wrap gap-2">{paymentRails.map(p=><span key={p.id} className="rounded-md border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600">{p.label}</span>)}</div></div>}
              {active === "Settings & BYOC" && <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[["wrangler.toml",wrangler],["Dockerfile",dockerfile],["docker-compose.yml",compose],[".env.example",envExample],["PostgreSQL DDL",ddl]].map(([name,content])=><button key={name} onClick={()=>{setCodeText(content);setModal("code");}} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-indigo-200 hover:bg-indigo-50/30"><FileText size={17} className="text-indigo-600"/><span className="text-sm font-medium">{name}</span><ExternalLink size={13} className="ml-auto text-slate-400"/></button>)}</div>}
              {active === "AI Agent Operations" && <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap gap-2">{["Start", "Pause", "Resume", "Cancel", "Inspect execution"].map(action=><button key={action} onClick={()=>setNotice(`${action} request recorded for review; execution service authorization is required.`)} className={secondary}>{action}</button>)}</div><p className="mt-3 text-xs text-slate-400">Controls are auditable; production access remains least-privilege and approval-gated.</p></div>}
              {active === "Identity & SSO" && <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap items-center gap-3"><div className="flex-1"><div className="text-sm font-semibold">SSO handshake route</div><div className="mt-1 text-xs text-slate-500">POST /api/identity/sso/handshake · verify provider assertion server-side before granting tenant access.</div></div><button onClick={()=>setNotice("SSO handshake requires a configured, verified identity provider.")} className={secondary}><Key size={14}/>Test handshake</button></div></div>}
              {active === "Referrals & Growth" && <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4"><div className="text-sm font-semibold">Referral API routes</div><div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600"><code className="rounded bg-slate-100 px-2 py-1">POST /api/referrals</code><code className="rounded bg-slate-100 px-2 py-1">GET /api/referrals/:code</code><code className="rounded bg-slate-100 px-2 py-1">POST /api/referrals/:code/qualify</code></div><p className="mt-2 text-xs text-slate-500">Rewards remain pending until attribution and billing events are verified.</p></div>}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:px-5"><div><h3 className="font-semibold">{isPayment ? "Transactions" : `${active} records`}</h3><p className="mt-1 text-xs text-slate-500">{isPayment ? "Payment events loaded from the payment service." : `${visibleRows.length} records · live search and record management`}</p></div><div className="flex flex-wrap items-center gap-2"><div className="relative sm:hidden"><Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search" className="w-36 rounded-lg border border-slate-200 py-2 pl-8 pr-2 text-xs outline-none"/></div><select value={filter} onChange={e=>setFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-600 outline-none"><option>All</option><option>Active</option><option>Healthy</option><option>Failed</option><option>Pending</option><option>Open</option></select><button onClick={exportCsv} className={secondary}><Download size={14}/>Export CSV</button><button onClick={isPayment?()=>setModal("checkout"):startAdd} className={primary}><Plus size={14}/>Add</button></div></div>
                {isPayment ? renderTable(transactions as Row[], ["reference", "provider", "amount", "currency", "status", "mode", "customer", "createdAt"]) : renderTable(visibleRows, currentModule.columns)}
              </div>
              {active === "Files & Code" && <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap gap-2">{["Code search", "Branch management", "Commit history", "GitHub import / export", "Version history", "Restore version"].map(x=><button key={x} onClick={()=>setNotice(`${x} is available through the connected repository adapter.`)} className={secondary}>{x}</button>)}</div></div>}
              {active === "Development Environments" && <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap gap-2">{["Start isolated session", "Open terminal", "Install dependency", "Run build", "View runtime logs", "Cancel build"].map(x=><button key={x} onClick={()=>setNotice(`${x} requires an authorized isolated execution provider.`)} className={secondary}><Terminal size={14}/>{x}</button>)}</div><p className="mt-3 text-xs text-slate-400">Untrusted generated code must run in isolated environments with resource limits, timeouts and cleanup.</p></div>}
              {active === "Deployment Operations" && <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap gap-2">{["Validate release", "Run tests", "Preview deployment", "Production approval", "Rollback"].map(x=><button key={x} onClick={()=>setNotice(`${x} requires provider confirmation and recorded health checks.`)} className={secondary}><Rocket size={14}/>{x}</button>)}</div><p className="mt-3 text-xs text-slate-400">A deployment is successful only after provider confirmation and relevant health checks pass.</p></div>}
              {active === "Quality Assurance" && <div className="mt-5 flex flex-wrap gap-2">{["Unit", "Integration", "End-to-end", "API", "Database migration", "UI", "Visual regression", "Accessibility", "Performance", "Browser compatibility", "Authentication", "Authorization", "Webhook", "Deployment verification", "SAST", "Dependency scan", "Secret detection"].map(x=><span key={x} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600">{x}</span>)}</div>}
              {active === "Integrations Management" && <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4"><div className="flex flex-wrap gap-2">{["GitHub", "Stripe", "Email", "CRM", "Analytics", "Cloud providers", "OAuth / OIDC", "MCP", "REST", "GraphQL", "Webhooks"].map(x=><button key={x} onClick={()=>setNotice(`${x} connector requires a verified provider connection before showing connected.`)} className={secondary}>{x}</button>)}</div></div>}
              {active === "Platform Configuration" && <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4"><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{["AI provider settings", "Model routing", "Usage policies", "Subscription plans", "Feature access", "Organization limits", "Integration settings", "Security policies", "Notifications", "Maintenance configuration"].map(x=><button key={x} onClick={()=>setNotice(`${x}: changes require authorized backend policy validation.`)} className="flex items-center gap-2 rounded-lg border border-slate-100 p-3 text-left text-sm text-slate-600 hover:bg-slate-50"><Settings size={14} className="text-indigo-500"/>{x}</button>)}</div></div>}
            </>}
          </div>
        </main>
      </div>}

      {modal && <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${modal === "deploy" ? "bg-slate-950/80" : "bg-slate-900/40"}`} onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null);}}>
        <div className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl shadow-2xl ${modal==="deploy" ? "max-w-3xl border border-slate-700 bg-slate-900 text-slate-100" : `bg-white ${modal==="code"?"max-w-5xl":"max-w-xl"}`}`}>
          <div className={`sticky top-0 flex items-center justify-between border-b px-5 py-4 ${modal==="deploy" ? "border-slate-700 bg-slate-900" : "border-slate-100 bg-white"}`}><div><h3 className="font-semibold">{modal==="deploy"?"Deploy to Cloudflare":modal==="checkout"?"Secure checkout":modal==="code"?"Development workspace":modal==="edit"?"Edit record":"Add record"}</h3><p className={`mt-0.5 text-xs ${modal==="deploy" ? "text-slate-400" : "text-slate-500"}`}>{modal==="deploy"?"Publish your generated app to GitHub and Cloudflare Pages.":modal==="checkout"?"Choose a payment rail and submit a provider-backed charge.":modal==="code"?"Inspect project source and platform configuration.":currentModule.name}</p></div><button onClick={()=>setModal(null)} className={`rounded-lg p-2 ${modal==="deploy" ? "text-slate-400 hover:bg-slate-800" : "text-slate-400 hover:bg-slate-100"}`}><X size={17}/></button></div>
          {modal==="deploy" && <form onSubmit={deployLive} className="space-y-4 p-5">
            <label className="block text-sm font-medium text-slate-200">App Name<input required minLength={1} className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20" value={deployName} onChange={e=>setDeployName(e.target.value)} placeholder="My App"/></label>
            <label className="block text-sm font-medium text-slate-200">Generated code bundle<textarea required spellCheck={false} value={deployCode} onChange={e=>setDeployCode(e.target.value)} className="mt-1.5 min-h-[300px] w-full resize-y rounded-lg border border-slate-700 bg-slate-950 p-4 font-mono text-xs leading-6 text-slate-200 outline-none focus:border-indigo-400" placeholder="Paste your generated application code here"/></label>
            {deployError && <div className="rounded-lg border border-rose-900 bg-rose-950/60 p-3 text-sm text-rose-300">{deployError}</div>}
            {deployResult && <div className="space-y-2 rounded-lg border border-emerald-900 bg-emerald-950/40 p-4 text-sm"><div className="font-medium text-emerald-300">Deployment completed successfully.</div><a href={deployResult.pagesUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 break-all text-emerald-200 underline"><Globe size={14} className="shrink-0"/>{deployResult.pagesUrl}<ExternalLink size={13}/></a>{deployResult.repoUrl && <a href={deployResult.repoUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 break-all text-slate-200 underline"><GitBranch size={14} className="shrink-0"/>GitHub repository: {deployResult.repoUrl}<ExternalLink size={13}/></a>}</div>}
            <button disabled={deploying || !deployName.trim() || !deployCode.trim()} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#5B5CE2] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#494ACB] disabled:cursor-not-allowed disabled:opacity-50"><Cloud size={16}/>{deploying?"Deploying to GitHub + Cloudflare…":"Deploy Live to GitHub + Cloudflare Pages"}</button>
            <p className="text-xs text-slate-500">Cloudflare Pages deployment is free to start; provider credentials and GitHub authorization are handled by the deployment service.</p>
          </form>}
          {modal==="checkout" && <form onSubmit={charge} className="space-y-4 p-5">
            <label className="block text-sm font-medium">Payment rail<select className={`${input} mt-1.5`} value={rail} onChange={e=>setRail(e.target.value)}>{paymentRails.map(p=><option key={p.id} value={p.id}>{p.label} · {p.region}</option>)}</select></label>
            <div className="grid grid-cols-2 gap-3"><label className="block text-sm font-medium">Amount<input required min="0.01" step="0.01" type="number" className={`${input} mt-1.5`} value={amount} onChange={e=>setAmount(e.target.value)}/></label><label className="block text-sm font-medium">Currency<select className={`${input} mt-1.5`} value={currency} onChange={e=>setCurrency(e.target.value)}>{["USD","EUR","GBP","KES","UGX","TZS","NGN","GHS","XOF","INR","SAR","AED"].map(c=><option key={c}>{c}</option>)}</select></label></div>
            <label className="block text-sm font-medium">Customer email or phone<input required className={`${input} mt-1.5`} value={customer} onChange={e=>setCustomer(e.target.value)} placeholder="billing@company.com or +254…"/></label>
            <label className="block text-sm font-medium">Description<input required className={`${input} mt-1.5`} value={description} onChange={e=>setDescription(e.target.value)}/></label>
            <div className="rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500"><LockKeyhole size={13} className="mr-1 inline"/>Payment credentials stay server-side. Provider connection and webhook verification must be configured before live charges.</div>
            {error && <div className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}
            <button disabled={charging} className={`${primary} w-full py-3`}><CreditCard size={15}/>{charging?"Processing payment…":`Pay ${currency} ${Number(amount||0).toFixed(2)}`}</button>
          </form>}
          {modal==="code" && <div className="p-5"><div className="mb-3 flex flex-wrap items-center gap-2"><button onClick={()=>setCodeText(ddl)} className={secondary}><Database size={14}/>PostgreSQL DDL</button><button onClick={()=>setCodeText(wrangler)} className={secondary}><Cloud size={14}/>wrangler.toml</button><button onClick={()=>setCodeText(dockerfile)} className={secondary}><Package size={14}/>Dockerfile</button><button onClick={()=>setCodeText(compose)} className={secondary}><Box size={14}/>docker-compose.yml</button><button onClick={()=>setCodeText(envExample)} className={secondary}><Key size={14}/>.env.example</button></div><div className="overflow-hidden rounded-xl border border-slate-200"><div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-500"><span className="h-2 w-2 rounded-full bg-rose-400"/><span className="h-2 w-2 rounded-full bg-amber-400"/><span className="h-2 w-2 rounded-full bg-emerald-400"/><span className="ml-2">workspace / source</span><span className="ml-auto">TypeScript · editable</span></div><textarea spellCheck={false} value={codeText} onChange={e=>setCodeText(e.target.value)} className="min-h-[360px] w-full resize-y bg-[#FBFCFF] p-5 font-mono text-xs leading-6 text-slate-700 outline-none"/></div><div className="mt-3 flex flex-wrap items-center gap-2"><input value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Describe a controlled code change…" className={`${input} flex-1`}/><button onClick={()=>{if(prompt.trim()){setNotice("Change request recorded for the engineering orchestrator; source execution requires an isolated environment.");setPrompt("");}}} className={primary}><WandSparkles size={14}/>Request change</button></div><p className="mt-3 text-xs text-slate-400">Editor surface is available. Actual builds, terminal sessions, Git operations and deployments require connected, authorized execution adapters.</p></div>}
          {(modal==="add"||modal==="edit") && <div className="space-y-4 p-5">{currentModule.columns.map(col=><label key={col} className="block text-sm font-medium capitalize">{col}<input className={`${input} mt-1.5`} value={form[col]||""} onChange={e=>setForm({...form,[col]:e.target.value})} placeholder={`Enter ${col.toLowerCase()}`}/></label>)}<div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button onClick={()=>setModal(null)} className={secondary}>Cancel</button><button onClick={saveForm} className={primary}><Check size={15}/>{modal==="edit"?"Save changes":"Create record"}</button></div></div>}
        </div>
      </div>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
        "@context": "https://schema.org", "@type": "SoftwareApplication", name: "ABKAMARA AI Builder",
        applicationCategory: "DeveloperApplication", operatingSystem: "Web",
        description: "One AI engineering platform to build, deploy, govern and autonomously operate an entire portfolio of enterprise applications.",
        publisher: { "@type": "Organization", name: "ABKAMARA GROUP" }
      })}}/>
    </div>
  );
}
