from django.db import models

from ..slugs import unique_slug


class Category(models.Model):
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
        if not self.slug:
            self.slug = unique_slug(Category, self.name, "category")
        super().save(*args, **kwargs)
