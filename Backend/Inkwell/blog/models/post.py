from django.conf import settings
from django.db import models
from django.utils import timezone

from ..richtext import clean_html, plain_text
from ..slugs import random_slug
from .category import Category
from .tag import Tag


class Post(models.Model):
    """
    A blog post: written by one author, in one category, optionally with tags and an image.

    A post is either a draft, visible only to its author, or published, visible to
    everyone. Only published posts appear in the feed, on the landing page and in
    public counts.

    Fields:
        slug: The title in URL form plus a random suffix ("my-title-k3x9f2"), so it is
            unique without any lookup. Made when the post is first saved and kept when
            the title changes. The site opens posts by id; the slug is for show.
        author: The writer. Deleting the user deletes their posts.
        title: The headline.
        content: The post, as HTML written in the rich-text editor. Cleaned on every
            save (blog/richtext.py), so only formatting from the allow-list survives.
        content_text: The same content as plain text, kept for search, excerpts and
            reading time. Made by save(); not editable.
        category: Required. Protected: it cannot be deleted while it has posts.
        tags: Optional.
        image: Optional cover picture.
        status: "draft" or "published" (see Status).
        published_at: When the post was first published. Empty for a draft that never
            was. Set by save() and kept if the post is unpublished and published again.
        views: How many times someone other than the author opened the published post.
            Not editable by hand.
        liked_by: Users who liked the post.
        saved_by: Users who saved it to read later.
        created_at / updated_at: Set automatically. created_at is when the draft was
            started; use published_at for the date shown to readers.

    Related names:
        comments: every comment on the post, replies included. Use
            comments.filter(parent__isnull=True) for the top-level ones.
        reports: reports made about the post.

    Ordering: newest published first, then newest created (so drafts sort by creation).
    """

    class Status(models.TextChoices):
        """Who can see the post."""

        DRAFT = "draft", "Draft"
        PUBLISHED = "published", "Published"

    slug = models.SlugField(max_length=120, unique=True, blank=True)
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="posts"
    )
    title = models.CharField(max_length=100)
    content = models.TextField()
    content_text = models.TextField(editable=False, blank=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="posts")
    tags = models.ManyToManyField(Tag, blank=True, related_name="posts")
    image = models.ImageField(null=True, blank=True, upload_to="post_images")
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PUBLISHED)
    published_at = models.DateTimeField(null=True, blank=True)
    views = models.PositiveIntegerField(default=0, editable=False)
    liked_by = models.ManyToManyField(
        settings.AUTH_USER_MODEL, blank=True, related_name="liked_posts"
    )
    saved_by = models.ManyToManyField(
        settings.AUTH_USER_MODEL, blank=True, related_name="saved_posts"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-published_at", "-created_at")
        indexes = [models.Index(fields=["status", "-published_at"])]

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        """Clean the content, stamp published_at on first publication, and give it a slug."""
        self.content = clean_html(self.content)
        self.content_text = plain_text(self.content)
        if self.status == self.Status.PUBLISHED and self.published_at is None:
            self.published_at = timezone.now()
        if not self.slug:
            self.slug = random_slug(self.title, "post")
        super().save(*args, **kwargs)

    def total_likes(self):
        """Number of likes. The API uses this for the post's like count."""
        return self.liked_by.count()
