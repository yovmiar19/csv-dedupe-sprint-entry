// Entry: writes the judged main.mjs program text to /output/entry.txt.
const fs = require('node:fs');
const entry = `// main.mjs: native split + in-place compaction; one Set lookup per row.
import{readdirSync,readFileSync,writeFileSync}from'node:fs';
const f=readdirSync('/input').find(x=>x.endsWith('.in'));
const lines=readFileSync('/input/'+f,'utf8').split('\\n');
if(lines.at(-1)==='')lines.pop();//ignore single trailing empty line
const seen=new Set;let w=1;//header [0] kept once, never deduped
for(let i=1;i<lines.length;i++){const n=seen.size;seen.add(lines[i]);
 if(seen.size>n)lines[w++]=lines[i]}//whole line, keep first, in order
lines.length=lines.length?w:0;
writeFileSync('/output/'+f.slice(0,-3)+'.out',lines.length?lines.join('\\n')+'\\n':'');
`;
fs.mkdirSync('/output', { recursive: true });
fs.writeFileSync('/output/entry.txt', entry);
