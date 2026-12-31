"""Builds the installable app in docs/ from index.html and src/. Run: python3 build.py"""
import hashlib,json,pathlib,re
R=pathlib.Path(__file__).parent;A=R/'docs';s=(R/'index.html').read_text()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
fonts=sorted(p.name for p in A.glob('*.woff2'))
face=''.join("@font-face{font-family:'%s';font-weight:%s;font-display:swap;src:url(%s) format('woff2')}"%('Barlow Condensed' if 'condensed' in f else 'Barlow',re.search(r'\d{3}',f)[0],f) for f in fonts)
s=re.sub(r'<link rel="stylesheet"[^>]*>\n','',s);s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s)
r('initial-scale=1">','initial-scale=1,viewport-fit=cover">\n<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-512.png">\n<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Gym log"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#1546c0">')
r('<style>','<style>'+face)
r('</style>','body{background:var(--band);padding-top:env(safe-area-inset-top,0px)}main{background:var(--bg);overscroll-behavior:none}\n</style>')
r('</p></div></section>\n</main>','''</p>
 <h2>Backup</h2><p class="dim">Your log is stored only on this phone. Deleting the app deletes it, so save a backup to Files now and then.</p>
 <div class="row" style="margin-top:10px"><button type="button" id="bsave">Save backup</button><button type="button" id="bload">Restore backup</button></div>
 <input type="file" id="bfile" accept=".json,application/json" aria-label="Backup file" hidden><p id="bmsg" role="status"></p><button type="button" class="main" id="bok" hidden>Restore this backup</button></div></section>\n</main>''')
r('<script>\n{\nconst $','<script>\n'+(R/'src/local.js').read_text()+'</script>\n<script>\n{\nconst $')
(A/'index.html').write_text(s)
(A/'manifest.webmanifest').write_text(json.dumps(dict(name='Gym log',short_name='Gym log',id='./',start_url='./',scope='./',display='standalone',background_color='#1546c0',theme_color='#1546c0',icons=[dict(src='icon-512.png',sizes='512x512',type='image/png')])))
sw=(R/'src/sw.js').read_text().replace('__FONTS__',','.join(repr(f) for f in fonts))
sw=sw.replace('__V__',hashlib.sha256(b''.join(p.read_bytes() for p in sorted(A.iterdir()) if p.name!='sw.js')+sw.encode()).hexdigest()[:10])
(A/'sw.js').write_text(sw)
