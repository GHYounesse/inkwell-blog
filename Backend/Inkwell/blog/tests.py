import io
import shutil
import tempfile

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from PIL import Image
from django.urls import reverse
from rest_framework.test import APITestCase

from unittest import mock

from django.db.models import ProtectedError
from django.db import IntegrityError, connection, transaction
from django.test.utils import CaptureQueriesContext

from .models.category import Category
from .models.comment import Comment
from .models.notification import Notification
from .models.report import Report
from .models.post import Post
from .views.landing import EXCERPT_LENGTH


class LandingEndpointTests(APITestCase):
    def setUp(self):
        self.url = reverse("landing")
        self.alice = User.objects.create_user("alice", password="pw-12345-x")
        self.bob = User.objects.create_user("bob", password="pw-12345-x")
        self.tech = Category.objects.create(name="Tech")
        self.travel = Category.objects.create(name="Travel")
        Category.objects.create(name="Empty")

    def make_post(self, title, category, author=None, likes=(), content="Some content"):
        post = Post.objects.create(
            title=title, content=content, category=category, author=author or self.alice
        )
        post.liked_by.set(likes)
        return post

    def test_is_public(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(set(response.data), {"trending", "categories", "stats"})

    def test_empty_site(self):
        data = self.client.get(self.url).data
        self.assertEqual(data["trending"], [])
        self.assertEqual(data["stats"], {"posts": 0, "authors": 0, "comments": 0})

    def test_trending_is_ordered_by_likes_and_limited_to_three(self):
        self.make_post("none", self.tech)
        self.make_post("one", self.tech, likes=[self.alice])
        self.make_post("two", self.travel, likes=[self.alice, self.bob])
        self.make_post("zero", self.travel)

        titles = [p["title"] for p in self.client.get(self.url).data["trending"]]

        self.assertEqual(len(titles), 3)
        self.assertEqual(titles[:2], ["two", "one"])

    def test_trending_card_fields(self):
        post = self.make_post("Hello", self.tech, likes=[self.bob])
        Comment.objects.create(post=post, author=self.bob, text="Nice")

        card = self.client.get(self.url).data["trending"][0]

        self.assertEqual(card["category"], "Tech")
        self.assertEqual(card["author"]["username"], "alice")
        self.assertEqual(card["total_likes"], 1)
        self.assertEqual(card["comments_count"], 1)
        self.assertNotIn("comments", card)

    def test_excerpt_is_truncated(self):
        self.make_post("Long", self.tech, content="word " * 100)

        excerpt = self.client.get(self.url).data["trending"][0]["excerpt"]

        self.assertTrue(excerpt.endswith("…"))
        self.assertLessEqual(len(excerpt), EXCERPT_LENGTH + 1)

    def test_categories_include_post_counts(self):
        self.make_post("a", self.tech)
        self.make_post("b", self.tech)
        self.make_post("c", self.travel)

        categories = self.client.get(self.url).data["categories"]

        self.assertEqual(
            [(c["name"], c["post_count"]) for c in categories],
            [("Tech", 2), ("Travel", 1), ("Empty", 0)],
        )

    def test_stats(self):
        post = self.make_post("a", self.tech)
        self.make_post("b", self.tech, author=self.bob)
        Comment.objects.create(post=post, author=self.bob, text="hi")

        self.assertEqual(
            self.client.get(self.url).data["stats"],
            {"posts": 2, "authors": 2, "comments": 1},
        )


class PostApiTests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user("alice", password="pw-12345-x")
        self.bob = User.objects.create_user("bob", password="pw-12345-x")
        self.tech = Category.objects.create(name="Tech")
        self.travel = Category.objects.create(name="Travel")
        self.python = Post.objects.create(
            title="Learning Python", content="Snakes and scripts", category=self.tech, author=self.alice
        )
        self.rome = Post.objects.create(
            title="A week in Rome", content="Pasta and python statues", category=self.travel, author=self.bob
        )

    def titles(self, response):
        return {p["title"] for p in response.data["results"]}

    def test_list_is_public(self):
        res = self.client.get("/api/blog/posts/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(self.titles(res), {"Learning Python", "A week in Rome"})

    def test_search_matches_title_and_content(self):
        res = self.client.get("/api/blog/posts/", {"q": "python"})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(self.titles(res), {"Learning Python", "A week in Rome"})

        res = self.client.get("/api/blog/posts/", {"q": "rome"})
        self.assertEqual(self.titles(res), {"A week in Rome"})

    def test_filter_by_category_slug(self):
        res = self.client.get("/api/blog/posts/", {"category": "tech"})
        self.assertEqual(self.titles(res), {"Learning Python"})

    def test_detail_is_public_and_has_everything_the_page_needs(self):
        Comment.objects.create(post=self.python, author=self.bob, text="Nice")
        res = self.client.get(f"/api/blog/posts/{self.python.id}/")
        self.assertEqual(res.status_code, 200)
        for key in ("title", "content", "image", "author", "category", "created_at",
                    "total_likes", "comments"):
            self.assertIn(key, res.data)
        self.assertEqual(res.data["author"]["username"], "alice")
        self.assertEqual(res.data["category"]["name"], "Tech")
        self.assertEqual(len(res.data["comments"]), 1)

    def test_detail_of_a_missing_post_is_404(self):
        self.assertEqual(self.client.get("/api/blog/posts/9999/").status_code, 404)

    def test_commenting_works_and_notifies_the_author(self):
        self.client.force_authenticate(self.bob)
        res = self.client.post(f"/api/blog/posts/{self.python.id}/comment/", {"text": "Great post"})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(self.python.comments.count(), 1)
        notification = self.alice.notifications.get()
        self.assertEqual(notification.notification_type, "comment")
        self.assertEqual(notification.comment.text, "Great post")

    def test_commenting_requires_login(self):
        res = self.client.post(f"/api/blog/posts/{self.python.id}/comment/", {"text": "Hi"})
        self.assertEqual(res.status_code, 401)


def tiny_png():
    buffer = io.BytesIO()
    Image.new("RGB", (2, 2), "orange").save(buffer, format="PNG")
    return buffer.getvalue()


class PostWriteTests(APITestCase):
    url = "/api/blog/posts/"

    def setUp(self):
        self.alice = User.objects.create_user("alice", password="pw-12345-x")
        self.bob = User.objects.create_user("bob", password="pw-12345-x")
        self.tech = Category.objects.create(name="Tech")

    def payload(self, **overrides):
        return {"title": "Hello", "content": "Body", "category_id": self.tech.id, **overrides}

    def test_creating_requires_login(self):
        self.assertEqual(self.client.post(self.url, self.payload()).status_code, 401)

    def test_create_without_tags_sets_the_author(self):
        self.client.force_authenticate(self.alice)
        res = self.client.post(self.url, self.payload())
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["author"]["username"], "alice")
        self.assertEqual(res.data["category"]["name"], "Tech")

    def test_tags_are_optional_for_json_clients_too(self):
        self.client.force_authenticate(self.alice)
        res = self.client.post(self.url, self.payload(), format="json")
        self.assertEqual(res.status_code, 201, res.data)

    def test_create_reports_missing_fields_by_name(self):
        self.client.force_authenticate(self.alice)
        res = self.client.post(self.url, {})
        self.assertEqual(res.status_code, 400)
        self.assertEqual({"title", "content", "category_id"}, set(res.data))

    def test_posts_with_the_same_title_get_different_slugs(self):
        self.client.force_authenticate(self.alice)
        first = self.client.post(self.url, self.payload())
        second = self.client.post(self.url, self.payload())
        self.assertEqual(second.status_code, 201)
        self.assertNotEqual(
            Post.objects.get(id=first.data["id"]).slug, Post.objects.get(id=second.data["id"]).slug
        )

    def test_a_title_with_no_letters_still_saves(self):
        self.client.force_authenticate(self.alice)
        self.assertEqual(self.client.post(self.url, self.payload(title="!!!")).status_code, 201)

    def test_author_can_edit_and_others_cannot(self):
        post = Post.objects.create(title="Mine", content="x", category=self.tech, author=self.alice)
        url = f"{self.url}{post.id}/"

        self.client.force_authenticate(self.bob)
        self.assertEqual(self.client.patch(url, {"title": "Hijacked"}).status_code, 403)

        self.client.force_authenticate(self.alice)
        res = self.client.patch(url, {"title": "Renamed"})
        self.assertEqual(res.status_code, 200)
        post.refresh_from_db()
        self.assertEqual(post.title, "Renamed")

    def test_author_can_delete_and_others_cannot(self):
        post = Post.objects.create(title="Mine", content="x", category=self.tech, author=self.alice)
        url = f"{self.url}{post.id}/"

        self.client.force_authenticate(self.bob)
        self.assertEqual(self.client.delete(url).status_code, 403)
        self.assertTrue(Post.objects.filter(id=post.id).exists())

        self.client.force_authenticate(self.alice)
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertFalse(Post.objects.filter(id=post.id).exists())

    def test_image_can_be_uploaded(self):
        media = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, media, ignore_errors=True)
        with override_settings(MEDIA_ROOT=media):
            self.client.force_authenticate(self.alice)
            image = SimpleUploadedFile("pic.png", tiny_png(), content_type="image/png")
            res = self.client.post(self.url, self.payload(image=image), format="multipart")
        self.assertEqual(res.status_code, 201, res.data)
        self.assertIn("pic", res.data["image"])


