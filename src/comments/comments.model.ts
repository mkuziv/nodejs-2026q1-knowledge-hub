export interface Comment {
  id: string;
  articleId: string;
  content: string;
  authorId: string | null;
  createdAt: number;
  updatedAt: number;
}
