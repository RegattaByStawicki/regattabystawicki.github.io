#!/usr/bin/env python3
"""OSM (overpass 'out geom') -> gra-beta/akwen-dabie-data.js
Woda = natural=water + waterway=riverbank (multipoligony składane z linii), minus wyspy.
Ląd = duża rama minus woda. Rzut lokalny (równoodległościowy) wokół środka jeziora, skala 1:3.
"""
import json, math, sys
from shapely.geometry import Polygon, MultiPolygon, LineString, box, Point
from shapely.ops import unary_union, linemerge, polygonize, transform
from shapely.validation import make_valid

SRC, OUT = sys.argv[1], sys.argv[2]
K = 1 / 3                       # skala gry
LAT0, LON0 = 53.455, 14.645     # środek układu (Jezioro Dąbie)
OX, OZ = 0, 12000               # położenie akwenu w świecie gry
# obszar gry (rzeczywiste stopnie): Małe + Duże Dąbie z ujściami i kanałami
BBOX = (14.555, 53.385, 14.735, 53.535)   # lon0, lat0, lon1, lat1
MLAT = 111132.954 - 559.822 * math.cos(2 * math.radians(LAT0))
MLON = 111412.84 * math.cos(math.radians(LAT0)) - 93.5 * math.cos(3 * math.radians(LAT0))

def proj(lon, lat):
    return ((lon - LON0) * MLON * K, (lat - LAT0) * MLAT * K)

d = json.load(open(SRC, encoding='utf-8'))
els = d['elements']

def way_line(g):
    return [proj(p['lon'], p['lat']) for p in g if p]

def rel_poly(e):
    outers, inners = [], []
    for m in e.get('members', []):
        if m.get('type') != 'way' or not m.get('geometry'): continue
        pts = way_line(m['geometry'])
        if len(pts) < 2: continue
        (inners if m.get('role') == 'inner' else outers).append(LineString(pts))
    def rings(lines):
        if not lines: return None
        polys = list(polygonize(linemerge(lines) if len(lines) > 1 else lines))
        return unary_union([make_valid(p) for p in polys]) if polys else None
    o, i = rings(outers), rings(inners)
    if o is None: return None
    return o.difference(i) if i is not None else o

water, islands, names, marinas = [], [], [], []
for e in els:
    t = e.get('tags', {})
    if t.get('leisure') == 'marina':
        if e['type'] == 'node': mx, mz = proj(e['lon'], e['lat'])
        elif e.get('geometry'):
            pts = way_line(e['geometry']); mx = sum(p[0] for p in pts) / len(pts); mz = sum(p[1] for p in pts) / len(pts)
        else: continue
        marinas.append((t.get('name', ''), mx, mz))
        continue
    is_island = t.get('place') in ('island', 'islet')
    if e['type'] == 'way':
        pts = way_line(e.get('geometry', []))
        if len(pts) < 4 or pts[0] != pts[-1]: continue
        g = make_valid(Polygon(pts))
    else:
        g = rel_poly(e)
    if g is None or g.is_empty: continue
    if is_island:
        islands.append(g)
        if t.get('name'): names.append((t['name'], g, 'island'))
    else:
        if t.get('water') in ('wastewater', 'basin', 'drain', 'ditch', 'fountain'): continue
        water.append(g)
        if t.get('name') and g.area > 20000 * K * K: names.append(({'Dąbie': 'Jezioro Dąbie (Duże Dąbie)'}.get(t['name'], t['name']), g, 'water'))

