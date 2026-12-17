import secrets
import string

from django.db import IntegrityError, transaction
from django.utils.text import slugify

SAVE_ATTEMPTS = 5

SUFFIX_LENGTH = 6
_SUFFIX_CHARS = string.ascii_lowercase + string.digits


def random_slug(text, fallback, max_length=120):
    """
    slugify(text) plus a short random suffix: "hello-world-k3x9f2".
    """
    base = (slugify(text) or fallback)[: max_length - SUFFIX_LENGTH - 1].strip("-") or fallback
    suffix = "".join(secrets.choice(_SUFFIX_CHARS) for _ in range(SUFFIX_LENGTH))
    return f"{base}-{suffix}"


def unique_slug(model, text, fallback, max_length=120):
    """slugify(text), made unique among `model` by adding -2, -3... when it is already taken."""
    base = (slugify(text) or fallback)[: max_length - 8].strip("-") or fallback
    slug, number = base, 2
    while model.objects.filter(slug=slug).exists():
        slug = f"{base}-{number}"
        number += 1
    return slug


def save_with_unique_slug(instance, text, fallback, save):
    """
    Give `instance` a slug made from `text` if it has none, then call `save()`.

    Checking that a slug is free and saving are two steps, so a concurrent request can
    take the slug in between. The unique constraint then rejects the save; when that is
    the reason, choose the next free slug and try again instead of failing.
    """
    if instance.slug:
        save()
        return

    model = type(instance)
    for attempt in range(SAVE_ATTEMPTS):
        instance.slug = unique_slug(model, text, fallback)
        try:
            # A savepoint, so a failed insert does not break an outer transaction.
            with transaction.atomic():
                save()
            return
        except IntegrityError:
            taken = model.objects.filter(slug=instance.slug).exists()
            instance.slug = ""
            if not taken or attempt == SAVE_ATTEMPTS - 1:
                raise  # Not a slug clash (or we keep losing the race): a real error.
