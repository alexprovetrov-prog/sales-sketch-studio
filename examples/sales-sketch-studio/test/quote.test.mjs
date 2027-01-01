import test from "node:test";
import assert from "node:assert/strict";
import {quoteTotal,quoteGrandTotal,quoteHTML} from "../src/quote.mjs";
test("proposal totals use kopecks",()=>{assert.equal(quoteTotal(3,19.99),59.97);assert.equal(quoteTotal(1,0),0);});
test("invalid proposal amounts rejected",()=>{for(const [q,p] of [[0,1],[1.5,2],[1,-1],[1,NaN],[1,Infinity]])assert.throws(()=>quoteTotal(q,p));});
test("proposal escapes untrusted text and has printable total",()=>{
  const html=quoteHTML({client:'<script>alert(1)</script>',title:'A & B',quantity:2,price:100,terms:'<b>test</b>'},new Date(2027,0,1));
  assert.ok(!html.includes("<script>"));assert.ok(html.includes("&lt;script&gt;"));assert.ok(html.includes("A &amp; B"));
  assert.ok(html.includes("&lt;b&gt;test&lt;/b&gt;"));assert.ok(html.includes("@media print"));assert.ok(html.includes("200,00"));
});
test("proposal requires an item title",()=>assert.throws(()=>quoteHTML({title:" ",quantity:1,price:2})));
test("multiple lines sum without floating point drift",()=>{
  const items=[{title:"Design",quantity:3,price:19.99},{title:"Copy",quantity:2,price:10.01}];
  assert.equal(quoteGrandTotal(items),79.99);
  const html=quoteHTML({items});assert.ok(html.includes("Design"));assert.ok(html.includes("Copy"));assert.ok(html.includes("79,99"));
});
test("empty and invalid lines are rejected",()=>{
  assert.throws(()=>quoteGrandTotal([]));
  assert.throws(()=>quoteHTML({items:[{title:"A",quantity:1,price:2},{title:" ",quantity:1,price:2}]}));
  assert.throws(()=>quoteGrandTotal([{quantity:1,price:2},{quantity:0,price:2}]));
});
