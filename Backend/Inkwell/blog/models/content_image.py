from django.conf import settings
from django.db import models

from ..richtext import IMAGE_PATH_PREFIX


class ContentImage(models.Model):
    """
    A picture uploaded from the post editor, to be placed inside a post's text.

    Posts only accept pictures from these uploads (see blog/richtext.py). Keeping a
    row per upload records who uploaded what, and lets unused pictures be found and
    cleaned up later.

    Fields:
        uploader: Who uploaded it. Deleting the user deletes their uploads.
        image: The file, stored under post_content/<year>/<month>/.
        created_at: Set automatically.
    """

    uploader = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="content_images"
    )
    image = models.ImageField(upload_to=f"{IMAGE_PATH_PREFIX}%Y/%m/")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)

    def __str__(self):
        return self.image.name
