import json,sys,time,os,base64,subprocess,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
root=Path(sys.argv[1]); out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
mobile='mob' in sys.argv
size=(740,360) if mobile else (1120,630)
views='kvwing kvside kvfoyer sanhh1 daya1 hosen vienho futsal gateb b1 b3 b5 arch loia1'.split() if len(sys.argv)<4 else sys.argv[3].split(',')
start=time.monotonic()
intro="""<script>
localStorage.setItem('dthu-settings',JSON.stringify({q:'%s'}));let sd=45634;Math.random=()=>((sd=Math.imul(1664525,sd)+1013904223>>>0)/4294967296);
window.errors=[];
window.addEventListener('error',e=>errors.push(e.message));
window.addEventListener('unhandledrejection',e=>errors.push(String(e.reason)));
</script>"""%('med' if mobile else 'high')
source=(root/'js/main.js').read_text().rstrip()
assert source.endswith('});')
source=source[:-3].replace('renderer.setAnimationLoop(now=>{','const tick=now=>{')+'};\n'+Path(__file__).with_name('probe.js').read_text()
views=[f"{i:04d}" for i in range(504)]
source+="\n"+Path(__file__).with_name('capture.js').read_text()+"""
reel((name,data)=>fetch('/qa-'+name,{method:'POST',body:JSON.stringify(data)})).catch(e=>console.error(e.message+' '+e.stack));
"""
done=threading.Event()
class Server(SimpleHTTPRequestHandler):
 def __init__(self,*args,**kwargs):super().__init__(*args,directory=root,**kwargs)
 def log_message(self,*a):pass
 def send(self,data,mime):
  data=data.encode();self.send_response(200);self.send_header('Content-Type',mime+';charset=utf-8');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
 def do_GET(self):
  if self.path=='/':
   return self.send('<style>*{border:0;margin:0}</style><iframe width="%s" height="%s" src="/index.html"></iframe>'%size,'text/html')
  if self.path=='/index.html':return self.send((root/'index.html').read_text().replace('</head>',intro+'</head>'),'text/html')
  if self.path.startswith('/js/main.js'):return self.send(source,'application/javascript')
  if not Path(self.translate_path(self.path)).is_file():print('missing',self.path,flush=True)
  super().do_GET()
 def do_POST(self):
  name=self.path[4:]
  assert name in [v+'.jpg' for v in views+['condao','back','eye']]+['metrics.json','groups.json','done','geometry.json']
  data=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
  if name.endswith('jpg'):(out/name).write_bytes(base64.b64decode(data.split(',')[1]))
  elif name.endswith('json'):(out/name).write_text(json.dumps(data,ensure_ascii=False,indent=1))
  if name!='metrics.json':print(name,round(time.monotonic()-start,2),flush=True)
  self.send('ok','text/plain')
  if name=='done':done.set()
s=ThreadingHTTPServer(('127.0.0.1',0),Server);threading.Thread(target=s.serve_forever,daemon=True).start()
cmd=['/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser','--enable-webgl=true','--enable-write-console-messages-to-stdout=true','--hardware-acceleration-policy=always']
if mobile:cmd+=['--user-agent=Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile']
with subprocess.Popen(cmd+['http://127.0.0.1:%d/'%s.server_port]) as b:
 for i in range(800):
  if done.wait(1) or b.poll()!=None:break
 if b.poll()==None:b.terminate()
 if not done.is_set():sys.exit(1)
