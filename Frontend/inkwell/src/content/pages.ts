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

/** Used on every auth page. */
export const auth = {
  genericError: "Something went wrong. Check your connection and try again.",
  showPassword: "Show",
  hidePassword: "Hide",
} as const;

export const postPage = {
  back: "All posts",
  loading: "Loading post…",
  notFoundTitle: "That post isn't here",
  notFound: "It may have been removed, or the link may be wrong.",
  error: "The post could not be loaded. Refresh the page to try again.",
  readingTime: (minutes: number) => `${minutes} min read`,
  moreIn: "More in",
} as const;

export const login = {
  title: "Log in",
  aside: {
    headline: "Pick up where you left off.",
    text: "Your posts, your likes and your reading list are waiting.",
  },
  username: "Username",
  password: "Password",
  forgot: "Forgot your password?",
  submit: "Log in",
  submitting: "Logging in…",
  invalid: "That username and password don't match. Check them and try again.",
  noAccount: "New to Inkwell?",
  createAccount: "Create an account",
} as const;

export const register = {
  title: "Create your account",
  aside: {
    headline: "Start writing today.",
    text: "Publish posts, follow topics and join the conversation. It takes a minute.",
  },
  username: "Username",
  email: "Email",
  password: "Password",
  passwordHint: "At least 8 characters. Avoid common passwords and ones made only of numbers.",
  submit: "Create account",
  submitting: "Creating account…",
  hasAccount: "Already have an account?",
  logIn: "Log in",
} as const;

export const forgotPassword = {
  title: "Reset your password",
  aside: {
    headline: "Locked out? It happens.",
    text: "Enter the email you signed up with and we'll send you a link to choose a new password.",
  },
  email: "Email",
  submit: "Send reset link",
  submitting: "Sending…",
  sentTitle: "Check your email",
  sentAside: {
    headline: "Link on its way.",
    text: "Open it on this device or any other. It works for a limited time and only once.",
  },
  sent: (email: string) =>
    `If an account uses ${email}, a link to reset the password is on its way. It can take a few minutes to arrive.`,
  back: "Back to log in",
} as const;

export const resetPassword = {
  title: "Choose a new password",
  aside: {
    headline: "Almost there.",
    text: "Pick a password you haven't used on Inkwell before.",
  },
  password: "New password",
  confirm: "Confirm new password",
  mismatch: "The two passwords don't match.",
  submit: "Save new password",
  submitting: "Saving…",
  doneTitle: "Password changed",
  done: "You can now log in with your new password.",
  logIn: "Log in",
  expired: "This link has expired or was already used.",
  requestNew: "Request a new link",
} as const;
