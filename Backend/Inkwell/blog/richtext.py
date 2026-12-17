"""
Rich post content.

Posts are written in a rich-text editor and stored as HTML. Readers' browsers show that
HTML as it is, so everything saved goes through `clean_html` first: only the tags,
attributes and classes listed here survive. The same HTML is also kept as plain text
(`plain_text`) for search, excerpts and reading time.
"""
import html
import re
from urllib.parse import urlparse

import nh3
from django.conf import settings

# The palette. The editor offers exactly these; the page maps each name to a colour that
# works in light and dark mode (see styles/post-body.css in the frontend).
TEXT_COLORS = ("red", "orange", "green", "blue", "purple", "gray")
HIGHLIGHTS = ("yellow", "green", "blue", "pink")
ALIGNMENTS = ("center", "right", "justify")

ALLOWED_CLASSES = (
    {f"c-{name}" for name in TEXT_COLORS}
    | {f"h-{name}" for name in HIGHLIGHTS}
    | {f"ta-{name}" for name in ALIGNMENTS}
)

ALLOWED_TAGS = {
    "p", "br", "hr",
    "h2", "h3", "h4",
    "strong", "em", "u", "s", "code", "mark", "span",
    "a", "img",
    "ul", "ol", "li", "blockquote", "pre",
}

_CLASSED = {"p", "h2", "h3", "h4", "span", "mark"}
ALLOWED_ATTRIBUTES = {
    "a": {"href", "target"},
    "img": {"src", "alt", "title"},
    **{tag: {"class"} for tag in _CLASSED},
}

# Pictures must come from this site's uploads (see views/upload.py), never from another site.
IMAGE_PATH_PREFIX = "post_content/"

MAX_CONTENT_LENGTH = 200_000


def _is_own_image(url: str) -> bool:
    parsed = urlparse(url)
    if parsed.scheme not in ("", "http", "https"):
        return False
    path = parsed.path
    return path.startswith(f"{settings.MEDIA_URL}{IMAGE_PATH_PREFIX}") and ".." not in path


def _filter_attribute(tag, attribute, value):
    """Called by nh3 for every attribute it would keep. Return a (cleaned) value, or None to drop it."""
    if attribute == "class":
        kept = [name for name in value.split() if name in ALLOWED_CLASSES]
        return " ".join(kept) or None
    if tag == "img" and attribute == "src":
        return value if _is_own_image(value) else None
    if tag == "a" and attribute == "target":
        return "_blank" if value == "_blank" else None
    return value


_IMG_WITHOUT_SRC = re.compile(r"<img(?![^>]*\ssrc=)[^>]*>")
# The editor keeps an empty paragraph after a last quote, list or picture so the cursor can go there.
_TRAILING_EMPTY = re.compile(r"(?:<p(?:\s[^>]*)?>\s*(?:<br\s*/?>)?\s*</p>\s*)+$")


def clean_html(value: str) -> str:
    """Return `value` with everything outside the allow-list removed."""
    cleaned = nh3.clean(
        value or "",
        tags=ALLOWED_TAGS,
        attributes=ALLOWED_ATTRIBUTES,
        attribute_filter=_filter_attribute,
        url_schemes={"http", "https", "mailto"},
        link_rel="noopener noreferrer nofollow",
        strip_comments=True,
    )
    return _TRAILING_EMPTY.sub("", _IMG_WITHOUT_SRC.sub("", cleaned))


_BLOCK_ENDS = re.compile(r"</(?:p|h[1-6]|li|blockquote|pre|ul|ol)>|<br\s*/?>|<hr\s*/?>", re.I)


def plain_text(value: str) -> str:
    """The text of some HTML: no tags, entities decoded, whitespace collapsed."""
    spaced = _BLOCK_ENDS.sub(" ", value or "")
    text = html.unescape(nh3.clean(spaced, tags=set()))
    return " ".join(text.split())


def has_content(cleaned_html: str) -> bool:
    """True if cleaned HTML has any text or a picture."""
    return bool(plain_text(cleaned_html)) or "<img" in cleaned_html


EXCERPT_LENGTH = 220


def excerpt(text: str, max_length: int = EXCERPT_LENGTH) -> str:
    """A short preview of plain text, cut at a word boundary."""
    if len(text) <= max_length:
        return text
    return text[:max_length].rsplit(" ", 1)[0] + "…"


WORDS_PER_MINUTE = 220


def reading_minutes(text: str) -> int:
    """Whole minutes to read plain text, never less than 1."""
    return max(1, round(len(text.split()) / WORDS_PER_MINUTE))