x0, z0 = proj(BBOX[0], BBOX[1]); x1, z1 = proj(BBOX[2], BBOX[3])
frame = box(x0, z0, x1, z1)
W = unary_union(water)
if islands: W = W.difference(unary_union(islands))
W = W.intersection(frame).buffer(0)
# odrzuć oczka wodne < 0,5 ha (rzeczywistych) i wąskie rowy
parts = [p for p in (W.geoms if hasattr(W, 'geoms') else [W]) if p.area > 5000 * K * K]
W = unary_union(parts)
W = W.buffer(0.6).buffer(-0.6)             # zlep szczelin
W = W.simplify(1.6, preserve_topology=True).buffer(0)
parts = [p for p in (W.geoms if hasattr(W, 'geoms') else [W]) if p.area > 5000 * K * K]
W = unary_union(parts)

M = 9000
big = box(x0 - M, z0 - M, x1 + M, z1 + M)
land = big.difference(W).buffer(0)
land = [p for p in (land.geoms if hasattr(land, 'geoms') else [land]) if p.area > 30]

def enc(coords):
    pts = list(coords)[:-1]
    out, px, pz = [], 0, 0
    for x, z in pts:
        ix, iz = round(x * 10), round(z * 10)
        out += [ix - px, iz - pz]; px, pz = ix, iz
    return out

landEnc = []
for p in land:
    rings = [enc(p.exterior.coords)] + [enc(r.coords) for r in p.interiors if Polygon(r).area > 30]
    landEnc.append(rings)

# nazwy
nm, done = [], set()
for n, g, kind in names:
    if n in done: continue
    g2 = g.intersection(frame)
    if g2.is_empty: continue
    done.add(n)
    c = g2.representative_point()
    r = max(60, min(600, math.sqrt(g2.area) * (0.6 if kind == 'island' else 0.35)))
    if kind == 'island': r = max(r, math.sqrt(g2.area) / 2 + 120)
    if kind == 'water' and g2.area < 100000 * K * K and not n.startswith('Basen'): continue
    nm.append([('🏝️ ' + n) if kind == 'island' else n, round(c.x), round(c.y), round(r)])

# start: woda możliwie blisko przystani przy ul. Przestrzennej (zach. brzeg Jeziora Dąbie), z luzem od brzegu
target = Point(*proj(float(sys.argv[3]) if len(sys.argv) > 3 else 14.630, float(sys.argv[4]) if len(sys.argv) > 4 else 53.420))
mar_in = [m for m in marinas if frame.contains(Point(m[1], m[2]))]
pref = [m for m in mar_in if m[0] == 'Port Jachtowy Marina Dąbie'] or [m for m in mar_in if 'AZS' in m[0]]
if pref: target = Point(pref[0][1], pref[0][2])
for n, mx, mz in mar_in:
    if n and n not in done and not n.startswith('Zakątek'): done.add(n); nm.append(['⚓ ' + n, round(mx), round(mz), 90])
print('marinas', [(m[0], round(m[1]), round(m[2])) for m in mar_in])
best = None
inner = W.buffer(-60)
if not inner.is_empty:
    from shapely.ops import nearest_points
    best = nearest_points(inner, target)[0]
start = [round(best.x), round(best.y), 0] if best else [0, 0, 0]
city = list(proj(14.575, 53.43))

data = {'v': 1, 'src': 'Linia brzegowa: © OpenStreetMap contributors (ODbL), overpass-api.de', 'k': K,
        'lat0': LAT0, 'lon0': LON0, 'ox': OX, 'oz': OZ,
        'bb': [round(x0), round(z0), round(x1), round(z1)], 'start': start, 'city': [round(city[0]), round(city[1])],
        'names': nm, 'land': landEnc}
js = '/* Akwen DĄBIE — dane wygenerowane z OSM (© OpenStreetMap contributors, ODbL), skala 1:3. Nie edytować ręcznie. */\nwindow.__RG_DABIE=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(OUT, 'w', encoding='utf-8').write(js)
npts = sum(len(r) // 2 for p in landEnc for r in p)
print('land polys', len(landEnc), 'points', npts, 'water km2 (game)', round(W.area / 1e6, 2), 'bytes', len(js))
print('bb', data['bb'], 'start', start, 'names', nm)
