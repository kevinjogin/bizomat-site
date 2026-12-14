// Normalise public page text and metadata before search indexing and CSP hashing.
// Do not rewrite mailboxes, third-party hostnames, API credentials or file names.
import {readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
const colours = {'0f766e':'234ed8','14b8a6':'3162ff','2dd4bf':'92b4ff','e6f4f2':'edf2ff','115e59':'002581','5eead4':'bed2ff','0d9488':'2855e6','ccfbf1':'dce6ff','99f6e4':'cad9ff','134e4a':'162c69'};
function publish(dir) {
  for(const entry of readdirSync(dir,{withFileTypes:true})) {
    const file=join(dir,entry.name);
    if(entry.isDirectory()) {publish(file);continue;}
    if(!/\.(html|xml|txt|svg|json)$/.test(file) || file.endsWith('-kevos.svg'))continue;
    const before=readFileSync(file,'utf8');
    const after=before.replaceAll('https://mcp.bizomat.ai/mcp','https://kevos.com/cad/mcp')
      .replace(/(?<![\w@.-])bizomat\.ai(?=[/\s<"'?#]|$)/gi,'kevos.com')
      .replace(/#([a-f0-9]{6})\b/gi,(v,k)=>colours[k.toLowerCase()]?'#'+colours[k.toLowerCase()]:v);
    if(after!==before)writeFileSync(file,after);
  }
}
publish('dist');
