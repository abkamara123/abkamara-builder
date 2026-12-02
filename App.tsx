import React, { useEffect, useMemo, useState } from "react";
pbpaste > ~/Desktop/ABKAMARA-BUILDER/src/App.tsx && wc -c ~/Desktop/ABKAMARA-BUILDER/src/App.tsx { useEffect, useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowDown, ArrowUp, ArrowUpRight, Bot, Box, Briefcase,
  Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Cloud, Code2, CreditCard,
  Database, Download, ExternalLink, Eye, FileCode2, GitBranch, Globe, HardDrive,
  Key, LayoutDashboard, Lock, LogOut, Menu, MessageSquare, MoreHorizontal, Network,
  Package, Pencil, Play, Plus, RefreshCw, Rocket, Search, Send, Settings, Shield,
  Sparkles, Terminal, Trash2, Users, Wallet, X, Zap
} from "lucide-react";
import devos from "./devos";

type Row = { _id: string; [key: string]: any };
type ModuleDef = { name: string; icon: any; description: string; columns: string[]; collection: string; rows: Row[] };
const now = new Date();
const date = (days: number) => new Date(now.getTime() - days * 86400000).toISOString().slice(0, 10);
const SEED_CUSTOMERS = [
  { name: "Northstar Labs", email: "ops@northstarlabs.io", plan: "Enterprise", applications: 12, status: "Active", joined: date(2) },
  { name: "Mosaic Health", email: "engineering@mosaichealth.com", plan: "Business", applications: 6, status: "Active", joined: date(5) },
  { name: "Kora Commerce", email: "hello@koracommerce.africa", plan: "Agency", applications: 18, status: "Active", joined: date(8) },
  { name: "Atlas Financial", email: "platform@atlasfin.co", plan: "Enterprise", applications: 9, status: "Active", joined: date(12) },
  { name: "Fieldnote Studio", email: "team@fieldnote.studio", plan: "Professional", applications: 3, status: "Trial", joined: date(15) },
  { name: "Meridian Works", email: "dev@meridianworks.com", plan: "Startup", applications: 4, status: "Active", joined: date(19) },
  { name: "Sankofa Systems", email: "admin@sankofasystems.com", plan: "Business", applications: 7, status: "Active", joined: date(24) },
  { name: "Brightpath AI", email: "build@brightpath.ai", plan: "Professional", applications: 2, status: "Trial", joined: date(29) },
];
const seed = (items: any[]) => items.map((x, i) => ({ _id: `seed-${i + 1}`, ...x }));
const moduleDefs: ModuleDef[] = [
  { name: "Executive Overview", icon: LayoutDashboard, description: "Platform health, portfolio activity and verified operational signals.", collection: "platform_events", columns: ["Event", "Category", "Status", "Owner", "Updated"], rows: seed([
    { Event: "Release 1 foundation audit", Category: "Platform", Status: "In progress", Owner: "Engineering", Updated: date(0) },
    { Event: "Northstar Labs — production health check", Category: "Application", Status: "Healthy", Owner: "Platform", Updated: date(0) },
    { Event: "Model gateway provider review", Category: "AI operations", Status: "Needs review", Owner: "AI team", Updated: date(1) },
    { Event: "Tenant isolation verification", Category: "Security", Status: "Testing", Owner: "Security", Updated: date(1) },
    { Event: "Cloudflare deployment adapter", Category: "Infrastructure", Status: "Planned", Owner: "DevOps", Updated: date(2) },
    { Event: "Billing event reconciliation", Category: "Finance", Status: "Verified", Owner: "Finance", Updated: date(2) },
    { Event: "Integration connector framework", Category: "Integrations", Status: "In progress", Owner: "Engineering", Updated: date(3) },
    { Event: "Database migration review", Category: "Data", Status: "Needs review", Owner: "Platform", Updated: date(4) },
  ]) },
  { name: "Projects & Applications", icon: Box, description: "Manage projects, application records, versions and ownership.", collection: "applications", columns: ["Application", "Organization", "Framework", "Environment", "Status"], rows: seed([
    { Application: "Northstar Customer Portal", Organization: "Northstar Labs", Framework: "Next.js", Environment: "Production", Status: "Healthy" },
    { Application: "Mosaic Care Connect", Organization: "Mosaic Health", Framework: "React", Environment: "Preview", Status: "In progress" },
    { Application: "Kora Merchant Suite", Organization: "Kora Commerce", Framework: "Next.js", Environment: "Production", Status: "Healthy" },
    { Application: "Atlas Risk Console", Organization: "Atlas Financial", Framework: "React", Environment: "Staging", Status: "Testing" },
    { Application: "Fieldnote Journal", Organization: "Fieldnote Studio", Framework: "Vite", Environment: "Preview", Status: "Draft" },
    { Application: "Meridian Ops", Organization: "Meridian Works", Framework: "Next.js", Environment: "Production", Status: "Healthy" },
    { Application: "Sankofa Learning", Organization: "Sankofa Systems", Framework: "React", Environment: "Staging", Status: "Needs review" },
    { Application: "Brightpath Copilot", Organization: "Brightpath AI", Framework: "Next.js", Environment: "Preview", Status: "Draft" },
  ]) },
  { name: "Agent Command Center", icon: Bot, description: "Coordinate specialist agents, tasks, permissions and approvals.", collection: "agent_executions", columns: ["Agent", "Responsibility", "Assignment", "Status", "Progress"], rows: seed([
    { Agent: "Product Architect", Responsibility: "Requirements & architecture", Assignment: "Northstar Portal", Status: "Running", Progress: "72%" },
    { Agent: "Frontend Engineering", Responsibility: "UI implementation", Assignment: "Mosaic Care Connect", Status: "Running", Progress: "48%" },
    { Agent: "Quality Assurance", Responsibility: "Automated testing", Assignment: "Atlas Risk Console", Status: "Queued", Progress: "0%" },
    { Agent: "Security Engineering", Responsibility: "Security review", Assignment: "Platform foundation", Status: "Approval needed", Progress: "91%" },
    { Agent: "Database Engineering", Responsibility: "Schema & migrations", Assignment: "Kora Merchant Suite", Status: "Completed", Progress: "100%" },
    { Agent: "DevOps & Infrastructure", Responsibility: "Build & deployment", Assignment: "Meridian Ops", Status: "Paused", Progress: "36%" },
    { Agent: "Documentation", Responsibility: "Technical documentation", Assignment: "Release 1", Status: "Queued", Progress: "0%" },
    { Agent: "Debugging & Repair", Responsibility: "Failure investigation", Assignment: "Sankofa Learning", Status: "Completed", Progress: "100%" },
  ]) },
  { name: "Model Intelligence", icon: Sparkles, description: "Provider adapters, routing, availability and measured usage.", collection: "model_providers", columns: ["Provider", "Models", "Routing policy", "Connection", "Last checked"], rows: seed([
    { Provider: "OpenAI", Models: "GPT-4.1 · o3", "Routing policy": "Reasoning / coding", Connection: "Not verified", "Last checked": "Not tested" },
    { Provider: "Anthropic", Models: "Claude Sonnet", "Routing policy": "Architecture / review", Connection: "Not verified", "Last checked": "Not tested" },
    { Provider: "Google Gemini", Models: "Gemini 2.5 Pro", "Routing policy": "Long context", Connection: "Not verified", "Last checked": "Not tested" },
    { Provider: "DeepSeek", Models: "DeepSeek V3", "Routing policy": "Cost-aware fallback", Connection: "Not verified", "Last checked": "Not tested" },
    { Provider: "Multi-provider gateway", Models: "Extensible adapters", "Routing policy": "Task-based", Connection: "Configuration required", "Last checked": "Not tested" },
    { Provider: "Prompt registry", Models: "Versioned prompts", "Routing policy": "Evaluation gated", Connection: "Ready to configure", "Last checked": "—" },
    { Provider: "Usage metering", Models: "Tokens & cost", "Routing policy": "Per project", Connection: "Awaiting events", "Last checked": "—" },
    { Provider: "Fallback routing", Models: "Provider failover", "Routing policy": "Availability-aware", Connection: "Ready to configure", "Last checked": "—" },
  ]) },
  { name: "Development Environment", icon: Code2, description: "Source files, isolated execution, terminal, builds and preview sessions.", collection: "development_sessions", columns: ["Workspace", "Project", "Runtime", "Session", "Updated"], rows: seed([
    { Workspace: "northstar-portal", Project: "Northstar Customer Portal", Runtime: "Isolated sandbox", Session: "Ready to start", Updated: date(0) },
    { Workspace: "mosaic-care", Project: "Mosaic Care Connect", Runtime: "Isolated sandbox", Session: "Ready to start", Updated: date(0) },
    { Workspace: "kora-merchant", Project: "Kora Merchant Suite", Runtime: "Isolated sandbox", Session: "Ready to start", Updated: date(1) },
    { Workspace: "atlas-risk", Project: "Atlas Risk Console", Runtime: "Isolated sandbox", Session: "Ready to start", Updated: date(1) },
    { Workspace: "fieldnote-journal", Project: "Fieldnote Journal", Runtime: "Isolated sandbox", Session: "Ready to start", Updated: date(2) },
    { Workspace: "meridian-ops", Project: "Meridian Ops", Runtime: "Isolated sandbox", Session: "Ready to start", Updated: date(2) },
    { Workspace: "sankofa-learning", Project: "Sankofa Learning", Runtime: "Isolated sandbox", Session: "Ready to start", Updated: date(3) },
    { Workspace: "brightpath-copilot", Project: "Brightpath Copilot", Runtime: "Isolated sandbox", Session: "Ready to start", Updated: date(3) },
  ]) },
  { name: "Backend & Database", icon: Database, description: "Schemas, migrations, APIs, connections, backups and health.", collection: "database_connections", columns: ["Database", "Provider", "Application", "Health", "Last migration"], rows: seed([
    { Database: "northstar_core", Provider: "Convex", Application: "Northstar Customer Portal", Health: "Not connected", "Last migration": "—" },
    { Database: "mosaic_care", Provider: "PostgreSQL", Application: "Mosaic Care Connect", Health: "Not connected", "Last migration": "—" },
    { Database: "kora_commerce", Provider: "Cloudflare D1", Application: "Kora Merchant Suite", Health: "Not connected", "Last migration": "—" },
    { Database: "atlas_risk", Provider: "PostgreSQL", Application: "Atlas Risk Console", Health: "Not connected", "Last migration": "—" },
    { Database: "fieldnote_data", Provider: "Convex", Application: "Fieldnote Journal", Health: "Not connected", "Last migration": "—" },
    { Database: "meridian_ops", Provider: "Cloudflare D1", Application: "Meridian Ops", Health: "Not connected", "Last migration": "—" },
    { Database: "sankofa_learning", Provider: "PostgreSQL", Application: "Sankofa Learning", Health: "Not connected", "Last migration": "—" },
    { Database: "brightpath_ai", Provider: "Convex", Application: "Brightpath Copilot", Health: "Not connected", "Last migration": "—" },
  ]) },
  { name: "Design Intelligence", icon: Eye, description: "Brand systems, responsive components, accessibility and visual QA.", collection: "design_systems", columns: ["Design system", "Organization", "Theme", "Accessibility", "Status"], rows: seed([
    { "Design system": "Northstar Horizon", Organization: "Northstar Labs", Theme: "Brand tokens", Accessibility: "Review required", Status: "Draft" },
    { "Design system": "Mosaic Care", Organization: "Mosaic Health", Theme: "Clinical calm", Accessibility: "Review required", Status: "In progress" },
    { "Design system": "Kora Commerce", Organization: "Kora Commerce", Theme: "Commerce bold", Accessibility: "Review required", Status: "Draft" },
    { "Design system": "Atlas Precision", Organization: "Atlas Financial", Theme: "Financial clarity", Accessibility: "Review required", Status: "Draft" },
    { "Design system": "Fieldnote Editorial", Organization: "Fieldnote Studio", Theme: "Editorial", Accessibility: "Review required", Status: "Draft" },
    { "Design system": "Meridian Utility", Organization: "Meridian Works", Theme: "Operational", Accessibility: "Review required", Status: "Draft" },
    { "Design system": "Sankofa Learning", Organization: "Sankofa Systems", Theme: "Learning", Accessibility: "Review required", Status: "Draft" },
    { "Design system": "Brightpath Intelligence", Organization: "Brightpath AI", Theme: "AI workspace", Accessibility: "Review required", Status: "Draft" },
  ]) },
  { name: "Integrations", icon: Network, description: "Connector registry, credentials references, scopes and connection tests.", collection: "integrations", columns: ["Provider", "Organization", "Application", "Status", "Last verified"], rows: seed([
    { Provider: "GitHub", Organization: "Northstar Labs", Application: "Northstar Customer Portal", Status: "Not connected", "Last verified": "—" },
    { Provider: "Stripe", Organization: "Kora Commerce", Application: "Kora Merchant Suite", Status: "Not connected", "Last verified": "—" },
    { Provider: "Cloudflare", Organization: "ABKAMARA GROUP", Application: "Platform", Status: "Configuration required", "Last verified": "—" },
    { Provider: "Email service", Organization: "Mosaic Health", Application: "Mosaic Care Connect", Status: "Not connected", "Last verified": "—" },
    { Provider: "CRM connector", Organization: "Northstar Labs", Application: "Northstar Customer Portal", Status: "Not connected", "Last verified": "—" },
    { Provider: "Analytics", Organization: "Atlas Financial", Application: "Atlas Risk Console", Status: "Not connected", "Last verified": "—" },
    { Provider: "Webhook endpoint", Organization: "Kora Commerce", Application: "Kora Merchant Suite", Status: "Not configured", "Last verified": "—" },
    { Provider: "MCP connector", Organization: "ABKAMARA GROUP", Application: "Platform", Status: "Not configured", "Last verified": "—" },
  ]) },
  { name: "Testing & Security", icon: Shield, description: "Test runs, vulnerabilities, approvals and controlled remediation.", collection: "security_findings", columns: ["Finding", "Category", "Severity", "Application", "Status"], rows: seed([
    { Finding: "Tenant isolation test suite", Category: "Authorization", Severity: "High", Application: "Platform foundation", Status: "Testing" },
    { Finding: "Dependency scan baseline", Category: "Dependencies", Severity: "Medium", Application: "Platform", Status: "Needs review" },
    { Finding: "Secret detection configuration", Category: "Secrets", Severity: "High", Application: "Platform", Status: "Planned" },
    { Finding: "API input validation coverage", Category: "API security", Severity: "Medium", Application: "Northstar Customer Portal", Status: "In progress" },
    { Finding: "Authentication flow tests", Category: "Authentication", Severity: "High", Application: "Mosaic Care Connect", Status: "Testing" },
    { Finding: "Accessibility audit", Category: "Accessibility", Severity: "Low", Application: "Kora Merchant Suite", Status: "Planned" },
    { Finding: "Database migration rollback", Category: "Database", Severity: "Medium", Application: "Atlas Risk Console", Status: "Needs review" },
    { Finding: "Production approval policy", Category: "Governance", Severity: "High", Application: "Platform", Status: "In progress" },
  ]) },
  { name: "Deployments & Hosting", icon: Rocket, description: "Preview and production releases, health checks, domains and rollback.", collection: "deployments", columns: ["Application", "Version", "Environment", "Provider", "Status"], rows: seed([
    { Application: "Northstar Customer Portal", Version: "v1.8.2", Environment: "Production", Provider: "Cloudflare", Status: "Provider verification required" },
    { Application: "Mosaic Care Connect", Version: "v0.9.0", Environment: "Preview", Provider: "Cloudflare", Status: "Not deployed" },
    { Application: "Kora Merchant Suite", Version: "v2.1.0", Environment: "Production", Provider: "Cloudflare", Status: "Provider verification required" },
    { Application: "Atlas Risk Console", Version: "v0.6.4", Environment: "Staging", Provider: "Cloudflare", Status: "Not deployed" },
    { Application: "Fieldnote Journal", Version: "v0.2.0", Environment: "Preview", Provider: "Cloudflare", Status: "Not deployed" },
    { Application: "Meridian Ops", Version: "v1.2.1", Environment: "Production", Provider: "Cloudflare", Status: "Provider verification required" },
    { Application: "Sankofa Learning", Version: "v0.8.0", Environment: "Staging", Provider: "Cloudflare", Status: "Not deployed" },
    { Application: "Brightpath Copilot", Version: "v0.1.0", Environment: "Preview", Provider: "Cloudflare", Status: "Not deployed" },
  ]) },
  { name: "Organizations & Customers", icon: Users, description: "Customer profiles, memberships, plans, ownership and activity.", collection: "customers", columns: ["name", "email", "plan", "applications", "status", "joined"], rows: seed(SEED_CUSTOMERS) },
  { name: "Team & Roles", icon: Briefcase, description: "Organization membership, role assignments and access reviews.", collection: "organization_members", columns: ["Member", "Email", "Role", "Organization", "Status"], rows: seed([
    { Member: "Amara Kamara", Email: "amara@abkamara.com", Role: "Super Administrator", Organization: "ABKAMARA GROUP", Status: "Active" },
    { Member: "David Mensah", Email: "david@abkamara.com", Role: "Engineering Administrator", Organization: "ABKAMARA GROUP", Status: "Active" },
    { Member: "Nia Okafor", Email: "nia@abkamara.com", Role: "Security Administrator", Organization: "ABKAMARA GROUP", Status: "Active" },
    { Member: "Ethan Cole", Email: "ethan@abkamara.com", Role: "Finance Administrator", Organization: "ABKAMARA GROUP", Status: "Active" },
    { Member: "Leila Haddad", Email: "leila@abkamara.com", Role: "Customer Support Administrator", Organization: "ABKAMARA GROUP", Status: "Active" },
    { Member: "Kwame Boateng", Email: "kwame@abkamara.com", Role: "Platform Administrator", Organization: "ABKAMARA GROUP", Status: "Active" },
    { Member: "Sofia Rivera", Email: "sofia@northstarlabs.io", Role: "Organization Administrator", Organization: "Northstar Labs", Status: "Active" },
    { Member: "Noah Kim", Email: "noah@northstarlabs.io", Role: "Developer", Organization: "Northstar Labs", Status: "Invited" },
  ]) },
  { name: "Billing & Revenue", icon: CreditCard, description: "Plans, usage, invoices, payment history and verified transactions.", collection: "billing_events", columns: ["Customer", "Plan", "Amount", "Currency", "Status"], rows: seed([
    { Customer: "Northstar Labs", Plan: "Enterprise", Amount: "—", Currency: "USD", Status: "Awaiting billing records" },
    { Customer: "Mosaic Health", Plan: "Business", Amount: "—", Currency: "USD", Status: "Awaiting billing records" },
    { Customer: "Kora Commerce", Plan: "Agency", Amount: "—", Currency: "USD", Status: "Awaiting billing records" },
    { Customer: "Atlas Financial", Plan: "Enterprise", Amount: "—", Currency: "USD", Status: "Awaiting billing records" },
    { Customer: "Fieldnote Studio", Plan: "Professional", Amount: "—", Currency: "USD", Status: "Trial" },
    { Customer: "Meridian Works", Plan: "Startup", Amount: "—", Currency: "USD", Status: "Awaiting billing records" },
    { Customer: "Sankofa Systems", Plan: "Business", Amount: "—", Currency: "USD", Status: "Awaiting billing records" },
    { Customer: "Brightpath AI", Plan: "Professional", Amount: "—", Currency: "USD", Status: "Trial" },
  ]) },
  { name: "Platform Operations", icon: Activity, description: "Operational events, service health, queues, logs and incidents.", collection: "operational_events", columns: ["Service", "Signal", "Severity", "Status", "Updated"], rows: seed([
    { Service: "Identity & access", Signal: "Authentication adapter", Severity: "Info", Status: "Configuration required", Updated: date(0) },
    { Service: "Agent orchestration", Signal: "Task queue", Severity: "Info", Status: "Ready to configure", Updated: date(0) },
    { Service: "Model gateway", Signal: "Provider availability", Severity: "Info", Status: "Not tested", Updated: date(1) },
    { Service: "Code execution", Signal: "Sandbox isolation", Severity: "High", Status: "Implementation required", Updated: date(1) },
    { Service: "Database", Signal: "Connection health", Severity: "Info", Status: "Awaiting provider", Updated: date(2) },
    { Service: "Deployment", Signal: "Provider health checks", Severity: "Info", Status: "Not connected", Updated: date(2) },
    { Service: "Notifications", Signal: "Delivery queue", Severity: "Info", Status: "Ready to configure", Updated: date(3) },
    { Service: "Audit service", Signal: "Event retention", Severity: "Medium", Status: "Review required", Updated: date(3) },
  ]) },
  { name: "Support & Service Desk", icon: MessageSquare, description: "Customer tickets, assignment, priority and resolution tracking.", collection: "support_tickets", columns: ["Ticket", "Customer", "Category", "Priority", "Status"], rows: seed([
    { Ticket: "ABK-1042", Customer: "Northstar Labs", Category: "GitHub integration", Priority: "Normal", Status: "Open" },
    { Ticket: "ABK-1041", Customer: "Mosaic Health", Category: "Workspace access", Priority: "High", Status: "Investigating" },
    { Ticket: "ABK-1040", Customer: "Kora Commerce", Category: "Billing question", Priority: "Normal", Status: "Open" },
    { Ticket: "ABK-1039", Customer: "Atlas Financial", Category: "Deployment", Priority: "High", Status: "Needs review" },
    { Ticket: "ABK-1038", Customer: "Fieldnote Studio", Category: "Getting started", Priority: "Low", Status: "Open" },
    { Ticket: "ABK-1037", Customer: "Meridian Works", Category: "Database connection", Priority: "Normal", Status: "Investigating" },
    { Ticket: "ABK-1036", Customer: "Sankofa Systems", Category: "Security review", Priority: "High", Status: "Open" },
    { Ticket: "ABK-1035", Customer: "Brightpath AI", Category: "AI provider setup", Priority: "Normal", Status: "Open" },
  ]) },
  { name: "Platform Configuration", icon: Settings, description: "Platform policies, provider configuration, plans and feature access.", collection: "platform_settings", columns: ["Setting", "Category", "Value", "Access", "Status"], rows: seed([
    { Setting: "Default AI routing", Category: "Model intelligence", Value: "Task-based; configure providers", Access: "Platform admin", Status: "Needs setup" },
    { Setting: "Production deployment approval", Category: "Governance", Value: "Human approval required", Access: "Engineering admin", Status: "Policy draft" },
    { Setting: "Tenant isolation", Category: "Security", Value: "Organization scoped", Access: "Security admin", Status: "Review required" },
    { Setting: "Usage metering", Category: "Billing", Value: "Record verified events only", Access: "Finance admin", Status: "Ready to configure" },
    { Setting: "Data retention", Category: "Governance", Value: "Configure per organization", Access: "Platform admin", Status: "Needs setup" },
    { Setting: "Webhook retries", Category: "Integrations", Value: "Exponential backoff", Access: "Engineering admin", Status: "Draft" },
    { Setting: "Sandbox resource limits", Category: "Infrastructure", Value: "Per-session limits required", Access: "Engineering admin", Status: "Needs setup" },
    { Setting: "Customer data use", Category: "AI governance", Value: "Organization policy controlled", Access: "Security admin", Status: "Needs review" },
  ]) },
  { name: "Growth & Referrals", icon: ArrowUpRight, description: "Referral attribution, reward status and organic growth planning.", collection: "referrals", columns: ["referrer", "code", "reward status", "Referred customer", "Created"], rows: seed([
    { referrer: "Northstar Labs", code: "NORTHSTAR-26", "reward status": "Pending", "Referred customer": "—", Created: date(2) },
    { referrer: "Mosaic Health", code: "MOSAIC-CARE", "reward status": "Eligible", "Referred customer": "—", Created: date(4) },
    { referrer: "Kora Commerce", code: "KORA-BUILD", "reward status": "Pending", "Referred customer": "—", Created: date(6) },
    { referrer: "Atlas Financial", code: "ATLAS-ENGINE", "reward status": "Under review", "Referred customer": "—", Created: date(8) },
    { referrer: "Fieldnote Studio", code: "FIELDNOTE", "reward status": "Pending", "Referred customer": "—", Created: date(10) },
    { referrer: "Meridian Works", code: "MERIDIAN-AI", "reward status": "Eligible", "Referred customer": "—", Created: date(12) },
    { referrer: "Sankofa Systems", code: "SANKOFA-DEV", "reward status": "Pending", "Referred customer": "—", Created: date(14) },
    { referrer: "Brightpath AI", code: "BRIGHTPATH", "reward status": "Pending", "Referred customer": "—", Created: date(16) },
  ]) },
  { name: "Intent Economy & Wallets", icon: Wallet, description: "Cross-app intent subscriptions, wallet balances and auditable ledger.", collection: "wallet_ledger", columns: ["Wallet", "Owner", "Entry type", "Amount", "Status"], rows: seed([
    { Wallet: "wallet_northstar", Owner: "Northstar Labs", "Entry type": "Opening balance", Amount: "—", Status: "Awaiting ledger" },
    { Wallet: "wallet_mosaic", Owner: "Mosaic Health", "Entry type": "Opening balance", Amount: "—", Status: "Awaiting ledger" },
    { Wallet: "wallet_kora", Owner: "Kora Commerce", "Entry type": "Opening balance", Amount: "—", Status: "Awaiting ledger" },
    { Wallet: "wallet_atlas", Owner: "Atlas Financial", "Entry type": "Opening balance", Amount: "—", Status: "Awaiting ledger" },
    { Wallet: "wallet_fieldnote", Owner: "Fieldnote Studio", "Entry type": "Opening balance", Amount: "—", Status: "Awaiting ledger" },
    { Wallet: "wallet_meridian", Owner: "Meridian Works", "Entry type": "Opening balance", Amount: "—", Status: "Awaiting ledger" },
    { Wallet: "wallet_sankofa", Owner: "Sankofa Systems", "Entry type": "Opening balance", Amount: "—", Status: "Awaiting ledger" },
    { Wallet: "wallet_brightpath", Owner: "Brightpath AI", "Entry type": "Opening balance", Amount: "—", Status: "Awaiting ledger" },
  ]) },
  { name: "SSO & Identity", icon: Key, description: "Federated identity handshakes and organization SSO configuration.", collection: "devos_identity_sso", columns: ["Organization", "Provider", "Protocol", "Status", "Last handshake"], rows: seed([
    { Organization: "Northstar Labs", Provider: "Clerk adapter", Protocol: "OIDC", Status: "Not configured", "Last handshake": "—" },
    { Organization: "Mosaic Health", Provider: "SAML provider", Protocol: "SAML 2.0", Status: "Not configured", "Last handshake": "—" },
    { Organization: "Kora Commerce", Provider: "OIDC provider", Protocol: "OIDC", Status: "Not configured", "Last handshake": "—" },
    { Organization: "Atlas Financial", Provider: "Enterprise IdP", Protocol: "SAML / OIDC", Status: "Not configured", "Last handshake": "—" },
    { Organization: "Fieldnote Studio", Provider: "OIDC provider", Protocol: "OIDC", Status: "Not configured", "Last handshake": "—" },
    { Organization: "Meridian Works", Provider: "Enterprise IdP", Protocol: "SAML / OIDC", Status: "Not configured", "Last handshake": "—" },
    { Organization: "Sankofa Systems", Provider: "OIDC provider", Protocol: "OIDC", Status: "Not configured", "Last handshake": "—" },
    { Organization: "Brightpath AI", Provider: "OIDC provider", Protocol: "OIDC", Status: "Not configured", "Last handshake": "—" },
  ]) },
];
const paymentRails = [
  ["stripe", "Stripe"], ["paypal", "PayPal"], ["usdc", "USDC"], ["sepa", "SEPA"],
  ["klarna", "Klarna"], ["mada", "Mada"], ["tabby", "Tabby"], ["alipay", "Alipay"],
  ["wechat", "WeChat Pay"], ["upi", "UPI"], ["razorpay", "Razorpay"],
  ["orange_money", "Orange Money"], ["africell", "Africell Money"], ["mpesa", "M-Pesa"],
  ["paystack", "Paystack"], ["flutterwave", "Flutterwave"],
] as const;
const roles = ["Super Administrator", "Platform Administrator", "Engineering Administrator", "Security Administrator", "Finance Administrator", "Customer Support Administrator", "Organization Administrator", "Developer", "Read-only Auditor"];

