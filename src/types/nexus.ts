export type FieldType = "text" | "email" | "number" | "textarea" | "select" | "date" | "hidden";

export interface FormField {
  label: string;
  id: string;
  type: FieldType;
  required: boolean;
  options?: string[];
}

export interface PDFContent {
  type: "header" | "text" | "form_fields";
  value: string | FormField[];
}

export interface ThankYouPage {
  title: string;
  message: string;
  year: number;
  mission: string;
}

export interface NexusResponse {
  intent: "contact" | "donation" | "volunteering" | "information_request" | "other";
  summary: string;
  extracted_data: Record<string, string | number>;
  fields: FormField[];
  pdf: {
    title: string;
    content: PDFContent[];
  };
  thank_you_page: ThankYouPage;
  frontend_code: {
    react: string;
    angular: string;
  };
  architecture: {
    workflow: string[];
  };
}