class CategoryListTests(APITestCase):
    def test_lists_every_category_without_paging(self):
        for i in range(8):
            Category.objects.create(name=f"Topic {i}")
        res = self.client.get("/api/blog/categories/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 8)


class CategoryManageTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user("root", "r@example.com", "pw12345!", is_staff=True)
        self.member = User.objects.create_user("ada", "a@example.com", "pw12345!")
        self.url = "/api/blog/categories/"

    def test_list_is_sorted_and_counts_posts(self):
        travel = Category.objects.create(name="Travel")
        Category.objects.create(name="Art")
        Post.objects.create(title="t", content="c", author=self.member, category=travel)
        res = self.client.get(self.url)
        self.assertEqual([c["name"] for c in res.data], ["Art", "Travel"])
        self.assertEqual([c["post_count"] for c in res.data], [0, 1])

    def test_admin_can_create_edit_and_delete(self):
        self.client.force_authenticate(self.admin)
        res = self.client.post(self.url, {"name": "  Food  "})
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["name"], "Food")
        url = f"{self.url}{res.data['id']}/"
        self.assertEqual(self.client.patch(url, {"name": "Cooking"}).status_code, 200)
        self.assertEqual(Category.objects.get().name, "Cooking")
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertFalse(Category.objects.exists())

    def test_members_and_visitors_cannot_change_categories(self):
        cat = Category.objects.create(name="Food")
        url = f"{self.url}{cat.id}/"
        self.assertEqual(self.client.post(self.url, {"name": "X"}).status_code, 401)
        self.client.force_authenticate(self.member)
        self.assertEqual(self.client.post(self.url, {"name": "X"}).status_code, 403)
        self.assertEqual(self.client.patch(url, {"name": "X"}).status_code, 403)
        self.assertEqual(self.client.delete(url).status_code, 403)

    def test_names_must_be_present_and_unique_ignoring_case(self):
        Category.objects.create(name="Food")
        self.client.force_authenticate(self.admin)
        self.assertEqual(self.client.post(self.url, {"name": "  "}).status_code, 400)
        res = self.client.post(self.url, {"name": "food"})
        self.assertEqual(res.status_code, 400)
        self.assertIn("name", res.data)

    def test_renaming_to_its_own_name_is_allowed(self):
        cat = Category.objects.create(name="Food")
        self.client.force_authenticate(self.admin)
        res = self.client.patch(f"{self.url}{cat.id}/", {"name": "FOOD"})
        self.assertEqual(res.status_code, 200)

    def test_cannot_delete_a_category_that_has_posts(self):
        cat = Category.objects.create(name="Food")
        Post.objects.create(title="t", content="c", author=self.member, category=cat)
        self.client.force_authenticate(self.admin)
        res = self.client.delete(f"{self.url}{cat.id}/")
        self.assertEqual(res.status_code, 409)
        self.assertTrue(Post.objects.exists())
        self.assertTrue(Category.objects.exists())

    def test_profile_says_whether_the_user_is_staff(self):
        self.client.force_authenticate(self.admin)
        self.assertTrue(self.client.get("/api/users/profile/").data["is_staff"])
        self.client.force_authenticate(self.member)
        self.assertFalse(self.client.get("/api/users/profile/").data["is_staff"])


class ModelRuleTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("ada", "a@example.com", "pw12345!")

    def test_category_with_posts_cannot_be_deleted_even_directly(self):
        cat = Category.objects.create(name="Food")
        Post.objects.create(title="t", content="c", author=self.user, category=cat)
        with self.assertRaises(ProtectedError):
            cat.delete()
        self.assertTrue(Post.objects.exists())

    def test_category_names_are_unique_in_the_database(self):
        Category.objects.create(name="Food")
        with self.assertRaises(IntegrityError), transaction.atomic():
            Category.objects.create(name="Food")

    def test_a_100_character_title_still_fits_its_slug(self):
        cat = Category.objects.create(name="Food")
        title = "a" * 100
        first = Post.objects.create(title=title, content="c", author=self.user, category=cat)
        second = Post.objects.create(title=title, content="c", author=self.user, category=cat)
        self.assertRegex(first.slug, r"^a{100}-[a-z0-9]{6}$")
        self.assertNotEqual(first.slug, second.slug)
        self.assertLessEqual(len(first.slug), 120)

    def test_models_are_registered_from_the_package(self):
        from . import models
        self.assertEqual(
            sorted(models.__all__),
            ["Category", "Comment", "ContentImage", "Notification", "Post", "Report", "Tag"],
        )


class PostStatusTests(APITestCase):
    def setUp(self):
        self.ada = User.objects.create_user("ada", "a@example.com", "pw12345!")
        self.bob = User.objects.create_user("bob", "b@example.com", "pw12345!")
        self.cat = Category.objects.create(name="Tech")
        self.url = "/api/blog/posts/"

    def make(self, title, status=Post.Status.PUBLISHED, author=None):
        return Post.objects.create(
            title=title, content="x", category=self.cat, author=author or self.ada, status=status
        )

    def titles(self, **params):
        return [p["title"] for p in self.client.get(self.url, params).data["results"]]

    def test_drafts_are_left_out_of_the_public_feed(self):
        self.make("Live")
        self.make("Secret", Post.Status.DRAFT)
        self.assertEqual(self.titles(), ["Live"])
        self.client.force_authenticate(self.ada)
        self.assertEqual(self.titles(), ["Live"])

    def test_authors_can_list_their_own_drafts_only(self):
        self.make("Mine", Post.Status.DRAFT)
        self.make("Theirs", Post.Status.DRAFT, author=self.bob)
        self.assertEqual(self.titles(status="draft"), [])
        self.client.force_authenticate(self.ada)
        self.assertEqual(self.titles(status="draft"), ["Mine"])

    def test_a_draft_can_only_be_opened_by_its_author(self):
        draft = self.make("Secret", Post.Status.DRAFT)
        url = f"{self.url}{draft.id}/"
        self.assertEqual(self.client.get(url).status_code, 404)
        self.client.force_authenticate(self.bob)
        self.assertEqual(self.client.get(url).status_code, 404)
        self.client.force_authenticate(self.ada)
        self.assertEqual(self.client.get(url).status_code, 200)

    def test_published_at_is_set_when_a_post_is_first_published(self):
        draft = self.make("Later", Post.Status.DRAFT)
        self.assertIsNone(draft.published_at)
        draft.status = Post.Status.PUBLISHED
        draft.save()
        draft.refresh_from_db()
        self.assertIsNotNone(draft.published_at)
        first = draft.published_at
        draft.save()
        draft.refresh_from_db()
        self.assertEqual(draft.published_at, first)

    def test_authors_choose_the_status_when_writing(self):
        self.client.force_authenticate(self.ada)
        res = self.client.post(
            self.url, {"title": "Wip", "content": "x", "category_id": self.cat.id, "status": "draft"}
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["status"], "draft")
        self.assertIsNone(res.data["published_at"])
        res = self.client.patch(f"{self.url}{res.data['id']}/", {"status": "published"})
        self.assertEqual(res.data["status"], "published")
        self.assertIsNotNone(res.data["published_at"])

    def test_published_at_cannot_be_set_by_the_client(self):
        self.client.force_authenticate(self.ada)
        res = self.client.post(
            self.url,
            {"title": "Hi", "content": "x", "category_id": self.cat.id, "published_at": "2001-01-01T00:00:00Z"},
        )
        self.assertNotIn("2001", res.data["published_at"])

    def test_views_count_readers_but_not_the_author(self):
        post = self.make("Seen")
        url = f"{self.url}{post.id}/"
        self.client.get(url)
        self.assertEqual(self.client.get(url).data["views"], 2)
        self.client.force_authenticate(self.ada)
        self.assertEqual(self.client.get(url).data["views"], 2)
        post.refresh_from_db()
        self.assertEqual(post.views, 2)

    def test_drafts_do_not_count_in_public_numbers(self):
        self.make("Live")
        self.make("Secret", Post.Status.DRAFT)
        data = self.client.get("/api/blog/landing/").data
        self.assertEqual(data["stats"]["posts"], 1)
        self.assertEqual(data["categories"][0]["post_count"], 1)
        self.assertEqual(self.client.get("/api/blog/categories/").data[0]["post_count"], 1)

    def test_a_category_with_only_a_draft_still_cannot_be_deleted(self):
        self.make("Secret", Post.Status.DRAFT)
        self.client.force_authenticate(User.objects.create_user("root", "r@example.com", "pw12345!", is_staff=True))
        self.assertEqual(self.client.delete(f"/api/blog/categories/{self.cat.id}/").status_code, 409)


