from rest_framework import viewsets, permissions
from ..models.comment import Comment
from ..serializers import CommentSerializer
from ..permissions import IsAuthorOrReadOnly,IsAuthorOrModeratorOrAdmin


class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly,
        IsAuthorOrModeratorOrAdmin
    ]

    def get_queryset(self):
        qs = Comment.objects.select_related("author").prefetch_related("replies__author")
        # The list shows comments with their replies nested, so leave replies out of it.
        if self.action == "list":
            qs = qs.filter(parent__isnull=True)
        return qs

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)
