from django.urls import path
from .views import (
    PasswordResetRequestView,
    PasswordResetConfirmView,
    register,
    ProfileDetailView,
    public_profile,
    toggle_follow,
)
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import ProfileDetailView
urlpatterns = [
    path('token/', TokenObtainPairView.as_view()),
    path('token/refresh/', TokenRefreshView.as_view()),
    
    path('register/',register),
    #path('profile/', profile),
     path('profile/', ProfileDetailView.as_view(), name='profile'),

    
    path("profiles/<str:username>/", public_profile),
    path("profiles/<str:username>/follow/", toggle_follow),

    path("password-reset/", PasswordResetRequestView.as_view()),
    path("password-reset-confirm/<uid>/<token>/", PasswordResetConfirmView.as_view()),
]
