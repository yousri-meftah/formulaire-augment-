import { useEffect, useState } from "react";
import { nexusApi } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";

interface Submission {
  id: number;
  created_at: string;
  data: Record<string, string>;
}

const Dashboard = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [forms, setForms] = useState<Array<{ id: number; summary: string; intent: string }>>([]);
  const [formId, setFormId] = useState<number | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  const loadForms = async (selectId?: number) => {
    try {
      const list = await nexusApi.listForms();
      setForms(list.forms);
      const targetId = selectId ?? list.forms[0]?.id ?? null;
      setFormId(targetId ?? null);
      if (targetId) {
        const subs = await nexusApi.submissions(targetId);
        setSubmissions(subs.submissions);
      } else {
        setSubmissions([]);
      }
    } catch {
      toast({ title: "Failed to load submissions", variant: "destructive" });
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    loadForms();
  }, [isAuthenticated, navigate]);

  const handleSelectForm = async (id: number) => {
    setFormId(id);
    try {
      const subs = await nexusApi.submissions(id);
      setSubmissions(subs.submissions);
    } catch {
      toast({ title: "Failed to load submissions", variant: "destructive" });
    }
  };

  const handleCreateForm = async () => {
    try {
      const res = await nexusApi.createForm();
      await loadForms(res.form_id);
    } catch {
      toast({ title: "Could not create form", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-grid-pattern px-4 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-display font-semibold">Dashboard</h1>
            <p className="text-muted-foreground text-sm">Manage forms and view submissions.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => navigate("/")}>
              Back to Builder
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-[320px_1fr] gap-6">
          <Card className="bg-card/70 backdrop-blur border border-border h-fit">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Your Forms</CardTitle>
                <Button size="sm" onClick={handleCreateForm}>
                  + New
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {forms.length === 0 && <p className="text-sm text-muted-foreground">No forms yet. Create one to collect submissions.</p>}
              <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                {forms.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => handleSelectForm(f.id)}
                    className={`w-full text-left rounded-lg border px-3 py-2 transition ${
                      formId === f.id ? "border-primary bg-primary/10" : "border-border bg-muted/30 hover:border-primary/40"
                    }`}
                  >
                    <p className="text-sm font-medium">{f.summary || `Form ${f.id}`}</p>
                    <p className="text-xs text-muted-foreground">#{f.id} · intent: {f.intent}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/70 backdrop-blur border border-border">
            <CardHeader>
              <CardTitle className="text-lg">Submissions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!formId && <p className="text-sm text-muted-foreground">No form selected. Pick or create a form.</p>}
              {formId && submissions.length === 0 && <p className="text-sm text-muted-foreground">No submissions yet for form #{formId}.</p>}
              {submissions.map((sub) => (
                <div key={sub.id} className="border border-border rounded-lg p-4 bg-muted/40">
                  <p className="text-xs text-muted-foreground mb-2">
                    {new Date(sub.created_at).toLocaleString()}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2 text-sm">
                    {Object.entries(sub.data).map(([key, value]) => (
                      <div key={key} className="flex gap-2">
                        <span className="font-medium">{key}:</span>
                        <span className="text-muted-foreground">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
