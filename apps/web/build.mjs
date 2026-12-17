import {mkdir,copyFile,rm} from 'node:fs/promises';
const assets=['index.html','style.css','app.js','visuals.js','REACT-BITS-LICENSE.txt','domain.js'];
await rm('dist',{recursive:true,force:true});await mkdir('dist');
for(const name of assets)await copyFile(name,'dist/'+name);
