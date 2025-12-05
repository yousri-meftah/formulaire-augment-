import { cn } from "@/lib/utils";

interface AxolotlLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const AxolotlLogo = ({ className, size = "md" }: AxolotlLogoProps) => {
  const sizeClasses = {
    sm: "w-12 h-12",
    md: "w-20 h-20",
    lg: "w-32 h-32",
  };

  return (
    <div className={cn("relative", sizeClasses[size], className)}>
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full animate-float"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Glow effect */}
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="axolotlGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(12, 80%, 65%)" />
            <stop offset="100%" stopColor="hsl(280, 70%, 60%)" />
          </linearGradient>
        </defs>
        
        {/* Body */}
        <ellipse
          cx="50"
          cy="55"
          rx="25"
          ry="20"
          fill="url(#axolotlGradient)"
          filter="url(#glow)"
        />
        
        {/* Head */}
        <circle
          cx="50"
          cy="35"
          r="18"
          fill="url(#axolotlGradient)"
          filter="url(#glow)"
        />
        
        {/* Gills - left */}
        <path
          d="M 32 25 Q 20 15 15 25"
          stroke="hsl(180, 70%, 45%)"
          strokeWidth="3"
          fill="none"
          filter="url(#glow)"
        />
        <path
          d="M 32 30 Q 18 25 12 32"
          stroke="hsl(180, 70%, 45%)"
          strokeWidth="3"
          fill="none"
          filter="url(#glow)"
        />
        <path
          d="M 32 35 Q 20 38 15 45"
          stroke="hsl(180, 70%, 45%)"
          strokeWidth="3"
          fill="none"
          filter="url(#glow)"
        />
        
        {/* Gills - right */}
        <path
          d="M 68 25 Q 80 15 85 25"
          stroke="hsl(180, 70%, 45%)"
          strokeWidth="3"
          fill="none"
          filter="url(#glow)"
        />
        <path
          d="M 68 30 Q 82 25 88 32"
          stroke="hsl(180, 70%, 45%)"
          strokeWidth="3"
          fill="none"
          filter="url(#glow)"
        />
        <path
          d="M 68 35 Q 80 38 85 45"
          stroke="hsl(180, 70%, 45%)"
          strokeWidth="3"
          fill="none"
          filter="url(#glow)"
        />
        
        {/* Eyes */}
        <circle cx="43" cy="32" r="4" fill="hsl(220, 20%, 8%)" />
        <circle cx="57" cy="32" r="4" fill="hsl(220, 20%, 8%)" />
        <circle cx="44" cy="31" r="1.5" fill="hsl(210, 40%, 96%)" />
        <circle cx="58" cy="31" r="1.5" fill="hsl(210, 40%, 96%)" />
        
        {/* Smile */}
        <path
          d="M 44 40 Q 50 45 56 40"
          stroke="hsl(220, 20%, 8%)"
          strokeWidth="2"
          fill="none"
        />
        
        {/* Tail */}
        <path
          d="M 50 75 Q 60 85 75 80"
          stroke="url(#axolotlGradient)"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          filter="url(#glow)"
        />
      </svg>
    </div>
  );
};
