"""
NEXO Opportunities Hub — Telegram to Supabase Sync Script (Phase 2)

Fetches recent posts from public Telegram channels (`https://t.me/s/<channel>`),
filters and structures genuine scholarships/admissions/jobs into natural Afghan Dari
and English via Gemini (`gemini-3.5-flash-lite`), and inserts new records into
Supabase `public.opportunities` without duplicating existing slugs.
"""

from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path
from typing import Any

import httpx
from bs4 import BeautifulSoup
from dotenv import load_dotenv

GEMINI_MODEL_URL = (
    "https://generativelanguage.googleapis.com/v1beta/models/"
    "gemini-3.5-flash-lite:generateContent"
)

ALLOWED_CATEGORIES = {"scholarship", "admission", "job", "internship"}
ALLOWED_FUNDING = {"fully_funded", "partial", "self_funded", "paid"}


def load_environment() -> None:
    """Force-load .env.local or .env locally so stale shell vars do not override."""
    root = Path(__file__).resolve().parent.parent
    env_local = root / ".env.local"
    env_file = root / ".env"
    if env_file.exists():
        load_dotenv(env_file, override=True)
    if env_local.exists():
        load_dotenv(env_local, override=True)


def clean_env(name: str, default: str = "") -> str:
    """Read an environment variable and strip surrounding whitespace and quotes."""
    return os.getenv(name, default).strip().strip('"').strip("'")


def normalize_channel(raw: str) -> str:
    """Normalize a channel username or URL into a clean Telegram handle."""
    cleaned = raw.strip()
    cleaned = re.sub(r"^https?://(t\.me|telegram\.me)/(s/)?", "", cleaned, flags=re.IGNORECASE)
    cleaned = cleaned.lstrip("@").strip("/")
    return cleaned


def build_supabase_headers(
    supabase_key: str, extra: dict[str, str] | None = None
) -> dict[str, str]:
    """Build PostgREST headers supporting both `sb_secret_...` and legacy `eyJ...` keys."""
    headers: dict[str, str] = {
        "User-Agent": "nexo-opportunity-sync/1.0",
        "apikey": supabase_key,
        "Content-Type": "application/json",
    }
    if supabase_key.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {supabase_key}"
    if extra:
        headers.update(extra)
    return headers


def handle_supabase_error(resp: httpx.Response, context: str) -> None:
    """Raise with clear diagnostics when Supabase returns 401/403 or other HTTP errors."""
    if resp.status_code in (401, 403):
        print(
            f"[ERROR] Supabase {resp.status_code} during {context}. "
            "Verify that SUPABASE_SERVICE_ROLE_KEY is a valid `sb_secret_...` or legacy "
            "`service_role` (`eyJ...`) key (not a publishable/anon key).\n"
            f"Response body: {resp.text}",
            file=sys.stderr,
        )
    elif resp.is_error:
        print(
            f"[ERROR] Supabase HTTP {resp.status_code} during {context}: {resp.text}",
            file=sys.stderr,
        )
    resp.raise_for_status()


def fetch_existing_slugs(
    client: httpx.Client, supabase_url: str, service_key: str, channel: str
) -> set[str]:
    """Query Supabase for already-imported slugs for a given channel."""
    endpoint = f"{supabase_url.rstrip('/')}/rest/v1/opportunities"
    headers = build_supabase_headers(service_key)
    params = {
        "select": "slug",
        "slug": f"like.tg-{channel.lower()}-*",
        "limit": "1000",
    }
    resp = client.get(endpoint, headers=headers, params=params, timeout=20.0)
    handle_supabase_error(resp, f"fetch_existing_slugs(@{channel})")
    rows = resp.json()
    return {row["slug"] for row in rows if isinstance(row, dict) and "slug" in row}


def scrape_telegram_channel(
    client: httpx.Client, channel: str
) -> list[dict[str, Any]]:
    """Fetch and parse `.tgme_widget_message` blocks from `https://t.me/s/{channel}`."""
    url = f"https://t.me/s/{channel}"
    headers = {
        "User-Agent": (
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
        ),
        "Accept-Language": "en-US,en;q=0.9",
    }
    resp = client.get(url, headers=headers, timeout=25.0, follow_redirects=True)
    print(f"GET {url} -> HTTP {resp.status_code}", flush=True)
    resp.raise_for_status()

    soup = BeautifulSoup(resp.text, "html.parser")
    wraps = soup.select(".tgme_widget_message_wrap")
    widgets = soup.select(".tgme_widget_message[data-post]")
    print(
        f"Parsed {len(wraps)} .tgme_widget_message_wrap and "
        f"{len(widgets)} .tgme_widget_message[data-post] blocks before filtering.",
        flush=True,
    )
    messages: list[dict[str, Any]] = []

    for widget in widgets:
        data_post = widget.get("data-post", "")
        if not data_post or "/" not in data_post:
            continue

        post_channel, msg_id = data_post.split("/", 1)
        msg_id = msg_id.strip()
        if not msg_id.isdigit():
            continue

        text_el = widget.select_one(".tgme_widget_message_text")
        if not text_el:
            continue

        raw_text = text_el.get_text("\n", strip=True)
        if len(raw_text) < 40:
            continue

        time_el = widget.select_one("time[datetime]")
        timestamp = time_el.get("datetime") if time_el else None

        outbound_links: list[str] = []
        for a in text_el.select("a[href]"):
            href = (a.get("href") or "").strip()
            if href.startswith("http") and "t.me/" not in href:
                outbound_links.append(href)

        slug = f"tg-{post_channel.lower()}-{msg_id}"
        post_url = f"https://t.me/{post_channel}/{msg_id}"

        messages.append(
            {
                "slug": slug,
                "post_url": post_url,
                "channel": post_channel,
                "msg_id": msg_id,
                "timestamp": timestamp,
                "text": raw_text,
                "outbound_links": outbound_links,
            }
        )

    return messages


