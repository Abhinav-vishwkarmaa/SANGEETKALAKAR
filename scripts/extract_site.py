#!/usr/bin/env python3
"""Extract public pages from https://sangeetnatak.gov.in/ into structured JSON."""

from __future__ import annotations

import json
import re
import subprocess
import time
from html import unescape
from pathlib import Path
from urllib.parse import urljoin, urlparse, urldefrag

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "data" / "extracted"
RAW = ROOT / "data" / "raw"
COOKIE = Path("/tmp/sna-extract.ck")
HOSTS = {"sangeetnatak.gov.in", "www.sangeetnatak.gov.in"}
UA = "Mozilla/5.0 (compatible; SangeetKalakarPublicExtract/1.0)"
SKIP_EXT = {
    ".pdf", ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".css", ".js",
    ".zip", ".doc", ".docx", ".mp4", ".mp3", ".xls", ".xlsx", ".ppt", ".pptx",
    ".ico", ".woff", ".woff2", ".ttf",
}
MAX_PAGES = 900


def curl(url: str, data: dict | None = None, headers: list[str] | None = None) -> tuple[int, bytes]:
    cmd = [
        "curl", "-sS", "-L", "--max-time", "60",
        "-A", UA, "-c", str(COOKIE), "-b", str(COOKIE),
        "-w", "\n%{http_code}",
    ]
    for header in headers or []:
        cmd.extend(["-H", header])
    if data is not None:
        cmd.extend(["-X", "POST"])
        for key, value in data.items():
            cmd.extend(["--data-urlencode", f"{key}={value}"])
    cmd.append(url)
    last_error = "request failed"
    status, body = 0, b""
    for attempt in range(3):
        proc = subprocess.run(cmd, capture_output=True)
        if proc.returncode != 0:
            last_error = proc.stderr.decode("utf-8", "replace")[:400]
            time.sleep(0.6 * (attempt + 1))
            continue
        raw = proc.stdout
        nl = raw.rfind(b"\n")
        body, code = raw[:nl], raw[nl + 1:].strip()
        status = int(code) if code.isdigit() else 0
        if status and status < 500:
            return status, body
        last_error = f"HTTP {status}"
        time.sleep(0.6 * (attempt + 1))
    raise RuntimeError(last_error)


def normalize(url: str) -> str | None:
    url, _frag = urldefrag(url.strip())
    if not url or url.startswith(("javascript:", "mailto:", "tel:")):
        return None
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        return None
    host = parsed.netloc.lower()
    if host not in HOSTS:
        return None
    path = parsed.path or "/"
    if any(path.lower().endswith(ext) for ext in SKIP_EXT):
        return None
    if path.startswith("/public/"):
        return None
    query = f"?{parsed.query}" if parsed.query else ""
    return f"https://sangeetnatak.gov.in{path}{query}".rstrip("/") or "https://sangeetnatak.gov.in"


def strip_tags(html: str) -> str:
    html = re.sub(r"<br\s*/?>", "\n", html, flags=re.I)
    html = re.sub(r"</(p|div|li|tr|h1|h2|h3|h4|article)>", "\n", html, flags=re.I)
    html = re.sub(r"<[^>]+>", " ", html)
    text = unescape(html)
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    return text.strip()


def extract_links(html: str, base: str) -> list[tuple[str, str]]:
    found = []
    for href, text in re.findall(r'<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)</a>', html, re.I):
        label = strip_tags(text)
        abs_url = urljoin(base, unescape(href))
        found.append((abs_url, label))
    return found


def extract_main(html: str) -> str:
    cleaned = re.sub(r"<script[\s\S]*?</script>", " ", html, flags=re.I)
    cleaned = re.sub(r"<style[\s\S]*?</style>", " ", cleaned, flags=re.I)
    match = re.search(
        r'(<div class="tab-content[\s\S]*?)(?=<footer|id="footer"|class="footer)',
        cleaned,
        re.I,
    )
    if not match:
        match = re.search(r'(<div class="container aim[\s\S]*?)(?=<footer|id="footer")', cleaned, re.I)
    chunk = match.group(1) if match else cleaned
    return strip_tags(chunk)


