// Mock data for the dashboard UI. Single source of truth until a database is added.

export interface MockUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar: string | null;
  isPro: boolean;
}

export interface MockItemType {
  id: string;
  name: string;
  slug: string;
  icon: string;
  color: string;
}

export interface MockCollection {
  id: string;
  name: string;
  description: string;
  color: string;
  isFavorite: boolean;
  itemCount: number;
  updatedAt: string;
}

export interface MockItem {
  id: string;
  title: string;
  description: string;
  typeId: string;
  collectionId: string | null;
  tags: string[];
  isFavorite: boolean;
  isPinned: boolean;
  createdAt: string;
}

export const mockUser: MockUser = {
  id: "user-1",
  email: "john@example.com",
  firstName: "Bruce",
  lastName: "Wayne",
  avatar: null,
  isPro: false,
};

export const mockItemTypes: MockItemType[] = [
  { id: "type-snippet", name: "Snippets", slug: "snippet", icon: "Code", color: "#3b82f6" },
  { id: "type-prompt", name: "Prompts", slug: "prompt", icon: "Sparkles", color: "#8b5cf6" },
  { id: "type-command", name: "Commands", slug: "command", icon: "Terminal", color: "#f97316" },
  { id: "type-note", name: "Notes", slug: "note", icon: "StickyNote", color: "#eab308" },
  { id: "type-file", name: "Files", slug: "file", icon: "File", color: "#e5e7eb" },
  { id: "type-image", name: "Images", slug: "image", icon: "Image", color: "#ec4899" },
  { id: "type-link", name: "Links", slug: "link", icon: "Link", color: "#22c55e" },
];

export const mockCollections: MockCollection[] = [
  {
    id: "collection-react-patterns",
    name: "React Patterns",
    description: "Common React patterns and hooks",
    color: "#3b82f6",
    isFavorite: true,
    itemCount: 12,
    updatedAt: "2026-01-15",
  },
  {
    id: "collection-python-snippets",
    name: "Python Snippets",
    description: "Useful Python code snippets",
    color: "#3b82f6",
    isFavorite: false,
    itemCount: 8,
    updatedAt: "2026-01-14",
  },
  {
    id: "collection-context-files",
    name: "Context Files",
    description: "AI context files for projects",
    color: "#8b5cf6",
    isFavorite: true,
    itemCount: 5,
    updatedAt: "2026-01-13",
  },
  {
    id: "collection-interview-prep",
    name: "Interview Prep",
    description: "Technical interview preparation",
    color: "#eab308",
    isFavorite: false,
    itemCount: 24,
    updatedAt: "2026-01-12",
  },
  {
    id: "collection-git-commands",
    name: "Git Commands",
    description: "Frequently used git commands",
    color: "#f97316",
    isFavorite: true,
    itemCount: 15,
    updatedAt: "2026-01-11",
  },
  {
    id: "collection-ai-prompts",
    name: "AI Prompts",
    description: "Curated AI prompts for coding",
    color: "#8b5cf6",
    isFavorite: false,
    itemCount: 18,
    updatedAt: "2026-01-10",
  },
];

export const mockItems: MockItem[] = [
  {
    id: "item-use-auth-hook",
    title: "useAuth Hook",
    description: "Custom authentication hook for React applications",
    typeId: "type-snippet",
    collectionId: "collection-react-patterns",
    tags: ["react", "auth", "hooks"],
    isFavorite: true,
    isPinned: true,
    createdAt: "2026-01-15",
  },
  {
    id: "item-api-error-handling",
    title: "API Error Handling Pattern",
    description: "Fetch wrapper with exponential backoff retry logic",
    typeId: "type-snippet",
    collectionId: "collection-react-patterns",
    tags: ["api", "error-handling"],
    isFavorite: false,
    isPinned: true,
    createdAt: "2026-01-12",
  },
  {
    id: "item-python-retry-decorator",
    title: "Retry Decorator",
    description: "Python decorator for automatic retries with backoff",
    typeId: "type-snippet",
    collectionId: "collection-python-snippets",
    tags: ["python", "decorators"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2026-01-10",
  },
  {
    id: "item-git-undo-commit",
    title: "Undo Last Commit",
    description: "Git command to undo the last commit but keep changes",
    typeId: "type-command",
    collectionId: "collection-git-commands",
    tags: ["git"],
    isFavorite: true,
    isPinned: false,
    createdAt: "2026-01-08",
  },
  {
    id: "item-explain-code-prompt",
    title: "Explain This Code",
    description: "Prompt template for getting clear code explanations from an LLM",
    typeId: "type-prompt",
    collectionId: "collection-ai-prompts",
    tags: ["ai", "prompt"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2026-01-05",
  },
  {
    id: "item-context-project-overview",
    title: "Project Overview Template",
    description: "Reusable AI context file template for new projects",
    typeId: "type-file",
    collectionId: "collection-context-files",
    tags: ["context", "template"],
    isFavorite: true,
    isPinned: false,
    createdAt: "2026-01-03",
  },
  {
    id: "item-system-design-notes",
    title: "System Design Cheatsheet",
    description: "Notes covering common system design interview topics",
    typeId: "type-note",
    collectionId: "collection-interview-prep",
    tags: ["interview", "system-design"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2025-12-28",
  },
  {
    id: "item-array-methods-link",
    title: "MDN Array Methods",
    description: "Reference link to JavaScript array method docs",
    typeId: "type-link",
    collectionId: "collection-react-patterns",
    tags: ["javascript", "reference"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2025-12-20",
  },
  {
    id: "item-architecture-diagram",
    title: "Architecture Diagram",
    description: "System architecture diagram screenshot for the project",
    typeId: "type-image",
    collectionId: null,
    tags: ["architecture"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2025-12-15",
  },
  {
    id: "item-docker-cleanup",
    title: "Docker Cleanup Commands",
    description: "One-liners for pruning unused Docker images and volumes",
    typeId: "type-command",
    collectionId: "collection-git-commands",
    tags: ["docker", "cleanup"],
    isFavorite: false,
    isPinned: true,
    createdAt: "2025-12-10",
  },
  {
    id: "item-behavioral-questions",
    title: "Behavioral Interview Questions",
    description: "Common behavioral interview questions and STAR answers",
    typeId: "type-note",
    collectionId: "collection-interview-prep",
    tags: ["interview", "behavioral"],
    isFavorite: true,
    isPinned: false,
    createdAt: "2025-12-05",
  },
  {
    id: "item-refactor-prompt",
    title: "Refactor for Readability",
    description: "Prompt for asking an LLM to refactor code for clarity",
    typeId: "type-prompt",
    collectionId: "collection-ai-prompts",
    tags: ["ai", "refactor"],
    isFavorite: false,
    isPinned: false,
    createdAt: "2025-11-30",
  },
];
