#!/usr/bin/env python3
"""Refresh StudentOne feeds from official recruitment and public-information sources.

The crawler imports titles and links, not inferred eligibility or application status.
Curated summaries are retained and must be checked against the linked primary source.
"""
import json, re, urllib.request, xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urljoin, urlparse

BASE = "https://www.jkssb.nic.in/"
OUT = Path("data/live-notices.json")
HTML_SOURCES = [
    ("https://www.jkssb.nic.in/Advertisement.html", "JKSSB", "notices"),
    ("https://www.jkssb.nic.in/Whatsnew.html", "JKSSB", "notices"),
    ("https://www.upsc.gov.in/advertisements/", "UPSC", "notices"),
    ("https://ssc.gov.in/home/notice-board", "SSC", "notices"),
]
PIB_RSS = "https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=1"
HEADERS = {"User-Agent": "StudentOne-ContentBot/2.0 (educational public-information index)"}

class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.href=None; self.parts=[]; self.rows=[]
    def handle_starttag(self, tag, attrs):
        if tag.lower()=="a":
            self.href=dict(attrs).get("href"); self.parts=[]
    def handle_data(self, data):
        if self.href is not None: self.parts.append(data.strip())
    def handle_endtag(self, tag):
        if tag.lower()=="a" and self.href is not None:
            title=" ".join(x for x in self.parts if x)
            if title: self.rows.append((title,self.href))
            self.href=None; self.parts=[]

def fetch(url):
    req=urllib.request.Request(url,headers=HEADERS)
    with urllib.request.urlopen(req,timeout=30) as r: return r.read()

def clean_url(url):
    p=urlparse(url)
    if p.scheme not in ("http","https"): return None
    if not p.netloc: return None
    return url.replace("http://","https://",1)

def classify_notice(title):
    t=title.lower()
    if any(k in t for k in ("advertisement","recruitment","vacancy","invites online","applications are invited")):
        return "Advertisement"
    if any(k in t for k in ("answer key","admit card","examination","exam","result","calendar","skill test")):
        return "Exam / Answer key"
    return "Other updates"

def import_html_sources(notices):
    for page, authority, _ in HTML_SOURCES:
        try:
            parser=Links(); parser.feed(fetch(page).decode("utf-8","replace"))
            for title,href in parser.rows:
                title=" ".join(title.split())
                url=clean_url(urljoin(page,href))
                if not url or len(title)<10: continue
                host=urlparse(url).netloc.lower().removeprefix("www.")
                allowed={"jkssb.nic.in","upsc.gov.in","ssc.gov.in"}
                if host not in allowed: continue
                low=title.lower()
                if not any(k in low for k in ("advert","recruit","vacan","notice","result","answer","exam","calendar","application","selection","corrigendum","schedule","document verification")): continue
                key=re.sub(r"[^a-z0-9]+","-",authority.lower()+"-"+title.lower()).strip("-")[:100]
                notices.setdefault(key,{
                    "id":"auto-"+key,"title":title,"date":"See official notice",
                    "category":classify_notice(title),"department":authority+" · official notice",
                    "summary":"Imported from the recruiting authority's official website. Open the original notice to verify vacancies, eligibility, application dates and current status.",
                    "url":url,"source":page,"sourceName":authority+" official website",
                    "apply":page
                })
            print("Imported",authority,"source page")
        except Exception as exc:
            print("Could not refresh",page,":",exc)

def import_pib_rss(current):
    try:
        root=ET.fromstring(fetch(PIB_RSS))
        for item in root.findall(".//item"):
            title=(item.findtext("title") or "").strip()
            link=(item.findtext("link") or "").strip()
            description=re.sub(r"<[^>]+>"," ",item.findtext("description") or "")
            description=" ".join(description.split())
            if not title or not link: continue
            link=clean_url(link)
            if not link or urlparse(link).netloc.lower().removeprefix("www.") not in {"pib.gov.in"}: continue
            key=re.sub(r"[^a-z0-9]+","-",title.lower()).strip("-")[:90]
            current.setdefault("pib-"+key,{
                "id":"pib-"+key,"date":(item.findtext("pubDate") or "See PIB release").strip(),
                "category":"India","title":title,
                "body":(description[:900] if description else "Official Government of India press release. Open the source for the full announcement and context."),
                "source":link,"sourceName":"Press Information Bureau · Government of India"
            })
    except Exception as exc:
        print("Could not refresh PIB RSS:",exc)

existing={}
if OUT.exists():
    try: existing=json.loads(OUT.read_text(encoding="utf-8"))
    except Exception as exc: print("Could not read existing feed:",exc)

notices={}
import_html_sources(notices)
# Preserve source-reviewed entries and directly verified recruitment details.
for n in existing.get("notices",[]):
    key=n.get("id") or n.get("title")
    if key: notices[key]=n

current={}
import_pib_rss(current)
for n in existing.get("current",[]):
    key=n.get("id") or n.get("title")
    if key: current[key]=n

OUT.parent.mkdir(parents=True,exist_ok=True)
payload={
    "updated":datetime.now(timezone.utc).strftime("%d %b %Y %H:%M UTC"),
    "notices":list(notices.values())[:150],
    "current":list(current.values())[:100]
}
OUT.write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding="utf-8")
print("Saved",len(payload["notices"]),"recruitment/exam records and",len(payload["current"]),"current-affairs records.")
