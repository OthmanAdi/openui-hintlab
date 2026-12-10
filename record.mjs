import { readFile,writeFile } from 'node:fs/promises';
const prompts = JSON.parse(await readFile(new URL('./prompts.json',import.meta.url)));
const model = process.env.OLLAMA_MODEL || 'qwen2.5:3b';
const records = {};
for (const [id,prompt] of Object.entries(prompts)) {
  const response = await fetch('http://127.0.0.1:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model,prompt,stream:false,options:{temperature:0,num_predict:150}})});
  if (!response.ok) throw new Error('Ollama returned '+response.status);
  const data = await response.json();
  const program = data.response.split(/\r?\n/).map(x=>x.trim()).find(x=>/^root\s*=\s*HintDesk\(/.test(x));
  if (!program) throw new Error('Missing generated root: '+data.response);
  records[id] = {model:data.model,generatedAt:data.created_at,raw:data.response,program};
}
await writeFile(new URL('./records.json',import.meta.url),JSON.stringify(records,null,2)+'\n');