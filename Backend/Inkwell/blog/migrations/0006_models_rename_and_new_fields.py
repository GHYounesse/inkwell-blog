import django.utils.timezone
from django.conf import settings
from django.db import migrations, models
from django.utils.text import slugify


def fill_published_at(apps, schema_editor):
    """Every existing post was visible, so treat it as published when it was written."""
    Post = apps.get_model("blog", "Post")
    Post.objects.update(published_at=models.F("created_at"))


def fill_category_slugs(apps, schema_editor):
    Category = apps.get_model("blog", "Category")
    taken = set()
    for category in Category.objects.order_by("id"):
        base = slugify(category.name) or "category"
        slug, number = base, 2
        while slug in taken:
            slug = f"{base}-{number}"
            number += 1
        taken.add(slug)
        Category.objects.filter(pk=category.pk).update(slug=slug)


class Migration(migrations.Migration):

    dependencies = [
        ("blog", "0005_category_unique_protect_indexes"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        # Names first, with the fields left as they were, so no data is touched.
        migrations.RenameModel("Categorie", "Category"),
        migrations.RenameModel("Replie", "Reply"),
        migrations.RenameField("Category", "categorie_name", "name"),
        migrations.RenameField("Post", "categorie", "category"),
        migrations.RenameField("Post", "liked", "liked_by"),
        migrations.RenameField("Post", "read_later", "saved_by"),
        migrations.RenameField("Post", "date_posted", "created_at"),
        migrations.RenameField("Comment", "created_date", "created_at"),
        migrations.RenameField("Comment", "approved_comment", "is_approved"),
        migrations.RenameField("Reply", "date_added", "created_at"),
        migrations.RenameField("Reply", "approved_replie", "is_approved"),
        migrations.AlterField(
            "Post",
            "liked_by",
            models.ManyToManyField(blank=True, related_name="liked_posts", to=settings.AUTH_USER_MODEL),
        ),
        migrations.AlterField(
            "Post",
            "saved_by",
            models.ManyToManyField(blank=True, related_name="saved_posts", to=settings.AUTH_USER_MODEL),
        ),
        migrations.AlterField(
            "Post",
            "category",
            models.ForeignKey(
                on_delete=models.deletion.PROTECT, related_name="posts", to="blog.category"
            ),
        ),
        # Timestamps.
        migrations.AlterField("Post", "created_at", models.DateTimeField(auto_now_add=True)),
        migrations.AlterField("Comment", "created_at", models.DateTimeField(auto_now_add=True)),
        migrations.AlterField("Reply", "created_at", models.DateTimeField(auto_now_add=True)),
        *[
            migrations.AddField(
                model,
                "updated_at",
                models.DateTimeField(auto_now=True, default=django.utils.timezone.now),
                preserve_default=False,
            )
            for model in ("Post", "Comment", "Reply", "Category", "Tag")
        ],
        *[
            migrations.AddField(
                model,
                "created_at",
                models.DateTimeField(auto_now_add=True, default=django.utils.timezone.now),
                preserve_default=False,
            )
            for model in ("Category", "Tag")
        ],
        # Post status, publication date and view counter.
        migrations.AddField(
            "Post",
            "status",
            models.CharField(
                choices=[("draft", "Draft"), ("published", "Published")],
                default="published",
                max_length=10,
            ),
        ),
        migrations.AddField("Post", "published_at", models.DateTimeField(blank=True, null=True)),
        migrations.RunPython(fill_published_at, migrations.RunPython.noop),
        migrations.AddField(
            "Post", "views", models.PositiveIntegerField(default=0, editable=False)
        ),
        # Category slug (filled in, then made unique) and description.
        migrations.AddField(
            "Category", "slug", models.SlugField(blank=True, default="", max_length=120)
        ),
        migrations.RunPython(fill_category_slugs, migrations.RunPython.noop),
        migrations.AlterField(
            "Category", "slug", models.SlugField(blank=True, max_length=120, unique=True)
        ),
        migrations.AddField(
            "Category",
            "description",
            models.CharField(blank=True, default="", max_length=200),
            preserve_default=False,
        ),
        migrations.AlterModelOptions(
            "Category", {"ordering": ("name",), "verbose_name_plural": "categories"}
        ),
        migrations.AlterModelOptions("Comment", {"ordering": ("created_at",)}),
        migrations.AlterModelOptions(
            "Reply", {"ordering": ("created_at",), "verbose_name_plural": "replies"}
        ),
        migrations.AlterModelOptions("Post", {"ordering": ("-published_at", "-created_at")}),
        migrations.AddIndex(
            "Post", models.Index(fields=["status", "-published_at"], name="blog_post_status_615533_idx")
        ),
    ]
