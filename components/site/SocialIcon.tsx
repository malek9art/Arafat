import * as React from "react";
import {
  AtSign,
  Facebook,
  Ghost,
  Globe,
  Instagram,
  Linkedin,
  MessageCircle,
  Music2,
  Palette,
  Pin,
  Send,
  Video,
  Youtube,
  type LucideIcon,
} from "lucide-react";

import type { SocialPlatformKey } from "@/lib/social";

/** شعار X (مسار مبسّط) بنفس واجهة أيقونات lucide */
function XLogo({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className} {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const ICONS: Record<SocialPlatformKey, LucideIcon | typeof XLogo> = {
  instagram: Instagram,
  x: XLogo,
  tiktok: Music2,
  snapchat: Ghost,
  youtube: Youtube,
  facebook: Facebook,
  linkedin: Linkedin,
  behance: Palette,
  whatsapp: MessageCircle,
  telegram: Send,
  threads: AtSign,
  pinterest: Pin,
  vimeo: Video,
  website: Globe,
};

export function SocialIcon({
  platform,
  className = "h-4 w-4",
}: {
  platform: SocialPlatformKey;
  className?: string;
}) {
  const Icon = ICONS[platform] ?? Globe;
  return <Icon className={className} aria-hidden />;
}
