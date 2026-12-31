export type ClientReference = {
  id: string;
  client: string;
  summary: string;
  quote?: string;
  author?: string;
  role?: string;
  url?: string;
  logo?: string;
};

// Add only real client references and information you have permission to publish.
// Keep the website copy in English. An empty list hides the public section and its footer link.
export const clientReferences: ClientReference[] = [];
