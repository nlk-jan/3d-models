#!/usr/bin/env python3
"""Builds the website in docs/ from the models folder.

Run from anywhere:  pip install markdown && python3 tools/build_site.py
Each model needs README.md and model.json. A 3D view also needs cad/model.glb.
"""
import html, json, re, shutil
from pathlib import Path
import markdown

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'docs'
REPO = 'https://github.com/nlk-jan/3d-models'
SITE = 'https://nlk-jan.github.io/3d-models'
esc = html.escape

CSS = (ROOT / 'tools/site.css').read_text()


def page(title, body, up, summary=''):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(summary)}">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="{up}site.css">
</head>
<body>
<header class="top"><a href="{up}index.html">3D models</a><a href="{REPO}">GitHub</a></header>
<main>
{body}
</main>
<footer>Models are made from measurements of single used parts and come without any guarantee. Check the sizes against your own part, and have someone qualified check a design before it's made or used.</footer>
</body>
</html>
'''


def render(source, slug, up):
    """Turns a Markdown file into HTML, and points its links at the site or at GitHub."""
    text = markdown.markdown(source.read_text(), extensions=['tables', 'sane_lists', 'fenced_code', 'toc'])
    folder = ROOT / 'models' / slug

    def fix(match):
        attr, link = match.group(1), html.unescape(match.group(2))
        if re.match(r'[a-z]+:|#', link):
            return match.group(0)
        target = (source.parent / link).resolve()
        if target == ROOT / 'README.md':
            new = up + 'index.html'
        elif target.suffix == '.md' and target.parent in (folder, folder / 'docs'):
            new = f'{up}models/{slug}/' + ('index' if target.stem == 'README' else target.stem) + '.html'
        elif target.parent == folder / 'images':
            new = f'{up}models/{slug}/images/{target.name}'
        else:
            if not target.exists():
                raise SystemExit(f'{source}: broken link {link}')
            new = f"{REPO}/{'tree' if target.is_dir() else 'blob'}/main/{target.relative_to(ROOT)}"
        return f'{attr}="{esc(new)}"'

    text = re.sub(r'(href|src)="([^"]*)"', fix, text)
    return text.replace('<table>', '<div class="wide"><table>').replace('</table>', '</table></div>')


def build():
    keep = OUT / 'viewer/viewer.js'
    viewer = keep.read_bytes() if keep.exists() else None
    shutil.rmtree(OUT, ignore_errors=True)
    (OUT / 'viewer').mkdir(parents=True)
    (OUT / '.nojekyll').touch()
    (OUT / 'site.css').write_text(CSS)
    shutil.copy(ROOT / 'tools/viewer/index.html', OUT / 'viewer/index.html')
    if viewer:
        (OUT / 'viewer/viewer.js').write_bytes(viewer)
    cards = []
    for folder in sorted((ROOT / 'models').iterdir()):
        if not (folder / 'model.json').exists():
            continue
        slug, info = folder.name, json.loads((folder / 'model.json').read_text())
        out = OUT / 'models' / slug
        out.mkdir(parents=True)
        shutil.copytree(folder / 'images', out / 'images')
        up = '../../'
        body = render(folder / 'README.md', slug, up)
        body = re.sub(r'<p><a href="[^"]*index\.html">All models</a>.*?</p>\n?', '', body, count=1)
        glb = folder / 'cad/model.glb'
        if glb.exists() and 'viewer' in info:
            shutil.copy(glb, out / 'model.glb')
            (out / 'viewer.json').write_text(json.dumps({'title': info['title'], **info['viewer']}))
            frame = f'<iframe class="view" src="{up}viewer/?model={slug}" title="3D view of {esc(info["title"])}" allow="fullscreen"></iframe>'
            code = f'<iframe src="{SITE}/viewer/?model={slug}" title="{esc(info["title"])}" width="100%" height="520" style="border:0" loading="lazy"></iframe>'
            body = body.replace('</h1>', '</h1>\n' + frame + '\n<p class="hint">Drag to turn the model. Tap a part\'s name to hide it.</p>', 1)
            body += f'<h2 id="embed">Show this 3D view on your website</h2>\n<p>Paste this into any page that accepts HTML:</p>\n<pre><code>{esc(code)}</code></pre>'
        downloads = [f for f in sorted((folder / 'cad').iterdir()) if f.suffix.lower() in ('.step', '.stl', '.3mf')]
        if downloads:
            items = ''.join(f'<li><a href="{REPO}/raw/main/{f.relative_to(ROOT)}">{f.name}</a> <span>{max(1, f.stat().st_size // 1024)} kB</span></li>' for f in downloads)
            body += f'\n<h2 id="downloads">CAD downloads</h2>\n<p>Read the <a href="{REPO}/blob/main/{(folder / "cad").relative_to(ROOT)}/README.md">notes on these files</a> before making anything from them.</p>\n<ul class="files">{items}</ul>'
        (out / 'index.html').write_text(page(info['title'], body, up, info['summary']))
        for doc in sorted((folder / 'docs').glob('*.md')):
            back = f'<p class="back"><a href="index.html">{esc(info["title"])}</a></p>\n'
            name = re.search(r'^# (.+)', doc.read_text(), re.M).group(1)
            (out / f'{doc.stem}.html').write_text(page(f"{name}: {info['title']}", back + render(doc, slug, up), up, info['summary']))
        cards.append(f'''<li><a href="models/{slug}/index.html"><img src="models/{slug}/images/{esc(info['image'])}" alt="">
<div><h2>{esc(info['title'])}</h2><p>{esc(info['summary'])}</p><p class="status">{esc(info['status'])}</p></div></a></li>''')
        print('built', slug)
    intro = '<h1>3D models</h1>\n<p class="lead">Models and service documentation for real parts and devices, so they can be repaired instead of replaced.</p>'
    (OUT / 'index.html').write_text(page('3D models', f'{intro}\n<ul class="cards">\n' + '\n'.join(cards) + '\n</ul>', '', 'Models and service documentation for real parts and devices.'))


if __name__ == '__main__':
    build()
