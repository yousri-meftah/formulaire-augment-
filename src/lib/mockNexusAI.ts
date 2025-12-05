import { NexusResponse, FormField, FieldType } from "@/types/nexus";

// Mock AI response generator - will be replaced with actual AI integration
export const generateNexusResponse = (message: string): NexusResponse => {
  const lowerMessage = message.toLowerCase();
  
  // Detect intent
  let intent: NexusResponse["intent"] = "other";
  if (lowerMessage.includes("donate") || lowerMessage.includes("contribution") || lowerMessage.includes("$") || lowerMessage.includes("money")) {
    intent = "donation";
  } else if (lowerMessage.includes("volunteer") || lowerMessage.includes("help out") || lowerMessage.includes("skills")) {
    intent = "volunteering";
  } else if (lowerMessage.includes("contact") || lowerMessage.includes("reach") || lowerMessage.includes("partnership")) {
    intent = "contact";
  } else if (lowerMessage.includes("information") || lowerMessage.includes("tell me") || lowerMessage.includes("about") || lowerMessage.includes("what is")) {
    intent = "information_request";
  }

  // Generate fields based on intent
  const baseFields: FormField[] = [
    { label: "Full Name", id: "name", type: "text", required: true },
    { label: "Email Address", id: "email", type: "email", required: true },
  ];

  let intentFields: FormField[] = [];
  let extractedData: Record<string, string | number> = {};

  // Extract email if present
  const emailMatch = message.match(/[\w.-]+@[\w.-]+\.\w+/);
  if (emailMatch) extractedData.email = emailMatch[0];

  // Extract name patterns
  const nameMatch = message.match(/(?:my name is|i'm|i am)\s+(\w+(?:\s+\w+)?)/i);
  if (nameMatch) extractedData.name = nameMatch[1];

  switch (intent) {
    case "donation":
      const amountMatch = message.match(/\$?(\d+)/);
      if (amountMatch) extractedData.amount = parseInt(amountMatch[1]);
      
      intentFields = [
        { label: "Donation Amount ($)", id: "amount", type: "number", required: true },
        { label: "Donation Frequency", id: "frequency", type: "select", required: true, options: ["One-time", "Monthly", "Quarterly", "Annually"] },
        { label: "Message (Optional)", id: "message", type: "textarea", required: false },
      ];
      break;

    case "volunteering":
      const skillsMatch = message.match(/(?:know|skilled in|experience with)\s+([\w\s,]+)/i);
      if (skillsMatch) extractedData.skills = skillsMatch[1].trim();
      
      intentFields = [
        { label: "Skills & Expertise", id: "skills", type: "textarea", required: true },
        { label: "Availability", id: "availability", type: "select", required: true, options: ["Weekdays", "Weekends", "Evenings", "Flexible"] },
        { label: "Hours per Week", id: "hours", type: "number", required: true },
        { label: "Start Date", id: "start_date", type: "date", required: false },
      ];
      break;

    case "contact":
      const subjectMatch = message.match(/(?:about|regarding)\s+([\w\s]+)/i);
      if (subjectMatch) extractedData.subject = subjectMatch[1].trim();
      
      intentFields = [
        { label: "Subject", id: "subject", type: "text", required: true },
        { label: "Organization (Optional)", id: "organization", type: "text", required: false },
        { label: "Message", id: "message", type: "textarea", required: true },
        { label: "Preferred Contact Method", id: "contact_method", type: "select", required: true, options: ["Email", "Phone", "Video Call"] },
      ];
      break;

    case "information_request":
      intentFields = [
        { label: "Topic of Interest", id: "topic", type: "select", required: true, options: ["Nexus Mission", "Axolotl Conservation", "Bugs Ancestraux", "Technology Stack", "Other"] },
        { label: "Your Question", id: "question", type: "textarea", required: true },
      ];
      break;

    default:
      intentFields = [
        { label: "Subject", id: "subject", type: "text", required: true },
        { label: "Your Message", id: "message", type: "textarea", required: true },
      ];
  }

  const allFields = [...baseFields, ...intentFields];

  const thankYouMessages = {
    donation: {
      title: "Thank You, Guardian of Nexus!",
      message: "Your generosity fuels our mission to preserve the digital ecosystem and protect the ancestral bugs.",
      mission: "Together, we regenerate what was lost and build bridges between ancient wisdom and future innovation.",
    },
    volunteering: {
      title: "Welcome to the Nexus Collective!",
      message: "Your skills will help us debug the fabric of reality and nurture the axolotl network.",
      mission: "Every contributor is a node in our ever-growing network of positive change.",
    },
    contact: {
      title: "Connection Established!",
      message: "The Nexus pathways are open. Our team will respond through the digital currents soon.",
      mission: "In the web of Nexus, every connection strengthens the whole.",
    },
    information_request: {
      title: "Knowledge Transfer Initiated!",
      message: "The ancient archives of Nexus are being queried. Wisdom flows to those who seek.",
      mission: "Understanding the past is the key to engineering a better future.",
    },
    other: {
      title: "Signal Received!",
      message: "The Axolotl AI has processed your unique request. We embrace all forms of collaboration.",
      mission: "In diversity of purpose, we find strength.",
    },
  };

  const thankYou = thankYouMessages[intent];

  return {
    intent,
    summary: `Detected intent: ${intent}. The Axolotl AI has analyzed your request and generated a personalized form for the Nuit de l'Info 2025 Nexus project. The ancient bugs have been consulted, and the digital pathways are ready.`,
    extracted_data: extractedData,
    fields: allFields,
    pdf: {
      title: "Nexus Dynamic Form – 2025",
      content: [
        { type: "header", value: "Nexus – Cycle 2025" },
        { type: "text", value: `Intent: ${intent.replace("_", " ").toUpperCase()}` },
        { type: "text", value: `Extracted Data: ${JSON.stringify(extractedData)}` },
        { type: "form_fields", value: allFields },
      ],
    },
    thank_you_page: {
      ...thankYou,
      year: 2025,
    },
    frontend_code: {
      react: `// React Dynamic Form Renderer
const DynamicForm = ({ fields }) => (
  <form>
    {fields.map(field => (
      <FormField key={field.id} {...field} />
    ))}
  </form>
);`,
      angular: `// Angular Dynamic Form Component
@Component({ selector: 'dynamic-form' })
export class DynamicFormComponent {
  @Input() fields: Field[];
  buildForm() { /* map fields to FormGroup */ }
}`,
    },
    architecture: {
      workflow: [
        "User sends natural language message",
        "Axolotl AI analyzes intent and extracts data",
        "JSON response generated with form structure",
        "Frontend renders dynamic form from JSON",
        "User fills and submits form",
        "PDF generator creates summary document",
        "Thank-you page displayed with Nexus theme",
      ],
    },
  };
};
