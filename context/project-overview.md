# DevStash — Centralized Developer Knowledge Hub

> Store Smarter. Build Faster.

🚀 A unified, AI-enhanced hub for developers to organize code snippets, AI prompts, terminal commands, docs, links, and resources in one searchable place.

---

## 📋 Table of Contents

1. [Problem & Opportunity](#problem--opportunity)
2. [User Personas](#user-personas)
3. [Core Features](#core-features)
4. [Data Model](#data-model)
5. [Tech Stack](#tech-stack)
6. [Architecture](#architecture)
7. [UI/UX Design](#uiux-design)
8. [Authentication](#authentication)
9. [Monetization](#monetization)
10. [Roadmap](#roadmap)
11. [Security & Compliance](#security--compliance)
12. [Deployment & DevOps](#deployment--devops)

---

## Problem & Opportunity

### The Pain Point

Developers scatter their essential knowledge across multiple tools and locations:

| Where? | What? |
|--------|-------|
| VS Code / IDE | Code snippets, templates |
| Chat history | AI prompts, workflows, contexts |
| Project folders | Docs, configs, reference files |
| Browser bookmarks | Articles, tools, APIs |
| Text files / notes | Terminal commands, one-liners |
| GitHub Gists | Boilerplates, patterns |
| Bash history | Command history (ephemeral) |
| Notion / Obsidian | Personal knowledge base (not dev-focused) |

**Result**: Context switching, duplicated knowledge, inconsistent workflows, lost resources.

### The Solution

**DevStash** unifies all developer knowledge in one searchable, AI-enhanced hub with:

✅ Native support for code, commands, prompts, notes, links, and files  
✅ Full-text search + smart filtering  
✅ AI-powered features (auto-tagging, summaries, optimization)  
✅ Collections for organizing mixed item types  
✅ Import/export for portability  
✅ Dark mode, minimal UI, developer workflow first  

---

## User Personas

| Persona | Primary Use Case | Key Need |
|---------|------------------|----------|
| **Everyday Developer** | Frontend/backend engineer | Quick access to snippets, frequently-used commands, reference links |
| **AI-First Developer** | Prompt engineering, LLM workflows | Save, iterate, and optimize prompts; store context files for specific projects |
| **Content Creator / Educator** | Course instructor, tech educator | Organize lecture notes, reusable code examples, lesson templates |
| **Full-Stack Builder** | SaaS founder, indie hacker | Centralized patterns, boilerplates, API references, deployment checklists |
| **DevOps Engineer** | Infrastructure, automation | Script library, deployment commands, incident response runbooks |

---

## ✨ Core Features

### Item Types (Built-In)

All users can create and organize these item types:

- **Snippet** — Code blocks with language syntax highlighting
- **Prompt** — AI prompts, system messages, prompt chains
- **Note** — Markdown-based text with rich formatting
- **Command** — Terminal commands, bash scripts, one-liners
- **File** — Uploadable documents, images, configs
- **URL** — Links with metadata, descriptions, tags
- **Image** — Screenshots, diagrams, visual references

**Pro users** can create **custom item types** with custom icons and colors.

### Collections

Group items by project, topic, or workflow. Collections can contain mixed item types.

**Examples:**
- React Patterns & Hooks
- Python DevOps Commands
- LLM Context Files
- API Documentation
- Deployment Checklists

### Search & Discovery

- **Full-text search** across content, titles, descriptions
- **Tag-based filtering** (single and multi-select)
- **Type filtering** (show only snippets, commands, etc.)
- **Collection browsing** with inline previews
- **Recently used** for quick access
- **Favorites & pinned items** for your most-used resources

### Authentication & Users

- **Email + Password** with secure hashing (bcrypt)
- **GitHub OAuth** for seamless login (NextAuth v5)
- **Subscription tiers** (Free / Pro)

### Content Management

- **Markdown editor** for text-based items (Notes, Prompts)
- **Code editor** with syntax highlighting (Snippets)
- **File uploads** (images, PDFs, configs) with Cloudflare R2
- **Rich previews** (code, images, embeds)
- **Bulk actions** (move to collection, tag, delete)

### AI Superpowers

- **Auto-tagging** — Extract relevant tags from item content
- **AI Summaries** — Generate concise summaries of long code or notes
- **Explain Code** — Break down complex snippets in plain English
- **Prompt Optimization** — Refine prompts for better outputs
- **Smart Suggestions** — Recommend related items based on content

*Powered by OpenAI (gpt-4-turbo initially, with model selection in Pro dashboard)*

### Export & Portability

- **JSON export** — Full data backup
- **ZIP export** — Collections with files included
- **Markdown export** — Convert notes to `.md` files
- **CSV export** — Tabular view of items and metadata

---

## Data Model

### Prisma Schema (Complete)

```prisma
// User model with subscription tracking
model User {
  id                    String   @id @default(cuid())
  email                 String   @unique
  password              String?  // null if OAuth only
  firstName             String?
  lastName              String?
  avatar                String?  // URL to avatar
  
  // Subscription & billing
  isPro                 Boolean  @default(false)
  stripeCustomerId      String?  @unique
  stripeSubscriptionId  String?
  subscriptionStatus    String?  @default("inactive") // active, canceled, past_due
  subscriptionStartDate DateTime?
  subscriptionEndDate   DateTime?
  
  // OAuth providers
  githubId              String?  @unique
  githubLogin           String?
  
  // Preferences
  theme                 String   @default("dark") // dark | light
  timezone              String   @default("UTC")
  defaultCollection     String?
  
  // Relations
  items                 Item[]
  itemTypes             ItemType[]
  collections           Collection[]
  tags                  Tag[]
  
  // Timestamps
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt
  lastLoginAt           DateTime?
  
  @@index([email])
  @@index([stripeCustomerId])
}

// Item type definitions (built-in and custom)
model ItemType {
  id                String   @id @default(cuid())
  name              String   // "Snippet", "Prompt", "Command", etc.
  slug              String
  description       String?
  icon              String?  // emoji or icon name
  color             String?  // hex color for UI
  isSystem          Boolean  @default(false) // system types cannot be deleted
  
  // Custom types belong to a user; system types are shared
  userId            String?
  user              User?    @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  items             Item[]
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  @@unique([slug, userId]) // prevent duplicate custom types per user
  @@index([userId])
}

// Core item model
model Item {
  id                String   @id @default(cuid())
  title             String
  description       String?
  
  // Content storage
  contentType       String   // "text" | "file" | "url"
  content           String?  // text content (snippets, notes, prompts, commands)
  language          String?  // programming language for syntax highlighting (js, python, etc.)
  
  // File storage (when contentType = "file")
  fileUrl           String?  // Cloudflare R2 URL
  fileName          String?
  fileSize          Int?     // in bytes
  fileMimeType      String?
  
  // URL storage (when contentType = "url")
  url               String?
  urlTitle          String?  // metadata from link preview
  urlDescription    String?
  urlImage          String?  // og:image
  
  // Organization
  isFavorite        Boolean  @default(false)
  isPinned          Boolean  @default(false)
  viewCount         Int      @default(0)
  
  // Relations
  userId            String
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  typeId            String
  type              ItemType @relation(fields: [typeId], references: [id], onDelete: Restrict)
  
  collectionId      String?
  collection        Collection? @relation(fields: [collectionId], references: [id], onDelete: SetNull)
  
  tags              ItemTag[]
  
  // Metadata for search & AI
  searchVector      String?  // full-text search index (tsvector in PostgreSQL)
  aiSummary         String?  // cached AI summary
  aiTags            String[]? // auto-generated tags from AI
  
  // Timestamps
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  lastUsedAt        DateTime?
  
  @@index([userId])
  @@index([typeId])
  @@index([collectionId])
  @@index([isPinned])
  @@index([isFavorite])
}

// Collections for organizing items
model Collection {
  id                String   @id @default(cuid())
  name              String
  description       String?
  icon              String?  // emoji or icon
  color             String?
  
  isFavorite        Boolean  @default(false)
  isPublic          Boolean  @default(false) // future: shared collections
  
  // Relations
  userId            String
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  items             Item[]
  
  // Ordering
  position          Int      @default(0)
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  @@index([userId])
  @@unique([userId, name])
}

// Tags for cross-collection organization
model Tag {
  id                String   @id @default(cuid())
  name              String
  description       String?
  color             String?
  
  userId            String
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  items             ItemTag[]
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  @@index([userId, name])
  @@unique([userId, name])
}

// Junction table for items and tags (many-to-many)
model ItemTag {
  itemId            String
  tagId             String
  
  item              Item     @relation(fields: [itemId], references: [id], onDelete: Cascade)
  tag               Tag      @relation(fields: [tagId], references: [id], onDelete: Cascade)
  
  createdAt         DateTime @default(now())
  
  @@id([itemId, tagId])
  @@index([tagId])
}

// Future: Usage analytics & insights
model UserActivity {
  id                String   @id @default(cuid())
  userId            String
  
  action            String   // "view", "create", "edit", "search", "export"
  targetType        String?  // "item", "collection", "tag"
  targetId          String?
  
  metadata          String?  // JSON for additional context
  
  createdAt         DateTime @default(now())
  
  @@index([userId, createdAt])
}
```

### Relationships Summary

```
User
├── Items (one-to-many)
├── Collections (one-to-many)
├── Tags (one-to-many)
└── ItemTypes (one-to-many, custom types)

Item
├── User (many-to-one)
├── ItemType (many-to-one)
├── Collection (many-to-one, optional)
└── Tags (many-to-many via ItemTag)

Collection
├── User (many-to-one)
└── Items (one-to-many)

Tag
├── User (many-to-one)
└── Items (many-to-many via ItemTag)
```

---

## Tech Stack

| Category | Technology | Link | Notes |
|----------|-----------|------|-------|
| **Framework** | Next.js 15 (React 19) | [nextjs.org](https://nextjs.org) | App Router, SSR, API routes |
| **Language** | TypeScript | [typescriptlang.org](https://www.typescriptlang.org) | Type safety across frontend & backend |
| **Database** | PostgreSQL (Neon) | [neon.tech](https://neon.tech) | Serverless Postgres with auto-scaling |
| **ORM** | Prisma | [prisma.io](https://www.prisma.io) | Type-safe database access, migrations |
| **Auth** | NextAuth.js v5 | [authjs.dev](https://authjs.dev) | Email/password + GitHub OAuth |
| **UI Framework** | Tailwind CSS v4 | [tailwindcss.com](https://tailwindcss.com) | Utility-first CSS |
| **Component Library** | shadcn/ui | [shadcn-ui.com](https://shadcn-ui.com) | Accessible, copy-paste components |
| **File Storage** | Cloudflare R2 | [developers.cloudflare.com/r2](https://developers.cloudflare.com/r2) | S3-compatible object storage |
| **Caching** | Redis | [redis.io](https://redis.io) | Optional, for session & query caching (Upstash) |
| **Search** | PostgreSQL Full-Text | Built-in | Tsvector for efficient full-text search |
| **AI/ML** | OpenAI API | [openai.com](https://openai.com) | GPT-4 Turbo for features |
| **Deployment** | Vercel | [vercel.com](https://vercel.com) | Serverless hosting, auto-scaling |
| **Payments** | Stripe | [stripe.com](https://stripe.com) | Subscription billing, webhooks |
| **Monitoring** | Sentry | [sentry.io](https://sentry.io) | Error tracking (Phase 2) |
| **Code Quality** | ESLint + Prettier | Built-in with Next.js | Linting & formatting |
| **Testing** | Vitest | [vitest.dev](https://vitest.dev) | Unit tests for server actions and utilities (no component tests) |

### Key Dependencies

```json
{
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "typescript": "^5.x",
    "prisma": "^5.x",
    "@prisma/client": "^5.x",
    "next-auth": "^5.0.0",
    "tailwindcss": "^4.x",
    "shadcn-ui": "latest",
    "openai": "^4.x",
    "stripe": "^14.x",
    "zod": "^3.x",
    "zustand": "^4.x"
  },
  "devDependencies": {
    "@types/react": "^19.x",
    "@types/node": "^20.x",
    "prisma": "^5.x"
  }
}
```

---

## Architecture

### System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Next.js (React 19) + TypeScript + Tailwind             │  │
│  │  • Pages & components (App Router)                       │  │
│  │  • State management (Zustand)                            │  │
│  │  • Client-side search & filtering                        │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            ↓ HTTP(S)
┌─────────────────────────────────────────────────────────────────┐
│                    API Layer (Next.js)                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  API Routes (/api)                                       │  │
│  │  • Items: CRUD, search, tagging, favoriting             │  │
│  │  • Collections: CRUD, item management                   │  │
│  │  • Tags: CRUD, auto-generation                          │  │
│  │  • Auth: NextAuth handlers                              │  │
│  │  • AI: Integration with OpenAI                          │  │
│  │  • Uploads: Presigned R2 URLs, webhook handling        │  │
│  │  • Webhooks: Stripe subscription events                 │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
  ↓                          ↓                    ↓
┌──────────────┐   ┌──────────────────┐   ┌──────────────┐
│   Postgres   │   │  Cloudflare R2   │   │  OpenAI API  │
│   (Neon)     │   │  (File Storage)  │   │              │
│              │   │                  │   │ • Summaries  │
│ • Items      │   │ • Snippets       │   │ • Tags       │
│ • Users      │   │ • File uploads   │   │ • Explain    │
│ • Collections│   │ • Images         │   │ • Optimize   │
│ • Tags       │   │                  │   │              │
└──────────────┘   └──────────────────┘   └──────────────┘
  ↓
┌──────────────┐
│  Redis       │
│  (Optional)  │
│  • Sessions  │
│  • Query     │
│    cache     │
└──────────────┘
```

### Data Flow (Item Creation)

```
User Input (Title, Content, Type)
    ↓
Validation (Zod schema)
    ↓
API Route Handler (/api/items/create)
    ↓
Prisma Create
    ↓
Item stored in Postgres
    ↓
[Async] AI Processing
    │
    ├→ Extract tags (OpenAI)
    ├→ Generate summary (OpenAI)
    └→ Update Item.aiTags, Item.aiSummary
    ↓
Full-text index update (tsvector)
    ↓
Response to client
    ↓
UI updates with new item
```

---

## UI/UX Design

### Design Philosophy

- **Dark mode first** (with light mode toggle)
- **Minimal, distraction-free** interface inspired by Linear, Raycast, Notion
- **Developer-friendly** — fast keyboard navigation, vim-like shortcuts (Phase 2)
- **Responsive** — mobile drawer navigation, touch-friendly
- **High contrast** — accessibility (WCAG AA minimum)

### Layout Structure

```
┌──────────────────────────────────────────────────────────────┐
│  Header: Logo | Search Bar | User Menu | Settings            │
├─────────────────────────────────────────────────────────────┐│
│                                                               ││
│  Sidebar (Collapsible)    Main Workspace                    ││
│  ┌──────────────────┐    ┌──────────────────────────────┐  ││
│  │                  │    │  Items Grid / List View       │  ││
│  │ Collections      │    │                               │  ││
│  │ • My Snippets    │    │ [Item Card] [Item Card]      │  ││
│  │ • Patterns       │    │ [Item Card] [Item Card]      │  ││
│  │ • Commands       │    │                               │  ││
│  │                  │    │ Pagination / Infinite Scroll  │  ││
│  │ Tags             │    └──────────────────────────────┘  ││
│  │ • react          │                                       ││
│  │ • python         │                                       ││
│  │ • devops         │                                       ││
│  │                  │                                       ││
│  │ Favorites        │                                       ││
│  │ Recently Used    │                                       ││
│  │                  │                                       ││
│  └──────────────────┘                                       ││
└─────────────────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────────────┘

Item Detail Modal (Full-Screen Editor)
┌────────────────────────────────────────────────┐
│ ✕ Close                              Save    │
├────────────────────────────────────────────────┤
│                                                 │
│  Title: [Text Input]                           │
│  Type: [Dropdown - Snippet]                    │
│  Collection: [Dropdown]                        │
│                                                 │
│  [Code Editor / Markdown / URL Input]         │
│                                                 │
│  Tags: [Tag Selector]  [+ Add Tag]            │
│  ☆ Favorite           📌 Pin                  │
│                                                 │
│  Created: 2 hours ago | Updated: 30 min ago   │
│                                                 │
└────────────────────────────────────────────────┘
```

### Key Components

- **ItemCard** — Displays item preview with title, type icon, tags, favorite/pin controls
- **SearchBar** — Full-text search with live results, type filter
- **CollectionNav** — Sidebar with collections, favorites, recently used
- **ItemEditor** — Rich editor for text content (Markdown), code highlighting
- **TagInput** — Multi-select tag input with autocomplete
- **FileUploader** — Drag-and-drop file upload with R2 integration
- **UserMenu** — Profile, settings, billing, logout

### Responsive Behavior

| Screen | Sidebar | View | Navigation |
|--------|---------|------|------------|
| **Desktop** (1024px+) | Fixed left column | Grid | Click navigation |
| **Tablet** (768–1023px) | Collapsible drawer | List/Grid toggle | Drawer |
| **Mobile** (< 768px) | Slide-out drawer | List only | Drawer |

---

## Authentication

### NextAuth v5 Configuration

```typescript
// auth.config.ts
export const authConfig = {
  providers: [
    Credentials({
      async authorize(credentials) {
        // Email + password login
        const user = await db.user.findUnique({
          where: { email: credentials.email }
        });
        
        if (user && await bcrypt.compare(credentials.password, user.password)) {
          return user;
        }
        return null;
      }
    }),
    GitHub({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
      allowDangerousEmailAccountLinking: true
    })
  ],
  pages: {
    signIn: '/auth/login',
    error: '/auth/error'
  },
  callbacks: {
    async jwt({ token, user, profile }) {
      if (user) {
        token.id = user.id;
        token.isPro = user.isPro;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.isPro = token.isPro;
      return session;
    }
  }
};
```

### Auth Flow

```
Login Page
    ↓
User chooses: Email/Password OR GitHub
    ↓
[Email/Password]          [GitHub OAuth]
    ↓                            ↓
Validate credentials      GitHub consent screen
    ↓                            ↓
Lookup/Create user        Lookup/Create user
    ↓                            ↓
Issue session token
    ↓
Redirect to dashboard
```

---

## Monetization

### Pricing Model

| Feature | Free | Pro |
|---------|------|-----|
| **Price** | $0 | $8/mo or $72/yr (2 months free) |
| **Item Limit** | 50 items | Unlimited |
| **Collections** | 3 | Unlimited |
| **Storage** | 100 MB | 10 GB |
| **File Uploads** | Images only | Images + documents |
| **Custom Item Types** | ✗ | ✓ |
| **AI Features** | ✗ | Auto-tags, summaries, explain code, prompt optimization |
| **Export** | ✗ | JSON, ZIP, CSV |
| **API Access** | ✗ | ✓ (Phase 2) |
| **Team Plans** | ✗ | ✓ (Phase 2) |

### Revenue Targets

- **Year 1**: 100 Pro subscribers × $96/yr = $9,600 ARR
- **Year 2**: 1,000 Pro subscribers = $96,000 ARR
- **Year 3**: 5,000 Pro subscribers = $480,000 ARR

### Stripe Integration

```typescript
// Create subscription
POST /api/billing/create-checkout
  ↓
Stripe Checkout Session
  ↓
User completes payment
  ↓
Stripe webhook: checkout.session.completed
  ↓
Update User (isPro=true, stripeCustomerId, subscriptionId)
```

---

## Roadmap

### Phase 1: MVP (Weeks 1–6)

**Goals**: Core functionality, initial user acquisition, feedback

- [x] Project planning & design
- [ ] Environment setup (Next.js, Prisma, Neon, NextAuth)
- [ ] Database schema & migrations
- [ ] Item CRUD operations
- [ ] Collections organization
- [ ] Basic search (full-text)
- [ ] Tag management
- [ ] Authentication (email + GitHub)
- [ ] Favorites & pinning
- [ ] Dark mode UI
- [ ] Basic file uploads (Cloudflare R2)
- [ ] Responsive mobile layout

**Deliverable**: Production-ready MVP on Vercel

---

### Phase 2: Pro & AI (Weeks 7–12)

**Goals**: Monetization, AI features, user retention

- [ ] Stripe billing setup
- [ ] Free tier limits (50 items, 3 collections)
- [ ] Pro upgrade flow
- [ ] AI auto-tagging (OpenAI)
- [ ] AI summaries
- [ ] Explain Code feature
- [ ] Prompt optimization
- [ ] Custom item types
- [ ] Export (JSON, ZIP, CSV)
- [ ] Usage analytics dashboard
- [ ] Email notifications

**Metrics**: 50+ beta users, 10+ Pro signups

---

### Phase 3: Community & Extensions (Weeks 13–18)

**Goals**: Ecosystem expansion, team features

- [ ] Public collections (sharing)
- [ ] Team/Org plans
- [ ] VS Code extension
- [ ] Browser extension (clip to DevStash)
- [ ] Public API + documentation
- [ ] CLI tool (`devstash` command)
- [ ] Integrations (GitHub, GitLab, Slack)
- [ ] Advanced analytics & insights

**Metrics**: 10,000+ users, $50K MRR

---

### Phase 4: Scale & Polish (Beyond Month 6)

- [ ] Unlimited everything for Pro
- [ ] Enterprise plans (SSO, audit logs)
- [ ] Mobile app (React Native)
- [ ] Advanced search (Elasticsearch)
- [ ] Collaborative editing
- [ ] AI assistant chat (context-aware)
- [ ] Marketplace for templates/snippets

---

## Security & Compliance

### Data Protection

- **Passwords**: bcrypt hashing (12+ rounds)
- **Sessions**: Secure, HttpOnly cookies via NextAuth
- **HTTPS**: Enforced on all connections
- **CORS**: Restricted to frontend domain
- **SQL Injection**: Prisma parameterized queries prevent injection
- **XSS**: React auto-escapes, CSP headers

### API Security

- **Rate limiting**: 100 requests/minute per user (IP-based for auth endpoints)
- **Input validation**: Zod schemas on all endpoints
- **Authentication**: NextAuth session required for protected routes
- **Authorization**: Row-level security (users can only access their own data)

### File Uploads

- **Allowed MIME types**: `image/*`, `application/pdf`, `text/*` (configurable)
- **Max file size**: 10MB per file (configurable)
- **Scanning**: ClamAV for malware detection (future)
- **Storage**: Cloudflare R2 with signed URLs

### Compliance

- **Privacy Policy**: GDPR-compliant data processing
- **Data Deletion**: User can request full account deletion (30-day grace period)
- **Data Portability**: JSON export available
- **Terms of Service**: Standard SaaS terms (Stripe-recommended)

---

## Deployment & DevOps

### Deployment Stack

- **Hosting**: Vercel (auto-scaling, edge functions)
- **Database**: Neon Postgres (auto-scaling, backups)
- **Storage**: Cloudflare R2
- **CI/CD**: GitHub Actions (test on push, deploy on merge to `main`)
- **DNS**: Vercel managed DNS
- **Monitoring**: Sentry (error tracking), Vercel Analytics

### Environment Variables

```bash
# Database
DATABASE_URL=postgresql://...
SHADOW_DATABASE_URL=postgresql://... # for Prisma migrations

# Authentication
NEXTAUTH_SECRET=... # 32+ char random string
NEXTAUTH_URL=https://devstash.app
GITHUB_ID=...
GITHUB_SECRET=...

# File Storage
R2_ACCOUNT_ID=...
R2_ACCESS_KEY=...
R2_SECRET_KEY=...
R2_BUCKET_NAME=devstash-files

# AI
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4-turbo

# Payments
STRIPE_PUBLIC_KEY=...
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...

# Caching (optional)
REDIS_URL=redis://...
```

### GitHub Actions Workflow

```yaml
name: Deploy to Vercel

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - run: npm ci
      - run: npm run lint
      - run: npm run test
      - run: npm run build
      
      - name: Deploy to Vercel
        uses: vercel/action@master
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

### Monitoring & Logging

- **Vercel Analytics**: Core Web Vitals, performance
- **Sentry**: Error tracking, source maps
- **Logs**: Vercel built-in logs, structured JSON logging for API
- **Alerts**: PagerDuty for critical errors (Phase 2)

### Database Migrations

```bash
# Generate migration
npx prisma migrate dev --name add_user_theme

# Deploy migration (production)
npx prisma migrate deploy

# Reset (dev only)
npx prisma migrate reset
```

---

## Development Workflow

### Branching Strategy

- `main` — Production-ready code, auto-deploys to Vercel
- `dev` — Development branch, auto-deploys to staging
- `feature/xxx` — Feature branches, open PR for code review

### Branch Naming

```
feature/items-crud
fix/search-pagination-bug
docs/api-reference
chore/update-dependencies
```

### Lesson-Based Development (For Course)

Each lesson/module gets its own branch for students to follow:

```
lesson-01-setup
lesson-02-prisma-schema
lesson-03-items-api
lesson-04-authentication
lesson-05-ui-components
lesson-06-ai-features
```

Students can:
- Follow along with starter code
- Compare their work to the lesson branch
- See diffs between lessons

### Code Quality

```bash
# Linting
npm run lint

# Format code
npm run format

# Type checking
npm run type-check

# Run tests
npm run test

# Build for production
npm run build
```

---

## Project Structure

```
devstash/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   └── callback/
│   ├── (dashboard)/
│   │   ├── page.tsx
│   │   ├── items/
│   │   ├── collections/
│   │   └── settings/
│   └── api/
│       ├── items/
│       ├── collections/
│       ├── tags/
│       ├── auth/
│       ├── ai/
│       └── webhooks/
├── components/
│   ├── common/
│   ├── items/
│   ├── layout/
│   └── ui/
├── lib/
│   ├── auth.ts
│   ├── db.ts
│   ├── api.ts
│   ├── openai.ts
│   └── r2.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── styles/
│   └── globals.css
├── types/
│   └── index.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.js
└── README.md
```

---

## Getting Started (Setup Guide)

### Prerequisites

- Node.js 18+
- npm or yarn
- GitHub account (for OAuth)
- Stripe account (for payments)
- OpenAI API key
- Cloudflare account (for R2)

### Quick Start

```bash
# Clone repo
git clone https://github.com/yourusername/devstash.git
cd devstash

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env.local

# Initialize database
npx prisma migrate dev --name init

# Seed database (optional)
npx prisma db seed

# Start dev server
npm run dev

# Open http://localhost:3000
```

### Configuration

1. **GitHub OAuth**
   - Create app at https://github.com/settings/developers
   - Set `GITHUB_ID` and `GITHUB_SECRET`

2. **Stripe**
   - Create account at https://stripe.com
   - Set `STRIPE_PUBLIC_KEY` and `STRIPE_SECRET_KEY`

3. **OpenAI**
   - Get API key at https://platform.openai.com/account/api-keys
   - Set `OPENAI_API_KEY`

4. **Cloudflare R2**
   - Create R2 bucket
   - Generate API token
   - Set `R2_*` environment variables

5. **Neon Postgres**
   - Create account at https://neon.tech
   - Set `DATABASE_URL`

---

## Success Metrics (Phase 1 & 2)

### User Metrics

- Signups: 100+ MVP users
- DAU (Daily Active Users): 50+
- Monthly retention: 60%+
- Pro conversion: 10%+

### Technical Metrics

- Page load time: < 2s (Lighthouse score 90+)
- API response time: < 500ms (p95)
- Uptime: 99.9%
- Error rate: < 0.1%

### Business Metrics

- CAC (Customer Acquisition Cost): < $10
- LTV (Lifetime Value): > $100
- Churn rate: < 5%/month
- Net Revenue Retention: 120%+

---

## Resources & References

### Documentation

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [NextAuth Docs](https://authjs.dev)
- [Stripe API Docs](https://stripe.com/docs/api)
- [OpenAI API Docs](https://platform.openai.com/docs)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)

### Inspiration

- [Linear](https://linear.app) — Issue tracking UI/UX
- [Raycast](https://raycast.com) — Command palette, speed
- [Notion](https://notion.so) — Collections, rich content
- [Obsidian](https://obsidian.md) — Knowledge management
- [GitHub Gists](https://gist.github.com) — Snippet sharing

### Community

- GitHub Discussions for feedback
- Twitter/X for updates & community
- Discord server for dev community

---

## Status

📅 **Current Phase**: MVP Planning  
🚀 **Target Launch**: 6–8 weeks  
👥 **Team Size**: Solo builder (seeking cofounders)  
💼 **Looking for**: Early beta testers, feedback

---

**Last Updated**: September 1, 2026

**DevStash — Store Smarter. Build Faster.** 🚀
