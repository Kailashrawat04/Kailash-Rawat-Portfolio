"""Build a single-file edition for sharing or uploading from a phone."""
from pathlib import Path
from base64 import b64encode
import re

ROOT=Path(__file__).resolve().parents[1]
def read(name):
    return (ROOT/name).read_text(encoding='utf-8')

def uri(name,kind):
    return 'data:'+kind+';base64,'+b64encode((ROOT/name).read_bytes()).decode('ascii')

def inline_module(filename):
    code=read(filename)
    code=re.sub('^import [^\\n]*\\n','',code,flags=re.M)
    return re.sub('^export ','',code,flags=re.M)

def build():
    html=read('index.html')
    html=re.sub('<link rel="preload"[^>]+>\\n','',html)
    html=html.replace('./kr.svg',uri('kr.svg','image/svg+xml'))
    html=html.replace('./assets/astronaut.webp',uri('assets/astronaut.webp','image/webp'))
    css=read('style.css')
    def asset(m):
        name=m.group(1)
        kind='font/woff' if name.endswith('.woff') else 'image/webp'
        return 'url("'+uri(name,kind)+'")'
    css=re.sub(r'url\((?:\./)?((?:assets|fonts)/[^)]+)\)',asset,css)
    licenses='\n'.join(p.read_text(encoding='utf-8') for p in sorted((ROOT/'fonts').glob('*license.txt')))
    css='/*\n'+licenses.replace('*/','* /')+'\n*/\n'+css
    html=html.replace('<link rel="stylesheet" href="./style.css">','<style>\n'+css+'\n</style>')
    model='const {pose, unpack, webgl, software} = (() => {\n'+inline_module('math.mjs')+'\n'+inline_module('renderer.mjs')+'\nreturn {pose, unpack, webgl, software}\n})();\n'
    flight=inline_module('flight.mjs').replace('./assets/material.webp',uri('assets/material.webp','image/webp'))
    flight=flight.replace("fetch('./assets/astro.mesh').then(r=>r.arrayBuffer())",
        "Promise.resolve(Uint8Array.from(atob('"+b64encode((ROOT/'assets/astro.mesh').read_bytes()).decode('ascii')+"'), c=>c.charCodeAt(0)).buffer)")
    for name,code in [('flight.mjs',model+flight),('main.mjs',inline_module('main.mjs'))]:
        tag='<script type="module" src="./'+name+'"></script>'
        assert tag in html and '</script' not in code.lower()
        html=html.replace(tag,'<script type="module">\n'+code+'\n</script>')
    pdf=(ROOT/'Kailash_Rawat_CV.pdf').read_bytes()
    if b64encode(pdf).decode() not in html:
        raise ValueError('Refresh the website CV with art/resume.py before making this edition.')
    html=html.replace('href="./Kailash_Rawat_CV.pdf"','href="#resume"')
    js=read('resume.js').replace('save.href = fileURL',"""save.href = fileURL
      viewer.querySelector('.cv-open').href = fileURL
      document.querySelectorAll('[data-resume]').forEach(el=>el.href=fileURL)""")
    js=js.replace("  document.querySelectorAll('[data-resume]').forEach(link => {","  prepareDownload()\n  document.querySelectorAll('[data-resume]').forEach(link => {")
    html=html.replace('<script src="./resume.js"></script>','<script>\n'+js+'\n</script>')
    target=ROOT/'standalone'/'index.html'
    target.parent.mkdir(exist_ok=True)
    target.write_text(html,encoding='utf-8')
    print('Single-file portfolio saved to',target)

if __name__=='__main__':
    build()
