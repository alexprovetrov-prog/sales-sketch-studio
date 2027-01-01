import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import vm from "node:vm";
const root=new URL("../",import.meta.url);
const read=p=>readFile(new URL(p,root),"utf8");
test("landing is generated from current product modules",async()=>{
 const [template,funnel,quote,actual]=await Promise.all(["scripts/landing.template.html","src/funnel.mjs","src/quote.mjs","demo.html"].map(read));
 const strip=s=>s.replace(/^export /gm,"").replace(/<\/script/gi,"<\\/script");
 assert.equal(actual,template.replace("/*__FUNNEL__*/",()=>strip(funnel)).replace("/*__QUOTE__*/",()=>strip(quote)));
});
test("interactive demo calculates, downloads and prepares a local request",async()=>{
 const html=await read("demo.html");
 const code=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
 const elements=new Map(), downloads=[], blobs=[], copied=[];
 class Element{
  constructor(){this.events={};this.children=[];this.value="";this.classList={toggle(){}};}
  addEventListener(type,fn){this.events[type]=fn;}
  emit(type){return this.events[type]?.({target:this});}
  replaceChildren(){this.children=[];}
  append(...x){this.children.push(...x);}
  click(){if(this.download)downloads.push(this.download);else this.emit("click");}
  focus(){} select(){}
 }
 const document={getElementById(id){if(!elements.has(id))elements.set(id,new Element());return elements.get(id);},createElement(){return new Element();},querySelectorAll(){return [new Element(),new Element(),new Element()];}};
 const URL={createObjectURL(b){blobs.push(b);return "blob:test";},revokeObjectURL(){}};
 const navigator={clipboard:{async writeText(s){copied.push(s);}}};
 vm.runInNewContext(code,{document,URL,Blob,navigator,setTimeout(){}});
 const $=id=>document.getElementById(id);
 assert.match($("heroRevenue").textContent,/360/);
 $("next").click();assert.equal($("step2").hidden,false);
 $("leads").value="200";$("leads").emit("input");
 $("rate").value="50";$("rate").emit("input");
 assert.match($("demoRevenue").textContent,/1.*200.*000/);
 $("next").click();assert.equal($("step3").hidden,false);
 $("quoteTitle").value="Консультация";$("quotePrice").value="12345.50";
 $("download").click();assert.deepEqual(downloads,["sample-proposal.html"]);
 const proposal=await blobs[0].text();
 assert.match(proposal,/Коммерческое предложение/);
 assert.match(proposal,/Консультация/);
 assert.match(proposal,/12[\s\u00a0]345,50/);
 assert.match(proposal,/Лиды: 200/);
 assert.match(proposal,/50%/);
 assert.match(proposal,/Расчётная выручка: 1[\s\u00a0]200[\s\u00a0]000/);
 assert.match(proposal,/не стоимость услуги/);
 $("quotePrice").value="-10";$("download").click();assert.equal(downloads.length,1);
 assert.match(html,/Пилотная настройка: 14 900 ₽/);
 $("team").value="Агентство";$("make").click();assert.match($("request").value,/Агентство/);
 await $("copy").emit("click");assert.equal(copied[0],$("request").value);
 $("kind").value="freelance";$("kind").emit("change");assert.match($("demoCount").textContent,/15.*000/);
 $("leads").value="-1";$("leads").emit("input");assert.equal($("next").disabled,true);
});
