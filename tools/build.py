# Build index.html (single self-contained file) from src/ + vendor/
import re,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd=lambda p:open(os.path.join(root,p),encoding='utf8').read()
strip=lambda s:re.sub(r'if\(typeof module[^\n]*\n','',s)
core='\n'.join(strip(rd('src/'+f)) for f in ['core.js','algs.js','cfop.js','ui.js','crossinfo.js','algbook.js','lbl.js'])
libs=''.join(f'<script type="text/plain" id="lib-{n}">{rd("vendor/"+n+".js")}</script>\n' for n in ['cube','solve'])
libs+=f'<script>{rd("vendor/cube.js")}</script>\n'
for tpl,js,out in [('src/page.html',['src/app.js','src/ref.js','src/timer.js','src/home.js','src/drill.js','src/f2lfind.js','src/f2lpick.js','src/llpick.js','src/begin.js','src/begintry.js','src/totop.js','src/stats.js'],'index.html')]:
    page=rd(tpl)
    page=page.replace('<label class="pri" style="display:inline-flex"><button class="pri" id="btnPhoto" type="button">ถ่ายรูป / เลือกรูป</button></label>','<button class="pri" id="btnPhoto" type="button">ถ่ายรูป / เลือกรูป</button>')
    page=page.replace('<!--LIBS-->',libs if out=='index.html' else '').replace('<!--CORE-->',core).replace('<!--APP-->','\n'.join(rd(j) for j in js))
    open(os.path.join(root,out),'w',encoding='utf8').write(page)
    print('built',out)
open(os.path.join(root,'ref.html'),'w',encoding='utf8').write(rd('src/ref.html'))  # redirect to ./#algs
