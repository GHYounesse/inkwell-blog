export interface User {
  id: number;
  username: string;
}

export interface Category {
  id: number;
  name: string;
  /** Used in URLs, such as /posts?category=travel. */
  slug: string;
  description: string;
}

/** A category with the number of posts in it, as the category list returns it. */
export interface CategoryWithCount extends Category {
  post_count: number;
}

export type PostStatus = "draft" | "published";

export interface Post {
  id: number;
  slug: string;
  title: string;
  /** The post as HTML, already cleaned by the server. */
  content: string;
  /** Plain-text preview. */
  excerpt: string;
  reading_minutes: number;
  image?: string | null;
  author: User;
  category?: Category;
  status: PostStatus;
  /** Null for a draft that was never published. */
  published_at: string | null;
  created_at: string;
  updated_at: string;
  views: number;
  total_likes: number;
  comments?: unknown[];
  tags?: string[];
  is_liked: boolean;
  is_saved: boolean;
}

/** What the category form sends. */
export interface CategoryInput {
  name: string;
  description: string;
}

/** What the editor sends when creating or changing a post. */
export interface PostInput {
  title: string;
  content: string;
  categoryId: number;
  status: PostStatus;
  /** A newly chosen image. Leave out to keep the current one. */
  image?: File | null;
}

/** Paginated list response from DRF. */
export interface Page<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

/* ---------- GET /api/blog/landing/ ---------- */

export interface LandingPost {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  image: string | null;
  author: User;
  category: string;
  category_slug: string;
  published_at: string;
  total_likes: number;
  comments_count: number;
}

export type LandingCategory = CategoryWithCount;

export interface LandingData {
  trending: LandingPost[];
  categories: LandingCategory[];
  stats: { posts: number; authors: number; comments: number };
}
