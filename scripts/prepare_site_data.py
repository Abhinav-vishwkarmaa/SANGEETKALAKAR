#!/usr/bin/env python3
"""Turn extracted site records into compact data files for the React portfolio."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "data" / "extracted"
OUT = ROOT / "src" / "data"


def load_pages() -> dict[str, dict]:
    pages = {}
    for line in (SRC / "pages.jsonl").open(encoding="utf-8"):
        page = json.loads(line)
        pages[page["url"].rstrip("/")] = page
    return pages


def clean(text: str) -> str:
    text = text.replace("\r", "\n")
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{2,}", "\n", text)
    lines = []
    skip = {
        "about us", "aims & objectives", "constitution", "who is who",
        "artist repository", "toggle navigation", "home", "english",
    }
    for line in text.split("\n"):
        item = line.strip(" \t-|")
        if not item or item.lower() in skip:
            continue
        if item.startswith("Official website") or item.startswith("The website is under"):
            continue
        lines.append(item)
    return "\n".join(lines).strip()


def excerpt(pages: dict, url: str, limit: int = 900) -> str:
    page = pages.get(url.rstrip("/"), {})
    text = clean(page.get("text") or "")
    heading = (page.get("heading") or "").strip()
    if heading and text.startswith(heading):
        text = text[len(heading):].strip()
    if len(text) > limit:
        cut = text[:limit].rsplit(" ", 1)[0]
        text = cut + "…"
    return text


def write(name: str, data) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / name).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def table_rows(tables: list, suffix: str) -> list[dict]:
    rows = []
    for table in tables:
        if not table["source_url"].rstrip("/").endswith(suffix):
            continue
        for row in table["rows"][1:]:
            cells = row.get("cells") or []
            if len(cells) < 2:
                continue
            rows.append({"cells": cells, "links": row.get("links") or []})
    return rows


def main() -> None:
    pages = load_pages()
    awards = json.loads((SRC / "awardees.json").read_text(encoding="utf-8"))
    events = json.loads((SRC / "events.json").read_text(encoding="utf-8"))
    publications = json.loads((SRC / "publications.json").read_text(encoding="utf-8"))
    images = json.loads((SRC / "images.json").read_text(encoding="utf-8"))
    tables = json.loads((SRC / "tables.json").read_text(encoding="utf-8"))

    slim_awards = []
    for item in awards:
        slim_awards.append({
            "name": re.sub(r"\s+", " ", item.get("name") or "").strip(),
            "year": (item.get("year") or "").strip(),
            "category": (item.get("category") or "").replace("messages.", "").replace("FolkMusic", "Folk Music").strip(),
            "award": item.get("award_type") or "",
            "image": item.get("image") or "",
            "profile": item.get("profile_pdf") or "",
        })

    slim_events = []
    for item in events:
        title = item["title"].strip()
        date = item.get("date", "").strip()
        slim_events.append({
            "title": title,
            "day": item.get("day", "").strip(),
            "month": item.get("month", "").strip(),
            "date": date,
            "detail": f"{title} is listed among the academy programmes" + (f" on {date}." if date else "."),
            "id": item["url"].rstrip("/").split("/")[-1],
        })

    gallery = []
    seen = set()
    for image in images:
        url = image.get("url") or ""
        if url in seen or not url.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
            continue
        source = image.get("found_on") or ""
        if "/photogallery/" not in source and "/public/uploads/media/" not in url and "/public/uploads/events/" not in url:
            continue
        seen.add(url)
        gallery.append({"url": url, "alt": image.get("alt") or "Performance photograph", "album": source.rstrip("/").split("/")[-1]})
        if len(gallery) >= 48:
            break

    notices = []
    for kind, suffix in (
        ("Announcement", "/announcements"),
        ("Press release", "/press-releases"),
        ("Vacancy", "/vacancy"),
        ("Tender", "/tenders"),
    ):
        for row in table_rows(tables, suffix):
            cells = row["cells"]
            title = cells[1] if kind == "Tender" and len(cells) > 1 else cells[0]
            if kind in ("Announcement", "Press release") and len(cells) > 1:
                title = cells[1]
            notices.append({
                "kind": kind,
                "title": title,
                "meta": " · ".join(cells[:4]),
                "link": (row["links"] or [""])[0],
            })

    content = {
        "about": excerpt(pages, "https://sangeetnatak.gov.in/about-us", 1100),
        "aims": excerpt(pages, "https://sangeetnatak.gov.in/aims-objetives", 1100),
        "constitution": excerpt(pages, "https://sangeetnatak.gov.in/constitution", 900),
        "museum": excerpt(pages, "https://sangeetnatak.gov.in/museum", 800),
        "library": excerpt(pages, "https://sangeetnatak.gov.in/library", 700),
        "grants": excerpt(pages, "https://sangeetnatak.gov.in/grants-institutions", 700),
        "sections": {
            "Music": excerpt(pages, "https://sangeetnatak.gov.in/sections/music", 900),
            "Dance": excerpt(pages, "https://sangeetnatak.gov.in/sections/dance", 900),
            "Drama": excerpt(pages, "https://sangeetnatak.gov.in/sections/drama", 900),
            "Puppetry": excerpt(pages, "https://sangeetnatak.gov.in/sections/puppetry", 700),
            "Folk and Tribal": excerpt(pages, "https://sangeetnatak.gov.in/sections/folk-and-tribal", 900),
            "Documentation": excerpt(pages, "https://sangeetnatak.gov.in/sections/documentation", 800),
        },
        "centres": [
            {"name": "Jawaharlal Nehru Manipur Dance Academy", "text": excerpt(pages, "https://sangeetnatak.gov.in/constituent-units-akademi/JNMDA", 520)},
            {"name": "Kathak Kendra", "text": excerpt(pages, "https://sangeetnatak.gov.in/constituent-units-akademi/kathak-kendra", 520)},
            {"name": "Rabindra Rangshala", "text": excerpt(pages, "https://sangeetnatak.gov.in/constituent-units-akademi/rabindra-rangshala", 520)},
            {"name": "Sattriya Kendra", "text": excerpt(pages, "https://sangeetnatak.gov.in/centres-of-the-akademi/sattriya-kendra", 520)},
            {"name": "Kutiyattam Kendra", "text": excerpt(pages, "https://sangeetnatak.gov.in/centres-of-the-akademi/kutiyattam-kendra", 520)},
            {"name": "Chhau Kendra", "text": excerpt(pages, "https://sangeetnatak.gov.in/centres-of-the-akademi/chhau-kendra", 520)},
            {"name": "North-East Centre", "text": excerpt(pages, "https://sangeetnatak.gov.in/centres-of-the-akademi/north-east-centre-guwahati", 520)},
            {"name": "Documentation Centre", "text": excerpt(pages, "https://sangeetnatak.gov.in/centres-of-the-akademi/documentation-centre", 520)},
        ],
        "people": [],
    }

    who = pages.get("https://sangeetnatak.gov.in/who-is-who", {})
    # Collect chairman-style cards from who-is-who pages if present.
    for url, page in pages.items():
        if "/who-is-who" not in url:
            continue
        text = clean(page.get("text") or "")
        name = re.search(r"Name:\s*(.+)", text)
        role = re.search(r"Designation:\s*(.+)", text)
        if name:
            content["people"].append({
                "name": name.group(1).strip(),
                "role": role.group(1).strip() if role else (page.get("heading") or "Office"),
            })
    if not content["people"] and who:
        content["people"].append({"name": "Dr Sandhya Purecha", "role": "Chairman"})

    write("awardees.json", slim_awards)
    write("events.json", slim_events)
    write("publications.json", publications)
    write("gallery.json", gallery)
    write("notices.json", notices)
    write("content.json", content)
    print({
        "awards": len(slim_awards),
        "events": len(slim_events),
        "publications": len(publications),
        "gallery": len(gallery),
        "notices": len(notices),
        "people": len(content["people"]),
    })


if __name__ == "__main__":
    main()
