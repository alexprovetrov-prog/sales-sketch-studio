import {readFile,writeFile} from "node:fs/promises";
const root=new URL("../",import.meta.url);
const read=p=>readFile(new URL(p,root),"utf8");
const strip=s=>s.replace(/^export /gm,"").replace(/<\/script/gi,"<\\/script");
const [template,funnel,quote]=await Promise.all([read("scripts/landing.template.html"),read("src/funnel.mjs"),read("src/quote.mjs")]);
const html=template.replace("/*__FUNNEL__*/",()=>strip(funnel)).replace("/*__QUOTE__*/",()=>strip(quote));
await writeFile(new URL("demo.html",root),html);
console.log("Generated demo.html");
