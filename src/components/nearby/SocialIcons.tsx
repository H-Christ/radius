import { Linkedin, Instagram } from "lucide-react";

type SocialLink = {
  platform: "linkedin" | "instagram";
  url: string;
};

interface SocialIconsProps {
  links: SocialLink[] | null | undefined;
  className?: string;
}

export function SocialIcons({ links, className = "" }: SocialIconsProps) {
  if (!links || links.length === 0) return null;

  const getIcon = (platform: string) => {
    switch (platform) {
      case "linkedin":
        return <Linkedin className="w-4 h-4" />;
      case "instagram":
        return <Instagram className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const getColor = (platform: string) => {
    switch (platform) {
      case "linkedin":
        return "text-[#0A66C2] hover:bg-[#0A66C2]/10";
      case "instagram":
        return "text-[#E4405F] hover:bg-[#E4405F]/10";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      {links.map((link) => (
        <a
          key={`${link.platform}-${link.url}`}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`p-1.5 rounded-lg transition-colors ${getColor(link.platform)}`}
          onClick={(e) => e.stopPropagation()}
          aria-label={`View ${link.platform} profile`}
        >
          {getIcon(link.platform)}
        </a>
      ))}
    </div>
  );
}