def extract_with_gemini(
    client: httpx.Client, api_key: str, post: dict[str, Any]
) -> dict[str, Any] | None:
    """Use Gemini 3.5 Flash Lite to filter and structure a Telegram post into JSON."""
    system_prompt = (
        "You are an academic & career opportunity editor for NEXO (Afghanistan & regional audience). "
        "Analyze the Telegram post and return a single JSON object.\n\n"
        "Rules:\n"
        "1. If the post is spam, a channel promo, a motivational quote, meme, or NOT a real "
        "scholarship, university admission, job, or internship, set `is_opportunity` to false.\n"
        "2. Use natural, respectful Afghan Dari (دری) with proper Zero-Width Non-Joiners (نیم‌فاصله) "
        "such as کسب‌وکار، ثبت‌نام، دانشگاه‌ها، بورسیه‌ها، می‌سازیم، می‌گردد.\n"
        "3. NEVER claim or imply 'guaranteed admission' or 'guaranteed visa' (پذیرش تضمینی / ویزه تضمینی).\n"
        "4. `category` must be one of: scholarship, admission, job, internship.\n"
        "5. `funding_type` must be one of: fully_funded, partial, self_funded, paid.\n"
        "6. `deadline` must be `YYYY-MM-DD` if an exact future/specific date is mentioned, else null.\n"
        "7. `is_rolling` must be boolean (true if rolling/ongoing/no fixed deadline).\n\n"
        "Required JSON schema:\n"
        "{\n"
        '  "is_opportunity": boolean,\n'
        '  "category": "scholarship" | "admission" | "job" | "internship",\n'
        '  "funding_type": "fully_funded" | "partial" | "self_funded" | "paid",\n'
        '  "country_fa": string,\n'
        '  "country_en": string,\n'
        '  "title_fa": string,\n'
        '  "title_en": string,\n'
        '  "summary_fa": string,\n'
        '  "summary_en": string,\n'
        '  "details_fa": string,\n'
        '  "details_en": string,\n'
        '  "deadline": string | null,\n'
        '  "is_rolling": boolean,\n'
        '  "source_url": string,\n'
        '  "source_name": string\n'
        "}"
    )

    user_content = (
        f"Telegram Post URL: {post['post_url']}\n"
        f"Post Timestamp: {post['timestamp']}\n"
        f"Outbound Links: {', '.join(post['outbound_links']) or 'None'}\n\n"
        f"Post Text:\n{post['text']}"
    )

    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": f"{system_prompt}\n\n---\n\n{user_content}"}],
            }
        ],
        "generationConfig": {
            "responseMimeType": "application/json",
        },
    }

    resp = client.post(
        GEMINI_MODEL_URL,
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        json=payload,
        timeout=35.0,
    )
    if resp.status_code != 200:
        print(
            f"[ERROR] Gemini HTTP {resp.status_code} for {post['slug']}: {resp.text}",
            file=sys.stderr,
            flush=True,
        )
        resp.raise_for_status()

    data = resp.json()

    candidates = data.get("candidates") or []
    if not candidates:
        print(
            f"[WARN] Gemini returned no candidates for {post['slug']}: {resp.text}",
            file=sys.stderr,
            flush=True,
        )
        return None

    parts = candidates[0].get("content", {}).get("parts") or []
    if not parts:
        return None

    raw_json = parts[0].get("text", "").strip()
    if not raw_json:
        return None

    try:
        parsed = json.loads(raw_json)
    except json.JSONDecodeError as exc:
        print(
            f"[ERROR] Invalid JSON from Gemini for {post['slug']}: {exc}\nRaw: {raw_json}",
            file=sys.stderr,
            flush=True,
        )
        return None

    if not isinstance(parsed, dict) or not parsed.get("is_opportunity"):
        return None

    return parsed