def page_title(html: str) -> str:
    match = re.search(r"<title>([\s\S]*?)</title>", html, re.I)
    return strip_tags(match.group(1)) if match else ""


def heading(html: str) -> str:
    match = re.search(r'<h3 class="hdng"[^>]*>([\s\S]*?)</h3>', html, re.I)
    return strip_tags(match.group(1)) if match else ""


def parse_awardees(html: str) -> list[dict]:
    parts = re.split(r'<div class="col-md-3[^"]*award-image-controller">', html)
    records = []
    for part in parts[1:]:
        name_match = re.search(r"<b>([\s\S]*?)</b>", part, re.I)
        paragraphs = [strip_tags(p) for p in re.findall(r"<p>([\s\S]*?)</p>", part, re.I)]
        paragraphs = [p for p in paragraphs if p and p.lower() != "view profile"]
        image = re.search(r'src="([^"]+)"', part)
        pdf = re.search(r'href="([^"]+\.pdf)"', part, re.I)
        name = strip_tags(name_match.group(1)) if name_match else (paragraphs[0] if paragraphs else "")
        if not name:
            continue
        year = paragraphs[1] if len(paragraphs) > 1 else ""
        category = paragraphs[2] if len(paragraphs) > 2 else ""
        if name_match and paragraphs:
            year = paragraphs[0] if re.fullmatch(r"\d{4}-?", paragraphs[0].strip()) else year
            if paragraphs and paragraphs[0] == name:
                year = paragraphs[1] if len(paragraphs) > 1 else ""
                category = paragraphs[2] if len(paragraphs) > 2 else ""
        records.append({
            "name": name,
            "year": year,
            "category": category,
            "image": unescape(image.group(1)) if image else "",
            "profile_pdf": unescape(pdf.group(1)) if pdf else "",
        })
    return records


def parse_events(html: str) -> list[dict]:
    events = []
    for article in re.findall(r"<article class=\"event[\s\S]*?</article>", html, re.I):
        day = strip_tags(re.search(r'class="day">([\s\S]*?)</div>', article).group(1)) if re.search(r'class="day">', article) else ""
        month = strip_tags(re.search(r'class="month">([\s\S]*?)</div>', article).group(1)) if re.search(r'class="month">', article) else ""
        link = re.search(r'href="([^"]+)"[^>]*>([\s\S]*?)</a>', article)
        info = strip_tags(re.search(r'class="additional-info">([\s\S]*?)</div>', article).group(1)) if re.search(r'class="additional-info">', article) else ""
        if not link:
            continue
        events.append({
            "title": strip_tags(link.group(2)),
            "url": unescape(link.group(1)),
            "day": day,
            "month": month,
            "date": info,
        })
    return events


def parse_tables(html: str, source: str) -> list[dict]:
    tables = []
    for table in re.findall(r"<table[\s\S]*?</table>", html, re.I):
        rows = []
        for row in re.findall(r"<tr[\s\S]*?</tr>", table, re.I):
            cells = [strip_tags(cell) for cell in re.findall(r"<t[dh][^>]*>([\s\S]*?)</t[dh]>", row, re.I)]
            links = [unescape(link) for link in re.findall(r'href="([^"]+)"', row, re.I)]
            cells = [cell for cell in cells if cell]
            if cells or links:
                rows.append({"cells": cells, "links": links})
        if len(rows) > 1:
            tables.append({"source_url": source, "rows": rows})
    return tables


def parse_images(html: str, source: str) -> list[dict]:
    images = []
    for src, alt in re.findall(r'<img[^>]+src="([^"]+)"[^>]*(?:alt="([^"]*)")?', html, re.I):
        if "/public/uploads/" not in src and "/photogallery/" not in src:
            continue
        if src.endswith(("/pdf.png", "footer-logo.png", "comman_banner.jpg")):
            continue
        images.append({"url": unescape(src), "alt": unescape(alt or ""), "found_on": source})
    return images


