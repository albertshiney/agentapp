export type IntegrationCategory =
  | "Email & Calendar"
  | "Docs & Storage"
  | "Tasks & Projects"
  | "Communication"
  | "Developer"
  | "CRM & Data"
  | "Content";

export type Integration = {
  slug: string;
  toolkit: string;
  name: string;
  blurb: string;
  category: IntegrationCategory;
  logo: string;
  accent: string;
};

// simpleicons.org serves brand SVGs in their official color.
// For brands whose default is near-black (would disappear on our dark UI),
// we force a light hex (FFFFFF) so they stay readable.
const icon = (slug: string, hex?: string) =>
  hex ? `https://cdn.simpleicons.org/${slug}/${hex}` : `https://cdn.simpleicons.org/${slug}`;

// Google's favicon service — universal fallback for brands Simple Icons has dropped (mostly Microsoft).
const favicon = (domain: string) => `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

export const INTEGRATIONS: Integration[] = [
  { slug: "gmail", toolkit: "GMAIL", name: "Gmail", blurb: "Triage, draft, and search your inbox.", category: "Email & Calendar", logo: icon("gmail"), accent: "#ea4335" },
  { slug: "google-calendar", toolkit: "GOOGLECALENDAR", name: "Google Calendar", blurb: "Plan your day and schedule meetings.", category: "Email & Calendar", logo: icon("googlecalendar"), accent: "#4285f4" },
  { slug: "outlook", toolkit: "OUTLOOK", name: "Outlook", blurb: "Read and send Microsoft mail.", category: "Email & Calendar", logo: favicon("outlook.live.com"), accent: "#0078d4" },
  { slug: "google-drive", toolkit: "GOOGLEDRIVE", name: "Google Drive", blurb: "Find and share documents.", category: "Docs & Storage", logo: icon("googledrive"), accent: "#1fa463" },
  { slug: "google-docs", toolkit: "GOOGLEDOCS", name: "Google Docs", blurb: "Draft and summarize docs.", category: "Docs & Storage", logo: icon("googledocs"), accent: "#4285f4" },
  { slug: "google-sheets", toolkit: "GOOGLESHEETS", name: "Google Sheets", blurb: "Update rows and pull analytics.", category: "Docs & Storage", logo: icon("googlesheets"), accent: "#0f9d58" },
  { slug: "dropbox", toolkit: "DROPBOX", name: "Dropbox", blurb: "Surface files when you need them.", category: "Docs & Storage", logo: icon("dropbox"), accent: "#0061ff" },
  { slug: "clickup", toolkit: "CLICKUP", name: "ClickUp", blurb: "Move tasks, set priorities, plan sprints.", category: "Tasks & Projects", logo: icon("clickup"), accent: "#7b68ee" },
  { slug: "notion", toolkit: "NOTION", name: "Notion", blurb: "Capture notes and update databases.", category: "Tasks & Projects", logo: icon("notion", "FFFFFF"), accent: "#ffffff" },
  { slug: "linear", toolkit: "LINEAR", name: "Linear", blurb: "Manage issues and cycles.", category: "Tasks & Projects", logo: icon("linear"), accent: "#5e6ad2" },
  { slug: "asana", toolkit: "ASANA", name: "Asana", blurb: "Track work across projects.", category: "Tasks & Projects", logo: icon("asana"), accent: "#f06a6a" },
  { slug: "trello", toolkit: "TRELLO", name: "Trello", blurb: "Move cards across your boards.", category: "Tasks & Projects", logo: icon("trello"), accent: "#0079bf" },
  { slug: "slack", toolkit: "SLACK", name: "Slack", blurb: "Read threads and send messages.", category: "Communication", logo: favicon("slack.com"), accent: "#611f69" },
  { slug: "discord", toolkit: "DISCORD", name: "Discord", blurb: "Post in servers and DMs.", category: "Communication", logo: icon("discord"), accent: "#5865f2" },
  { slug: "microsoft-teams", toolkit: "MICROSOFT_TEAMS", name: "Microsoft Teams", blurb: "Send messages and find threads.", category: "Communication", logo: favicon("teams.microsoft.com"), accent: "#5059c9" },
  { slug: "twitter", toolkit: "TWITTER", name: "X / Twitter", blurb: "Draft posts and read mentions.", category: "Communication", logo: icon("x", "FFFFFF"), accent: "#ffffff" },
  { slug: "github", toolkit: "GITHUB", name: "GitHub", blurb: "Open issues, review PRs.", category: "Developer", logo: icon("github", "FFFFFF"), accent: "#ffffff" },
  { slug: "hubspot", toolkit: "HUBSPOT", name: "HubSpot", blurb: "Update CRM contacts and deals.", category: "CRM & Data", logo: icon("hubspot"), accent: "#ff7a59" },
  { slug: "airtable", toolkit: "AIRTABLE", name: "Airtable", blurb: "Read and update bases.", category: "CRM & Data", logo: icon("airtable"), accent: "#ffbf00" },
  { slug: "youtube", toolkit: "YOUTUBE", name: "YouTube", blurb: "Check stats, manage uploads.", category: "Content", logo: icon("youtube"), accent: "#ff0000" },
];

export function getIntegration(slugOrToolkit: string): Integration | undefined {
  return INTEGRATIONS.find(
    (i) => i.slug === slugOrToolkit || i.toolkit === slugOrToolkit.toUpperCase(),
  );
}
