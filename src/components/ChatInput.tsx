import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSubmit: (message: string) => void;
  isLoading: boolean;
}

export const ChatInput = ({ onSubmit, isLoading }: ChatInputProps) => {
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !isLoading) {
      onSubmit(message.trim());
      setMessage("");
    }
  };

  const placeholders = [
    "I want to donate $50 to help the axolotls...",
    "I'd like to volunteer on weekends, I know React...",
    "Please contact me about partnership opportunities...",
    "Tell me more about the Nexus mission...",
  ];

  const [placeholderIndex] = useState(() => 
    Math.floor(Math.random() * placeholders.length)
  );

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-axolotl/20 to-nexus-purple/20 rounded-xl blur-xl" />
        <div className="relative bg-card/80 backdrop-blur-sm border border-primary/30 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3 text-muted-foreground">
            <Sparkles className="w-4 h-4 text-axolotl" />
            <span className="text-sm font-display">Describe your request to Axolotl AI</span>
          </div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={placeholders[placeholderIndex]}
            className={cn(
              "w-full min-h-[120px] bg-muted/50 border border-border rounded-lg p-4",
              "text-foreground placeholder:text-muted-foreground/60",
              "focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50",
              "resize-none transition-all duration-300"
            )}
            disabled={isLoading}
          />
          <div className="flex justify-between items-center mt-4">
            <p className="text-xs text-muted-foreground">
              Nexus will analyze your intent and generate a dynamic form
            </p>
            <Button
              type="submit"
              variant="nexus"
              size="lg"
              disabled={!message.trim() || isLoading}
              className="min-w-[140px]"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                  Analyzing...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Send className="w-4 h-4" />
                  Send
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
};
