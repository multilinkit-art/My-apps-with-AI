
export interface ShortenedLink {
  id: string;
  originalUrl: string;
  shortUrl: string;
  alias: string;
  summary: string;
  createdAt: number;
}

export interface SmartSuggestion {
  alias: string;
  description: string;
}

export interface GeminiAnalysisResponse {
  suggestions: SmartSuggestion[];
  summary: string;
}
