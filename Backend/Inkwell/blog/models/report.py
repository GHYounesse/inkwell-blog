from django.conf import settings
from django.db import models
from django.db.models import Q

from .comment import Comment
from .post import Post


class Report(models.Model):
    """
    A reader flagging a post or a comment for an admin to look at.

    Fields:
        reporter: Who made the report. Deleting the user deletes their reports.
        post / comment: What is reported. Exactly one is set.
        reason: Why (see Reason).
        details: Optional explanation, up to 500 characters.
        status: "open" until an admin marks it "resolved" (acted on) or "dismissed".
        created_at / updated_at: Set automatically.

    Ordering: newest first.
    """

    class Reason(models.TextChoices):
        """Why the content is being reported."""

        SPAM = "spam", "Spam"
        ABUSE = "abuse", "Harassment or hate"
        INAPPROPRIATE = "inappropriate", "Inappropriate content"
        OTHER = "other", "Something else"

    class Status(models.TextChoices):
        """Where an admin is with the report."""

        OPEN = "open", "Open"
        RESOLVED = "resolved", "Resolved"
        DISMISSED = "dismissed", "Dismissed"

    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reports_made"
    )
    # Exactly one of these is set.
    post = models.ForeignKey(
        Post, null=True, blank=True, on_delete=models.CASCADE, related_name="reports"
    )
    comment = models.ForeignKey(
        Comment, null=True, blank=True, on_delete=models.CASCADE, related_name="reports"
    )
    reason = models.CharField(max_length=20, choices=Reason.choices)
    details = models.CharField(max_length=500, blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.OPEN)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["status", "-created_at"])]
        constraints = [
            models.CheckConstraint(
                check=(Q(post__isnull=False) & Q(comment__isnull=True))
                | (Q(post__isnull=True) & Q(comment__isnull=False)),
                name="report_has_exactly_one_target",
            ),
            # One report per person per post or comment.
            models.UniqueConstraint(
                fields=["reporter", "post"],
                condition=Q(post__isnull=False),
                name="one_report_per_user_and_post",
            ),
            models.UniqueConstraint(
                fields=["reporter", "comment"],
                condition=Q(comment__isnull=False),
                name="one_report_per_user_and_comment",
            ),
        ]

    def __str__(self):
        target = self.post or self.comment
        return f"{self.get_reason_display()} report on {target}"
