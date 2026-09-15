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
  firstName: "John",
  lastName: "Doe",
  avatar: null,
  isPro: false,
};

export const mockItemTypes: MockItemType[] = [
  { id: "type-snippet", name: "Snippets", slug: "snippet", icon: "code", color: "#3b82f6" },
  { id: "type-prompt", name: "Prompts", slug: "prompt", icon: "sparkles", color: "#8b5cf6" },
  { id: "type-command", name: "Commands", slug: "command", icon: "terminal", color: "#f97316" },
  { id: "type-note", name: "Notes", slug: "note", icon: "file-text", color: "#eab308" },
  { id: "type-file", name: "Files", slug: "file", icon: "file", color: "#e5e7eb" },
  { id: "type-image", name: "Images", slug: "image", icon: "image", color: "#ec4899" },
  { id: "type-link", name: "Links", slug: "link", icon: "link", color: "#22c55e" },
];

export const mockCollections: MockCollection[] = [
  {
    id: "collection-react-patterns",
    name: "React Patterns",
    description: "Common React patterns and hooks",
    color: "#3b82f6",
    isFavorite: true,
    itemCount: 12,
  },
  {
    id: "collection-python-snippets",
    name: "Python Snippets",
    description: "Useful Python code snippets",
    color: "#3b82f6",
    isFavorite: false,
    itemCount: 8,
  },
  {
    id: "collection-context-files",
    name: "Context Files",
    description: "AI context files for projects",
    color: "#8b5cf6",
    isFavorite: true,
    itemCount: 5,
  },
  {
    id: "collection-interview-prep",
    name: "Interview Prep",
    description: "Technical interview preparation",
    color: "#eab308",
    isFavorite: false,
    itemCount: 24,
  },
  {
    id: "collection-git-commands",
    name: "Git Commands",
    description: "Frequently used git commands",
    color: "#f97316",
    isFavorite: true,
    itemCount: 15,
  },
  {
    id: "collection-ai-prompts",
    name: "AI Prompts",
    description: "Curated AI prompts for coding",
    color: "#8b5cf6",
    isFavorite: false,
    itemCount: 18,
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
];
