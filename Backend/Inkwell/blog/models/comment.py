from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models

from .post import Post


class Comment(models.Model):
    """
    A comment on a post, or a reply to another comment.

    Replies are comments too: they have a `parent`. They go one level deep, so a
    reply cannot itself be replied to.

    Fields:
        post: The post commented on. A reply is on the same post as its parent.
        parent: The comment this one answers, or empty for a top-level comment.
        author: The commenter. Deleting the user deletes their comments.
        text: The comment.
        is_approved: Whether the comment is shown. Always true for now: nothing
            hides unapproved comments yet.
        created_at / updated_at: Set automatically.

    Related names:
        replies: the replies to this comment.
        reports: reports made about it.

    Ordering: oldest first, so a conversation reads in order.
    """

    post = models.ForeignKey(Post, related_name="comments", on_delete=models.CASCADE)
    parent = models.ForeignKey(
        "self", null=True, blank=True, related_name="replies", on_delete=models.CASCADE
    )
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    text = models.TextField()
    is_approved = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("created_at",)

    def __str__(self):
        return f"{self.author} on {self.post}"

    @property
    def is_reply(self):
        """True when this comment answers another one."""
        return self.parent_id is not None

    def clean(self):
        """The rules for a reply. Called by full_clean() and by the admin, not by save()."""
        if self.parent_id:
            if self.parent_id == self.pk:
                raise ValidationError({"parent": "A comment cannot reply to itself."})
            if self.parent.parent_id:
                raise ValidationError({"parent": "Replies cannot be replied to."})
            if self.parent.post_id != self.post_id:
                raise ValidationError({"parent": "A reply must be on the same post as its comment."})
