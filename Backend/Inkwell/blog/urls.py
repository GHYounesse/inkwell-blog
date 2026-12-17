from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views.post import PostViewSet
from .views.category import CategoryViewSet
from .views.comment import CommentViewSet
from .views.notification import NotificationViewSet
from .views.report import ReportViewSet
from .views.landing import landing
from .views.upload import upload_image

router = DefaultRouter()
router.register(r'posts', PostViewSet, basename='post')
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'comments', CommentViewSet, basename='comment')
router.register(r'notifications', NotificationViewSet, basename='notifications')
router.register(r'reports', ReportViewSet, basename='report')


urlpatterns = [
    path('landing/', landing, name='landing'),
    path('uploads/', upload_image, name='upload-image'),
    path('', include(router.urls)),
]
