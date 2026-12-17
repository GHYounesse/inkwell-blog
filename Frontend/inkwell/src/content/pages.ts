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
  drafts: "Your drafts",
  emptyDrafts: "You have no drafts. Save a post as a draft while you are still writing it.",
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
  draftBadge: "Draft",
  draftNotice: "This is a draft. Only you can see it.",
} as const;

export const editor = {
  newTitle: "Write a post",
  editTitle: "Edit your post",
  title: "Title",
  category: "Category",
  categoryPlaceholder: "Choose a category",
  noCategories: "There are no categories yet. An admin has to add one before posts can be written.",
  image: "Image",
  imageHint: "Optional. A wide picture works best.",
  content: "Post",
  contentHint: "Format the text with the toolbar. Paste or drop a picture to add it.",
  publish: "Publish post",
  publishing: "Publishing\u2026",
  saveDraft: "Save draft",
  savingDraft: "Saving\u2026",
  save: "Save changes",
  saving: "Saving\u2026",
  cancel: "Cancel",
  forbidden: "Only the author can change this post.",
} as const;

export const richText = {
  toolbar: "Text formatting",
  placeholder: "Start writing\u2026",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strike: "Strikethrough",
  heading2: "Heading",
  heading3: "Subheading",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  quote: "Quote",
  code: "Code",
  divider: "Divider",
  link: "Link",
  image: "Add a picture",
  textColor: "Text colour",
  highlight: "Highlight",
  colorNone: "No colour",
  alignLeft: "Align left",
  alignCenter: "Align centre",
  alignRight: "Align right",
  alignJustify: "Justify",
  linkAddress: "Link address",
  linkApply: "Apply",
  linkRemove: "Remove link",
  altText: "Describe this picture",
  altApply: "Save description",
  uploading: "Uploading picture\u2026",
  uploadFailed: "The picture could not be uploaded. Use a JPEG, PNG, GIF or WebP file under 5 MB.",
  colorNames: {
    red: "Red",
    orange: "Orange",
    green: "Green",
    blue: "Blue",
    purple: "Purple",
    gray: "Gray",
    yellow: "Yellow",
    pink: "Pink",
  },
} as const;

export const postActions = {
  edit: "Edit post",
  delete: "Delete post",
  confirm: "Delete this post? This can't be undone.",
  confirmYes: "Delete",
  confirmNo: "Keep post",
  deleting: "Deleting\u2026",
  failed: "The post could not be deleted. Try again.",
} as const;

export const categoriesPage = {
  title: "Categories",
  intro: "Every post belongs to one category.",
  loading: "Loading categories\u2026",
  error: "Categories could not be loaded. Refresh the page to try again.",
  empty: "No categories yet.",
  emptyAdmin: "No categories yet. Add the first one so people can start writing.",
  add: "Add category",
  rename: "Rename",
  delete: "Delete",
  confirm: (name: string) => `Delete \u201c${name}\u201d? This can't be undone.`,
  confirmYes: "Delete",
  confirmNo: "Keep it",
  deleting: "Deleting\u2026",
  deleteFailed: "The category could not be deleted. Try again.",
} as const;

export const categoryEditor = {
  newTitle: "Add a category",
  editTitle: "Rename category",
  name: "Name",
  description: "Description",
  descriptionHint: "Optional. One line shown on the categories page.",
  nameHint: "Short and general, like \u201cTravel\u201d or \u201cFood\u201d.",
  create: "Add category",
  creating: "Adding\u2026",
  save: "Save changes",
  saving: "Saving\u2026",
  cancel: "Cancel",
  loading: "Loading category\u2026",
  notFound: "That category isn't here. It may have been deleted.",
  error: "The category could not be loaded. Refresh the page to try again.",
  forbidden: "Only admins can manage categories.",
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