def insert_opportunity(
    client: httpx.Client,
    supabase_url: str,
    service_key: str,
    slug: str,
    post: dict[str, Any],
    parsed: dict[str, Any],
    status_value: str,
) -> None:
    """Insert a structured opportunity into Supabase `public.opportunities`."""
    endpoint = f"{supabase_url.rstrip('/')}/rest/v1/opportunities"
    headers = build_supabase_headers(service_key, {"Prefer": "return=minimal"})

    category = parsed.get("category", "scholarship")
    if category not in ALLOWED_CATEGORIES:
        category = "scholarship"

    funding = parsed.get("funding_type", "partial")
    if funding not in ALLOWED_FUNDING:
        funding = "partial"

    deadline = parsed.get("deadline")
    if deadline and not re.match(r"^\d{4}-\d{2}-\d{2}$", str(deadline)):
        deadline = None

    fallback_source = (
        post["outbound_links"][0] if post["outbound_links"] else post["post_url"]
    )

    row = {
        "slug": slug,
        "category": category,
        "funding_type": funding,
        "country_fa": (parsed.get("country_fa") or "بین‌المللی").strip(),
        "country_en": (parsed.get("country_en") or "International").strip(),
        "title_fa": (parsed.get("title_fa") or "").strip(),
        "title_en": (parsed.get("title_en") or "").strip(),
        "summary_fa": (parsed.get("summary_fa") or "").strip(),
        "summary_en": (parsed.get("summary_en") or "").strip(),
        "details_fa": (parsed.get("details_fa") or "").strip(),
        "details_en": (parsed.get("details_en") or "").strip(),
        "deadline": deadline,
        "is_rolling": bool(parsed.get("is_rolling", deadline is None)),
        "source_url": (parsed.get("source_url") or fallback_source).strip(),
        "source_name": (
            parsed.get("source_name") or f"Telegram @{post['channel']}"
        ).strip(),
        "status": status_value,
        "is_featured": False,
    }

    resp = client.post(endpoint, headers=headers, json=row, timeout=20.0)
    handle_supabase_error(resp, f"insert_opportunity({slug})")


def main() -> int:
    load_environment()

    raw_channels = clean_env("TELEGRAM_CHANNELS", "Scholarships4Af") or "Scholarships4Af"
    channels = [normalize_channel(ch) for ch in raw_channels.split(",") if ch.strip()]
    channels = [ch for ch in channels if ch] or ["Scholarships4Af"]

    gemini_key = clean_env("GEMINI_API_KEY")
    supabase_url = clean_env("SUPABASE_URL") or clean_env("NEXT_PUBLIC_SUPABASE_URL")
    service_key = clean_env("SUPABASE_SERVICE_ROLE_KEY")
    auto_publish = clean_env("AUTO_PUBLISH", "true").lower() != "false"
    status_value = "published" if auto_publish else "draft"

    missing = [
        name
        for name, val in [
            ("TELEGRAM_CHANNELS", channels),
            ("GEMINI_API_KEY", gemini_key),
            ("SUPABASE_URL", supabase_url),
            ("SUPABASE_SERVICE_ROLE_KEY", service_key),
        ]
        if not val
    ]
    if missing:
        print(
            f"[ERROR] Missing required environment variables: {', '.join(missing)}",
            file=sys.stderr,
        )
        return 1

    total_checked = 0
    total_skipped = 0
    total_filtered_out = 0
    total_imported = 0

    with httpx.Client() as client:
        for channel in channels:
            print(f"\n--- Syncing @{channel} ---")
            try:
                existing_slugs = fetch_existing_slugs(
                    client, supabase_url, service_key, channel
                )
                posts = scrape_telegram_channel(client, channel)
            except Exception as exc:
                print(f"[WARN] Failed to fetch @{channel}: {exc}", file=sys.stderr)
                continue

            print(f"Found {len(posts)} posts on t.me/s/{channel}")

            for post in posts:
                total_checked += 1
                slug = post["slug"]

                if slug in existing_slugs:
                    total_skipped += 1
                    continue

                try:
                    parsed = extract_with_gemini(client, gemini_key, post)
                    if not parsed:
                        total_filtered_out += 1
                        continue

                    insert_opportunity(
                        client,
                        supabase_url,
                        service_key,
                        slug,
                        post,
                        parsed,
                        status_value,
                    )
                    existing_slugs.add(slug)
                    total_imported += 1
                    print(f"[IMPORTED] {slug} -> {parsed.get('title_en', '')[:70]}")
                except Exception as exc:
                    print(f"[WARN] Error processing {slug}: {exc}", file=sys.stderr)

    print("\n=== NEXO Telegram Sync Summary ===")
    print(f"Channels processed : {len(channels)}")
    print(f"Posts checked      : {total_checked}")
    print(f"Skipped (existing) : {total_skipped}")
    print(f"Filtered (non-opp) : {total_filtered_out}")
    print(f"Newly imported     : {total_imported} (status={status_value})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
