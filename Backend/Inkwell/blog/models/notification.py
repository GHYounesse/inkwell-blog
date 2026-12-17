from django.conf import settings
from django.db import models

from .comment import Comment
from .post import Post


class Notification(models.Model):
    """
    Something that happened that `receiver` may want to know about, caused by `sender`.

    Created when someone likes or comments on a post, replies to a comment,
    or follows a user. It is only created when sender and receiver are different people.

    Fields:
        sender: Who did it.
        receiver: Who is told. Notifications are only visible to their receiver.
        notification_type: "like", "comment", "reply" or "follow".
        post: The post concerned. Empty for a follow.
        comment: The comment or reply concerned. Empty for a like or a follow.
        is_read: False until the receiver marks it read.
        created_at: Set automatically.

    Related names:
        user.notifications: received. user.sent_notifications: caused.
    """

    NOTIFICATION_TYPES = (
        ("like", "Like"),
        ("comment", "Comment"),
        ("reply", "Reply"),
        ("follow", "Follow"),
    )

    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="sent_notifications")
    receiver = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="notifications")

    notification_type = models.CharField(max_length=20, choices=NOTIFICATION_TYPES)

    post = models.ForeignKey(Post, on_delete=models.CASCADE, null=True, blank=True)
    comment = models.ForeignKey(Comment, on_delete=models.CASCADE, null=True, blank=True)

    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.sender} → {self.receiver} ({self.notification_type})"