const sqlDDL = `-- ABKAMARA AI Builder — PostgreSQL foundation (tenant-scoped)
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE organizations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, slug text UNIQUE NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text UNIQUE NOT NULL, full_name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE organization_members (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), user_id uuid NOT NULL REFERENCES users(id), role text NOT NULL, permissions jsonb NOT NULL DEFAULT '[]', UNIQUE(organization_id,user_id));
CREATE TABLE projects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE applications (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), project_id uuid NOT NULL REFERENCES projects(id), name text NOT NULL, category text, framework text, backend_provider text, database_provider text, auth_provider text, hosting_provider text, repository_url text, current_version text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE application_versions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), version text NOT NULL, source_ref text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE repositories (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), provider text NOT NULL, external_id text, default_branch text);
CREATE TABLE files (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), path text NOT NULL, content_ref text, updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(application_id,path));
CREATE TABLE components (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), name text NOT NULL, config jsonb NOT NULL DEFAULT '{}');
CREATE TABLE design_systems (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), tokens jsonb NOT NULL DEFAULT '{}');
CREATE TABLE agent_definitions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, responsibility text NOT NULL, permissions jsonb NOT NULL DEFAULT '[]');
CREATE TABLE agent_executions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid REFERENCES applications(id), agent_id uuid REFERENCES agent_definitions(id), status text NOT NULL, started_at timestamptz, finished_at timestamptz);
CREATE TABLE agent_tasks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), execution_id uuid NOT NULL REFERENCES agent_executions(id), task jsonb NOT NULL, status text NOT NULL);
CREATE TABLE workflows (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), definition jsonb NOT NULL, status text NOT NULL);
CREATE TABLE model_providers (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), provider text NOT NULL, credential_ref text, config jsonb NOT NULL DEFAULT '{}');
CREATE TABLE model_configurations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), provider_id uuid NOT NULL REFERENCES model_providers(id), model text NOT NULL, routing_policy jsonb NOT NULL DEFAULT '{}');
CREATE TABLE model_usage (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), project_id uuid REFERENCES projects(id), tokens bigint NOT NULL DEFAULT 0, measured_cost numeric(14,6), created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE prompts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, owner_id uuid REFERENCES users(id));
CREATE TABLE prompt_versions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), prompt_id uuid NOT NULL REFERENCES prompts(id), version integer NOT NULL, body text NOT NULL);
CREATE TABLE execution_environments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), isolation_config jsonb NOT NULL, status text NOT NULL);
CREATE TABLE sandbox_sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), environment_id uuid NOT NULL REFERENCES execution_environments(id), expires_at timestamptz, status text NOT NULL);
CREATE TABLE builds (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), status text NOT NULL, logs_ref text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE tests (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), kind text NOT NULL, config jsonb NOT NULL DEFAULT '{}');
CREATE TABLE test_results (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), test_id uuid NOT NULL REFERENCES tests(id), status text NOT NULL, result jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE development_sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), user_id uuid NOT NULL REFERENCES users(id), status text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE deployments (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), version text NOT NULL, environment text NOT NULL, provider text NOT NULL, status text NOT NULL, logs jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE domains (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), hostname text UNIQUE NOT NULL, ssl_status text, dns_status text);
CREATE TABLE database_connections (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), provider text NOT NULL, credential_ref text, config jsonb NOT NULL DEFAULT '{}');
CREATE TABLE integrations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), application_id uuid REFERENCES applications(id), provider text NOT NULL, status text NOT NULL, scopes jsonb NOT NULL DEFAULT '[]');
CREATE TABLE integration_credentials (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), integration_id uuid NOT NULL REFERENCES integrations(id), secret_ref text NOT NULL);
CREATE TABLE secrets_references (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), name text NOT NULL, vault_ref text NOT NULL);
CREATE TABLE security_findings (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid REFERENCES applications(id), severity text NOT NULL, finding text NOT NULL, status text NOT NULL);
CREATE TABLE application_health_checks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), application_id uuid NOT NULL REFERENCES applications(id), status text NOT NULL, checked_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE audit_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid REFERENCES organizations(id), actor_id uuid REFERENCES users(id), action text NOT NULL, resource_type text NOT NULL, resource_id text, metadata jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE notifications (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES users(id), body text NOT NULL, read_at timestamptz);
CREATE TABLE support_tickets (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid REFERENCES organizations(id), subject text NOT NULL, priority text NOT NULL, status text NOT NULL);
CREATE TABLE platform_settings (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), key text UNIQUE NOT NULL, value jsonb NOT NULL DEFAULT '{}');
CREATE TABLE billing_customers (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), provider_customer_id text);
CREATE TABLE subscriptions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), plan text NOT NULL, status text NOT NULL);
CREATE TABLE usage_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), project_id uuid REFERENCES projects(id), kind text NOT NULL, quantity numeric NOT NULL, measured_cost numeric, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE invoices (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), amount numeric NOT NULL, currency text NOT NULL, status text NOT NULL);
CREATE TABLE payment_events (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid REFERENCES organizations(id), provider text NOT NULL, reference text UNIQUE, amount numeric NOT NULL, currency text NOT NULL, status text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE referrals (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), referrer text NOT NULL, code text UNIQUE NOT NULL, reward_status text NOT NULL, referred_customer text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE devos_identity_sso (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), provider text NOT NULL, protocol text NOT NULL, config_ref text, status text NOT NULL, last_handshake timestamptz);
CREATE TABLE wallets (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), currency text NOT NULL, balance numeric(18,2) NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE wallet_ledger (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), wallet_id uuid NOT NULL REFERENCES wallets(id), entry_type text NOT NULL, amount numeric(18,2) NOT NULL, reference text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE outbound_webhook_subscriptions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES organizations(id), endpoint text NOT NULL, intent_events jsonb NOT NULL, secret_ref text NOT NULL, status text NOT NULL);
CREATE INDEX idx_projects_org ON projects(organization_id);
CREATE INDEX idx_apps_project ON applications(project_id);
CREATE INDEX idx_audit_org_created ON audit_events(organization_id,created_at DESC);
CREATE INDEX idx_usage_org_created ON usage_events(organization_id,created_at DESC);
CREATE INDEX idx_deployments_app_created ON deployments(application_id,created_at DESC);
-- Secrets are vault references only; never store plaintext credentials or passwords.
`;

