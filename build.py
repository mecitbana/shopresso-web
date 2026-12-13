import re
def svg(f):
    x=open(f).read();x=re.sub(r'<\?xml[^>]*>\s*','',x);return x.replace('<svg ','<svg aria-hidden="true" focusable="false" ',1)
s=open('src.html').read().replace('{{ICON}}',svg('img/icon.svg')).replace('{{WORDMARK}}',svg('img/wordmark.svg'))
open('index.html','w').write(s);print(len(s))
