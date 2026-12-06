const fs=require('fs'),path=require('path'),a=require('assert/strict');
const root=path.resolve(__dirname,'../jogo'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
a.match(html,/<title>IMUnoDEF/);a.match(html,/name="robots" content="noindex, nofollow"/);
for(const [,file]of html.matchAll(/(?:src|href)="([^"#]+)"/g)){if(/^https?:|^data:/.test(file))throw Error('Dependência externa inesperada: '+file);a.ok(fs.existsSync(path.join(root,file)),'Recurso ausente: '+file);}
for(const file of fs.readdirSync(path.join(root,'src'))){if(file.endsWith('.js'))new (require('vm').Script)(fs.readFileSync(path.join(root,'src',file),'utf8'),{filename:file});}
a.ok(fs.existsSync(path.join(root,'assets/identidade/LOGO-OFICIAL-IMUnoDEF.png')));
const files=fs.readdirSync(root,{recursive:true}).filter(f=>fs.statSync(path.join(root,f)).isFile());a.ok(files.every(f=>!/^\.|\.zip$|\.env|save.*\.json$/i.test(f)));
console.log('Site estático validado: '+files.length+' arquivos; HTML, scripts, estilos e logo locais.');
