from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .serializers import RegisterSerializer
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.decorators import api_view, permission_classes
from .serializers import UserSerializer, ProfileSerializer, PasswordResetRequestSerializer, SetNewPasswordSerializer
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework import generics, permissions
from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.shortcuts import get_object_or_404

from blog.models import Notification, Post
from .models import Follow, Profile

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            {"message": "User created successfully"},
            status=status.HTTP_201_CREATED
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)




@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def profile(request):
    user = request.user
    profile = user.profile

    if request.method == 'GET':
        return Response({
            "user": UserSerializer(user).data,
            "profile": ProfileSerializer(profile).data
        })

    elif request.method == 'PUT':
        user_serializer = UserSerializer(user, data=request.data, partial=True)
        profile_serializer = ProfileSerializer(profile, data=request.data, partial=True)

        if user_serializer.is_valid() and profile_serializer.is_valid():
            user_serializer.save()
            profile_serializer.save()
            return Response({"message": "Profile updated successfully"})

        return Response({
            "user_errors": user_serializer.errors,
            "profile_errors": profile_serializer.errors
        }, status=400)


class ProfileDetailView(generics.RetrieveUpdateAPIView):
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        # each user only accesses their own profile
        return self.request.user.profile


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"message": "Password reset email sent if user exists."},
            status=status.HTTP_200_OK
        )


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, uid, token):
        data = request.data.copy()
        data["uid"] = uid
        data["token"] = token

        serializer = SetNewPasswordSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            {"message": "Password has been reset successfully."},
            status=status.HTTP_200_OK
        )

@api_view(['GET'])
@permission_classes([AllowAny])
def public_profile(request, username):
    """A writer's public page: bio, avatar and counts, and whether the viewer follows them."""
    user = get_object_or_404(get_user_model(), username=username)
    viewer = request.user
    return Response({
        "username": user.username,
        "bio": user.profile.bio,
        "image": request.build_absolute_uri(user.profile.image.url) if user.profile.image else None,
        "posts_count": Post.objects.filter(author=user, status=Post.Status.PUBLISHED).count(),
        "followers_count": user.followers.count(),
        "following_count": user.following.count(),
        "is_following": viewer.is_authenticated and user.followers.filter(follower=viewer).exists(),
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def toggle_follow(request, username):
    """Follow a writer, or stop following them if you already do."""
    target = get_object_or_404(get_user_model(), username=username)
    if target == request.user:
        return Response({"detail": "You cannot follow yourself."}, status=status.HTTP_400_BAD_REQUEST)

    existing = Follow.objects.filter(follower=request.user, following=target)
    if existing.exists():
        existing.delete()
        following = False
    else:
        try:
            Follow.objects.create(follower=request.user, following=target)
            Notification.objects.create(
                sender=request.user, receiver=target, notification_type="follow"
            )
        except IntegrityError:
            pass  # Followed in a parallel request: the result is the same.
        following = True

    return Response({"following": following, "followers_count": target.followers.count()})
