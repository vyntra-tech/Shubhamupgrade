import React from "react";
import {
  AtSign,
  ExternalLink,
  Facebook,
  Github,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  Twitter,
  Youtube,
  type LucideProps,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  AtSign,
  ExternalLink,
  Facebook,
  Github,
  Globe,
  Instagram,
  Link2,
  Linkedin,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  Twitter,
  Youtube,
};

export function DynamicIcon({
  name,
  className = "h-4 w-4",
  style,
}: {
  name?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const normalized = (name || "Globe").trim();
  const key =
    Object.keys(ICON_MAP).find((k) => k.toLowerCase() === normalized.toLowerCase()) ||
    "Globe";
  const Icon = ICON_MAP[key];
  return <Icon className={className} style={style} aria-hidden="true" />;
}
