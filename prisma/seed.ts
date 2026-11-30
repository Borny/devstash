import "dotenv/config";

import bcrypt from "bcryptjs";

import { prisma } from "../src/lib/prisma";

interface SystemItemType {
  name: string;
  slug: string;
  icon: string;
  color: string;
}

interface SeedItem {
  title: string;
  description: string;
  type: string;
  content?: string;
  language?: string;
  url?: string;
}

interface SeedCollection {
  name: string;
  description: string;
  items: SeedItem[];
}

const DEMO_USER = {
  email: "demo@devstash.io",
  name: "Demo User",
  password: "12345678",
};

const BCRYPT_ROUNDS = 12;

// Icons are Lucide React component names
const SYSTEM_ITEM_TYPES: SystemItemType[] = [
  { name: "snippet", slug: "snippet", icon: "Code", color: "#3b82f6" },
  { name: "prompt", slug: "prompt", icon: "Sparkles", color: "#8b5cf6" },
  { name: "command", slug: "command", icon: "Terminal", color: "#f97316" },
  { name: "note", slug: "note", icon: "StickyNote", color: "#fde047" },
  { name: "file", slug: "file", icon: "File", color: "#6b7280" },
  { name: "image", slug: "image", icon: "Image", color: "#ec4899" },
  { name: "link", slug: "link", icon: "Link", color: "#10b981" },
];

const COLLECTIONS: SeedCollection[] = [
  {
    name: "React Patterns",
    description: "Reusable React patterns and hooks",
    items: [
      {
        title: "useDebounce & useLocalStorage hooks",
        description:
          "Debounce a changing value and persist state to localStorage",
        type: "snippet",
        language: "typescript",
        content: `import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : initial;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}`,
      },
      {
        title: "Context provider with typed hook",
        description:
          "Context + provider + guarded hook, plus a compound component",
        type: "snippet",
        language: "typescript",
        content: `import { createContext, useContext, useState, type ReactNode } from "react";

interface TabsContextValue {
  active: string;
  setActive: (id: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("useTabs must be used inside <Tabs>");
  return ctx;
}

export function Tabs({ initial, children }: { initial: string; children: ReactNode }) {
  const [active, setActive] = useState(initial);
  return <TabsContext.Provider value={{ active, setActive }}>{children}</TabsContext.Provider>;
}

Tabs.Trigger = function Trigger({ id, children }: { id: string; children: ReactNode }) {
  const { active, setActive } = useTabs();
  return (
    <button aria-selected={active === id} onClick={() => setActive(id)}>
      {children}
    </button>
  );
};

Tabs.Panel = function Panel({ id, children }: { id: string; children: ReactNode }) {
  const { active } = useTabs();
  return active === id ? <div>{children}</div> : null;
};`,
      },
      {
        title: "cn and formatting utilities",
        description: "Class name merging plus date and byte formatters",
        type: "snippet",
        language: "typescript",
        content: `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(date));
}

export function formatBytes(bytes: number) {
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024;
    i++;
  }
  return \`\${bytes.toFixed(1)} \${units[i]}\`;
}`,
      },
    ],
  },
  {
    name: "AI Workflows",
    description: "AI prompts and workflow automations",
    items: [
      {
        title: "Code review prompt",
        description:
          "Thorough review focused on bugs, security and readability",
        type: "prompt",
        content: `You are a senior engineer reviewing a pull request.

Review the code below and report, in order of severity:
1. Bugs and logic errors (with the input that triggers them)
2. Security issues (injection, auth checks, secrets, unsafe input)
3. Performance problems (N+1 queries, unnecessary re-renders, hot loops)
4. Readability and naming

For each finding give the line, the problem, and a concrete fix.
Skip style nits a formatter would catch. If the code is fine, say so.

\`\`\`
{{code}}
\`\`\``,
      },
      {
        title: "Documentation generator",
        description: "Generate README-style docs for a module or function",
        type: "prompt",
        content: `Write documentation for the code below in Markdown.

Include:
- A one-paragraph summary of what it does and when to use it
- Parameters and return value, with types
- At least two usage examples, including an edge case
- Any errors it throws and side effects it has

Be concise. Don't restate what the types already say.

\`\`\`
{{code}}
\`\`\``,
      },
      {
        title: "Refactoring assistant",
        description: "Refactor code without changing behavior",
        type: "prompt",
        content: `Refactor the code below to improve readability and maintainability
without changing its behavior.

Rules:
- Keep the public API identical
- Prefer small, well-named functions over comments
- Remove duplication and dead code
- Don't add new dependencies

Return the refactored code, then a short bullet list of what changed and why.

\`\`\`
{{code}}
\`\`\``,
      },
    ],
  },
  {
    name: "DevOps",
    description: "Infrastructure and deployment resources",
    items: [
      {
        title: "Next.js multi-stage Dockerfile",
        description: "Small production image using Next.js standalone output",
        type: "snippet",
        language: "dockerfile",
        content: `FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]`,
      },
      {
        title: "Deploy with migrations",
        description:
          "Run Prisma migrations, build and deploy to Vercel production",
        type: "command",
        language: "bash",
        content: `npx prisma migrate deploy && npm run build && vercel deploy --prod`,
      },
      {
        title: "Docker documentation",
        description:
          "Official Docker docs: Dockerfile reference, Compose and more",
        type: "link",
        url: "https://docs.docker.com/",
      },
      {
        title: "GitHub Actions documentation",
        description: "Workflow syntax, runners and CI/CD guides",
        type: "link",
        url: "https://docs.github.com/en/actions",
      },
    ],
  },
  {
    name: "Terminal Commands",
    description: "Useful shell commands for everyday development",
    items: [
      {
        title: "Undo last commit, keep changes",
        description: "Move HEAD back one commit and leave the changes staged",
        type: "command",
        language: "bash",
        content: `git reset --soft HEAD~1`,
      },
      {
        title: "Clean up Docker",
        description:
          "Remove stopped containers, unused images, networks and build cache",
        type: "command",
        language: "bash",
        content: `docker system prune -a --volumes`,
      },
      {
        title: "Kill process on a port",
        description: "Free up a port held by a stuck dev server",
        type: "command",
        language: "bash",
        content: `lsof -ti :3000 | xargs kill -9`,
      },
      {
        title: "Check for outdated packages",
        description:
          "List outdated dependencies, then update within semver ranges",
        type: "command",
        language: "bash",
        content: `npm outdated && npm update`,
      },
    ],
  },
  {
    name: "Design Resources",
    description: "UI/UX resources and references",
    items: [
      {
        title: "Tailwind CSS documentation",
        description: "Utility class reference and v4 configuration guide",
        type: "link",
        url: "https://tailwindcss.com/docs",
      },
      {
        title: "shadcn/ui",
        description: "Accessible, copy-paste components built on Tailwind",
        type: "link",
        url: "https://ui.shadcn.com/",
      },
      {
        title: "Material Design 3",
        description:
          "Google's design system: guidelines, components and tokens",
        type: "link",
        url: "https://m3.material.io/",
      },
      {
        title: "Lucide Icons",
        description: "Open-source icon library used across DevStash",
        type: "link",
        url: "https://lucide.dev/icons/",
      },
    ],
  },
];

