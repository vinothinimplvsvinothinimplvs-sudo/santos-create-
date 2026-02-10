
export interface ImageState {
  originalUrl: string | null;
  editedUrl: string | null;
  base64: string | null;
  mimeType: string | null;
}

export interface EditHistoryItem {
  prompt: string;
  imageUrl: string;
  timestamp: number;
}
