from django.utils.text import slugify


def unique_slug(model, text, fallback, max_length=120):
    """slugify(text), made unique among `model` by adding -2, -3... when it is already taken."""
    base = (slugify(text) or fallback)[: max_length - 8].strip("-") or fallback
    slug, number = base, 2
    while model.objects.filter(slug=slug).exists():
        slug = f"{base}-{number}"
        number += 1
    return slug
