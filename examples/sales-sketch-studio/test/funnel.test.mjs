import test from "node:test";
import assert from "node:assert/strict";
import {templates,calculate,sceneSkeleton} from "../src/funnel.mjs";
test("B2B expected conversions and revenue",()=>{const r=calculate(templates.b2b);assert.deepEqual(r.counts,[100,40,24,7.199999999999999]);assert.ok(Math.abs(r.revenue-360000)<0.001);});
test("zero conversion produces no revenue",()=>{const r=calculate({...templates.b2b,rates:[0,80,100]});assert.equal(r.revenue,0);});
test("invalid inputs rejected",()=>{for(const patch of [{leads:-1},{leads:1.5},{value:NaN},{rates:[101,20,30]},{rates:[1]}])assert.throws(()=>calculate({...templates.b2b,...patch}));});
test("each template creates a connected scene",()=>{for(const t of Object.values(templates)){const s=sceneSkeleton(t);assert.equal(s.filter(x=>x.type==="rectangle").length,t.stages.length);assert.equal(s.filter(x=>x.type==="arrow").length,t.rates.length);assert.equal(s.at(-1).type,"text");}});
