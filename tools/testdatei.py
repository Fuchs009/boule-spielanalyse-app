#!/usr/bin/env python3
"""Erstellt eine signierte Testdatei (.bau) für die Test-Zentrale.
Aufruf: python3 tools/testdatei.py --owner-key <privat>/key.json --id T-JJJJ-MM-TT-NN --changes "..." --output <Datei>.bau
Schlüssel (n, d als Hex) ist derselbe wie bei der Boule Arena. Nie einchecken."""
import argparse,base64,datetime,hashlib,json,re
from pathlib import Path
R=Path(__file__).resolve().parent.parent
def build():
    s=(R/'index.html').read_text(encoding='utf-8')
    for f in('neuigkeiten.js','pwa.js','extras.js','aufstellung.js','zentrale.js'):
        code=(R/f).read_text(encoding='utf-8'); tag=f'<script src="./{f}"></script>'
        assert s.count(tag)==1 and '</script' not in code
        s=s.replace(tag,'<script>\n'+code+'\n</script>')
    return re.sub(r'(src|href)="\./',r'\1="../',s)
def create(key,id,changes):
    html=build(); version=re.search(r"APP_VERSION='([^']+)'",html)[1]
    p=dict(format='boule-spielanalyse-test',protocol=1,baseVersion=version,id=id,created=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),changes=changes,sha256=hashlib.sha256(html.encode()).hexdigest(),html=html)
    msg='BouleSpielanalyse.TestPackage.v1:'+json.dumps([p[k] for k in('protocol','baseVersion','id','created','changes','sha256')],ensure_ascii=False,separators=(',',':'))
    di=bytes.fromhex('3031300d060960864801650304020105000420')+hashlib.sha256(msg.encode()).digest()
    em=b'\0\1'+b'\xff'*(253-len(di))+b'\0'+di; n,d=int(key['n'],16),int(key['d'],16)
    assert n.bit_length()==2048
    p['signature']=base64.urlsafe_b64encode(pow(int.from_bytes(em,'big'),d,n).to_bytes(256,'big')).decode().rstrip('=')
    return p
if __name__=='__main__':
    a=argparse.ArgumentParser()
    for x in('owner-key','id','changes','output'):a.add_argument('--'+x,required=True)
    a=a.parse_args(); Path(a.output).write_text(json.dumps(create(json.loads(Path(a.owner_key).read_text()),a.id,a.changes),ensure_ascii=False),encoding='utf-8')
