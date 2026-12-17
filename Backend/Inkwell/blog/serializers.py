from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Category, Comment, ContentImage, Notification, Post, Report, Tag
from .richtext import MAX_CONTENT_LENGTH, clean_html, excerpt, has_content, reading_minutes

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username"]


class CategorySerializer(serializers.ModelSerializer):
    # Filled in by CategoryViewSet's queryset. Zero when the serializer is used on its own.
    post_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "post_count"]
        read_only_fields = ["slug"]

    def validate_name(self, value):
        name = " ".join(value.split())
        taken = Category.objects.filter(name__iexact=name)
        if self.instance:
            taken = taken.exclude(pk=self.instance.pk)
        if taken.exists():
            raise serializers.ValidationError("A category with this name already exists.")
        return name



class ReplySerializer(serializers.ModelSerializer):
    """A reply is a comment with a parent, shown under that comment."""

    author = UserSerializer(read_only=True)

    class Meta:
        model = Comment
        fields = ["id", "author", "text", "created_at"]




class CommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    replies = ReplySerializer(many=True, read_only=True)
    # Send the id of the comment being answered to write a reply.
    parent = serializers.PrimaryKeyRelatedField(
        queryset=Comment.objects.filter(parent__isnull=True),
        required=False,
        allow_null=True,
        write_only=True,
    )

    class Meta:
        model = Comment
        fields = ["id", "author", "text", "created_at", "replies", "parent"]


class PostSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    category = CategorySerializer(read_only=True)
    # Top-level comments only. Each one carries its own replies.
    comments = serializers.SerializerMethodField()
    tags = serializers.StringRelatedField(many=True, read_only=True)

    excerpt = serializers.SerializerMethodField()
    reading_minutes = serializers.SerializerMethodField()
    total_likes = serializers.SerializerMethodField()
    is_liked = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()

    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source='category',
        write_only=True
    )
    tag_ids = serializers.PrimaryKeyRelatedField(
        queryset=Tag.objects.all(),
        source="tags",
        many=True,
        write_only=True,
        required=False
    )

    class Meta:
        model = Post
        fields = [
            "id",
            "title",
            "content",
            "excerpt",
            "reading_minutes",
            "image",
            "author",
            "slug",
            "category",
            "category_id",
            "status",
            "published_at",
            "created_at",
            "updated_at",
            "views",
            "comments",
            "total_likes",
            "is_liked",
            "is_saved",
            "tags",
            "tag_ids",
        ]
        read_only_fields = ["slug", "published_at"]

    def validate_content(self, value):
        if len(value) > MAX_CONTENT_LENGTH:
            raise serializers.ValidationError("This post is too long.")
        # Check what will actually be saved: a post made only of removed markup is empty.
        if not has_content(clean_html(value)):
            raise serializers.ValidationError("Write something first.")
        return value

    def get_excerpt(self, obj):
        return excerpt(obj.content_text)

    def get_reading_minutes(self, obj):
        return reading_minutes(obj.content_text)

    def get_comments(self, obj):
        top_level = [c for c in obj.comments.all() if c.parent_id is None]
        return CommentSerializer(top_level, many=True, context=self.context).data

    def get_total_likes(self, obj):
        return obj.liked_by.count()

    def get_is_liked(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.liked_by.filter(id=request.user.id).exists()
        return False

    def get_is_saved(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.saved_by.filter(id=request.user.id).exists()
        return False


class NotificationSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)

    class Meta:
        model = Notification
        fields = [
            "id",
            "sender",
            "notification_type",
            "post",
            "comment",
            "is_read",
            "created_at",
        ]


class ReportSerializer(serializers.ModelSerializer):
    """What a reader sends to report a post or a comment."""

    reporter = UserSerializer(read_only=True)

    class Meta:
        model = Report
        fields = ["id", "reporter", "post", "comment", "reason", "details", "status", "created_at"]
        read_only_fields = ["status"]

    def validate(self, attrs):
        post, comment = attrs.get("post"), attrs.get("comment")
        if bool(post) == bool(comment):
            raise serializers.ValidationError("Report either a post or a comment, not both.")

        user = self.context["request"].user
        target = post or comment
        if target.author_id == user.id:
            raise serializers.ValidationError("You cannot report your own content.")
        if post and post.status != Post.Status.PUBLISHED:
            raise serializers.ValidationError({"post": "This post does not exist."})

        already = Report.objects.filter(reporter=user, post=post, comment=comment).exists()
        if already:
            raise serializers.ValidationError("You have already reported this.")
        return attrs


class ReportReviewSerializer(serializers.ModelSerializer):
    """What an admin sends to close a report."""

    class Meta:
        model = Report
        fields = ["id", "status"]


ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG", "GIF", "WEBP"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024


class ContentImageSerializer(serializers.ModelSerializer):
    """A picture uploaded from the post editor. Answers with the URL to put in the post."""

    url = serializers.SerializerMethodField()

    class Meta:
        model = ContentImage
        fields = ["id", "image", "url"]
        extra_kwargs = {"image": {"write_only": True}}

    def validate_image(self, value):
        if value.size > MAX_IMAGE_BYTES:
            raise serializers.ValidationError("The picture must be smaller than 5 MB.")
        # DRF has already opened the file with Pillow (so SVG and other non-pictures fail).
        if value.image.format not in ALLOWED_IMAGE_FORMATS:
            raise serializers.ValidationError("Use a JPEG, PNG, GIF or WebP picture.")
        return value

    def get_url(self, obj):
        return self.context["request"].build_absolute_uri(obj.image.url)
