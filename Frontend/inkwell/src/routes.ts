/** Every URL in the app lives here, so renaming a page is a one-line change. */
export const routes = {
  home: "/",
  posts: "/posts",
  /** Write a new post. Must stay a separate path from "/posts/:id". */
  newPost: "/posts/new",
  /** One post, by id. */
  post: "/posts/:id",
  editPost: "/posts/:id/edit",
  categories: "/categories",
  /** Must stay a separate path from "/categories/:id/edit". */
  newCategory: "/categories/new",
  editCategory: "/categories/:id/edit",
  login: "/login",
  register: "/register",
  forgotPassword: "/forgot-password",
  /** The link in the reset email. Matches the URL the backend builds. */
  resetPassword: "/reset-password/:uid/:token",
} as const;

/** Query-string parameters understood by the posts page. */
export const params = {
  /** Category slug. */
  category: "category",
  /** "draft" shows the logged-in user's drafts. */
  status: "status",
  page: "page",
} as const;

/** Link to the posts page filtered by one category, by its slug. */
export function postsInCategory(slug: string): string {
  return `${routes.posts}?${params.category}=${encodeURIComponent(slug)}`;
}

/** Link to the logged-in user's drafts. */
export const myDrafts = `${routes.posts}?${params.status}=draft`;

/** Link to the editor for an existing post. */
export function editPostPath(id: number): string {
  return `/posts/${id}/edit`;
}

/** Link to the form that renames a category. */
export function editCategoryPath(id: number): string {
  return `/categories/${id}/edit`;
}

/** Link to a single post. */
export function postPath(id: number): string {
  return `/posts/${id}`;
}
