from django.contrib import admin

from .models import Category, Comment, Post, Reply, Tag


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ("title", "author", "category", "status", "published_at", "views")
    search_fields = ("title", "content")
    list_filter = ("status", "category", "created_at")
    readonly_fields = ("views", "created_at", "updated_at")
    prepopulated_fields = {"slug": ("title",)}


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ("author", "post", "created_at", "is_approved")
    search_fields = ("text",)
    list_filter = ("is_approved",)


@admin.register(Reply)
class ReplyAdmin(admin.ModelAdmin):
    list_display = ("author", "comment", "created_at", "is_approved")
    list_filter = ("is_approved",)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "description")
    search_fields = ("name",)


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ("name",)
    search_fields = ("name",)