class CategoryFieldTests(APITestCase):
    def test_slug_is_made_from_the_name_and_kept_when_renamed(self):
        cat = Category.objects.create(name="Food & Drink")
        self.assertEqual(cat.slug, "food-drink")
        cat.name = "Cooking"
        cat.save()
        self.assertEqual(cat.slug, "food-drink")

    def test_similar_names_get_different_slugs(self):
        a = Category.objects.create(name="Art & Craft")
        b = Category.objects.create(name="Art Craft")
        self.assertEqual((a.slug, b.slug), ("art-craft", "art-craft-2"))

    def test_admin_can_set_a_description_but_not_the_slug(self):
        admin = User.objects.create_user("root", "r@example.com", "pw12345!", is_staff=True)
        self.client.force_authenticate(admin)
        res = self.client.post(
            "/api/blog/categories/", {"name": "Food", "description": "Recipes.", "slug": "nope"}
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual((res.data["slug"], res.data["description"]), ("food", "Recipes."))


class TimestampTests(APITestCase):
    def test_updated_at_moves_but_created_at_does_not(self):
        ada = User.objects.create_user("ada", "a@example.com", "pw12345!")
        cat = Category.objects.create(name="Tech")
        post = Post.objects.create(title="t", content="c", category=cat, author=ada)
        created, updated = post.created_at, post.updated_at
        post.title = "changed"
        post.save()
        post.refresh_from_db()
        self.assertEqual(post.created_at, created)
        self.assertGreater(post.updated_at, updated)

    def test_profile_has_a_bio_that_can_be_edited(self):
        ada = User.objects.create_user("ada", "a@example.com", "pw12345!")
        self.client.force_authenticate(ada)
        self.assertEqual(self.client.get("/api/users/profile/").data["bio"], "")
        res = self.client.patch("/api/users/profile/", {"bio": "I write about trains."})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(self.client.get("/api/users/profile/").data["bio"], "I write about trains.")


class PostSlugTests(APITestCase):
    """A post's slug is the title plus a random suffix: unique without looking anything up."""

    def setUp(self):
        self.user = User.objects.create_user("ada", "a@example.com", "pw12345!")
        self.cat = Category.objects.create(name="Tech")

    def make(self, title="Hello World"):
        return Post.objects.create(title=title, content="c", author=self.user, category=self.cat)

    def test_the_slug_is_the_title_plus_a_suffix(self):
        self.assertRegex(self.make().slug, r"^hello-world-[a-z0-9]{6}$")

    def test_the_same_title_never_gives_the_same_slug(self):
        slugs = {self.make().slug for _ in range(20)}
        self.assertEqual(len(slugs), 20)

    def test_creating_a_post_makes_no_slug_lookups(self):
        with CaptureQueriesContext(connection) as queries:
            self.make()
        self.assertFalse([q for q in queries if "SELECT" in q["sql"] and "slug" in q["sql"].split("WHERE")[-1]])

    def test_a_title_with_no_letters_uses_a_fallback(self):
        self.assertRegex(self.make("!!!").slug, r"^post-[a-z0-9]{6}$")

    def test_the_slug_is_kept_when_the_title_changes(self):
        post = self.make()
        slug = post.slug
        post.title = "Something else"
        post.save()
        self.assertEqual(Post.objects.get().slug, slug)

    def test_a_slug_that_is_already_set_is_kept(self):
        post = Post(title="Hello", content="c", author=self.user, category=self.cat, slug="my-own-slug")
        post.save()
        self.assertEqual(post.slug, "my-own-slug")


class CategorySlugRaceTests(APITestCase):
    """Category slugs are clean (food, food-2). Another request can take one between choosing it and saving."""

    def make(self, name):
        return Category(name=name)

    def test_a_lost_race_picks_the_next_free_slug(self):
        Category.objects.create(name="Art & Craft")
        from . import slugs

        real = slugs.unique_slug
        # The first answer is already taken, as if another request had just saved it.
        with mock.patch.object(slugs, "unique_slug", side_effect=["art-craft", real(Category, "Art Craft", "category")]):
            cat = self.make("Art Craft")
            cat.save()
        self.assertEqual(cat.slug, "art-craft-2")
        self.assertEqual(Category.objects.count(), 2)

    def test_it_gives_up_after_a_few_lost_races(self):
        Category.objects.create(name="Art & Craft")
        from . import slugs

        with mock.patch.object(slugs, "unique_slug", return_value="art-craft"):
            with self.assertRaises(IntegrityError):
                self.make("Art Craft").save()
        self.assertEqual(Category.objects.count(), 1)

    def test_other_integrity_errors_are_not_retried(self):
        Category.objects.create(name="Tech")
        from . import slugs

        with mock.patch.object(slugs, "unique_slug", wraps=slugs.unique_slug) as spy:
            with self.assertRaises(IntegrityError):
                Category.objects.create(name="Tech")  # the name is already taken
        self.assertEqual(spy.call_count, 1)

    def test_a_save_inside_a_transaction_survives_a_lost_race(self):
        Category.objects.create(name="Art & Craft")
        from . import slugs

        real = slugs.unique_slug
        with transaction.atomic():
            with mock.patch.object(slugs, "unique_slug", side_effect=["art-craft", real(Category, "Art Craft", "category")]):
                cat = self.make("Art Craft")
                cat.save()
            self.assertEqual(Category.objects.count(), 2)  # the outer transaction still works
        self.assertEqual(cat.slug, "art-craft-2")


class ReplyTests(APITestCase):
    def setUp(self):
        self.ada = User.objects.create_user("ada", "a@example.com", "pw12345!")
        self.bob = User.objects.create_user("bob", "b@example.com", "pw12345!")
        self.cat = Category.objects.create(name="Tech")
        self.post = Post.objects.create(title="t", content="c", author=self.ada, category=self.cat)
        self.top = Comment.objects.create(post=self.post, author=self.bob, text="Nice")
        self.url = f"/api/blog/posts/{self.post.id}/comment/"

    def test_a_reply_is_a_comment_with_a_parent(self):
        self.client.force_authenticate(self.ada)
        res = self.client.post(self.url, {"text": "Thanks", "parent": self.top.id})
        self.assertEqual(res.status_code, 200)
        reply = Comment.objects.get(text="Thanks")
        self.assertEqual((reply.parent, reply.post, reply.author), (self.top, self.post, self.ada))

    def test_the_post_lists_top_level_comments_with_replies_nested(self):
        Comment.objects.create(post=self.post, author=self.ada, text="Thanks", parent=self.top)
        data = self.client.get(f"/api/blog/posts/{self.post.id}/").data
        self.assertEqual([c["text"] for c in data["comments"]], ["Nice"])
        self.assertEqual([r["text"] for r in data["comments"][0]["replies"]], ["Thanks"])
        res = self.client.get(f"/api/blog/posts/{self.post.id}/comments/")
        self.assertEqual([c["text"] for c in res.data], ["Nice"])

    def test_a_reply_notifies_the_person_answered_not_the_post_author(self):
        self.client.force_authenticate(self.ada)  # the post's author answers Bob
        self.client.post(self.url, {"text": "Thanks", "parent": self.top.id})
        note = Notification.objects.get()
        self.assertEqual((note.receiver, note.sender, note.notification_type), (self.bob, self.ada, "reply"))

    def test_a_comment_notifies_the_post_author(self):
        self.client.force_authenticate(self.bob)
        self.client.post(self.url, {"text": "Again"})
        note = Notification.objects.get()
        self.assertEqual((note.receiver, note.notification_type), (self.ada, "comment"))

    def test_replies_cannot_be_nested_deeper(self):
        reply = Comment.objects.create(post=self.post, author=self.ada, text="r", parent=self.top)
        self.client.force_authenticate(self.bob)
        res = self.client.post(self.url, {"text": "deeper", "parent": reply.id})
        self.assertEqual(res.status_code, 400)
        self.assertIn("parent", res.data)

    def test_a_reply_must_be_on_the_same_post(self):
        other = Post.objects.create(title="o", content="c", author=self.ada, category=self.cat)
        self.client.force_authenticate(self.bob)
        res = self.client.post(f"/api/blog/posts/{other.id}/comment/", {"text": "x", "parent": self.top.id})
        self.assertEqual(res.status_code, 400)

    def test_the_comment_list_leaves_replies_out(self):
        Comment.objects.create(post=self.post, author=self.ada, text="r", parent=self.top)
        res = self.client.get("/api/blog/comments/")
        self.assertEqual([c["text"] for c in res.data["results"]], ["Nice"])

    def test_model_rules(self):
        from django.core.exceptions import ValidationError

        reply = Comment(post=self.post, author=self.ada, text="r", parent=self.top)
        reply.full_clean()
        deeper = Comment(post=self.post, author=self.bob, text="d", parent=Comment.objects.create(
            post=self.post, author=self.ada, text="r", parent=self.top))
        with self.assertRaises(ValidationError):
            deeper.full_clean()

    def test_notifications_can_be_counted(self):
        Notification.objects.create(sender=self.bob, receiver=self.ada, notification_type="like", post=self.post)
        self.client.force_authenticate(self.ada)
        self.assertEqual(self.client.get("/api/blog/notifications/unread_count/").data, {"unread": 1})


class ReportTests(APITestCase):
    def setUp(self):
        self.ada = User.objects.create_user("ada", "a@example.com", "pw12345!")
        self.bob = User.objects.create_user("bob", "b@example.com", "pw12345!")
        self.root = User.objects.create_user("root", "r@example.com", "pw12345!", is_staff=True)
        self.cat = Category.objects.create(name="Tech")
        self.post = Post.objects.create(title="t", content="c", author=self.ada, category=self.cat)
        self.comment = Comment.objects.create(post=self.post, author=self.ada, text="x")
        self.url = "/api/blog/reports/"

    def test_visitors_cannot_report(self):
        res = self.client.post(self.url, {"post": self.post.id, "reason": "spam"})
        self.assertEqual(res.status_code, 401)

    def test_a_member_can_report_a_post(self):
        self.client.force_authenticate(self.bob)
        res = self.client.post(self.url, {"post": self.post.id, "reason": "spam", "details": "Ads"})
        self.assertEqual(res.status_code, 201)
        report = Report.objects.get()
        self.assertEqual((report.reporter, report.post, report.status), (self.bob, self.post, "open"))

    def test_a_member_can_report_a_comment(self):
        self.client.force_authenticate(self.bob)
        res = self.client.post(self.url, {"comment": self.comment.id, "reason": "abuse"})
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Report.objects.get().comment, self.comment)

    def test_the_status_cannot_be_chosen_by_the_reporter(self):
        self.client.force_authenticate(self.bob)
        self.client.post(self.url, {"post": self.post.id, "reason": "spam", "status": "resolved"})
        self.assertEqual(Report.objects.get().status, "open")

    def test_exactly_one_target_is_needed(self):
        self.client.force_authenticate(self.bob)
        neither = self.client.post(self.url, {"reason": "spam"})
        both = self.client.post(self.url, {"post": self.post.id, "comment": self.comment.id, "reason": "spam"})
        self.assertEqual((neither.status_code, both.status_code), (400, 400))

    def test_the_reason_must_be_a_known_one(self):
        self.client.force_authenticate(self.bob)
        res = self.client.post(self.url, {"post": self.post.id, "reason": "i dislike it"})
        self.assertEqual(res.status_code, 400)
        self.assertIn("reason", res.data)

    def test_you_cannot_report_your_own_content(self):
        self.client.force_authenticate(self.ada)
        self.assertEqual(self.client.post(self.url, {"post": self.post.id, "reason": "spam"}).status_code, 400)
        self.assertEqual(self.client.post(self.url, {"comment": self.comment.id, "reason": "spam"}).status_code, 400)

    def test_one_report_per_person_per_target(self):
        self.client.force_authenticate(self.bob)
        self.client.post(self.url, {"post": self.post.id, "reason": "spam"})
        again = self.client.post(self.url, {"post": self.post.id, "reason": "abuse"})
        self.assertEqual(again.status_code, 400)
        self.assertEqual(Report.objects.count(), 1)
        # Someone else can still report it, and the same person can report something else.
        self.assertEqual(self.client.post(self.url, {"comment": self.comment.id, "reason": "spam"}).status_code, 201)
        self.client.force_authenticate(self.root)
        self.assertEqual(self.client.post(self.url, {"post": self.post.id, "reason": "spam"}).status_code, 201)

    def test_drafts_cannot_be_reported(self):
        draft = Post.objects.create(
            title="d", content="c", author=self.ada, category=self.cat, status=Post.Status.DRAFT
        )
        self.client.force_authenticate(self.bob)
        self.assertEqual(self.client.post(self.url, {"post": draft.id, "reason": "spam"}).status_code, 400)

    def test_only_admins_can_read_reports(self):
        Report.objects.create(reporter=self.bob, post=self.post, reason="spam")
        self.client.force_authenticate(self.bob)
        self.assertEqual(self.client.get(self.url).status_code, 403)
        self.client.force_authenticate(self.root)
        res = self.client.get(self.url)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data["results"]), 1)

    def test_an_admin_can_close_a_report_but_change_nothing_else(self):
        report = Report.objects.create(reporter=self.bob, post=self.post, reason="spam")
        url = f"{self.url}{report.id}/"
        self.client.force_authenticate(self.bob)
        self.assertEqual(self.client.patch(url, {"status": "resolved"}).status_code, 403)
        self.client.force_authenticate(self.root)
        self.assertEqual(self.client.patch(url, {"status": "resolved", "reason": "other"}).status_code, 200)
        report.refresh_from_db()
        self.assertEqual((report.status, report.reason), ("resolved", "spam"))
        self.assertEqual(self.client.delete(url).status_code, 405)

    def test_database_rules(self):
        with self.assertRaises(IntegrityError), transaction.atomic():
            Report.objects.create(reporter=self.bob, reason="spam")  # no target
        with self.assertRaises(IntegrityError), transaction.atomic():
            Report.objects.create(reporter=self.bob, post=self.post, comment=self.comment, reason="spam")
        Report.objects.create(reporter=self.bob, post=self.post, reason="spam")
        with self.assertRaises(IntegrityError), transaction.atomic():
            Report.objects.create(reporter=self.bob, post=self.post, reason="abuse")

    def test_reports_go_when_their_target_goes(self):
        Report.objects.create(reporter=self.bob, post=self.post, reason="spam")
        self.post.delete()
        self.assertFalse(Report.objects.exists())