// upsert can't match on (slug, userId: null), and Postgres treats NULLs as
// distinct in the unique index, so look up system types by slug ourselves.
async function seedSystemItemTypes() {
  const typeIds = new Map<string, string>();

  for (const type of SYSTEM_ITEM_TYPES) {
    const existing = await prisma.itemType.findFirst({
      where: { slug: type.slug, userId: null, isSystem: true },
      select: { id: true },
    });

    const { id } = existing
      ? await prisma.itemType.update({ where: { id: existing.id }, data: type })
      : await prisma.itemType.create({ data: { ...type, isSystem: true } });

    typeIds.set(type.slug, id);
  }

  console.log(`Seeded ${SYSTEM_ITEM_TYPES.length} system item types`);
  return typeIds;
}

async function seedDemoUser() {
  const password = await bcrypt.hash(DEMO_USER.password, BCRYPT_ROUNDS);
  const data = {
    name: DEMO_USER.name,
    password,
    isPro: false,
    emailVerified: new Date(),
  };

  const user = await prisma.user.upsert({
    where: { email: DEMO_USER.email },
    update: data,
    create: { email: DEMO_USER.email, ...data },
  });

  console.log(`Seeded demo user: ${user.email}`);
  return user.id;
}

function toItemData({ title, description, content, language, url }: SeedItem) {
  return {
    title,
    description,
    content,
    language,
    url,
    contentType: url ? "url" : "text",
  };
}

// Items have no natural unique key, so the demo user's items are replaced
// on every run to keep the seed safe to re-run.
async function seedCollections(userId: string, typeIds: Map<string, string>) {
  await prisma.item.deleteMany({ where: { userId } });

  for (const [position, collection] of COLLECTIONS.entries()) {
    const { id: collectionId } = await prisma.collection.upsert({
      where: { userId_name: { userId, name: collection.name } },
      update: { description: collection.description, position },
      create: {
        userId,
        name: collection.name,
        description: collection.description,
        position,
      },
    });

    await prisma.item.createMany({
      data: collection.items.map((item) => {
        const typeId = typeIds.get(item.type);
        if (!typeId) throw new Error(`Unknown item type: ${item.type}`);
        return { ...toItemData(item), userId, typeId, collectionId };
      }),
    });

    console.log(
      `Seeded collection: ${collection.name} (${collection.items.length} items)`,
    );
  }
}

async function main() {
  const typeIds = await seedSystemItemTypes();
  const userId = await seedDemoUser();
  await seedCollections(userId, typeIds);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
