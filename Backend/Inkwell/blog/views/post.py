from django.db.models import F, Q
from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from django.shortcuts import get_object_or_404

from ..models import Notification, Post
from ..serializers import PostSerializer, CommentSerializer
from ..permissions import IsAuthorOrReadOnly


class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.all()
    ordering_fields = ["published_at", "created_at", "title"]
    ordering = ["-published_at", "-created_at"]
    serializer_class = PostSerializer
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly,
        IsAuthorOrReadOnly
    ]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    def get_queryset(self):
        qs = Post.objects.select_related("author", "category") \
                        .prefetch_related("comments", "liked_by", "saved_by")
        user = self.request.user
        visible = Q(status=Post.Status.PUBLISHED)
        if user.is_authenticated:
            visible |= Q(author=user)
        qs = qs.filter(visible)

        if self.action == "list":
            if self.request.query_params.get("status") == Post.Status.DRAFT:
                # "My drafts"
                qs = qs.filter(status=Post.Status.DRAFT, author=user) if user.is_authenticated else qs.none()
            else:
                qs = qs.filter(status=Post.Status.PUBLISHED)

        # "Following": only posts by people the user follows.
        if self.request.query_params.get("following") == "1":
            if user.is_authenticated:
                qs = qs.filter(author__in=user.following.values("following"))
            else:
                qs = qs.none()

        q = self.request.query_params.get("q")
        category = self.request.query_params.get("category")
        author = self.request.query_params.get("author")

        if q:
            qs = qs.filter(
                Q(title__icontains=q) |
                Q(content_text__icontains=q)
            )

        if category:
            qs = qs.filter(category__slug=category)

        if author:
            qs = qs.filter(author__username__icontains=author)

        return qs

    def retrieve(self, request, *args, **kwargs):
        post = self.get_object()
        if post.status == Post.Status.PUBLISHED and post.author_id != request.user.id:
            Post.objects.filter(pk=post.pk).update(views=F("views") + 1)
            post.views += 1
        return Response(self.get_serializer(post).data)

    # 🔥 LIKE TOGGLE
    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def like(self, request, pk=None):
        post = self.get_object()
        liked = post.liked_by.filter(id=request.user.id).exists()
        if liked:
            post.liked_by.remove(request.user)
            return Response({"liked": False})

        post.liked_by.add(request.user)
        if post.author != request.user:
            Notification.objects.create(
                sender=request.user,
                receiver=post.author,
                notification_type="like",
                post=post
            )
        return Response({"liked": True})

    # 🔥 BOOKMARK TOGGLE (read later)
    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def bookmark(self, request, pk=None):
        post = self.get_object()

        if post.saved_by.filter(id=request.user.id).exists():
            post.saved_by.remove(request.user)
            return Response({"saved": False})

        post.saved_by.add(request.user)
        return Response({"saved": True})

    # 🔥 CREATE COMMENT INSIDE POST (send "parent" to reply to a comment)
    @action(detail=True, methods=["post"], permission_classes=[permissions.IsAuthenticated])
    def comment(self, request, pk=None):
        post = self.get_object()
        serializer = CommentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        parent = serializer.validated_data.pop("parent", None)
        if parent and parent.post_id != post.id:
            raise ValidationError({"parent": "That comment is on another post."})

        comment = serializer.save(author=request.user, post=post, parent=parent)

        # A reply notifies the person answered. A new comment notifies the post's author.
        receiver = parent.author if parent else post.author
        if receiver != request.user:
            Notification.objects.create(
                sender=request.user,
                receiver=receiver,
                notification_type="reply" if parent else "comment",
                post=post,
                comment=comment
            )
        return Response(serializer.data)

    @action(detail=True, methods=["get"])
    def comments(self, request, pk=None):
        post = self.get_object()
        comments = post.comments.filter(parent__isnull=True).select_related("author").prefetch_related("replies__author")
        serializer = CommentSerializer(comments, many=True, context={"request": request})
        return Response(serializer.data)