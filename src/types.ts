export type Language = "English" | "Malayalam" | "Hindi" | "Tamil";

export type SecurityLevel = "Safe" | "Concerned" | "High Risk" | "Emergency";

export interface LogEntry {
  id: string;
  time: string;
  type: "status" | "audio" | "danger" | "action" | "system";
  message: string;
}

export interface FirstAidGuide {
  urgency: "Low" | "Moderate" | "High";
  guide: string[];
  vocalReadout: string;
  emergencyRecommended: boolean;
}

export interface QuickContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  status: "Online" | "Offline" | "In Call";
}

export interface DatabaseCollection {
  name: string;
  description: string;
  fields: {
    name: string;
    type: string;
    description: string;
    required: boolean;
  }[];
}

export interface FolderNode {
  name: string;
  type: "folder" | "file";
  explanation?: string;
  children?: FolderNode[];
}
