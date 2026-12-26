#!/usr/bin/env python3
"""Refresh the StudentOne JKSSB notice feed from official JKSSB pages."""
import json, re, urllib.request
from html.parser import HTMLParser
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urljoin

BASE = "https://www.jkssb.nic.in/"
PAGES = [urljoin(BASE, "Advertisement.html"), urljoin(BASE, "Whatsnew.html")]
OUT = Path("data/live-notices.json")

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
    req=urllib.request.Request(url,headers={"User-Agent":"StudentOne-ContentBot/1.0 (educational notice index)"})
    with urllib.request.urlopen(req,timeout=25) as r: return r.read().decode("utf-8","replace")

records={}
for page in PAGES:
    try:
        parser=Links(); parser.feed(fetch(page))
        for title,href in parser.rows:
            title=" ".join(title.split())
            url=urljoin(page,href)
            host=url.split("/")[2].lower().removeprefix("www.") if "://" in url else ""
            if len(title)<8 or host!="jkssb.nic.in": continue
            url=url.replace("http://","https://",1)
            if not any(k in url.lower() for k in (".pdf","pdf","notice","advert","whatsnew","result","answer","calendar")) and page.endswith("Advertisement.html"): continue
            category="Advertisement" if any(k in title.lower() for k in ("advertisement","advert","recruitment")) else ("Exam / Answer key" if any(k in title.lower() for k in ("answer key","admit card","examination","exam","calendar")) else "Other updates")
            key=re.sub(r"[^a-z0-9]+","-",title.lower()).strip("-")[:90]
            records[key]={"id":"jkssb-"+key,"title":title,"date":"See official notice","category":category,"department":"Jammu and Kashmir Services Selection Board","summary":"Imported from the official JKSSB page. Open the source document for complete eligibility, vacancies, dates and instructions.","pdf":url if ".pdf" in url.lower() else None,"url":url,"source":page,"sourceName":"JKSSB official website","apply":BASE}
    except Exception as exc:
        print("Could not refresh",page,":",exc)

existing={}
if OUT.exists():
    try: existing=json.loads(OUT.read_text(encoding="utf-8"))
    except Exception: pass
# Preserve curated, source-reviewed entries where the crawler has no equivalent.
for n in existing.get("notices",[]):
    existing_key=n.get("id","")
    if existing_key and existing_key not in records: records[existing_key]=n
OUT.parent.mkdir(parents=True,exist_ok=True)
payload={"updated":datetime.now(timezone.utc).strftime("%d %b %Y %H:%M UTC"),"notices":list(records.values())[:100],"current":existing.get("current",[])}
OUT.write_text(json.dumps(payload,ensure_ascii=False,indent=2),encoding="utf-8")
print("Saved",len(payload["notices"]),"JKSSB notice records.")
