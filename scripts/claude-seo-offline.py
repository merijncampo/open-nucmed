#!/usr/bin/env python3
"""Summarize Claude SEO's local HTML findings; never fetch pages or headers.

Install Claude SEO and its Python dependencies separately, then pass the path to
its scripts directory. This is an advisory report, not a ranking/medical gate.
"""
import argparse
from collections import Counter
from pathlib import Path
import sys

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--seo-scripts', required=True, type=Path)
parser.add_argument('--dist', default=Path('dist/client'), type=Path)
parser.add_argument('--base-url', default='https://open-nucmed.org')
args = parser.parse_args()
sys.path.insert(0, str(args.seo_scripts.resolve()))
try:
    from page_checks import run_checks
except ImportError as exc:
    parser.error(f'Cannot import Claude SEO page_checks and its dependencies: {exc}')

pages = sorted(args.dist.rglob('*.html'))
if not pages:
    parser.error(f'No HTML files in {args.dist}; build the site first')
counts = Counter()
examples = {}
for page in pages:
    relative = page.relative_to(args.dist).as_posix()
    route = '' if relative == 'index.html' else relative.removesuffix('index.html')
    result = run_checks(page.read_text(encoding='utf-8'), args.base_url.rstrip('/') + '/' + route)
    for finding in result['findings']:
        key = (finding['severity'], finding['id'])
        counts[key] += 1
        examples.setdefault(key, relative)
print(f'{len(pages)} local HTML files; no HTTP headers or live indexing checked')
for (severity, check), count in sorted(counts.items()):
    print(f'{severity:8} {check:36} {count:3}  example: {examples[(severity, check)]}')
print('Advisory only: interpret noindex, canonicals and other findings in context.')