class CleanHtmlTests(APITestCase):
    """Post content is HTML shown to every reader, so what is saved must be safe."""

    def clean(self, value):
        from .richtext import clean_html

        return clean_html(value)

    def test_formatting_is_kept(self):
        html = (
            "<h2>Title</h2><p>Some <strong>bold</strong>, <em>italic</em>, <u>under</u> and "
            "<s>struck</s> text.</p><ul><li>one</li></ul><ol><li>two</li></ol>"
            "<blockquote><p>quote</p></blockquote><pre><code>x = 1</code></pre><hr>"
        )
        self.assertEqual(self.clean(html), html.replace("<hr>", "<hr>"))

    def test_scripts_and_embeds_are_removed(self):
        out = self.clean('<p>Hi</p><script>alert(1)</script><iframe src="https://evil"></iframe><style>p{}</style>')
        self.assertEqual(out, "<p>Hi</p>")

    def test_event_handlers_and_styles_are_removed(self):
        out = self.clean('<p onclick="x()" style="color:red" id="a">Hi</p>')
        self.assertEqual(out, "<p>Hi</p>")

    def test_dangerous_links_are_removed(self):
        for href in ("javascript:alert(1)", "JaVaScRiPt:alert(1)", "data:text/html,<script>1</script>", "vbscript:x"):
            self.assertNotIn("href", self.clean(f'<a href="{href}">x</a>'), href)

    def test_links_are_safe_to_follow(self):
        out = self.clean('<a href="https://example.com" target="_blank">x</a>')
        self.assertIn('href="https://example.com"', out)
        self.assertIn("noopener", out)
        self.assertIn("nofollow", out)
        self.assertNotIn("target", self.clean('<a href="https://example.com" target="_top">x</a>'))
        self.assertIn("mailto:a@example.com", self.clean('<a href="mailto:a@example.com">m</a>'))

    def test_only_palette_classes_survive(self):
        out = self.clean('<span class="c-red evil h-yellow">x</span><p class="ta-center other">y</p><span class="evil">z</span>')
        self.assertEqual(out, '<span class="c-red h-yellow">x</span><p class="ta-center">y</p><span>z</span>')

    def test_pictures_must_be_our_own_uploads(self):
        ours = "/media/post_content/2026/12/a.png"
        self.assertIn(f'src="{ours}"', self.clean(f'<img src="{ours}" alt="A cat">'))
        self.assertIn('src="http://testserver/media/post_content/a.png"', self.clean('<img src="http://testserver/media/post_content/a.png">'))
        for src in (
            "https://evil.example/tracker.png",
            "javascript:alert(1)",
            "data:image/png;base64,AAAA",
            "/media/profile_pics/me.png",
            "/media/post_content/../secret.png",
        ):
            self.assertNotIn("<img", self.clean(f'<img src="{src}">'), src)

    def test_a_picture_without_a_source_is_dropped(self):
        self.assertEqual(self.clean('<p>a</p><img alt="x" onerror="x()">'), "<p>a</p>")

    def test_the_alt_text_is_kept_and_escaped(self):
        out = self.clean('<img src="/media/post_content/a.png" alt="a &quot;cat&quot; &lt;b&gt;">')
        self.assertIn("alt=", out)
        self.assertNotIn("<b>", out)

    def test_plain_text_still_works(self):
        self.assertEqual(self.clean("Just words"), "Just words")
        self.assertEqual(self.clean("1 < 2 & 3"), "1 &lt; 2 &amp; 3")

    def test_empty_paragraphs_at_the_end_are_dropped(self):
        self.assertEqual(self.clean("<h2>One</h2><p></p>"), "<h2>One</h2>")
        self.assertEqual(self.clean("<p>a</p><p><br></p><p> </p>"), "<p>a</p>")
        self.assertEqual(self.clean("<p>a</p><p></p><p>b</p>"), "<p>a</p><p></p><p>b</p>")

    def test_unclosed_and_nested_junk_is_repaired(self):
        self.assertEqual(self.clean("<p><strong>bold"), "<p><strong>bold</strong></p>")


