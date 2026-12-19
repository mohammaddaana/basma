import re
s=open('src/shell.html').read()
logo=open('logo96.txt').read().strip()
s=s.replace('{{LOGO}}',logo).replace('{{FONTS}}',open('fonts.css').read())
s=s.replace('{{PARSE}}',open('src/parse.js').read().replace("if (typeof module !== 'undefined') module.exports = Parse;",''))
s=s.replace('{{APP}}',open('src/app.js').read())
open('Basma.html','w').write(s)
print(len(s.encode()))
