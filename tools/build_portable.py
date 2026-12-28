"""Build a single, local HTML edition of the campus with standard Python 3."""
import argparse
import base64
import json
import mimetypes
import posixpath
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent

def as_data(path):
    mime = mimetypes.guess_type(str(path))[0] or 'application/octet-stream'
    return 'data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode('ascii')

def packed(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')

def build(output):
    html = (ROOT/'index.html').read_text(encoding='utf-8')
    def inline_css(match):
        css = (ROOT/match[1]).read_text(encoding='utf-8')
        css = re.sub(r'\.\./((?:textures|fonts)/[\w./-]+)', lambda m:as_data(ROOT/m[1]), css)
        return '<style>'+css+'</style>'
    html = re.sub(r'<link rel="stylesheet" href="([^"?]+)[^"]*">',inline_css,html)
    html = html.replace('textures/dthu-logo.png', as_data(ROOT/'textures/dthu-logo.png'))
    scripts = {}
    def classic(match):
        f=match[1]
        script=(ROOT/f).read_text(encoding='utf-8')
        if f=='js/boot.js':
            script=script[:script.index("  if(location.protocol===")]+script[script.index("  import('./main.js"):]
            script=re.sub(r"import\('\./main\.js[^']*'\)", "import('campus/main.js')", script)
        if f=='js/phone.js':
            script=script.replace('media/huong-dan.mp4',as_data(ROOT/'media/huong-dan.mp4'))
        return '<script>'+script.replace('</script','<\\/script')+'</script>'
    html = re.sub(r'<script src="(js/[^"?]+).*?"></script>',classic,html)
    # Register before importing parking-hall, which starts texture loads on import.
    scripts['campus/local-assets.js'] = """
import {DefaultLoadingManager} from 'three';
DefaultLoadingManager.setURLModifier(path => {
  const key=path.split('?')[0];
  return window.campusFiles[key.startsWith('./') ? key.slice(2) : key] || path;
});
"""
    for f in sorted((ROOT/'js').rglob('*.js')):
        if f.name in ('phone.js','map-modal.js','legal.js','boot.js','hud-layout.js'):
            continue
        rel=f.relative_to(ROOT/'js').as_posix()
        def resolve(match):
            key=posixpath.normpath(posixpath.join(posixpath.dirname(rel),match[2]))
            if not (ROOT/'js'/key).is_file():
                raise FileNotFoundError(key)
            return match[1]+"'campus/"+key+"'"
        js=re.sub(r"""(\bfrom\s*|\bimport\s*\(?\s*)['"](\.\.?/[^'"]+?\.js)(?:\?[^'"]*)?['"]""",
                  resolve,f.read_text(encoding='utf-8'))
        if rel=='main.js':
            js="import 'campus/local-assets.js';\n"+js
        if f.name=='campus-play.js':
            js=js.replace("return 'textures/views/'+s.key+'.webp'", "return window.campusFiles['textures/views/'+s.key+'.webp']")
            js=js.replace('url("textures/views/\'+id+\'.webp")', 'url("\'+window.campusFiles[\'textures/views/\'+id+\'.webp\']+\'")')
        scripts['campus/'+rel]=js
    vendor=ROOT/'vendor/three'
    scripts['three']=(vendor/'build/three.module.min.js').read_text(encoding='utf-8')
    for f in (vendor/'examples/jsm').rglob('*.js'):
        code=f.read_text(encoding='utf-8').replace("from '../utils/","from 'three/addons/utils/")
        scripts['three/addons/'+f.relative_to(vendor/'examples/jsm').as_posix()]=code
    payload=[]
    # Include constructed paths, in particular textures for the garage and A4.
    assets = (p for d in ('models','textures','audio','anh','san-trong') for p in (ROOT/d).rglob('*'))
    for path in sorted(assets):
        if not path.is_file() or path.suffix not in {'.glb','.jpg','.webp','.png','.mp3'}:continue
        key=path.relative_to(ROOT).as_posix()
        encoded=base64.b64encode(path.read_bytes()).decode('ascii')
        mime=mimetypes.guess_type(key)[0] or 'application/octet-stream'
        payload.append('<script type="application/octet-stream" data-file="'+key+'" data-type="'+mime+'">'+encoded+'</script>')
    loader="""<script>
(()=>{
 const files=window.campusFiles=Object.create(null);
 for(const tag of document.querySelectorAll('script[data-file]')){
   const str=atob(tag.textContent), bytes=new Uint8Array(str.length);
   for(let k=0;k<str.length;k++)bytes[k]=str.charCodeAt(k);
   files[tag.dataset.file]=URL.createObjectURL(new Blob([bytes],{type:tag.dataset.type}));
   tag.remove();
 }
 const scripts=@@JS@@,imports={};
 for(const [name,code] of Object.entries(scripts)){
   const source=code.replace(/(?:models|textures|audio|anh|san-trong)\\/[a-zA-Z0-9._/-]+\\.(?:glb|jpg|webp|png|mp3)(?:\\?v=\\d+)?/g,key=>files[key.split('?')[0]]||key);
   imports[name]=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
 }
 const map=document.createElement('script');
 map.type='importmap';map.textContent=JSON.stringify({imports});document.head.append(map);
})();
</script>""".replace('@@JS@@',packed(scripts))
    joined='\n'.join(payload)+'\n'+loader
    html=re.sub('<script type="importmap">.*?</script>',lambda m:joined,html,flags=re.S)
    output.write_text(html,encoding='utf-8')
    print(output.name,output.stat().st_size,'bytes',len(payload),'resources',len(scripts),'modules')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('path',type=Path,nargs='?',default=Path('DThU-3D.html'))
    build(parser.parse_args().path)
