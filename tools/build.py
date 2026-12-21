# Build index.html (single self-contained file) from src/ + vendor/
import re,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd=lambda p:open(os.path.join(root,p),encoding='utf8').read()
strip=lambda s:re.sub(r'if\(typeof module[^\n]*\n','',s)
core='\n'.join(strip(rd('src/'+f)) for f in ['core.js','algs.js','cfop.js','ui.js','crossinfo.js'])
libs=''.join(f'<script type="text/plain" id="lib-{n}">{rd("vendor/"+n+".js")}</script>\n' for n in ['cube','solve'])
libs+=f'<script>{rd("vendor/cube.js")}</script>\n'
APP=['src/trial.js','src/app.js','src/ref.js','src/timer.js','src/home.js','src/drill.js','src/f2lfind.js','src/stats.js']
# index.html = personal version (RK_TRIAL as written in src/trial.js); trial.html = same app with the trial prototype on
for tpl,js,out in [('src/page.html',APP,'index.html'),('src/page.html',APP,'trial.html')]:
    page=rd(tpl)
    page=page.replace('<label class="pri" style="display:inline-flex"><button class="pri" id="btnPhoto" type="button">ถ่ายรูป / เลือกรูป</button></label>','<button class="pri" id="btnPhoto" type="button">ถ่ายรูป / เลือกรูป</button>')
    app='\n'.join(rd(j) for j in js)
    if out=='trial.html':
        assert 'const RK_TRIAL=' in app
        app=app.replace('const RK_TRIAL=false;','const RK_TRIAL=true;')
    page=page.replace('<!--LIBS-->',libs).replace('<!--CORE-->',core).replace('<!--APP-->',app)
    open(os.path.join(root,out),'w',encoding='utf8').write(page)
    print('built',out)
open(os.path.join(root,'ref.html'),'w',encoding='utf8').write(rd('src/ref.html'))  # redirect to ./#algs
