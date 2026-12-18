# Build index.html (single self-contained file) from src/ + vendor/
import re,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd=lambda p:open(os.path.join(root,p),encoding='utf8').read()
page=rd('src/page.html')
strip=lambda s:re.sub(r'if\(typeof module[^\n]*\n','',s)
core='\n'.join(strip(rd('src/'+f)) for f in ['core.js','algs.js','cfop.js'])
libs=''.join(f'<script type="text/plain" id="lib-{n}">{rd("vendor/"+n+".js")}</script>\n' for n in ['cube','solve'])
libs+=f'<script>{rd("vendor/cube.js")}</script>\n'
page=page.replace('<label class="pri" style="display:inline-flex"><button class="pri" id="btnPhoto" type="button">ถ่ายรูป / เลือกรูป</button></label>','<button class="pri" id="btnPhoto" type="button">ถ่ายรูป / เลือกรูป</button>')
page=page.replace('<!--LIBS-->',libs).replace('<!--CORE-->',core).replace('<!--APP-->',rd('src/app.js'))
open(os.path.join(root,'index.html'),'w',encoding='utf8').write(page)
print('built index.html')
