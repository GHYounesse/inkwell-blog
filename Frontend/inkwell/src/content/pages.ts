/** Copy for the posts feed and the login page. */

export const posts = {
  title: "Posts",
  allCategories: "All",
  loading: "Loading posts…",
  error: "Posts could not be loaded. Refresh the page to try again.",
  empty: "No posts yet.",
  emptyInCategory: (category: string) => `No posts in ${category} yet.`,
  newer: "Newer posts",
  older: "Older posts",
  pageOf: (page: number, total: number) => `Page ${page} of ${total}`,
} as const;

export const login = {
  title: "Log in",
  aside: {
    headline: "Pick up where you left off.",
    text: "Your posts, your likes and your reading list are waiting.",
  },
  username: "Username",
  password: "Password",
  submit: "Log in",
  submitting: "Logging in…",
  invalid: "That username and password don't match. Check them and try again.",
} as const;
