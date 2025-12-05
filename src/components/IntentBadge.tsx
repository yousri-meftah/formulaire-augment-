import { cn } from "@/lib/utils";
import { Heart, Mail, Users, HelpCircle, Sparkles } from "lucide-react";

interface IntentBadgeProps {
  intent: string;
}

const intentConfig = {
  contact: {
    icon: Mail,
    label: "Contact Request",
    className: "bg-cyber/20 text-cyber border-cyber/30",
  },
  donation: {
    icon: Heart,
    label: "Donation",
    className: "bg-axolotl/20 text-axolotl border-axolotl/30",
  },
  volunteering: {
    icon: Users,
    label: "Volunteering",
    className: "bg-nexus-purple/20 text-nexus-purple border-nexus-purple/30",
  },
  information_request: {
    icon: HelpCircle,
    label: "Information Request",
    className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  },
  other: {
    icon: Sparkles,
    label: "Other",
    className: "bg-muted text-muted-foreground border-muted",
  },
};

export const IntentBadge = ({ intent }: IntentBadgeProps) => {
  const config = intentConfig[intent as keyof typeof intentConfig] || intentConfig.other;
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-medium",
        config.className
      )}
    >
      <Icon className="w-4 h-4" />
      <span>{config.label}</span>
    </div>
  );
};