class PlainTextTests(APITestCase):
    def test_text_without_tags_and_with_spaces_between_blocks(self):
        from .richtext import plain_text

        self.assertEqual(plain_text("<h2>One</h2><p>Two&nbsp;&amp; three</p><ul><li>a</li><li>b</li></ul>"), "One Two & three a b")
        self.assertEqual(plain_text("<p>line<br>break</p>"), "line break")
        self.assertEqual(plain_text(""), "")

    def test_excerpt_and_reading_time(self):
        from .richtext import excerpt, reading_minutes

        self.assertEqual(excerpt("alpha beta gamma delta", 12), "alpha beta…")
        self.assertEqual(excerpt("short"), "short")
        self.assertEqual(reading_minutes("hi"), 1)
        self.assertEqual(reading_minutes("word " * 660), 3)


class RichPostTests(APITestCase):
    def setUp(self):
        self.ada = User.objects.create_user("ada", "a@example.com", "pw12345!")
        self.cat = Category.objects.create(name="Tech")
        self.url = "/api/blog/posts/"
        self.client.force_authenticate(self.ada)

    def write(self, content, **extra):
        return self.client.post(
            self.url, {"title": "T", "content": content, "category_id": self.cat.id, **extra}
        )

    def test_content_is_cleaned_when_saved(self):
        res = self.write('<p onclick="x()">Hi</p><script>alert(1)</script>')
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["content"], "<p>Hi</p>")
        self.assertEqual(Post.objects.get().content, "<p>Hi</p>")

    def test_content_is_cleaned_on_every_save_path_not_only_the_api(self):
        post = Post.objects.create(title="t", content="<p>a</p><script>1</script>", author=self.ada, category=self.cat)
        self.assertEqual(post.content, "<p>a</p>")
        post.content = "<p>b</p><iframe></iframe>"
        post.save()
        post.refresh_from_db()
        self.assertEqual(post.content, "<p>b</p>")

    def test_a_post_with_nothing_left_is_rejected(self):
        for empty in ("", "   ", "<p></p>", "<script>alert(1)</script>", "<p><br></p>"):
            res = self.write(empty)
            self.assertEqual(res.status_code, 400, empty)
            self.assertIn("content", res.data)

    def test_a_post_of_only_a_picture_is_allowed(self):
        res = self.write('<p><img src="/media/post_content/a.png" alt=""></p>')
        self.assertEqual(res.status_code, 201)

    def test_a_very_long_post_is_rejected(self):
        self.assertEqual(self.write("<p>" + "a" * 200_001 + "</p>").status_code, 400)

    def test_plain_text_copy_excerpt_and_reading_time(self):
        res = self.write("<h2>Head</h2><p>" + "word " * 100 + "</p>")
        post = Post.objects.get()
        self.assertTrue(post.content_text.startswith("Head word word"))
        self.assertNotIn("<", post.content_text)
        self.assertTrue(res.data["excerpt"].endswith("…"))
        self.assertLessEqual(len(res.data["excerpt"]), 221)
        self.assertEqual(res.data["reading_minutes"], 1)
        self.assertNotIn("content_text", res.data)

    def test_search_looks_at_the_text_not_the_markup(self):
        self.write("<p>Learning <strong>python</strong> today</p>")
        self.write('<p class="c-red">Something else</p>')
        titles = lambda q: len(self.client.get(self.url, {"q": q}).data["results"])
        self.assertEqual(titles("python"), 1)
        self.assertEqual(titles("strong"), 0)
        self.assertEqual(titles("class"), 0)

    def test_the_landing_excerpt_has_no_markup(self):
        self.write("<h2>Head</h2><p>Body text</p>")
        card = self.client.get("/api/blog/landing/").data["trending"][0]
        self.assertEqual(card["excerpt"], "Head Body text")


