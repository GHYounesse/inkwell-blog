export interface User {
  id: number;
  username: string;
}

export interface Category {
  id: number;
  categorie_name: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  image?: string | null;
  author: User;
  categorie?: Category;
  date_posted?: string;
  total_likes: number;
  comments?: unknown[];
  tags?: string[];
  is_liked: boolean;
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
  date_posted: string;
  total_likes: number;
  comments_count: number;
}

export interface LandingCategory extends Category {
  post_count: number;
}

export interface LandingData {
  trending: LandingPost[];
  categories: LandingCategory[];
  stats: { posts: number; authors: number; comments: number };
}
