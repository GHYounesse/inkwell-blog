from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework.test import APITestCase

from .models.categorie import Categorie
from .models.comment import Comment
from .models.post import Post
from .views.landing import EXCERPT_LENGTH


class LandingEndpointTests(APITestCase):
    def setUp(self):
        self.url = reverse("landing")
        self.alice = User.objects.create_user("alice", password="pw-12345-x")
        self.bob = User.objects.create_user("bob", password="pw-12345-x")
        self.tech = Categorie.objects.create(categorie_name="Tech")
        self.travel = Categorie.objects.create(categorie_name="Travel")
        Categorie.objects.create(categorie_name="Empty")

    def make_post(self, title, category, author=None, likes=(), content="Some content"):
        post = Post.objects.create(
            title=title, content=content, categorie=category, author=author or self.alice
        )
        post.liked.set(likes)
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
            [(c["categorie_name"], c["post_count"]) for c in categories],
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
        self.tech = Categorie.objects.create(categorie_name="Tech")
        self.travel = Categorie.objects.create(categorie_name="Travel")
        self.python = Post.objects.create(
            title="Learning Python", content="Snakes and scripts", categorie=self.tech, author=self.alice
        )
        self.rome = Post.objects.create(
            title="A week in Rome", content="Pasta and python statues", categorie=self.travel, author=self.bob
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

    def test_filter_by_category_name(self):
        res = self.client.get("/api/blog/posts/", {"category": "Tech"})
        self.assertEqual(self.titles(res), {"Learning Python"})

    def test_detail_is_public_and_has_everything_the_page_needs(self):
        Comment.objects.create(post=self.python, author=self.bob, text="Nice")
        res = self.client.get(f"/api/blog/posts/{self.python.id}/")
        self.assertEqual(res.status_code, 200)
        for key in ("title", "content", "image", "author", "categorie", "date_posted",
                    "total_likes", "comments"):
            self.assertIn(key, res.data)
        self.assertEqual(res.data["author"]["username"], "alice")
        self.assertEqual(res.data["categorie"]["categorie_name"], "Tech")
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
