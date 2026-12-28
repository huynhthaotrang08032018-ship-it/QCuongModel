"""Serve the extracted project on loopback. Requires Python 3.8+."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial
import argparse, webbrowser

class Web(SimpleHTTPRequestHandler):
    extensions_map = dict(SimpleHTTPRequestHandler.extensions_map)
    extensions_map.update({'.js':'text/javascript','.glb':'model/gltf-binary',
                           '.woff2':'font/woff2','.webp':'image/webp'})
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--no-browser',action='store_true')
    p.add_argument('--port',type=int,default=3000)
    p.add_argument('--view',choices=['h1nguoc','h1san','flyh1','flydeck','flyroof','flyb6','flymap','flytt','flyseat','flylobby','nxin', 'nxwide', 'nxcross', 'nxstreet', 'nxside', 'nxgrove', 'nxentrance', 'nxoffice', 'nxsteel', 'nxwalk','h1lotus','canteenroad','h1court','h1upper','h1curve', 'nxtile', 'nxroot', 'nxback','ra4san', 'ra4loi', 'ra4doi', 'ra4via', 'ra4hien','ra4che','ra4dinh','ra4khung','ra4duoi','ra4dau','ra4goc','ra4mai', 'ra4vach', 'ra4ho', 'ra4phai', 'ra4cau', 'ra4chau', 'ra4thap', 'ra4cao','a4bien','a4cao','a4bac','a4doc','a4sanh','a4cay','a4thang','a4vom','a4hong','a4tren','nhaxe1','canteenfront','cuahang','condao','kvwing',
                   'diacau', 'raconga', 'doca1', 'voiphun', 'loida', 'nhintoa', 'tuongda', 'duongtoa', 'vongcay', 'tuongchim',
                   'gatebout','honbo','daya1','b5','sanhh1','hosen','gateb'],default='h1nguoc')
    args=p.parse_args()
    handler=partial(Web,directory=str(Path(__file__).resolve().parent))
    with ThreadingHTTPServer(('127.0.0.1',args.port),handler) as srv:
        url='http://127.0.0.1:%d/?view=%s'%(srv.server_port,args.view)
        print(url,'   Ctrl+C to stop',flush=True)
        if not args.no_browser: webbrowser.open(url)
        try:srv.serve_forever()
        except KeyboardInterrupt:pass

if __name__=='__main__': main()