class LegacyContentMigrationTests(APITestCase):
    def test_plain_text_posts_become_paragraphs(self):
        import html
        import importlib
        import re

        module = importlib.import_module("blog.migrations.0008_rich_content")

        class FakePost:
            def __init__(self, content):
                self.pk = 1
                self.content = content

        updates = {}

        class FakeQuery:
            def __init__(self, posts):
                self.posts = posts

            def all(self):
                return self

            def iterator(self):
                return iter(self.posts)

            def filter(self, pk):
                return types.SimpleNamespace(update=lambda **kw: updates.update(kw))

        import types

        post = FakePost("First line\nsame paragraph\n\nSecond <b>paragraph</b> & more")
        apps = types.SimpleNamespace(
            get_model=lambda app, name: types.SimpleNamespace(objects=FakeQuery([post]))
        )
        module.plain_text_to_html(apps, None)
        self.assertEqual(
            updates["content"],
            "<p>First line<br>same paragraph</p><p>Second &lt;b&gt;paragraph&lt;/b&gt; &amp; more</p>",
        )
        self.assertEqual(updates["content_text"], "First line same paragraph Second <b>paragraph</b> & more")


class UploadImageTests(APITestCase):
    def setUp(self):
        self.ada = User.objects.create_user("ada", "a@example.com", "pw12345!")
        self.url = "/api/blog/uploads/"
        self.media = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.media, ignore_errors=True)

    def png_file(self):
        return SimpleUploadedFile("pic.png", tiny_png(), content_type="image/png")

    def upload(self, file):
        with override_settings(MEDIA_ROOT=self.media):
            return self.client.post(self.url, {"image": file}, format="multipart")

    def test_visitors_cannot_upload(self):
        self.assertEqual(self.upload(self.png_file()).status_code, 401)

    def test_a_picture_is_stored_and_its_url_returned(self):
        self.client.force_authenticate(self.ada)
        res = self.upload(self.png_file())
        self.assertEqual(res.status_code, 201)
        self.assertRegex(res.data["url"], r"^http://testserver/media/post_content/\d{4}/\d{2}/.+\.png$")
        from .models import ContentImage

        self.assertEqual(ContentImage.objects.get().uploader, self.ada)

    def test_the_returned_url_is_accepted_in_a_post(self):
        from .richtext import clean_html

        self.client.force_authenticate(self.ada)
        url = self.upload(self.png_file()).data["url"]
        self.assertIn("<img", clean_html(f'<img src="{url}" alt="x">'))

    def test_things_that_are_not_pictures_are_rejected(self):
        self.client.force_authenticate(self.ada)
        text = SimpleUploadedFile("a.png", b"not a picture", content_type="image/png")
        svg = SimpleUploadedFile("a.svg", b'<svg xmlns="http://www.w3.org/2000/svg"><script>1</script></svg>', content_type="image/svg+xml")
        self.assertEqual(self.upload(text).status_code, 400)
        self.assertEqual(self.upload(svg).status_code, 400)

    def test_other_picture_formats_are_rejected(self):
        self.client.force_authenticate(self.ada)
        buffer = io.BytesIO()
        Image.new("RGB", (2, 2)).save(buffer, format="BMP")
        bmp = SimpleUploadedFile("a.bmp", buffer.getvalue(), content_type="image/bmp")
        res = self.upload(bmp)
        self.assertEqual(res.status_code, 400)
        self.assertIn("image", res.data)

    def test_big_pictures_are_rejected(self):
        self.client.force_authenticate(self.ada)
        with mock.patch("blog.serializers.MAX_IMAGE_BYTES", 10):
            self.assertEqual(self.upload(self.png_file()).status_code, 400)

    def test_a_missing_file_is_an_error(self):
        self.client.force_authenticate(self.ada)
        with override_settings(MEDIA_ROOT=self.media):
            self.assertEqual(self.client.post(self.url, {}, format="multipart").status_code, 400)