const wranglerToml = `name = "abkamara-ai-builder"
main = "src/worker.ts"
compatibility_date = "2026-12-01"
workers_dev = false

[vars]
APP_NAME = "ABKAMARA AI Builder"
CONTROL_PLANE = "true"

[[r2_buckets]]
binding = "PROJECT_ASSETS"
bucket_name = "abkamara-project-assets"

[[queues.producers]]
binding = "BUILD_QUEUE"
queue = "abkamara-builds"

[[queues.consumers]]
queue = "abkamara-builds"
max_batch_size = 10
max_retries = 3

# Configure Workers for Platforms / Containers only after workload and account limits are verified.
`;
const dockerfile = `FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production
USER node
EXPOSE 3000
CMD ["npm","start"]
`;
const compose = `services:
  app:
    build: .
    ports: ["3000:3000"]
    env_file: .env
    depends_on: [postgres]
    read_only: true
    security_opt: ["no-new-privileges:true"]
    tmpfs: ["/tmp"]
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: abkamara
      POSTGRES_USER: abkamara
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD}
    volumes: ["postgres_data:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U abkamara"]
      interval: 10s
      timeout: 5s
      retries: 5
volumes:
  postgres_data:
`;
const envExample = `# Never commit real values. Use a managed secret store in production.
APP_URL=
CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CONVEX_URL=
CONVEX_DEPLOY_KEY=
GITHUB_APP_ID=
GITHUB_PRIVATE_KEY=
GITHUB_WEBHOOK_SECRET=
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=
CLOUDFLARE_ZONE_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
POSTGRES_URL=
POSTGRES_PASSWORD=
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GOOGLE_AI_API_KEY=
DEEPSEEK_API_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
PAYPAL_CLIENT_ID=
PAYPAL_CLIENT_SECRET=
ORANGE_MONEY_CLIENT_ID=
ORANGE_MONEY_CLIENT_SECRET=
AFRICELL_MONEY_CLIENT_ID=
AFRICELL_MONEY_CLIENT_SECRET=
MPESA_CONSUMER_KEY=
MPESA_CONSUMER_SECRET=
PAYSTACK_SECRET_KEY=
FLUTTERWAVE_SECRET_KEY=
SEPA_PROVIDER_SECRET=
KLARNA_API_SECRET=
MADA_PROVIDER_SECRET=
ALIPAY_PRIVATE_KEY=
WECHAT_PAY_PRIVATE_KEY=
UPI_PROVIDER_SECRET=
USDC_PROVIDER_SECRET=
TABBY_SECRET_KEY=
RAZORPAY_KEY_SECRET=
WEBHOOK_SIGNING_SECRET=
DEVOS_SSO_SIGNING_SECRET=
ENCRYPTION_KEY=
`;

