from django.contrib.auth.models import User
from django.db.models import Count
from rest_framework import permissions, serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from ..models.categorie import Categorie
from ..models.comment import Comment
from ..models.post import Post
from ..serializers import UserSerializer

TRENDING_LIMIT = 3
EXCERPT_LENGTH = 220


class LandingPostSerializer(serializers.ModelSerializer):
    """Lightweight post card for the landing page (no nested comments)."""

    author = UserSerializer(read_only=True)
    category = serializers.CharField(source="categorie.categorie_name", read_only=True)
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
            "date_posted",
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
        Post.objects.select_related("author", "categorie")
        .annotate(
            total_likes=Count("liked", distinct=True),
            comments_count=Count("comments", distinct=True),
        )
        .order_by("-total_likes", "-date_posted")[:TRENDING_LIMIT]
    )

    categories = Categorie.objects.annotate(post_count=Count("post")).order_by(
        "-post_count", "categorie_name"
    )

    return Response(
        {
            "trending": LandingPostSerializer(
                trending, many=True, context={"request": request}
            ).data,
            "categories": [
                {
                    "id": c.id,
                    "categorie_name": c.categorie_name,
                    "post_count": c.post_count,
                }
                for c in categories
            ],
            "stats": {
                "posts": Post.objects.count(),
                "authors": User.objects.filter(posts__isnull=False).distinct().count(),
                "comments": Comment.objects.count(),
            },
        }
    )