def parse_publications(html: str, source: str) -> list[dict]:
    items = []
    for row in re.findall(r"<tr>([\s\S]*?)</tr>", html, re.I):
        if "Author" not in row and "Publishing Year" not in row and "Price" not in row:
            continue
        image = re.search(r'src="([^"]+)"', row)
        title_match = re.search(r"<td>([\s\S]*?)<br", row, re.I)
        author = re.search(r"Author:\s*</b>\s*([^<]+)", row, re.I)
        year = re.search(r"Publishing Year:\s*</b>\s*([^<]+)", row, re.I)
        price = re.search(r"Price:\s*</b>\s*([^<]+)", row, re.I)
        title = strip_tags(title_match.group(1)) if title_match else ""
        if not title:
            continue
        items.append({
            "title": title,
            "author": strip_tags(author.group(1)) if author else "",
            "year": strip_tags(year.group(1)) if year else "",
            "price": strip_tags(price.group(1)) if price else "",
            "image": unescape(image.group(1)) if image else "",
            "source_url": source,
        })
    return items


def seed_urls() -> list[str]:
    seeds = ["https://sangeetnatak.gov.in", "https://sangeetnatak.gov.in/sitemap"]
    sitemap = RAW / "sitemap.html"
    if sitemap.exists():
        html = sitemap.read_text(errors="replace")
        for href, _label in extract_links(html, "https://sangeetnatak.gov.in/sitemap"):
            normal = normalize(href)
            if normal:
                seeds.append(normal)
    extra = [
        "/announcements", "/press-releases", "/vacancy", "/vacancy-archive",
        "/tenders", "/tenders-archive", "/media-coverage", "/video-gallery",
        "/live-webcast", "/latest-updates", "/help", "/photogallery/40",
        "/award-honours/amrit-awards",
    ]
    seeds.extend(f"https://sangeetnatak.gov.in{path}" for path in extra)
    ordered = []
    seen = set()
    for url in seeds:
        normal = normalize(url)
        if normal and normal not in seen:
            seen.add(normal)
            ordered.append(normal)
    return ordered


