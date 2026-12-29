"""Bundle the portrait game for offline play."""
from base64 import b64encode
from pathlib import Path
import re

root = Path(__file__).parent
page = (root / 'index.html').read_text()
font = b64encode((root / 'jersey.ttf').read_bytes()).decode()
page = page.replace('url(jersey.ttf)', f'url(data:font/ttf;base64,{font})')
page = re.sub(r'<script src="([\w-]+\.js)[^"]*"></script>',
              lambda m: '<script>' + (root / m[1]).read_text() + '</script>', page)
license_text = (root / 'jersey-license.txt').read_text()
(root / 'battle-blitz.html').write_text(page + '<!--\n' + license_text + '\n-->')
