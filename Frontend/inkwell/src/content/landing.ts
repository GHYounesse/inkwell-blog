/** All copy on the landing page. Edit the wording here, not inside components. */

export const landing = {
  hero: {
    headline: ["Write.", "Read.", "Be Inspired."],
    intro:
      "A home for writers and the people who read them. Publish a post, follow a topic, join the conversation.",
    primaryCta: "Read the latest posts",
    secondaryCta: "Log in to write",
    /** Shown on the manuscript page when there is no post to feature. */
    emptyPage: {
      title: "Your first post could be here",
      text: "Every post on Inkwell starts as a blank page. Log in, pick a category and write something worth reading.",
      margin: "Draft",
    },
    errorText: "The latest posts could not be loaded right now. Check back in a moment.",
    moreFrom: "More from",
    pager: {
      label: "Featured posts",
      previous: "Previous",
      next: "Next",
      position: (current: number, total: number) => `${current} of ${total}`,
    },
  },

  trending: {
    title: "Trending",
    intro: "The posts readers like the most, ranked by likes.",
    browseAll: "Browse all posts",
    empty: "Nothing is trending yet. Like a post and it will show up here.",
    error: "Trending posts could not be loaded. Refresh the page to try again.",
  },

  topics: {
    title: "Browse by topic",
  },

  actions: {
    title: "What you can do here",
    /** A plain list of verbs, not a sequence, so no numbering. */
    items: [
      {
        term: "Write",
        text: "Publish posts with an image and a category, and edit or remove them whenever you like.",
      },
      { term: "Like and save", text: "Like what you enjoy and save posts to read later." },
      {
        term: "Comment and reply",
        text: "Join the conversation under any post and answer other readers.",
      },
      {
        term: "See what's trending",
        text: "Find the posts the community likes the most right now.",
      },
      { term: "Browse by category", text: "Go straight to the topics you care about." },
      {
        term: "Search",
        text: "Look through titles and posts, or find everything by one author.",
      },
    ],
  },

  closing: {
    title: "Got something worth saying?",
    text: "Log in, pick a category and publish your first post.",
    cta: "Log in to start writing",
  },
} as const;
