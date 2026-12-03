import re

from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.core import mail
from django.test import override_settings
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from rest_framework.test import APITestCase

STRONG = "Correct-horse-battery-9"


class RegisterTests(APITestCase):
    url = "/api/users/register/"

    def payload(self, **overrides):
        return {"username": "ada", "email": "ada@example.com", "password": STRONG, **overrides}

    def test_anonymous_visitor_can_register_and_then_log_in(self):
        res = self.client.post(self.url, self.payload())
        self.assertEqual(res.status_code, 201)

        token = self.client.post(
            "/api/users/token/", {"username": "ada", "password": STRONG}
        )
        self.assertEqual(token.status_code, 200)
        self.assertIn("access", token.data)

    def test_password_is_not_returned_or_stored_in_plain_text(self):
        res = self.client.post(self.url, self.payload())
        self.assertNotIn("password", res.data)
        self.assertNotEqual(User.objects.get(username="ada").password, STRONG)

    def test_weak_password_is_rejected(self):
        res = self.client.post(self.url, self.payload(password="123"))
        self.assertEqual(res.status_code, 400)
        self.assertIn("password", res.data)
        self.assertFalse(User.objects.filter(username="ada").exists())

    def test_email_is_required(self):
        res = self.client.post(self.url, self.payload(email=""))
        self.assertEqual(res.status_code, 400)
        self.assertIn("email", res.data)

    def test_email_must_be_unique_ignoring_case(self):
        self.client.post(self.url, self.payload())
        res = self.client.post(
            self.url, self.payload(username="grace", email="ADA@example.com")
        )
        self.assertEqual(res.status_code, 400)
        self.assertIn("email", res.data)

    def test_username_must_be_unique(self):
        self.client.post(self.url, self.payload())
        res = self.client.post(self.url, self.payload(email="other@example.com"))
        self.assertEqual(res.status_code, 400)
        self.assertIn("username", res.data)


@override_settings(FRONTEND_URL="http://front.test/")
class PasswordResetTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("ada", "ada@example.com", STRONG)

    def link_parts(self):
        body = mail.outbox[0].body
        match = re.search(r"http://front\.test/reset-password/([^/]+)/([^/\s]+)/", body)
        self.assertIsNotNone(match, f"No reset link in: {body}")
        return match.groups()

    def test_request_sends_a_link_to_the_frontend(self):
        res = self.client.post("/api/users/password-reset/", {"email": "ada@example.com"})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(mail.outbox), 1)
        self.link_parts()  # also proves there is no double slash after FRONTEND_URL

    def test_request_for_unknown_email_looks_the_same_but_sends_nothing(self):
        res = self.client.post("/api/users/password-reset/", {"email": "nobody@example.com"})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(mail.outbox), 0)

    def test_request_matches_email_ignoring_case(self):
        self.client.post("/api/users/password-reset/", {"email": "ADA@Example.com"})
        self.assertEqual(len(mail.outbox), 1)

    def test_link_sets_a_new_password(self):
        self.client.post("/api/users/password-reset/", {"email": "ada@example.com"})
        uid, token = self.link_parts()
        new = "Another-strong-pass-7"

        res = self.client.post(
            f"/api/users/password-reset-confirm/{uid}/{token}/", {"new_password": new}
        )
        self.assertEqual(res.status_code, 200)

        login = self.client.post("/api/users/token/", {"username": "ada", "password": new})
        self.assertEqual(login.status_code, 200)

    def test_link_cannot_be_used_twice(self):
        self.client.post("/api/users/password-reset/", {"email": "ada@example.com"})
        uid, token = self.link_parts()
        url = f"/api/users/password-reset-confirm/{uid}/{token}/"
        self.client.post(url, {"new_password": "Another-strong-pass-7"})
        res = self.client.post(url, {"new_password": "Yet-another-pass-8"})
        self.assertEqual(res.status_code, 400)

    def test_bad_token_is_rejected(self):
        uid = urlsafe_base64_encode(force_bytes(self.user.pk))
        res = self.client.post(
            f"/api/users/password-reset-confirm/{uid}/not-a-token/",
            {"new_password": "Another-strong-pass-7"},
        )
        self.assertEqual(res.status_code, 400)

    def test_weak_new_password_is_rejected(self):
        uid = urlsafe_base64_encode(force_bytes(self.user.pk))
        token = default_token_generator.make_token(self.user)
        res = self.client.post(
            f"/api/users/password-reset-confirm/{uid}/{token}/", {"new_password": "123"}
        )
        self.assertEqual(res.status_code, 400)
        self.assertIn("new_password", res.data)
