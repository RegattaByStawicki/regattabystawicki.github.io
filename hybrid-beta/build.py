"""Pack a separate H-03 from the stock beta without changing its files."""
import re,sys
from pathlib import Path
src=Path(__file__).resolve().parent
beta=src.parent/'gra-beta'
def read(p):return p.read_text(encoding='utf8')
html=read(beta/'index.html')
def replace_once(a,b):
 global html
 assert html.count(a)==1,a
 html=html.replace(a,b)
replace_once('Regatta by Stawicki — REGATTA+', 'REGATTA · BETA H-03 | Dąbie')
replace_once('l=(38+110*Math.min(Gg/.7,1))*t','l=(window.h03Helm?(68+42*Math.min(Gg/.72,1)):(38+110*Math.min(Gg/.7,1)))*t')
replace_once('xo(it.target+a*l)','xo(window.h03Helm?Math.max(-36,Math.min(36,it.target+a*l)):it.target+a*l)')
replace_once("E.heading=Mt(E.heading+E.yawRate*n)", "E.heading=Mt(E.heading+(window.h03Assist||E.yawRate)*n)")
def script(js):
 return '<script>'+re.sub('</script',lambda m:'<\\/script',js,flags=re.I)+'</script>'
def inline(m):
 name=m[1]
 js=read(src.parent/name[1:] if name.startswith('/') else beta/name)
 if name=='akwen-dabie.js':
  js=js[:js.index('  /* ---------- akwen „Szczecin')]+js[js.index('  function setAkwen'):]
  js=js[:js.index("    if (name === 'szczecin')")]+js[js.index("    if (name === 'dabie')"):]
  js=re.sub(r'''(data-ak="dabie".*?</button>') \+\s*'.*?data-ak="szczecin".*?</button>';''',r'\1;',js)
  js=re.sub(' · Szczecin 1:1 = .*?\\(dane GUGiK i OSM\\)','',js)
  js=js.replace("let saved = 'swi'","let saved = 'dabie'").replace("getItem(LSK)) || 'swi'","getItem(LSK)) || 'dabie'")
  assert 'WORLD_LIB' not in js and 'data-ak="szczecin"' not in js
 return script(js)
html=re.sub(r'<script src="([^"]+)"></script>',inline,html)
replace_once('</body>',script(read(src/'trial.js'))+'\n</body>')
# Keep test preferences, autosaves and settings separate.
html=re.sub(r'\blocalStorage\.(getItem|setItem|removeItem)\(',r'localStorage.\1("h03."+',html)
assert '/World/' not in html
Path(sys.argv[1] if len(sys.argv)>1 else 'Regatta-Beta-H03.html').write_text(html,encoding='utf8')
