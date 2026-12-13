export interface Post {
  id: string;
  title: string;
  publishDate: string | null;
  publishTime?: string;
  platform: string;
  status: string;
  content?: string;
  notes?: string;
  source: string;
}

export interface PostsResponse {
  posts: Post[];
  mode: "demo" | "google-sheets";
  source: string;
  readOnly: boolean;
}
