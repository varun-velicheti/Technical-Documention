"""Build a preview copy of the app (head bits + body, no document skeleton) in _artifact/index.html.
The preview host wraps the page in its own skeleton and serves assets/ beside it."""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text()
head = re.search(r'<head>(.*?)</head>', html, re.S).group(1)
body = re.search(r'<body>(.*?)</body>', html, re.S).group(1)
keep = [l for l in head.splitlines() if re.search(r'<title>|name="description"|fonts\.googleapis|app\.css', l)]
keep.insert(1, '<meta name="claude:viewport-fit-sides" content="cover">')
out = root / '_artifact' / 'index.html'
out.parent.mkdir(exist_ok=True)
out.write_text('\n'.join(keep) + '\n' + body.strip() + '\n')
print('wrote', out)
