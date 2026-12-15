/** Every URL in the app lives here, so renaming a page is a one-line change. */
export const routes = {
  home: "/",
  posts: "/posts",
  /** One post, by id. */
  post: "/posts/:id",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  /** The link in the reset email. Matches the URL the backend builds. */
  resetPassword: "/reset-password/:uid/:token",
} as const;

/** Query-string parameters understood by the posts page. */
export const params = {
  category: "category",
  page: "page",
} as const;

/** Link to the posts page filtered by one category. */
export function postsInCategory(name: string): string {
  return `${routes.posts}?${params.category}=${encodeURIComponent(name)}`;
}

/** Link to a single post. */
export function postPath(id: number): string {
  return `/posts/${id}`;
}
