import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "@/types/nexus";
import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DynamicFormProps {
  fields: FormField[];
  onSubmit: (data: Record<string, string>) => void;
}

export const DynamicForm = ({ fields, onSubmit }: DynamicFormProps) => {
  const [formData, setFormData] = useState<Record<string, string>>({});

  const handleChange = (id: string, value: string) => {
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const renderField = (field: FormField) => {
    const baseInputStyles = cn(
      "bg-muted/50 border-border focus:border-primary/50 focus:ring-primary/30",
      "transition-all duration-200"
    );

    switch (field.type) {
      case "hidden":
        return (
          <Input
            id={field.id}
            type="hidden"
            value={formData[field.id] || ""}
            onChange={(e) => handleChange(field.id, e.target.value)}
          />
        );
      case "textarea":
        return (
          <Textarea
            id={field.id}
            required={field.required}
            value={formData[field.id] || ""}
            onChange={(e) => handleChange(field.id, e.target.value)}
            className={cn(baseInputStyles, "min-h-[100px]")}
            placeholder={`Enter ${field.label.toLowerCase()}...`}
          />
        );
      case "select":
        return (
          <Select
            value={formData[field.id] || ""}
            onValueChange={(value) => handleChange(field.id, value)}
          >
            <SelectTrigger className={baseInputStyles}>
              <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              {field.options?.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      case "date":
        return (
          <Input
            id={field.id}
            type="date"
            required={field.required}
            value={formData[field.id] || ""}
            onChange={(e) => handleChange(field.id, e.target.value)}
            className={baseInputStyles}
          />
        );
      default:
        return (
          <Input
            id={field.id}
            type={field.type}
            required={field.required}
            value={formData[field.id] || ""}
            onChange={(e) => handleChange(field.id, e.target.value)}
            className={baseInputStyles}
            placeholder={`Enter ${field.label.toLowerCase()}...`}
          />
        );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2">
        {fields.map((field) => (
          field.type === "hidden" ? (
            <div key={field.id}>{renderField(field)}</div>
          ) : (
            <div
              key={field.id}
              className={cn(
                "space-y-2",
                field.type === "textarea" && "md:col-span-2"
              )}
            >
              <Label
                htmlFor={field.id}
                className="text-sm font-medium text-foreground flex items-center gap-2"
              >
                {field.label}
                {field.required && (
                  <span className="text-axolotl text-xs">*required</span>
                )}
              </Label>
              {renderField(field)}
            </div>
          )
        ))}
      </div>
      <Button type="submit" variant="nexus" size="lg" className="w-full">
        <CheckCircle2 className="w-5 h-5 mr-2" />
        Submit Form
      </Button>
    </form>
  );
};
