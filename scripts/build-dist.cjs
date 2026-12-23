const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
let html=read('index.html').replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>\n'+read('style.css')+'</style>');
for(const file of ['game.js','story.js','story-ui.js','ui.js'])html=html.replace(new RegExp('<script src="'+file+'[^"]*"></script>'),()=>'<script>\n'+read(file).replace(/<\/script/gi,'<\\/script')+'</script>');
fs.mkdirSync(path.join(root,'dist'),{recursive:true});fs.writeFileSync(path.join(root,'dist/index.html'),html);