def crawl() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    pages_path = OUT / "pages.jsonl"
    queue = seed_urls()
    seen = set(queue)
    pages = []
    events = []
    publications = []
    documents = []
    tables = []
    images = []
    external = set()
    pages_path.write_text("", encoding="utf-8")

    while queue and len(pages) < MAX_PAGES:
        url = queue.pop(0)
        try:
            status, body = curl(url)
        except Exception as exc:
            record = {"url": url, "status": 0, "error": str(exc), "title": "", "heading": "", "text": ""}
            pages.append(record)
            with pages_path.open("a", encoding="utf-8") as handle:
                handle.write(json.dumps(record, ensure_ascii=False) + "\n")
            print(f"ERR {url} {exc}", flush=True)
            continue
        html = body.decode("utf-8", "replace")
        record = {
            "url": url,
            "status": status,
            "title": page_title(html),
            "heading": heading(html),
            "text": extract_main(html) if status == 200 else "",
        }
        pages.append(record)
        with pages_path.open("a", encoding="utf-8") as handle:
            handle.write(json.dumps(record, ensure_ascii=False) + "\n")
        if status != 200:
            print(f"{status} {url}", flush=True)
            time.sleep(0.1)
            continue
        for href, label in extract_links(html, url):
            parsed = urlparse(href)
            if parsed.netloc and parsed.netloc.lower() not in HOSTS:
                if parsed.scheme in ("http", "https"):
                    external.add(href.split("#")[0])
                continue
            lower = href.lower()
            if "/public/uploads/" in lower or lower.endswith(".pdf"):
                documents.append({"url": unescape(href), "label": label, "found_on": url})
            normal = normalize(href)
            if normal and normal not in seen:
                seen.add(normal)
                queue.append(normal)
        events.extend(parse_events(html))
        publications.extend(parse_publications(html, url))
        tables.extend(parse_tables(html, url))
        images.extend(parse_images(html, url))
        print(f"{status} {len(pages):03d} {url} queue={len(queue)}", flush=True)
        time.sleep(0.15)

    # Deduplicate events and publications.
    event_map = {}
    for event in events:
        event_map[event["url"]] = event
    pub_map = {}
    for item in publications:
        pub_map[(item["title"], item["author"], item["year"], item["source_url"])] = item
    doc_map = {}
    for doc in documents:
        doc_map[doc["url"]] = doc
    image_map = {}
    for image in images:
        image_map[image["url"]] = image

    (OUT / "events.json").write_text(json.dumps(list(event_map.values()), ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT / "publications.json").write_text(json.dumps(list(pub_map.values()), ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT / "documents.json").write_text(json.dumps(list(doc_map.values()), ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT / "tables.json").write_text(json.dumps(tables, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT / "images.json").write_text(json.dumps(list(image_map.values()), ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT / "external_links.json").write_text(json.dumps(sorted(external), ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"pages={len(pages)} events={len(event_map)} publications={len(pub_map)} documents={len(doc_map)} images={len(image_map)}")


def fetch_awards() -> None:
    status, body = curl("https://sangeetnatak.gov.in/award-honours/awardees")
    html = body.decode("utf-8", "replace")
    token_match = re.search(r'name="csrf-token"[^>]*content="([^"]+)"', html)
    if not token_match or status != 200:
        raise RuntimeError(f"could not read awards page ({status})")
    token = token_match.group(1)
    year_block = re.search(r'<select class="filter_drop1"[\s\S]*?</select>', html)
    years = []
    if year_block:
        years = [unescape(opt).strip() for opt in re.findall(r"<option[^>]*>\s*([^<]*?)\s*</option>", year_block.group(0))]
    types = [
        ("1", "Sangeet Natak Akademi Fellowship (Ratna Sadasya)"),
        ("2", "Sangeet Natak Akademi Award (Akademi Puraskar)"),
        ("4", "Sangeet Natak Akademi Yuva Puraskar"),
        ("5", "Sangeet Natak Akademi Amrit Awards"),
    ]
    queries = [(type_id, "", name) for type_id, name in types]
    queries.append(("", "", "All awards"))

    records = []
    seen = set()
    for type_id, year, award_name in queries:
        status, payload = curl(
            "https://sangeetnatak.gov.in/filter",
            data={"_token": token, "type": type_id, "year": year, "param": ""},
            headers=[
                "X-Requested-With: XMLHttpRequest",
                "Accept: application/json",
                "Referer: https://sangeetnatak.gov.in/award-honours/awardees",
            ],
        )
        label = award_name
        if status != 200:
            print(f"award {status} {label}")
            time.sleep(0.2)
            continue
        try:
            data = json.loads(payload.decode("utf-8", "replace"))
        except json.JSONDecodeError:
            print(f"award bad json {label}")
            continue
        batch = parse_awardees(data.get("html") or "")
        added = 0
        for record in batch:
            key = (record["name"], record["year"], record["category"], record["profile_pdf"])
            if key in seen:
                continue
            seen.add(key)
            record["award_type"] = award_name if type_id else ""
            records.append(record)
            added += 1
        print(f"award {label} got={len(batch)} new={added}", flush=True)
        time.sleep(0.2)

    (OUT / "awardees.json").write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"awardees={len(records)}")


def main() -> None:
    crawl()
    fetch_awards()
    summary = {
        "source": "https://sangeetnatak.gov.in/",
        "pages": sum(1 for _ in (OUT / "pages.jsonl").open(encoding="utf-8")),
        "events": len(json.loads((OUT / "events.json").read_text(encoding="utf-8"))),
        "publications": len(json.loads((OUT / "publications.json").read_text(encoding="utf-8"))),
        "documents": len(json.loads((OUT / "documents.json").read_text(encoding="utf-8"))),
        "images": len(json.loads((OUT / "images.json").read_text(encoding="utf-8"))),
        "tables": len(json.loads((OUT / "tables.json").read_text(encoding="utf-8"))),
        "awardees": len(json.loads((OUT / "awardees.json").read_text(encoding="utf-8"))),
        "note": "Public English pages, linked documents, and the awards directory. PDF and image files are catalogued by URL and not downloaded.",
    }
    (OUT / "index.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
