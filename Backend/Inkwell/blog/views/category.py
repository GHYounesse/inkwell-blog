from django.db.models import Count, Q
from rest_framework import permissions, status, viewsets
from rest_framework.response import Response

from ..models import Category, Post
from ..permissions import IsAdminOrReadOnly
from ..serializers import CategorySerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.annotate(
        post_count=Count("posts", filter=Q(posts__status=Post.Status.PUBLISHED))
    ).order_by("name")
    serializer_class = CategorySerializer
    pagination_class = None
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly,
        IsAdminOrReadOnly
    ]

    def destroy(self, request, *args, **kwargs):
        category = self.get_object()
        if category.posts.exists():
            return Response(
                {"detail": "This category still has posts. Move or delete them first."},
                status=status.HTTP_409_CONFLICT,
            )
        return super().destroy(request, *args, **kwargs)
