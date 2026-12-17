from django.db import models


class Tag(models.Model):
    """
    A free-form label on a post (for example "python"). A post can have many tags
    and a tag can be on many posts. Unlike a category, tags are optional.

    Fields:
        name: Unique.
        created_at / updated_at: Set automatically.

    Related names:
        posts: the posts with this tag.
    """

    name = models.CharField(max_length=50, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name
