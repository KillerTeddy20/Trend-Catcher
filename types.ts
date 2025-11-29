export enum Role {
  USER = 'user',
  MODEL = 'model',
}

export enum Mode {
  FAST_SEARCH = 'fast_search', // gemini-2.5-flash with Search + Maps
  DEEP_THINK = 'deep_think',   // gemini-3-pro-preview with Thinking
  MEDIA_ANALYSIS = 'media',    // gemini-3-pro-preview for Images/Video
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    placeAnswerSources?: {
      reviewSnippets?: {
        content: string;
      }[];
    }[];
  };
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  image?: string; // base64
  video?: string; // base64 (first frame or indicator)
  groundingChunks?: GroundingChunk[];
  isLoading?: boolean;
}

export interface LocationData {
  latitude: number;
  longitude: number;
}
