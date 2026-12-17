from django.db import models

from ..slugs import save_with_unique_slug

class Category(models.Model):
    """
    A topic that every post belongs to.

    Only admins create, rename or delete categories. 
    A category that still has posts cannot be deleted,drafts included.

    Fields:
        name: Shown to readers. Unique, and compared ignoring case by the API.
        slug: Used in URLs (/posts?category=travel). Made from the name when the
            category is created.
        description: One optional line shown on the categories page.
        created_at / updated_at: Set automatically.

    Related names:
        posts: the posts in this category.
    """

    name = models.CharField(
        max_length=100,
        unique=True,
        error_messages={"unique": "A category with this name already exists."},
    )
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    description = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("name",)
        verbose_name_plural = "categories"

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        save_with_unique_slug(
            self, self.name, "category", lambda: super(Category, self).save(*args, **kwargs)
        )
