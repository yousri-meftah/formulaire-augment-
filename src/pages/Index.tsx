import { useMemo, useState } from "react";
import { AxolotlLogo } from "@/components/AxolotlLogo";
import { ChatInput } from "@/components/ChatInput";
import { DynamicForm } from "@/components/DynamicForm";
import { IntentBadge } from "@/components/IntentBadge";
import { nexusApi } from "@/lib/api";
import { NexusResponse } from "@/types/nexus";
import { Link } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

type Message = { role: "user" | "assistant"; content: string };

const defaultPreview: NexusResponse = {
  intent: "contact",
  summary: "Start with the basics: name and email. Ask the AI to expand the form.",
  extracted_data: {},
  fields: [
    { label: "Full Name", id: "name", type: "text", required: true },
    { label: "Email Address", id: "email", type: "email", required: true },
  ],
  pdf: { title: "Nexus Dynamic Form", content: [] },
  thank_you_page: {
    title: "Signal Received!",
    message: "Thanks for sharing your details.",
    year: 2025,
    mission: "Collect essentials before tailoring the form.",
  },
  frontend_code: { react: "", angular: "" },
  architecture: { workflow: [] },
};

const Index = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [nexusResponse, setNexusResponse] = useState<NexusResponse | null>(defaultPreview);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [formId, setFormId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Tell me how to shape your form. I can add/remove fields, tweak intents, or change options.",
    },
  ]);

  const shareUrl = useMemo(() => (shareToken ? `${window.location.origin}/share/${shareToken}` : null), [shareToken]);

  const handleSubmitMessage = async (message: string) => {
    if (!isAuthenticated) {
      toast({ title: "Please log in", description: "Sign in to edit and share your form." });
      navigate("/login");
      return;
    }
    setIsLoading(true);
    setMessages((prev) => [...prev, { role: "user", content: message }]);
    try {
      const response = await nexusApi.chat(message, "en", formId);
      setNexusResponse(response.form);
      setShareToken(response.share_token);
      setFormId(response.form_id);
      setMessages((prev) => [...prev, { role: "assistant", content: response.form.summary }]);
    } catch (error) {
      console.error("Error generating Nexus response:", error);
      toast({
        title: "Nexus API error",
        description: "Unable to update the form. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!formId) {
      toast({ title: "No form selected", description: "Create or load a form first.", variant: "destructive" });
      return;
    }
    try {
      const res = await nexusApi.share(formId);
      setShareToken(res.share_token);
      setFormId(res.form_id);
      toast({
        title: "Share link ready",
        description: `Share token: ${res.share_token}`,
      });
    } catch (error) {
      toast({
        title: "Share failed",
        description: "Generate a form first, then try sharing again.",
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    setMessages([{ role: "assistant", content: "Tell me how to shape your form." }]);
    setNexusResponse(defaultPreview);
    setShareToken(null);
    setFormId(null);
  };

  return (
    <div className="min-h-screen bg-grid-pattern">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/30 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AxolotlLogo size="sm" />
              <div>
                <h1 className="font-display text-xl font-bold text-gradient-axolotl">
                  NEXUS DYNAMIC FORM
                </h1>
                <p className="text-xs text-muted-foreground">
                  Interactive AI Form Architect • Logged {isAuthenticated ? `in as ${user?.email}` : "out"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-display">
              {!isAuthenticated && (
                <Button variant="outline" size="sm" onClick={() => navigate("/login")}>
                  Sign in
                </Button>
              )}
              {isAuthenticated && (
                <>
                  <Button variant="outline" size="sm" onClick={() => navigate("/dashboard")}>
                    Dashboard
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => logout()}>
                    Logout
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6 h-full">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-semibold">Chat to shape your form</h3>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="secondary" onClick={handleShare} disabled={!nexusResponse || !formId}>
                    <Link className="w-4 h-4 mr-1" /> Share
                  </Button>
                </div>
              </div>
              {shareUrl && (
                <div className="mb-3 text-xs text-muted-foreground">
                  Share link: <code className="bg-muted border border-border rounded px-2 py-1 break-all">{shareUrl}</code>
                </div>
              )}
              <p className="text-xs text-muted-foreground mb-3">
                Start chatting to auto-create a form. Name and email fields are always included.
              </p>
              <div className="space-y-3 max-h-[320px] overflow-y-auto pr-2">
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-lg border ${m.role === "user" ? "bg-primary/10 border-primary/20" : "bg-muted/50 border-border"}`}
                  >
                    <p className="text-xs uppercase text-muted-foreground mb-1">{m.role}</p>
                    <p className="text-sm">{m.content}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <ChatInput onSubmit={handleSubmitMessage} isLoading={isLoading} />
              </div>
            </div>
            <Button variant="ghost" onClick={handleReset} className="text-sm text-muted-foreground hover:text-foreground">
              Reset chat & form
            </Button>
          </div>

          <AnimatePresence>
            {nexusResponse ? (
              <motion.div
                key="form-preview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <div className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-display text-lg font-semibold">Form Preview</h3>
                    <IntentBadge intent={nexusResponse.intent} />
                  </div>
                  <p className="text-sm text-muted-foreground mb-6">{nexusResponse.summary}</p>
                  <DynamicForm fields={nexusResponse.fields} onSubmit={() => {}} />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="welcome"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="bg-card/50 backdrop-blur-sm border border-border rounded-xl p-8 text-center"
              >
                <div className="relative inline-block mb-6">
                  <div className="absolute inset-0 bg-axolotl/20 rounded-full blur-3xl" />
                  <AxolotlLogo size="lg" className="relative" />
                </div>
                <h2 className="text-3xl font-display font-bold mb-4">
                  Welcome to the <span className="text-gradient-axolotl">Nexus</span>
                </h2>
                <p className="text-muted-foreground max-w-lg mx-auto mb-6">
                  Chat with the Axolotl AI to modify your form. Add or remove fields, change intents, and share the
                  result to collect submissions.
                </p>
                <ChatInput onSubmit={handleSubmitMessage} isLoading={isLoading} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-auto">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>Nuit de l'Info 2025 • Nexus Project • Bugs Ancestraux</p>
            <p className="font-display text-xs">
              Powered by <span className="text-axolotl">Axolotl AI</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
