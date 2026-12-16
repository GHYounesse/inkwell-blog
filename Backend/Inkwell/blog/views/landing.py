from django.contrib.auth.models import User
from django.db.models import Count, Q
from rest_framework import permissions, serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from ..models import Category, Comment, Post
from ..serializers import UserSerializer

TRENDING_LIMIT = 3
EXCERPT_LENGTH = 220


class LandingPostSerializer(serializers.ModelSerializer):
    """Lightweight post card for the landing page (no nested comments)."""

    author = UserSerializer(read_only=True)
    category = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    excerpt = serializers.SerializerMethodField()
    total_likes = serializers.IntegerField(read_only=True)
    comments_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Post
        fields = [
            "id",
            "slug",
            "title",
            "excerpt",
            "image",
            "author",
            "category",
            "category_slug",
            "published_at",
            "total_likes",
            "comments_count",
        ]

    def get_excerpt(self, obj):
        text = " ".join(obj.content.split())
        if len(text) <= EXCERPT_LENGTH:
            return text
        return text[:EXCERPT_LENGTH].rsplit(" ", 1)[0] + "…"


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def landing(request):
    """Public data for the landing page: trending posts, categories and site counts."""
    trending = (
        Post.objects.filter(status=Post.Status.PUBLISHED)
        .select_related("author", "category")
        .annotate(
            total_likes=Count("liked_by", distinct=True),
            comments_count=Count("comments", distinct=True),
        )
        .order_by("-total_likes", "-published_at")[:TRENDING_LIMIT]
    )

    categories = Category.objects.annotate(
        post_count=Count("posts", filter=Q(posts__status=Post.Status.PUBLISHED))
    ).order_by("-post_count", "name")

    return Response(
        {
            "trending": LandingPostSerializer(
                trending, many=True, context={"request": request}
            ).data,
            "categories": [
                {
                    "id": c.id,
                    "name": c.name,
                    "slug": c.slug,
                    "post_count": c.post_count,
                }
                for c in categories
            ],
            "stats": {
                "posts": Post.objects.filter(status=Post.Status.PUBLISHED).count(),
                "authors": User.objects.filter(posts__status=Post.Status.PUBLISHED).distinct().count(),
                "comments": Comment.objects.count(),
            },
        }
    )