function App() {
  const [mode, setMode] = useState<"landing" | "auth" | "dashboard">("dashboard");
  const [user, setUser] = useState<any>(null);
  const [active, setActive] = useState("Executive Overview");
  const [rowsByModule, setRowsByModule] = useState<Record<string, Row[]>>({});
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modal, setModal] = useState<"add" | "edit" | "checkout" | "schema" | "code" | null>(null);
  const [editing, setEditing] = useState<Row | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [authTab, setAuthTab] = useState<"signin" | "signup">("signin");
  const [authForm, setAuthForm] = useState({ email: "", password: "", fullName: "", role: "member" });
  const [authError, setAuthError] = useState("");
  const [payment, setPayment] = useState({ provider: "stripe", amount: "49.99", currency: "USD", customer: "", description: "ABKAMARA AI Builder subscription" });
  const [paymentBusy, setPaymentBusy] = useState(false);
  const [paymentResult, setPaymentResult] = useState<any>(null);
  const [tab, setTab] = useState("Overview");
  const [codeFile, setCodeFile] = useState("PostgreSQL DDL");
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const restored = await devos.auth.currentUser();
        if (alive && restored) setUser(restored);
      } catch (e: any) {
        if (alive) setError(e?.message || "Could not restore your session.");
      }
      try {
        const loaded = await Promise.all(moduleDefs.map(async (m) => {
          const data = await devos.db.seedIfEmpty(m.collection, m.rows.map(({ _id, ...rest }) => rest));
          return [m.name, data] as const;
        }));
        if (alive) setRowsByModule(Object.fromEntries(loaded));
      } catch (e: any) {
        if (alive) setError(e?.message || "Could not load platform records.");
      } finally {
        if (alive) setLoading(false);
      }
      try {
        const tx = await devos.payments.listTransactions();
        if (alive) setTransactions(tx || []);
      } catch (e: any) {
        if (alive) setError((prev: string) => prev || e?.message || "Could not load transactions.");
      }
    })();
    return () => { alive = false; };
  }, []);

  const current = moduleDefs.find((m) => m.name === active) || moduleDefs[0];
  const rows = rowsByModule[active] || [];
  const filteredRows = useMemo(() => rows.filter((row) => Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(query.toLowerCase()))), [rows, query]);
  const customerRows = rowsByModule["Organizations & Customers"] || [];
  const appRows = rowsByModule["Projects & Applications"] || [];
  const agentRows = rowsByModule["Agent Command Center"] || [];
  const deploymentRows = rowsByModule["Deployments & Hosting"] || [];
  const setModuleRows = (name: string, next: Row[]) => setRowsByModule((old) => ({ ...old, [name]: next }));
  const notify = (text: string) => { setNotice(text); window.setTimeout(() => setNotice(""), 3500); };
  const openAdd = () => {
    setEditing(null);
    setForm(Object.fromEntries(current.columns.map((c) => [c, ""])));
    setModal("add");
  };
  const openEdit = (row: Row) => {
    setEditing(row);
    setForm(Object.fromEntries(current.columns.map((c) => [c, String(row[c] ?? "")])));
    setModal("edit");
  };
  const saveRow = async () => {
    setError("");
    try {
      if (modal === "edit" && editing) {
        const changes = { ...form };
        const updated = await devos.db.update(current.collection, editing._id, changes);
        setModuleRows(active, rows.map((r) => r._id === editing._id ? { ...r, ...(updated || changes) } : r));
        notify("Record updated.");
      } else {
        const created = await devos.db.create(current.collection, form);
        setModuleRows(active, [created, ...rows]);
        notify("Record created.");
      }
      setModal(null);
    } catch (e: any) { setError(e?.message || "Could not save record."); }
  };
  const deleteRow = async (row: Row) => {
    setError("");
    try {
      await devos.db.remove(current.collection, row._id);
      setModuleRows(active, rows.filter((r) => r._id !== row._id));
      notify("Record deleted.");
    } catch (e: any) { setError(e?.message || "Could not delete record."); }
  };
  const exportCsv = () => {
    const csv = [current.columns, ...filteredRows.map((r) => current.columns.map((c) => String(r[c] ?? "")))]
      .map((line) => line.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `${current.collection}.csv`; a.click(); URL.revokeObjectURL(url);
  };
  const submitAuth = async (e: React.FormEvent) => {
    e.preventDefault(); setAuthError("");
    if (!/^\S+@\S+\.\S+$/.test(authForm.email) || authForm.password.length < 8 || (authTab === "signup" && !authForm.fullName.trim())) {
      setAuthError("Enter a valid email, a password of at least 8 characters, and all required fields."); return;
    }
    try {
      const result = authTab === "signup"
        ? await devos.auth.signUp({ email: authForm.email, password: authForm.password, fullName: authForm.fullName, role: authForm.role })
        : await devos.auth.signIn({ email: authForm.email, password: authForm.password });
      setUser(result?.user || result);
      setMode("dashboard");
    } catch (e: any) { setAuthError(e?.message || "Authentication failed."); }
  };
  const signOut = async () => {
    try { await devos.auth.signOut(); setUser(null); setMode("landing"); }
    catch (e: any) { setError(e?.message || "Could not sign out."); }
  };
  const charge = async (e: React.FormEvent) => {
    e.preventDefault(); setPaymentBusy(true); setPaymentResult(null); setError("");
    try {
      const result = await devos.payments.charge({
        provider: payment.provider, amount: Number(payment.amount), currency: payment.currency,
        customer: payment.customer, description: payment.description,
      });
      setPaymentResult(result);
      const tx = await devos.payments.listTransactions();
      setTransactions(tx || []);
    } catch (e: any) { setError(e?.message || "Payment could not be processed."); }
    finally { setPaymentBusy(false); }
  };
  const actionFor = (label: string) => {
    if (label === "Checkout") { setPaymentResult(null); setModal("checkout"); }
    else if (label === "Schema & BYOC") setModal("schema");
    else if (label === "Create project") { setActive("Projects & Applications"); setTimeout(openAdd, 0); }
    else if (label === "New application") { setActive("Projects & Applications"); setTimeout(openAdd, 0); }
    else if (label === "New task") { setActive("Agent Command Center"); setTimeout(openAdd, 0); }
    else if (label === "Invite member") { setActive("Team & Roles"); setTimeout(openAdd, 0); }
    else if (label === "New deployment") { setActive("Deployments & Hosting"); setTimeout(openAdd, 0); }
    else if (label === "New ticket") { setActive("Support & Service Desk"); setTimeout(openAdd, 0); }
    else if (label === "New referral") { setActive("Growth & Referrals"); setTimeout(openAdd, 0); }
    else if (label === "New integration") { setActive("Integrations"); setTimeout(openAdd, 0); }
    else if (label === "New test") { setActive("Testing & Security"); setTimeout(openAdd, 0); }
    else if (label === "New database") { setActive("Backend & Database"); setTimeout(openAdd, 0); }
    else if (label === "New design system") { setActive("Design Intelligence"); setTimeout(openAdd, 0); }
    else if (label === "New workspace") { setActive("Development Environment"); setTimeout(openAdd, 0); }
    else if (label === "New provider") { setActive("Model Intelligence"); setTimeout(openAdd, 0); }
    else if (label === "New organization") { setActive("Organizations & Customers"); setTimeout(openAdd, 0); }
    else if (label === "New setting") { setActive("Platform Configuration"); setTimeout(openAdd, 0); }
    else if (label === "New event") { setActive("Platform Operations"); setTimeout(openAdd, 0); }
    else if (label === "New wallet") { setActive("Intent Economy & Wallets"); setTimeout(openAdd, 0); }
    else if (label === "Configure SSO") { setActive("SSO & Identity"); setTimeout(openAdd, 0); }
    else if (label === "Open code workspace") { setCodeFile("PostgreSQL DDL"); setModal("code"); }
    else if (label === "Refresh") window.location.reload();
    else if (label === "Run tests") { setActive("Testing & Security"); notify("Test run request recorded for review."); }
    else if (label === "Preview") { setActive("Development Environment"); notify("Preview requires a configured isolated execution provider."); }
    else if (label === "Deploy") { setActive("Deployments & Hosting"); notify("Deployment requires provider confirmation and passing health checks."); }
    else if (label === "Rollback") { setActive("Deployments & Hosting"); notify("Rollback requires an approved, provider-backed release."); }
    else if (label === "Connect GitHub") { setActive("Integrations"); notify("GitHub connection requires verified OAuth credentials."); }
    else if (label === "SSO handshake") { setActive("SSO & Identity"); notify("SSO handshake route requires configured identity provider credentials."); }
    else if (label === "Webhook handlers") { setActive("Integrations"); notify("Webhook handlers require a verified signing secret and endpoint."); }
    else if (label === "30-day growth plan") { setActive("Growth & Referrals"); notify("Growth plan: days 1–7 instrument referral attribution; 8–14 test onboarding; 15–21 optimize conversion; 22–30 review verified cohort retention."); }
    else if (label === "Start build") { setActive("Development Environment"); notify("Build execution requires an isolated sandbox provider."); }
    else if (label === "Pause" || label === "Resume" || label === "Cancel") notify(`${label} request recorded; execution provider authorization required.`);
    else if (label === "View logs") { setActive("Platform Operations"); notify("Logs are available after observability provider configuration."); }
    else if (label === "Audit") { setActive("Testing & Security"); notify("Audit review opened."); }
    else if (label === "Manage plans") { setActive("Billing & Revenue"); }
    else if (label === "View transactions") { setActive("Billing & Revenue"); }
    else if (label === "Configure") { setActive("Platform Configuration"); }
    else if (label === "Inspect") { setActive("Projects & Applications"); }
    else if (label === "Open") { setActive("Support & Service Desk"); }
    else if (label === "Documentation") { setModal("schema"); }
    else notify(`${label} requires a configured provider or authorized backend operation.`);
  };

  const button = (label: string, icon?: any, variant: "primary" | "secondary" | "quiet" = "secondary", onClick?: () => void) => {
    const Icon = icon;
    return <button onClick={onClick || (() => actionFor(label))} className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition ${variant === "primary" ? "bg-[#176B5B] text-white shadow-sm hover:bg-[#125849]" : variant === "quiet" ? "text-slate-600 hover:bg-slate-100" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}>{Icon && <Icon size={16} />}{label}</button>;
  };
  const statusPill = (value: any) => {
    const s = String(value || "Unknown").toLowerCase();
    const cls = s.includes("healthy") || s.includes("active") || s.includes("verified") || s.includes("completed") || s.includes("eligible") || s.includes("succeeded")
      ? "bg-emerald-50 text-emerald-700" : s.includes("high") || s.includes("failed") || s.includes("error") || s.includes("approval")
      ? "bg-amber-50 text-amber-700" : s.includes("progress") || s.includes("running") || s.includes("testing") || s.includes("investigating")
      ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600";
    return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${cls}`}>{String(value || "—")}</span>;
  };

  const renderOverview = () => <div className="space-y-6">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div><p className="text-sm font-medium text-[#176B5B]">Platform command center</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Good morning{user?.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}.</h1><p className="mt-1 text-sm text-slate-500">A clear view of your engineering portfolio and operational readiness.</p></div>
      <div className="flex gap-2">{button("Schema & BYOC", Database)}{button("Create project", Plus, "primary")}</div>
    </div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[
        ["Organizations", customerRows.length, "Customer records loaded", Users, "text-blue-600 bg-blue-50"],
        ["Applications", appRows.length, "Portfolio records loaded", Box, "text-violet-600 bg-violet-50"],
        ["Agent assignments", agentRows.length, "Execution records", Bot, "text-amber-600 bg-amber-50"],
        ["Deployment records", deploymentRows.length, "Provider verification required", Rocket, "text-[#176B5B] bg-emerald-50"],
      ].map(([label, value, sub, Icon, color]: any) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">{label}</span><span className={`rounded-lg p-2 ${color}`}><Icon size={18} /></span></div><div className="mt-4 text-3xl font-bold tracking-tight text-slate-900">{value}</div><div className="mt-1 text-xs text-slate-500">{sub}</div></div>)}
    </div>
    <div className="grid gap-5 xl:grid-cols-3">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
        <div className="flex items-center justify-between"><div><h2 className="font-semibold text-slate-900">Implementation tracker</h2><p className="mt-1 text-sm text-slate-500">Dependency-aware delivery across all 12 divisions.</p></div>{button("View all", ArrowUpRight, "quiet", () => setActive("Platform Configuration"))}</div>
        <div className="mt-5 space-y-4">{[
          ["Release 0", "Existing project audit", "In progress", 32],
          ["Release 1", "Platform foundation", "In progress", 46],
          ["Release 2", "Core AI Builder", "Not Started", 12],
          ["Release 3", "Full-stack engineering", "Not Started", 8],
          ["Release 4–6", "Deployment, governance & scale", "Blocked", 4],
        ].map(([release, title, status, progress]: any) => <div key={release}><div className="mb-1.5 flex items-center justify-between gap-3"><div className="flex items-center gap-2"><span className="w-20 text-xs font-semibold text-slate-500">{release}</span><span className="text-sm font-medium text-slate-800">{title}</span></div><span className="text-xs text-slate-500">{status}</span></div><div className="ml-20 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#176B5B]" style={{ width: `${progress}%` }} /></div></div>)}</div>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><div><h2 className="font-semibold text-slate-900">Platform readiness</h2><p className="mt-1 text-sm text-slate-500">Provider-backed signals only</p></div><Activity size={18} className="text-[#176B5B]" /></div><div className="mt-5 space-y-4">{[["Authentication", "Provider configuration required"], ["Model gateway", "Connection tests required"], ["Isolated execution", "Sandbox provider required"], ["Deployment", "Provider verification required"]].map(([a, b]) => <div key={a} className="flex items-start gap-3"><span className="mt-1 h-2 w-2 rounded-full bg-amber-400" /><div><p className="text-sm font-medium text-slate-800">{a}</p><p className="text-xs text-slate-500">{b}</p></div></div>)}</div><div className="mt-5 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-600">No fabricated revenue, availability, usage or provider connection metrics are displayed.</div></div>
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-semibold text-slate-900">Recent applications</h2><p className="text-xs text-slate-500">Application registry</p></div>{button("New application", Plus, "quiet")}</div><div className="divide-y divide-slate-100">{appRows.slice(0, 4).map((r) => <div key={r._id} className="flex items-center justify-between px-5 py-3"><div className="flex items-center gap-3"><div className="rounded-lg bg-slate-100 p-2"><FileCode2 size={16} className="text-slate-600" /></div><div><p className="text-sm font-medium text-slate-800">{r.Application}</p><p className="text-xs text-slate-500">{r.Organization} · {r.Framework}</p></div></div>{statusPill(r.Status)}</div>)}</div></div>
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 className="font-semibold text-slate-900">Agent activity</h2><p className="text-xs text-slate-500">Assignments require least-privilege permissions</p></div>{button("New task", Plus, "quiet")}</div><div className="divide-y divide-slate-100">{agentRows.slice(0, 4).map((r) => <div key={r._id} className="flex items-center justify-between gap-3 px-5 py-3"><div className="flex items-center gap-3"><div className="rounded-lg bg-amber-50 p-2"><Bot size={16} className="text-amber-700" /></div><div><p className="text-sm font-medium text-slate-800">{r.Agent}</p><p className="text-xs text-slate-500">{r.Assignment} · {r.Progress}</p></div></div>{statusPill(r.Status)}</div>)}</div></div>
    </div>
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="font-semibold text-slate-900">Build something real</h2><p className="mt-1 text-sm text-slate-500">Describe an application, review its architecture, then build in an isolated workspace.</p></div><div className="flex gap-2">{button("Open code workspace", Code2)}{button("Start build", Play, "primary")}</div></div></div>
  </div>;

  const renderWorkspace = () => <div className="space-y-5">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-[#176B5B]">Division 01 · AI Application Builder</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Development workspace</h1><p className="mt-1 text-sm text-slate-500">Move between requirements, source code, agent tasks and application preview.</p></div><div className="flex flex-wrap gap-2">{button("Run tests", Activity)}{button("Preview", Eye)}{button("Deploy", Rocket, "primary")}</div></div>
    <div className="flex gap-1 overflow-x-auto border-b border-slate-200">{["Overview", "Requirements", "Architecture", "Files", "Visual editor", "Code editor", "Terminal", "Preview", "Versions", "GitHub"].map((t) => <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${tab === t ? "border-[#176B5B] text-[#176B5B]" : "border-transparent text-slate-500 hover:text-slate-800"}`}>{t}</button>)}</div>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-h-[440px] rounded-xl border border-slate-200 bg-white shadow-sm">
        {tab === "Overview" && <div className="p-6"><div className="flex items-start gap-4"><div className="rounded-xl bg-emerald-50 p-3"><Sparkles className="text-[#176B5B]" /></div><div><h2 className="text-lg font-semibold text-slate-900">Start with a product brief</h2><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">Describe the users, workflows, data and integrations. The engineering orchestrator should return a requirements analysis and architecture proposal before generating source files.</p></div></div><textarea className="mt-6 min-h-36 w-full rounded-lg border border-slate-200 p-4 text-sm outline-none focus:border-[#176B5B] focus:ring-2 focus:ring-emerald-100" placeholder="Example: Build a multi-tenant customer portal with role-based access, a searchable project catalog, billing, and an audit trail." /><div className="mt-3 flex flex-wrap gap-2">{button("Analyze requirements", Sparkles, "primary", () => notify("Requirement analysis requires a configured model gateway."))}{button("Create project", Plus)}</div><div className="mt-8 grid gap-3 sm:grid-cols-3">{[["1", "Analyze", "Requirements and acceptance criteria"], ["2", "Architect", "Services, schema and integrations"], ["3", "Build & verify", "Isolated code, tests and preview"]].map(([n, a, b]) => <div key={n} className="rounded-lg border border-slate-200 p-4"><span className="text-xs font-bold text-[#176B5B]">STEP {n}</span><h3 className="mt-2 text-sm font-semibold">{a}</h3><p className="mt-1 text-xs leading-5 text-slate-500">{b}</p></div>)}</div></div>}
        {tab === "Requirements" && <div className="p-6"><h2 className="font-semibold">Requirements & acceptance criteria</h2><p className="mt-2 text-sm text-slate-500">Capture functional requirements, target users, constraints, integrations and measurable acceptance criteria.</p><textarea className="mt-4 min-h-56 w-full rounded-lg border border-slate-200 p-4 text-sm" placeholder="Requirements are project-specific and should be reviewed before agent execution." />{button("Save requirements", Check, "primary", () => notify("Requirements save requires a selected project."))}</div>}
        {tab === "Architecture" && <div className="p-6"><h2 className="font-semibold">Architecture proposal</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{["Frontend framework", "Backend services", "Database provider", "Authentication", "Execution isolation", "Hosting & domains"].map((x) => <div key={x} className="rounded-lg border border-slate-200 p-4"><p className="text-xs text-slate-500">{x}</p><p className="mt-1 text-sm font-medium">Evaluate against application requirements</p></div>)}</div><p className="mt-4 text-xs text-slate-500">No provider is selected or represented as connected without a verified configuration.</p></div>}
        {tab === "Files" && <div className="p-6"><div className="flex items-center justify-between"><h2 className="font-semibold">Project files</h2>{button("New workspace", Plus)}</div><div className="mt-4 rounded-lg border border-dashed border-slate-300 p-10 text-center"><FolderIcon /><p className="mt-3 text-sm font-medium">No project files loaded</p><p className="mt-1 text-xs text-slate-500">Connect a project repository or create an isolated workspace to inspect source files.</p>{button("Connect GitHub", GitBranch, "secondary")}</div></div>}
        {tab === "Visual editor" && <div className="p-6"><h2 className="font-semibold">Visual page editor</h2><p className="mt-1 text-sm text-slate-500">Responsive canvas, drag-and-drop components and design tokens are available when a project preview is connected.</p><div className="mt-5 grid min-h-64 place-items-center rounded-xl border border-dashed border-slate-300 bg-slate-50"><div className="text-center"><Eye className="mx-auto text-slate-400" /><p className="mt-2 text-sm font-medium text-slate-700">No live preview connected</p><p className="mt-1 text-xs text-slate-500">A real isolated development server is required.</p></div></div></div>}
        {tab === "Code editor" && <div className="p-6"><div className="flex items-center justify-between"><h2 className="font-semibold">Professional code editor</h2>{button("Open code workspace", Code2)}</div><div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-5 font-mono text-xs leading-6 text-slate-500"><p>// Source code is loaded from the selected project workspace.</p><p>// Syntax highlighting, intelligent completion, search and Git</p><p>// require a configured editor and repository service.</p><p className="mt-3 text-slate-400">No project selected</p></div></div>}
        {tab === "Terminal" && <div className="p-6"><h2 className="font-semibold">Isolated terminal</h2><p className="mt-1 text-sm text-slate-500">Commands must execute in a resource-limited sandbox, never in the trusted control plane.</p><div className="mt-4 rounded-lg bg-slate-900 p-5 font-mono text-sm text-emerald-300"><p>$ <span className="text-slate-400">sandbox session not configured</span></p><p className="mt-2 text-slate-500">Build cancellation · timeouts · logs · cleanup</p></div>{button("Start build", Play, "primary")}</div>}
        {tab === "Preview" && <div className="p-6"><h2 className="font-semibold">Live application preview</h2><div className="mt-4 grid min-h-72 place-items-center rounded-xl border border-slate-200 bg-slate-50"><div className="text-center"><Globe className="mx-auto text-slate-400" /><p className="mt-2 text-sm font-medium">Preview environment not deployed</p><p className="mt-1 text-xs text-slate-500">Preview appears after a verified isolated build.</p></div></div></div>}
        {tab === "Versions" && <div className="p-6"><div className="flex items-center justify-between"><h2 className="font-semibold">Version history & rollback</h2>{button("Rollback", RefreshCw)}</div><p className="mt-2 text-sm text-slate-500">Version snapshots and restoration are scoped to a selected project and require an auditable backend operation.</p></div>}
        {tab === "GitHub" && <div className="p-6"><h2 className="font-semibold">Source control</h2><p className="mt-2 text-sm text-slate-500">Import, export, branches, merges and commit history through a verified GitHub App connection.</p><div className="mt-4 flex gap-2">{button("Connect GitHub", GitBranch, "primary")}{button("View integrations", Network, "secondary", () => setActive("Integrations"))}</div></div>}
      </div>
      <div className="space-y-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-center gap-2"><Bot size={18} className="text-[#176B5B]" /><h3 className="font-semibold">Engineering assistant</h3></div><p className="mt-2 text-xs leading-5 text-slate-500">Project-aware assistance with controlled changes, shared context and approval gates.</p><div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">Select a project and configure a tested model provider to begin.</div><div className="mt-3 flex gap-2"><input className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs" placeholder="Ask about this project…" /><button onClick={() => notify("AI assistant requires a tested model provider.")} className="rounded-lg bg-[#176B5B] p-2 text-white"><Send size={15} /></button></div></div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><h3 className="font-semibold">Workspace tools</h3><div className="mt-3 space-y-2">{[["File explorer", FileCode2], ["Components", Package], ["Integrations", Network], ["Terminal", Terminal], ["Environment variables", Key], ["Build & runtime logs", Activity]].map(([x, Icon]: any) => <button key={x} onClick={() => x === "Integrations" ? setActive("Integrations") : x === "File explorer" ? setTab("Files") : x === "Terminal" ? setTab("Terminal") : notify(`${x} requires a configured project workspace.`)} className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-slate-600 hover:bg-slate-50"><Icon size={15} />{x}<ChevronRight size={14} className="ml-auto text-slate-400" /></button>)}</div></div>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4"><div className="flex gap-2"><Shield size={16} className="mt-0.5 text-amber-700" /><div><p className="text-xs font-semibold text-amber-900">Safe execution by design</p><p className="mt-1 text-xs leading-5 text-amber-800">Generated code must run in isolated environments with resource limits and no access to platform secrets.</p></div></div></div>
      </div>
    </div>
  </div>;

  const renderBilling = () => <div className="space-y-5">
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-[#176B5B]">Division 11 · Billing & monetization</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Billing & payments</h1><p className="mt-1 text-sm text-slate-500">Provider-agnostic checkout, transaction history and auditable usage.</p></div><div className="flex gap-2">{button("Manage plans", Settings)}{button("Checkout", CreditCard, "primary")}</div></div>
    <div className="grid gap-4 sm:grid-cols-3">{[["Transactions", transactions.length, "Loaded from payment service"], ["Payment rails", paymentRails.length, "Provider adapters available"], ["Billing records", (rowsByModule["Billing & Revenue"] || []).length, "No fabricated revenue metrics"]].map(([a, b, c]) => <div key={a} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{a}</p><p className="mt-2 text-2xl font-bold">{b}</p><p className="mt-1 text-xs text-slate-500">{c}</p></div>)}</div>
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm"><div className="flex items-center justify-between border-b border-slate-100 p-5"><div><h2 className="font-semibold">Transactions</h2><p className="mt-1 text-xs text-slate-500">reference, provider, amount, currency, status, mode, customer, createdAt</p></div>{button("Refresh", RefreshCw, "secondary", async () => { try { setTransactions(await devos.payments.listTransactions() || []); } catch (e: any) { setError(e?.message || "Could not refresh transactions."); } })}</div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{["reference", "provider", "amount", "currency", "status", "mode", "customer", "createdAt"].map((c) => <th key={c} className="px-4 py-3 font-semibold">{c}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{transactions.length ? transactions.map((t, i) => <tr key={t.reference || i}>{["reference", "provider", "amount", "currency", "status", "mode", "customer", "createdAt"].map((c) => <td key={c} className="whitespace-nowrap px-4 py-3 text-slate-600">{c === "status" ? statusPill(t[c]) : String(t[c] ?? "—")}</td>)}</tr>) : <tr><td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-500">No transaction records returned by the payment service.</td></tr>}</tbody></table></div></div>
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"><h2 className="font-semibold">Payment rails</h2><p className="mt-1 text-sm text-slate-500">Checkout lists priority rails first. A rail is not represented as connected until its provider verifies credentials.</p><div className="mt-4 flex flex-wrap gap-2">{paymentRails.map(([id, label]) => <span key={id} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600">{label}</span>)}</div></div>
  </div>;

  const renderModule = () => {
    if (active === "Executive Overview") return renderOverview();
    if (active === "Development Environment") return renderWorkspace();
    if (active === "Billing & Revenue") return renderBilling();
    const isAgents = active === "Agent Command Center";
    const isDeploy = active === "Deployments & Hosting";
    const isIntegrations = active === "Integrations";
    const isTesting = active === "Testing & Security";
    const isGrowth = active === "Growth & Referrals";
    const isIdentity = active === "SSO & Identity";
    const isWallet = active === "Intent Economy & Wallets";
    const isDb = active === "Backend & Database";
    const isDesign = active === "Design Intelligence";
    const isModels = active === "Model Intelligence";
    const isOps = active === "Platform Operations";
    const isTeam = active === "Team & Roles";
    const isConfig = active === "Platform Configuration";
    const isSupport = active === "Support & Service Desk";
    const isCustomers = active === "Organizations & Customers";
    const isApps = active === "Projects & Applications";
    const primaryAction = isAgents ? "New task" : isDeploy ? "New deployment" : isIntegrations ? "New integration" : isTesting ? "New test" : isGrowth ? "New referral" : isIdentity ? "Configure SSO" : isWallet ? "New wallet" : isDb ? "New database" : isDesign ? "New design system" : isModels ? "New provider" : isOps ? "New event" : isTeam ? "Invite member" : isConfig ? "New setting" : isSupport ? "New ticket" : isCustomers ? "New organization" : isApps ? "New application" : "Add record";
    const primaryIcon = isAgents ? Bot : isDeploy ? Rocket : isIntegrations ? Network : isTesting ? Shield : isGrowth ? ArrowUpRight : isIdentity ? Key : isWallet ? Wallet : isDb ? Database : isDesign ? Eye : isModels ? Sparkles : isOps ? Activity : isTeam ? Users : isConfig ? Settings : isSupport ? MessageSquare : Plus;
    return <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><p className="text-sm font-medium text-[#176B5B]">ABKAMARA AI Builder · {active}</p><h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">{active}</h1><p className="mt-1 max-w-3xl text-sm text-slate-500">{current.description}</p></div><div className="flex flex-wrap gap-2">{button("Export CSV", Download, "secondary", exportCsv)}{button(primaryAction, primaryIcon, "primary")}</div></div>
      {(isAgents || isDeploy || isIntegrations || isTesting || isGrowth || isIdentity || isWallet || isDb || isDesign || isModels || isOps || isTeam || isConfig || isSupport || isCustomers || isApps) && <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {(isAgents ? [["Specialist agents", "16 defined roles"], ["Execution controls", "Pause · resume · cancel"], ["Approval gates", "Human review required"], ["Usage & cost", "Measured events only"]] :
          isDeploy ? [["Deployment workflow", "Validate · test · build"], ["Provider", "Cloudflare primary"], ["Rollback", "Approval gated"], ["Health checks", "Provider verified"]] :
          isIntegrations ? [["Connector framework", "OAuth · API key"], ["Credential storage", "Secret references only"], ["Connection tests", "Required before connected"], ["Activity logs", "Auditable events"]] :
          isTesting ? [["Test categories", "Unit · integration · E2E"], ["Security checks", "SAST · secrets · dependencies"], ["High-risk changes", "Human approval"], ["Test results", "Backend records"]] :
          isGrowth ? [["Referral attribution", "Referral API routes"], ["Reward status", "Auditable records"], ["SEO", "Meta tags · JSON-LD"], ["Growth plan", "30-day milestones"]] :
          isIdentity ? [["SSO protocols", "SAML · OIDC"], ["Handshake route", "Signed provider flow"], ["SCIM", "Provisioning adapter"], ["Status", "Not connected until verified"]] :
          isWallet ? [["Wallet schema", "Organization scoped"], ["Ledger", "Append-only entries"], ["Intent mesh", "Outbound subscriptions"], ["Security", "Signed webhook delivery"]] :
          isDb ? [["Providers", "Convex · PostgreSQL · D1"], ["Migrations", "Versioned & reversible"], ["API generation", "REST · GraphQL"], ["Backups", "Provider configured"]] :
          isDesign ? [["Design tokens", "Brand-aware systems"], ["Responsive", "Mobile-first layouts"], ["Accessibility", "Automated checks"], ["Visual regression", "Baseline required"]] :
          isModels ? [["Providers", "OpenAI · Anthropic · Gemini"], ["Routing", "Task-based selection"], ["Fallback", "Availability-aware"], ["Credentials", "Secure references"]] :
          isOps ? [["Observability", "Logs · metrics · traces"], ["Incidents", "Severity & investigation"], ["Reliability", "Provider-backed signals"], ["Audit trail", "Material actions"]] :
          isTeam ? [["Administrative roles", "9 role types"], ["Permissions", "Backend enforced"], ["Organization", "Tenant scoped"], ["Audit", "Access review"]] :
          isConfig ? [["Platform policies", "Versioned settings"], ["Usage limits", "Configurable"], ["AI data use", "Organization controlled"], ["BYOC", "Cloud-neutral config"]] :
          isSupport ? [["Service desk", "Ticket assignment"], ["Priorities", "Severity based"], ["Customer updates", "Communication history"], ["Resolution", "Auditable workflow"]] :
          isCustomers ? [["Customer profiles", "Organization scoped"], ["Memberships", "Role assignments"], ["Usage history", "Measured events"], ["Account activity", "Audit records"]] :
          [["Application registry", "Ownership & category"], ["Source repository", "GitHub adapter"], ["Environment", "Preview · staging · production"], ["Health", "Verified checks"]]).map(([a, b]) => <div key={a} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-xs font-medium text-slate-500">{a}</p><p className="mt-1 text-sm font-semibold text-slate-800">{b}</p></div>)}
      </div>}
      {isAgents && <div className="flex flex-wrap gap-2">{["Product Architect", "Business Requirements Analyst", "Software Architect", "Frontend Engineering", "Backend Engineering", "Database Engineering", "UI/UX Design", "API Engineering", "AI Integration", "Quality Assurance", "Security Engineering", "DevOps and Infrastructure", "Performance Optimization", "Debugging and Repair", "Documentation", "Release Management"].map((x) => <span key={x} className="rounded-full bg-white px-3 py-1.5 text-xs text-slate-600 ring-1 ring-slate-200">{x}</span>)}</div>}
      {isTeam && <div className="rounded-xl border border-slate-200 bg-white p-4"><p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Administrative roles and permissions</p><div className="flex flex-wrap gap-2">{roles.map((r) => <span key={r} className="rounded-full bg-slate-50 px-3 py-1.5 text-xs text-slate-600 ring-1 ring-slate-200">{r}</span>)}</div></div>}
      {isDeploy && <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><strong>Deployment integrity:</strong> A release is successful only after provider confirmation and passing application health checks. High-risk production changes require approval.</div>}
      {isGrowth && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-sm font-semibold text-emerald-900">30-day growth plan</p><p className="mt-1 text-xs text-emerald-800">Instrument attribution → test onboarding → optimize conversion → review verified cohort retention.</p></div>{button("30-day growth plan", ArrowUpRight, "secondary")}</div></div>}
      {isIdentity && <div className="flex flex-wrap gap-2">{button("SSO handshake", Key)}{button("Configure SSO", Settings, "primary")}</div>}
      {isWallet && <div className="flex flex-wrap gap-2">{button("Webhook handlers", Network)}{button("Schema & BYOC", Database)}</div>}
      {isIntegrations && <div className="flex flex-wrap gap-2">{button("Connect GitHub", GitBranch)}{button("Webhook handlers", Network)}</div>}
      {isDb && <div className="flex flex-wrap gap-2">{button("Schema & BYOC", Database)}{button("Open code workspace", Code2)}</div>}
      {isModels && <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">Provider connection status remains unverified until a real credential-backed connection test succeeds.</div>}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center"><div><h2 className="font-semibold text-slate-900">{active} records</h2><p className="mt-1 text-xs text-slate-500">{filteredRows.length} records · persistent collection: <code className="rounded bg-slate-100 px-1">{current.collection}</code></p></div><div className="flex flex-wrap items-center gap-2"><div className="relative"><Search size={15} className="absolute left-3 top-2.5 text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search records…" className="w-48 rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#176B5B]" /></div>{button("Export CSV", Download, "secondary", exportCsv)}</div></div>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr>{current.columns.map((c) => <th key={c} className="whitespace-nowrap px-4 py-3 font-semibold">{c}</th>)}<th className="px-4 py-3 text-right font-semibold">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{loading ? <tr><td colSpan={current.columns.length + 1} className="px-4 py-12 text-center text-slate-500">Loading records…</td></tr> : filteredRows.length ? filteredRows.map((row) => <tr key={row._id} className="hover:bg-slate-50/70">{current.columns.map((c) => <td key={c} className="max-w-64 whitespace-nowrap px-4 py-3 text-slate-600">{/status|health|severity/i.test(c) ? statusPill(row[c]) : String(row[c] ?? "—")}</td>)}<td className="whitespace-nowrap px-4 py-3 text-right"><button onClick={() => openEdit(row)} className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900" aria-label="Edit"><Pencil size={15} /></button><button onClick={() => deleteRow(row)} className="rounded-md p-2 text-slate-500 hover:bg-red-50 hover:text-red-600" aria-label="Delete"><Trash2 size={15} /></button></td></tr>) : <tr><td colSpan={current.columns.length + 1} className="px-4 py-12 text-center text-slate-500">No records match your search.</td></tr>}</tbody></table></div>
        <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-xs text-slate-500"><span>Showing {filteredRows.length} of {rows.length} records</span><div className="flex gap-1"><button className="rounded p-1 hover:bg-slate-100"><ChevronLeft size={16} /></button><button className="rounded bg-emerald-50 px-2 py-1 font-semibold text-[#176B5B]">1</button><button className="rounded p-1 hover:bg-slate-100"><ChevronRight size={16} /></button></div></div>
      </div>
      {isApps && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{["Application name", "Customer or organization", "Domain", "Application category", "Frontend framework", "Backend provider", "Database provider", "Authentication provider", "Hosting provider", "Source repository", "Current version", "Deployment environment", "Deployment status", "Health status", "Integrations", "Resource usage", "Monthly operating cost", "Last deployment", "Last health check"].map((x) => <div key={x} className="rounded-lg border border-slate-200 bg-white p-3"><p className="text-xs text-slate-500">{x}</p><p className="mt-1 text-sm font-medium text-slate-700">Tracked per application record</p></div>)}</div>}
      {isOps && <div className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">Observability coverage</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{["Logs", "Metrics", "Traces", "Failed jobs", "API response times", "Deployment failures", "Application availability", "Database health", "Agent execution health", "Infrastructure events"].map((x) => <div key={x} className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{x}<p className="mt-1 text-xs text-slate-400">Provider configuration required</p></div>)}</div></div>}
      {isConfig && <div className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">BYOC and deployment artifacts</h2><p className="mt-1 text-sm text-slate-500">Review Cloudflare, Docker, PostgreSQL DDL and environment variable templates.</p><div className="mt-4 flex flex-wrap gap-2">{button("Schema & BYOC", Database, "primary")}{button("Documentation", CircleHelp)}</div></div>}
    </div>;
  };

  if (mode === "landing") return <div className="min-h-screen bg-white text-slate-900">
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur"><div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4"><Brand /><nav className="hidden items-center gap-7 text-sm text-slate-600 md:flex"><a href="#platform" className="hover:text-slate-900">Platform</a><a href="#capabilities" className="hover:text-slate-900">Capabilities</a><a href="#plans" className="hover:text-slate-900">Plans</a><a href="#governance" className="hover:text-slate-900">Governance</a></nav><div className="flex gap-2">{button("Sign In / Sign Up", LogOut, "secondary", () => setMode("auth"))}{button("Open workspace", ArrowUpRight, "primary", () => setMode("dashboard"))}</div></div></header>
    <main>
      <section id="platform" className="relative overflow-hidden bg-[#F5F8F6]"><div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-[1.05fr_.95fr] lg:py-28"><div><span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#176B5B]"><Sparkles size={14} /> Autonomous software engineering</span><h1 className="mt-6 max-w-2xl text-4xl font-bold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">Build, deploy, govern and operate your software portfolio.</h1><p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">One AI engineering platform to build, deploy, govern and autonomously operate an entire portfolio of enterprise applications.</p><div className="mt-8 flex flex-wrap gap-3">{button("Start building", ArrowUpRight, "primary", () => setMode("auth"))}{button("Explore the platform", ChevronDown, "secondary", () => document.getElementById("capabilities")?.scrollIntoView({ behavior: "smooth" }))}</div><div className="mt-8 flex flex-wrap gap-5 text-xs text-slate-500"><span className="flex items-center gap-1.5"><Check size={14} className="text-[#176B5B]" /> Full-stack engineering</span><span className="flex items-center gap-1.5"><Check size={14} className="text-[#176B5B]" /> Human-governed releases</span><span className="flex items-center gap-1.5"><Check size={14} className="text-[#176B5B]" /> BYOC-ready architecture</span></div></div><div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-200/60"><div className="flex items-center justify-between border-b border-slate-100 px-2 pb-4"><div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /><span className="text-sm font-semibold">Engineering workspace</span></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-[#176B5B]">Project context</span></div><div className="grid grid-cols-[44px_1fr] gap-3 pt-4"><div className="space-y-3 border-r border-slate-100 pr-3 text-slate-400"><Code2 size={18} /><FileCode2 size={18} /><GitBranch size={18} /><Terminal size={18} /></div><div><div className="rounded-lg bg-slate-50 p-4"><p className="text-xs font-semibold text-[#176B5B]">PRODUCT ARCHITECT</p><p className="mt-2 text-sm leading-6 text-slate-700">Map requirements, data boundaries, integrations and approval gates before implementation.</p></div><div className="mt-3 grid grid-cols-2 gap-3"><div className="rounded-lg border border-slate-200 p-3"><p className="text-xs text-slate-500">Build pipeline</p><p className="mt-2 flex items-center gap-2 text-sm font-semibold"><span className="h-2 w-2 rounded-full bg-amber-400" /> Awaiting sandbox</p></div><div className="rounded-lg border border-slate-200 p-3"><p className="text-xs text-slate-500">Release control</p><p className="mt-2 flex items-center gap-2 text-sm font-semibold"><Shield size={14} className="text-[#176B5B]" /> Approval gated</p></div></div><div className="mt-3 rounded-lg bg-[#F5F8F6] p-3"><div className="flex items-center justify-between text-xs"><span className="font-medium">Engineering workflow</span><span className="text-slate-500">Plan → build → verify</span></div><div className="mt-3 flex gap-1">{[1, 2, 3, 4, 5].map((x) => <div key={x} className={`h-1.5 flex-1 rounded-full ${x < 3 ? "bg-[#176B5B]" : "bg-slate-200"}`} />)}</div></div></div></div></div></div></section>
      <section id="capabilities" className="mx-auto max-w-7xl px-5 py-20"><div className="max-w-2xl"><p className="text-sm font-semibold text-[#176B5B]">One connected engineering system</p><h2 className="mt-2 text-3xl font-bold tracking-tight">From a product brief to a governed application fleet.</h2><p className="mt-3 text-slate-600">Specialist agents, professional development tools and operational controls work together across the application lifecycle.</p></div><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[
        [Sparkles, "AI application builder", "Natural-language requirements, architecture proposals, source code and live preview."],
        [Bot, "Autonomous engineering", "Sixteen specialist roles coordinated through shared tasks and project context."],
        [Code2, "Full development environment", "Code, files, terminal, Git, builds and isolated project execution."],
        [Database, "Backend & database builder", "Schemas, migrations, APIs, authentication and provider choice."],
        [Eye, "Design intelligence", "Brand-aware design systems, responsive components and accessibility checks."],
        [Network, "Integration engine", "Reusable connectors, OAuth, webhooks, GitHub and verified connections."],
        [Shield, "Testing & security", "Automated quality checks, vulnerability findings and controlled repair."],
        [Rocket, "Deployment & hosting", "Preview releases, production approvals, domains, health checks and rollback."],
        [Briefcase, "Enterprise governance", "Organizations, roles, audit trails, policies and tenant isolation."],
        [CreditCard, "Billing & monetization", "Subscriptions, measured usage, invoices and global payment rails."],
        [Activity, "Platform command center", "Application registry, agent operations, observability and service desk."],
        [Cloud, "Sovereign BYOC", "Cloudflare-first deployment with Docker and PostgreSQL portability."],
      ].map(([Icon, title, desc]: any) => <div key={title} className="rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"><div className="inline-flex rounded-lg bg-emerald-50 p-2.5 text-[#176B5B]"><Icon size={19} /></div><h3 className="mt-4 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{desc}</p></div>)}</div></section>
      <section id="governance" className="bg-[#F5F8F6]"><div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-2"><div><p className="text-sm font-semibold text-[#176B5B]">Built for control, not just generation</p><h2 className="mt-2 text-3xl font-bold tracking-tight">Enterprise guardrails from the first task.</h2><p className="mt-4 leading-7 text-slate-600">Keep the Builder control plane separate from customer production environments. Use least-privilege agents, isolated execution, tenant-aware data access and human approval for high-risk changes.</p><div className="mt-6 space-y-3">{["Isolated code execution with resource limits", "Backend-enforced roles and tenant boundaries", "Auditable agent, deployment and administrative actions", "No unverified provider connections or fabricated metrics"].map((x) => <div key={x} className="flex items-center gap-2 text-sm text-slate-700"><Check size={16} className="text-[#176B5B]" />{x}</div>)}</div></div><div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Release readiness</p><h3 className="mt-1 text-xl font-bold">Verify every feature.</h3></div><Shield className="text-[#176B5B]" /></div><div className="mt-6 space-y-4">{[["Release 0", "Existing project audit", "In progress"], ["Release 1", "Platform foundation", "In progress"], ["Release 2", "Core AI Builder", "Not Started"], ["Release 3", "Full-stack engineering", "Not Started"], ["Release 4–6", "Deploy, govern & scale", "Blocked"]].map(([a, b, c]) => <div key={a} className="flex items-center justify-between border-b border-slate-100 pb-3"><div><p className="text-xs font-semibold text-[#176B5B]">{a}</p><p className="mt-1 text-sm font-medium">{b}</p></div>{statusPill(c)}</div>)}</div><p className="mt-4 text-xs leading-5 text-slate-500">No compliance certification is claimed. Enterprise readiness requires verified implementation and independent evidence.</p></div></div></section>
      <section id="plans" className="mx-auto max-w-7xl px-5 py-20"><div className="mx-auto max-w-2xl text-center"><p className="text-sm font-semibold text-[#176B5B]">Plans for every engineering team</p><h2 className="mt-2 text-3xl font-bold">Start with the work you need to do.</h2><p className="mt-3 text-slate-600">Plan pricing and usage entitlements are configurable. No unverified prices or infrastructure costs are presented as actual.</p></div><div className="mt-10 grid gap-4 md:grid-cols-3">{[
        ["Individual", "For independent builders", ["Project workspace", "AI-assisted engineering", "Usage visibility"]],
        ["Startup & Professional", "For growing product teams", ["Collaborative projects", "Build and test workflows", "Integrations and deployments"]],
        ["Agency & Enterprise", "For portfolios and organizations", ["Organization governance", "Role-based access", "BYOC and approval controls"]],
      ].map(([a, b, list]: any, i) => <div key={a} className={`rounded-xl border p-6 ${i === 1 ? "border-[#176B5B] bg-[#F5F8F6] shadow-md" : "border-slate-200 bg-white"}`}><p className="text-lg font-bold">{a}</p><p className="mt-1 text-sm text-slate-500">{b}</p><p className="mt-5 text-2xl font-bold">Configurable<span className="text-sm font-normal text-slate-500"> · usage-based</span></p><div className="my-5 h-px bg-slate-200" />{list.map((x: string) => <p key={x} className="mb-3 flex items-center gap-2 text-sm text-slate-600"><Check size={15} className="text-[#176B5B]" />{x}</p>)}{button("Explore workspace", ArrowUpRight, i === 1 ? "primary" : "secondary", () => setMode("auth"))}</div>)}</div></section>
      <section className="border-y border-slate-200 bg-white"><div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 md:grid-cols-3"><div><p className="text-sm font-semibold text-[#176B5B]">Global by design</p><h2 className="mt-2 text-2xl font-bold">Build for the markets you serve.</h2></div><p className="text-sm leading-7 text-slate-600">Provider-agnostic architecture supports global cards, bank payments, stablecoin rails and mobile money across markets, subject to verified provider availability and credentials.</p><div className="flex flex-wrap content-start gap-2">{paymentRails.map(([, label]) => <span key={label} className="rounded-full bg-slate-50 px-3 py-1.5 text-xs text-slate-600 ring-1 ring-slate-200">{label}</span>)}</div></div></section>
    </main>
    <footer className="bg-white"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-8 sm:flex-row sm:items-center"><div><Brand /><p className="mt-2 text-xs text-slate-500">ABKAMARA GROUP · Autonomous AI Software Engineering</p></div><div className="flex gap-5 text-xs text-slate-500"><a href="#platform">Platform</a><a href="#governance">Security</a><a href="#plans">Plans</a><button onClick={() => setMode("auth")}>Sign in</button></div></div></footer>
    <ModeSwitcher mode={mode} setMode={setMode} />
  </div>;

  if (mode === "auth") return <div className="min-h-screen bg-[#F5F8F6] px-4 pb-24 pt-12"><div className="mx-auto max-w-md"><div className="mb-8 flex justify-center"><Brand /></div><div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"><div className="text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-emerald-50 text-[#176B5B]"><Lock size={21} /></div><h1 className="mt-4 text-2xl font-bold">Welcome to your workspace</h1><p className="mt-2 text-sm text-slate-500">Sign in or create an account to continue.</p></div><div className="mt-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1"><button onClick={() => { setAuthTab("signin"); setAuthError(""); }} className={`rounded-md py-2 text-sm font-semibold ${authTab === "signin" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>Sign In</button><button onClick={() => { setAuthTab("signup"); setAuthError(""); }} className={`rounded-md py-2 text-sm font-semibold ${authTab === "signup" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>Sign Up</button></div><form onSubmit={submitAuth} className="mt-5 space-y-4">{authTab === "signup" && <label className="block text-sm font-medium text-slate-700">Full name<input required value={authForm.fullName} onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-[#176B5B]" placeholder="Your name" /></label>}<label className="block text-sm font-medium text-slate-700">Email address<input required type="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-[#176B5B]" placeholder="you@company.com" /></label><label className="block text-sm font-medium text-slate-700">Password<input required minLength={8} type="password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-[#176B5B]" placeholder="At least 8 characters" /></label>{authTab === "signup" && <label className="block text-sm font-medium text-slate-700">Account role<select value={authForm.role} onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5">{["admin", "manager", "member", "customer"].map((r) => <option key={r} value={r}>{r}</option>)}</select></label>}{authError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{authError}</p>}<button type="submit" className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#176B5B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#125849]">{authTab === "signin" ? "Sign In" : "Create account"}<ArrowUpRight size={16} /></button></form><p className="mt-4 text-center text-xs leading-5 text-slate-500">Authentication is handled by the configured DEVOS identity service. Use a secure, unique password.</p></div><button onClick={() => setMode("landing")} className="mt-5 flex w-full items-center justify-center gap-2 text-sm text-slate-500 hover:text-slate-800"><ChevronLeft size={16} />Back to public landing page</button></div><ModeSwitcher mode={mode} setMode={setMode} /></div>;

  return <div className="min-h-screen bg-[#F7F9FB] text-slate-900">
    <div className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur"><ModeSwitcher mode={mode} setMode={setMode} /></div>
    <div className="flex min-h-[calc(100vh-57px)]">
      <aside className={`fixed inset-y-[57px] left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-[57px] lg:h-[calc(100vh-57px)] lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="border-b border-slate-100 px-4 py-4"><Brand compact /><div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2"><Search size={15} className="text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search workspace…" className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400" /></div></div>
        <div className="flex-1 overflow-y-auto px-3 py-3"><p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400">Workspace & platform</p><nav className="space-y-0.5">{moduleDefs.map((m) => { const Icon = m.icon; return <button key={m.name} onClick={() => { setActive(m.name); setSidebarOpen(false); setQuery(""); }} className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[13px] transition ${active === m.name ? "bg-emerald-50 font-semibold text-[#176B5B]" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}><Icon size={16} strokeWidth={active === m.name ? 2.2 : 1.8} /><span className="truncate">{m.name}</span>{m.name === "Agent Command Center" && <span className="ml-auto rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] text-amber-800">3</span>}</button>; })}</nav><div className="my-4 border-t border-slate-100" /><p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[.14em] text-slate-400">Quick access</p><button onClick={() => setModal("checkout")} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[13px] text-slate-600 hover:bg-slate-50"><CreditCard size={16} />Checkout & payments</button><button onClick={() => setModal("schema")} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-[13px] text-slate-600 hover:bg-slate-50"><Cloud size={16} />Schema & BYOC</button></div>
        <div className="border-t border-slate-100 p-3"><div className="flex items-center gap-2 rounded-lg p-2"><div className="grid h-8 w-8 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-[#176B5B]">{(user?.fullName || "AB").slice(0, 2).toUpperCase()}</div><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{user?.fullName || "ABKAMARA GROUP"}</p><p className="truncate text-[10px] text-slate-500">{user?.role || "Platform workspace"}</p></div><button onClick={signOut} title="Sign out" className="rounded p-1.5 text-slate-400 hover:bg-slate-100"><LogOut size={15} /></button></div></div>
      </aside>
      {sidebarOpen && <button aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-slate-900/20 lg:hidden" />}
      <div className="min-w-0 flex-1">
        <header className="sticky top-[57px] z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6"><div className="flex min-w-0 items-center gap-3"><button onClick={() => setSidebarOpen(!sidebarOpen)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"><Menu size={19} /></button><div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex"><span>Workspace</span><ChevronRight size={13} /><span className="font-medium text-slate-700">{active}</span></div><span className="truncate text-sm font-semibold sm:hidden">{active}</span></div><div className="flex items-center gap-2"><div className="relative hidden md:block"><Search size={15} className="absolute left-3 top-2.5 text-slate-400" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search records…" className="w-52 rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-[#176B5B]" /></div><button onClick={() => { setActive("Platform Operations"); notify("Notifications are loaded from the configured notification service."); }} className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Notifications"><BellIcon /><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-500" /></button><div className="hidden h-8 w-px bg-slate-200 sm:block" /><div className="hidden text-right sm:block"><p className="text-xs font-semibold">{user?.fullName || "ABKAMARA GROUP"}</p><p className="text-[10px] text-slate-500">{user?.role || "Platform workspace"}</p></div><div className="grid h-8 w-8 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-[#176B5B]">{(user?.fullName || "AB").slice(0, 2).toUpperCase()}</div></div></header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-6 lg:p-8">
          {error && <div className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"><AlertTriangle size={17} className="mt-0.5 shrink-0" /><div className="flex-1">{error}</div><button onClick={() => setError("")}><X size={16} /></button></div>}
          {notice && <div className="fixed right-5 top-20 z-[70] flex max-w-sm items-start gap-2 rounded-lg border border-emerald-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-lg"><Check size={16} className="mt-0.5 text-[#176B5B]" />{notice}<button onClick={() => setNotice("")} className="ml-2 text-slate-400"><X size={14} /></button></div>}
          {loading ? <div className="grid min-h-[50vh] place-items-center"><div className="text-center"><div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-[#176B5B]" /><p className="mt-3 text-sm text-slate-500">Loading platform workspace…</p></div></div> : renderModule()}
        </main>
        <footer className="border-t border-slate-200 bg-white px-5 py-4"><div className="mx-auto flex max-w-[1500px] flex-col justify-between gap-2 text-xs text-slate-400 sm:flex-row"><span>ABKAMARA AI Builder · ABKAMARA GROUP</span><span>Provider connections and operational metrics require verification.</span></div></footer>
      </div>
    </div>
    {modal && <div className="fixed inset-0 z-[80] grid place-items-center bg-slate-900/30 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) setModal(null); }}>
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {modal === "add" || modal === "edit" ? <><div className="flex items-center justify-between border-b border-slate-100 px-6 py-4"><div><h2 className="font-semibold">{modal === "edit" ? "Edit record" : `Add ${active.toLowerCase()} record`}</h2><p className="mt-1 text-xs text-slate-500">Changes are persisted through the DEVOS database runtime.</p></div><button onClick={() => setModal(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div><div className="grid gap-4 p-6 sm:grid-cols-2">{current.columns.map((c) => <label key={c} className="text-sm font-medium text-slate-700">{c}<input value={form[c] || ""} onChange={(e) => setForm({ ...form, [c]: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#176B5B]" placeholder={`Enter ${c.toLowerCase()}`} /></label>)}</div><div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">{button("Cancel", X, "secondary", () => setModal(null))}<button onClick={saveRow} className="inline-flex items-center gap-2 rounded-lg bg-[#176B5B] px-4 py-2.5 text-sm font-semibold text-white"><Check size={15} />{modal === "edit" ? "Save changes" : "Create record"}</button></div></> :
        modal === "checkout" ? <><div className="flex items-center justify-between border-b border-slate-100 px-6 py-4"><div><h2 className="font-semibold">Secure checkout</h2><p className="mt-1 text-xs text-slate-500">Select a payment rail. Provider credentials and availability are verified by the payment service.</p></div><button onClick={() => setModal(null)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div><form onSubmit={charge} className="space-y-4 p-6"><label className="block text-sm font-medium">Payment rail<select value={payment.provider} onChange={(e) => setPayment({ ...payment, provider: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5">{paymentRails.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label><div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium">Amount<input required type="number" min="0.01" step="0.01" value={payment.amount} onChange={(e) => setPayment({ ...payment, amount: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5" /></label><label className="block text-sm font-medium">Currency<input required maxLength={3} value={payment.currency} onChange={(e) => setPayment({ ...payment, currency: e.target.value.toUpperCase() })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5" /></label></div><label className="block text-sm font-medium">Customer email or phone<input required value={payment.customer} onChange={(e) => setPayment({ ...payment, customer: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5" placeholder="customer@example.com or +254…" /></label><label className="block text-sm font-medium">Description<input required value={payment.description} onChange={(e) => setPayment({ ...payment, description: e.target.value })} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5" /></label>{paymentResult && <div className={`rounded-lg p-4 text-sm ${paymentResult.status === "succeeded" ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}><p className="font-semibold">{paymentResult.status === "succeeded" ? "Payment succeeded" : "Complete payment in the opened checkout"}</p><p className="mt-1 text-xs">Reference: {paymentResult.reference || "—"} · {paymentResult.mode || "provider mode"}</p>{paymentResult.checkoutUrl && <a href={paymentResult.checkoutUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 font-medium underline">Open checkout <ExternalLink size={13} /></a>}</div>}<div className="flex justify-end gap-2 border-t border-slate-100 pt-4">{button("Cancel", X, "secondary", () => setModal(null))}<button disabled={paymentBusy} className="inline-flex items-center gap-2 rounded-lg bg-[#176B5B] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"><CreditCard size={15} />{paymentBusy ? "Processing…" : "Pay securely"}</button></div></form></> :
        modal === "schema" ? <SchemaModal onClose={() => setModal(null)} /> :
        <CodeModal file={codeFile} setFile={setCodeFile} onClose={() => setModal(null)} />}
      </div>
    </div>}
  </div>;
}

function Brand({ compact = false }: { compact?: boolean }) {
  return <div className="flex items-center gap-2.5"><div className="grid h-9 w-9 place-items-center rounded-xl bg-[#176B5B] text-white"><span className="text-sm font-black tracking-tight">A</span></div><div><p className="text-sm font-bold tracking-tight text-slate-900">ABKAMARA</p>{!compact && <p className="text-[10px] font-medium tracking-[.12em] text-slate-500">AI BUILDER</p>}</div></div>;
}
function ModeSwitcher({ mode, setMode }: { mode: string; setMode: (m: any) => void }) {
  const options = [["landing", "Public Landing Page"], ["auth", "Sign In / Sign Up"], ["dashboard", "Full SaaS Dashboard"]];
  return <div className="flex min-h-14 items-center justify-center gap-1 overflow-x-auto px-2 py-2">{options.map(([key, label]) => <button key={key} onClick={() => setMode(key)} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${mode === key ? "bg-[#176B5B] text-white shadow-sm" : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"}`}>{label}</button>)}</div>;
}
function FolderIcon() {
  return <div className="grid h-12 w-12 place-items-center rounded-xl bg-slate-100"><Package size={22} className="text-slate-500" /></div>;
}
function BellIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>;
}
function SchemaModal({ onClose }: { onClose: () => void }) {
  const [file, setFile] = useState("PostgreSQL DDL");
  const files: Record<string, string> = { "PostgreSQL DDL": sqlDDL, "wrangler.toml": wranglerToml, Dockerfile: dockerfile, "docker-compose.yml": compose, ".env.example": envExample };
  return <><div className="flex items-center justify-between border-b border-slate-100 px-6 py-4"><div><h2 className="font-semibold">Sovereign BYOC & database foundation</h2><p className="mt-1 text-xs text-slate-500">Portable infrastructure templates. Configure secrets in a managed vault.</p></div><button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div><div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-4 pt-3">{Object.keys(files).map((f) => <button key={f} onClick={() => setFile(f)} className={`whitespace-nowrap rounded-t-lg px-3 py-2 text-xs font-medium ${file === f ? "bg-slate-100 text-slate-900" : "text-slate-500 hover:bg-slate-50"}`}>{f}</button>)}</div><div className="p-4"><pre className="max-h-[55vh] overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-5 text-emerald-100"><code>{files[file]}</code></pre><p className="mt-3 text-xs leading-5 text-slate-500">Production deployment requires a security review, provider limits assessment, migrations, backups and verified credentials. No secrets are embedded in these templates.</p></div></>;
}
function CodeModal({ file, setFile, onClose }: { file: string; setFile: (f: string) => void; onClose: () => void }) {
  const files: Record<string, string> = { "PostgreSQL DDL": sqlDDL, "wrangler.toml": wranglerToml, Dockerfile: dockerfile, "docker-compose.yml": compose, ".env.example": envExample };
  return <><div className="flex items-center justify-between border-b border-slate-100 px-6 py-4"><div><h2 className="font-semibold">Code & infrastructure workspace</h2><p className="mt-1 text-xs text-slate-500">Review the BYOC foundation artifacts included with this workspace.</p></div><button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div><div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-4 pt-3">{Object.keys(files).map((f) => <button key={f} onClick={() => setFile(f)} className={`whitespace-nowrap rounded-t-lg px-3 py-2 text-xs font-medium ${file === f ? "bg-slate-100 text-slate-900" : "text-slate-500 hover:bg-slate-50"}`}>{f}</button>)}</div><pre className="m-4 max-h-[60vh] overflow-auto rounded-lg bg-slate-950 p-4 text-xs leading-5 text-emerald-100"><code>{files[file] || files["PostgreSQL DDL"]}</code></pre></>;
}
export default App;