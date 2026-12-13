"""Pack a separate H-04 from the stock beta without changing its files."""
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
replace_once('Regatta by Stawicki — REGATTA+', 'REGATTA · BETA H-04 | Dąbie')
replace_once('l=(38+110*Math.min(Gg/.7,1))*t','l=(window.h03Helm?(68+42*Math.min(Gg/.72,1)):(38+110*Math.min(Gg/.7,1)))*t')
replace_once('xo(it.target+a*l)','xo(window.h03Helm?Math.max(-36,Math.min(36,it.target+a*l)):it.target+a*l)')
replace_once("E.heading=Mt(E.heading+E.yawRate*n)", "E.heading=Mt(E.heading+(window.h03Assist||E.yawRate)*n)")
def section(left,right,code):
 global html
 assert html.count(left)==1,left
 a=html.index(left)
 b=html.index(right,a)
 html=html[:a]+code+html[b:]
section('function Dv(n){','var Hv=',read(src/'rig.js')+'\n')
section('let u=-Math.sign(t||1)*(8+E.sheet*72)','Qi.scale.y=Math.max(E.grot','h4SetRig(n,t);')
replace_once('rt(me(N*oe*.8,k+e.mastLen*.76,-re),le,Fe*.9,!1)','h4Runner(t,N,me(N*oe*1.6,k+e.mastLen*.76,.015),le,e.boomY)')
section('let a=xi.rotation.y,l=2.45-.45','d=Math.sign(a||1)','let a=xi.rotation.y,c=h4Clew.x,h=h4Clew.z,u=h4Clew.y,')
section('h=Math.min(Math.max((s-30)/150,0),1);Xe.lastMatch=', 'let d=Math.min(se.speed+', 'h=h4Loads(t);Xe.lastMatch=h.match;Xe.lastLuff=h.luff;let u=h.power;')
replace_once('Math.min(i/(Math.PI/2),1)*(c+x*.5+v*.5)','(h.heel*c+Math.min(i/(Math.PI/2),1)*(x+v)*.5)')
replace_once('Math.abs(xi.rotation.y)>1.22&&E.fok>.4','Math.abs(xi.rotation.y)>1.22&&E.fok>.4&&Math.abs(t)<1.22')
replace_once('function zv(){let n=je.leads','function zv(){let gn=3.1*ai.scale.z,n=je.leads')
replace_once('var Lv={};','window.h4Trim=()=>h4Air(Pn()).sheet;var Lv={};')
replace_once('const twa = Math.abs(R.Pn()) * 180 / Math.PI, t = clamp((twa - 30) / 150, 0, 1) + 0.03;', 'const t = window.h4Trim();')
replace_once('float shadow = getShadowMask();','float shadow = mix(0.54, 1.0, getShadowMask());')
replace_once('membrane:{base:"#24272c"', 'membrane:{base:"#404a57"')
replace_once('fibre:"rgba(150,158,170,0.22)"','fibre:"rgba(179,194,208,0.40)"')
replace_once('us.copy(ni).addScaledVector(ds,-13*o),us.y+=5.5*o,Gi.copy(ni).addScaledVector(ds,4*o),Gi.y+=2.2*o','let offset=window.h4Beam?h4CameraSide*9.4:0;us.copy(ni).addScaledVector(ds,-14.5*o),us.x+=ds.z*offset*o,us.z-=ds.x*offset*o,us.y+=5.3*o,Gi.copy(ni).addScaledVector(ds,1.3*o),Gi.y+=3.8*o')
def script(js):
 return '<script>'+re.sub('</script',lambda m:'<\\/script',js,flags=re.I)+'</script>'
def inline(m):
 name=m[1]
 js=read(src.parent/name[1:] if name.startswith('/') else beta/name)
 if name=='prosty.js':
  js=js.replace('html body.rgSimple.rgSimple.rgSimple #rgInstr, ','')
 if name=='przyrzady.js':
  js=js.replace('wind: false','wind: true').replace("wMode: 'app'","wMode: 'true'")
  js=js.replace('box.style.right = \'60px\'; box.style.bottom = \'10px\'; box.style.left = box.style.top = \'\';',"""box.style.right='14px';box.style.top='72px';box.style.left=box.style.bottom='';""")
  js=js.replace('box.style.top = (st.old ? 56 : 8) + \'px\';',"""box.style.top='58px';""").replace('Math.max(0, (innerWidth - (box.offsetWidth || 200)) / 2)','Math.max(0, innerWidth - (box.offsetWidth || 200) - 6)')
  js=js.replace('class="brand">WIATR','class="brand">REGATTA  /  WIND')
  js=js[:js.index('  function windSvg()')]+read(src/'dial.js')+js[js.index('  // ---------- MULTI'):]
  js=js.replace('tws = se.speed || 0','tws = Math.max(0,se.speed+(se.gust||0))')
  js=js.replace("const ang = st.wMode === 'app' ? awa : twa;", """const ang = st.wMode === 'app' ? awa : twa;
    if(st.wLcd==='spd')q('.wMode').textContent=(st.wMode==='app'?'APP ':'TRUE ')+(ang<0?'L ':'P ')+Math.round(Math.abs(ang)*D)+'°';""")
  js=js.replace('  function windSvg() {',"""  css.textContent += `
 #rgInstr{--iw:clamp(164px,15vw,222px);background:#101b22;border:1px solid #728993;box-shadow:0 6px 24px #0005;padding:4px}
 #rgInstr .ins{background:linear-gradient(150deg,#26353f,#11191e);border:1px solid #415363}
 #rgInstr .brand{font-size:10px;padding:4px;touch-action:none}
 #rgInstr .keys button{font-size:10px;min-height:28px;cursor:pointer}
 #rgInstr .keys button:first-child{flex:1.55}
 @media(max-height:570px),(max-width:740px){#rgInstr{--iw:116px}#rgInstr .keys button{font-size:7px;min-height:20px;padding:2px 0}#rgInstr .brand{font-size:7px}}
 @media(max-height:415px){#rgInstr{--iw:92px}#rgInstr .keys button:not(:first-child){display:none}}
 `;
  function windSvg() {""")
 if name=='akwen-dabie.js':
  js=js[:js.index('      if (nearWater || rnd() < 0.5)')]+read(src/'trees.js')+js[js.index('    const m = RP.meshOf(parts); m.castShadow = false;',js.index('  function vegetation')):]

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
html=re.sub(r'\blocalStorage\.(getItem|setItem|removeItem)\(',r'localStorage.\1("h04."+',html)
assert '/World/' not in html
Path(sys.argv[1] if len(sys.argv)>1 else 'Regatta-Beta-H04.html').write_text(html,encoding='utf8')
