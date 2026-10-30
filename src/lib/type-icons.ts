import {
  Code2,
  File,
  FileText,
  Image,
  Link2,
  Sparkles,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export const typeIcons: Record<string, LucideIcon> = {
  code: Code2,
  sparkles: Sparkles,
  terminal: Terminal,
  "file-text": FileText,
  file: File,
  image: Image,
  link: Link2,
};

export function getTypeIcon(icon: string): LucideIcon {
  return typeIcons[icon] ?? File;
}
