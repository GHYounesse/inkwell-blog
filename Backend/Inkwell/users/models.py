from django.conf import settings
from django.db import models
from PIL import Image


class Profile(models.Model):
    """
    Extra information about a user. Created automatically with the user (see signals.py).

    Fields:
        user: The account. One profile per user.
        image: Avatar. Defaults to default.jpg and is shrunk to fit 300x300 on save.
        bio: A short line about the writer, up to 300 characters.
        created_at / updated_at: Set automatically.
    """

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    image = models.ImageField(default='default.jpg', upload_to='profile_pics')
    bio = models.CharField(max_length=300, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.user.username} Profile'

    def save(self, *args, **kwargs):
        """Save, then shrink the avatar if it is larger than 300x300."""
        super().save(*args, **kwargs)

        if self.image and hasattr(self.image, "path"):
            try:
                img = Image.open(self.image.path)
            except FileNotFoundError:
                # e.g. the default avatar is not in MEDIA_ROOT yet (media/ is not in git)
                return

            if img.height > 300 or img.width > 300:
                img.thumbnail((300, 300))
                img.save(self.image.path)


class Follow(models.Model):
    """
    `follower` follows `following`: the first user reads the second one's posts.

    The database prevents following the same person twice and following yourself.
    Deleting either user deletes the follow.

    Fields:
        follower: The one who follows.
        following: The one being followed.
        created_at: Set automatically.

    Related names, on the user:
        following: the Follow rows for the people this user follows.
        followers: the Follow rows for the people who follow this user.
    """

    follower = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="following"
    )
    following = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="followers"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)
        constraints = [
            models.UniqueConstraint(fields=["follower", "following"], name="unique_follow"),
            models.CheckConstraint(
                check=~models.Q(follower=models.F("following")), name="cannot_follow_yourself"
            ),
        ]

    def __str__(self):
        return f"{self.follower} follows {self.following}"
