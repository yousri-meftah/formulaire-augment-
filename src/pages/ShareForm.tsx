import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { nexusApi } from "@/lib/api";
import { NexusResponse } from "@/types/nexus";
import { DynamicForm } from "@/components/DynamicForm";
import { ThankYouPage } from "@/components/ThankYouPage";
import { toast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const ShareForm = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState<NexusResponse | null>(null);
  const [state, setState] = useState<"form" | "thankyou">("form");

  useEffect(() => {
    if (!token) return;
    nexusApi
      .getSharedForm(token)
      .then((res) => setForm(res.form))
      .catch(() => toast({ title: "Form not found", variant: "destructive" }));
  }, [token]);

  const handleSubmit = async (data: Record<string, string>) => {
    if (!token) return;
    try {
      await nexusApi.submitSharedForm(token, data);
      setState("thankyou");
    } catch {
      toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" });
    }
  };

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-grid-pattern">
        <p className="text-muted-foreground">Loading form...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-grid-pattern px-4 py-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <Card className="bg-card/70 backdrop-blur border border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-display">Nexus Form</CardTitle>
              <p className="text-muted-foreground text-sm">{form.summary}</p>
            </div>
            <Button variant="ghost" onClick={() => navigate("/")}>
              Build your own
            </Button>
          </CardHeader>
          <CardContent>
            {state === "form" ? (
              <DynamicForm fields={form.fields} onSubmit={handleSubmit} />
            ) : (
              <ThankYouPage data={form.thank_you_page} onReset={() => setState("form")} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ShareForm;
