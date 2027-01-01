import test from "node:test";
import assert from "node:assert/strict";
import {quoteTotal,quoteHTML} from "../src/quote.mjs";
test("proposal totals use kopecks",()=>{assert.equal(quoteTotal(3,19.99),59.97);assert.equal(quoteTotal(1,0),0);});
test("invalid proposal amounts rejected",()=>{for(const [q,p] of [[0,1],[1.5,2],[1,-1],[1,NaN],[1,Infinity]])assert.throws(()=>quoteTotal(q,p));});
test("proposal escapes untrusted text and has printable total",()=>{
  const html=quoteHTML({client:'<script>alert(1)</script>',title:'A & B',quantity:2,price:100,terms:'<b>test</b>'},new Date(2027,0,1));
  assert.ok(!html.includes("<script>"));assert.ok(html.includes("&lt;script&gt;"));assert.ok(html.includes("A &amp; B"));
  assert.ok(html.includes("&lt;b&gt;test&lt;/b&gt;"));assert.ok(html.includes("@media print"));assert.ok(html.includes("200,00"));
});
test("proposal requires an item title",()=>assert.throws(()=>quoteHTML({title:" ",quantity:1,price:2})));
