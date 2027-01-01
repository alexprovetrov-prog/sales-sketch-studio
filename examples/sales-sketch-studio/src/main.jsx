import React,{useMemo,useRef,useState} from "react";
import {createRoot} from "react-dom/client";
import {Excalidraw,convertToExcalidrawElements,serializeAsJSON} from "@excalidraw/excalidraw";
import "@excalidraw/excalidraw/index.css";
import {templates,calculate,sceneSkeleton} from "./funnel.mjs";
import "./style.css";
import {quoteHTML,quoteGrandTotal} from "./quote.mjs";

function App(){
  const [kind,setKind]=useState("b2b");
  const [leads,setLeads]=useState(100);
  const [value,setValue]=useState(50000);
  const [rates,setRates]=useState([...templates.b2b.rates]);
  const [api,setApi]=useState(null);
  const [error,setError]=useState("");
  const nextLineId=useRef(1);
  const [quote,setQuote]=useState({client:"",items:[{id:0,title:"",quantity:1,price:50000}],terms:""});
  const changeQuote=(key,value)=>setQuote(q=>({...q,[key]:value}));
  const changeLine=(id,key,value)=>setQuote(q=>({...q,items:q.items.map(l=>l.id===id?{...l,[key]:value}:l)}));
  const addLine=()=>{const id=nextLineId.current++;setQuote(q=>({...q,items:[...q.items,{id,title:"",quantity:1,price:0}]}));};
  const removeLine=id=>setQuote(q=>({...q,items:q.items.filter(l=>l.id!==id)}));
  const quoteSum=useMemo(()=>{try{return quoteGrandTotal(quote.items);}catch{return null;}},[quote.items]);
  const quoteValid=quoteSum!==null && quote.items.every(l=>!!l.title.trim());
  const input={stages:templates[kind].stages,rates,leads,value};
  const summary=useMemo(()=>{try{return calculate(input)}catch{return null}},[kind,rates,leads,value]);
  const initial=useMemo(()=>({elements:convertToExcalidrawElements(sceneSkeleton({...templates.b2b}))}),[]);
  function selectTemplate(k){const t=templates[k];setKind(k);setLeads(t.leads);setValue(t.value);setRates([...t.rates]);setError("");}
  function draw(){
    try{
      const elements=convertToExcalidrawElements(sceneSkeleton(input));
      if(!api)throw Error("Редактор ещё загружается");
      if(api.getSceneElements().length&&!window.confirm("Заменить текущую схему? Сначала сохраните её, если нужно."))return;
      api.updateScene({elements});api.scrollToContent(elements,{fitToContent:true});setError("");
    }catch(e){setError(e.message);}
  }
  function save(){
    if(!api)return;
    const json=serializeAsJSON(api.getSceneElements(),api.getAppState(),api.getFiles(),"local");
    const url=URL.createObjectURL(new Blob([json],{type:"application/json"}));
    const a=document.createElement("a");a.href=url;a.download="sales-sketch.excalidraw";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function saveQuote(){
    try{
      const html=quoteHTML(quote);
      const url=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));
      const a=document.createElement("a");a.href=url;a.download="commercial-proposal.html";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      setError("");
    }catch(e){setError(e.message);}
  }
  return <div className="layout"><aside><div className="brand">SALES SKETCH</div><h1>Студия воронок</h1>
    <p>Создайте редактируемую схему продаж в Excalidraw.</p>
    <label>Шаблон<select value={kind} onChange={e=>selectTemplate(e.target.value)}>{Object.entries(templates).map(([k,t])=><option key={k} value={k}>{t.label}</option>)}</select></label>
    <label>Входящие обращения<input type="number" min="0" step="1" value={leads} onChange={e=>setLeads(e.target.value===""?NaN:Number(e.target.value))}/></label>
    <label>Средний чек, ₽<input type="number" min="0" value={value} onChange={e=>setValue(e.target.value===""?NaN:Number(e.target.value))}/></label>
    <fieldset><legend>Конверсия между этапами, %</legend>{rates.map((r,i)=><label key={i}>{input.stages[i]} → {input.stages[i+1]}<input type="number" min="0" max="100" value={r} onChange={e=>setRates(rs=>rs.map((v,j)=>i===j?(e.target.value===""?NaN:Number(e.target.value)):v))}/></label>)}</fieldset>
    <div className="metric" aria-live="polite">{summary?<><strong>{summary.won.toLocaleString("ru-RU",{maximumFractionDigits:1})} сделок</strong><span>{summary.revenue.toLocaleString("ru-RU",{maximumFractionDigits:0})} ₽ прогноз</span></>:"Проверьте введённые значения"}</div>
    <button disabled={!api||!summary} onClick={draw}>Создать схему</button><button className="secondary" disabled={!api} onClick={save}>Скачать .excalidraw</button>
    <details className="quote"><summary>Коммерческое предложение</summary>
      <label>Заказчик (необязательно)<input value={quote.client} onChange={e=>changeQuote("client",e.target.value)} /></label>
      {quote.items.map((line,i)=><fieldset className="quote-line" key={line.id}><legend>Позиция {i+1}</legend>
        <label>Услуга или товар<input value={line.title} onChange={e=>changeLine(line.id,"title",e.target.value)} /></label>
        <label>Количество<input type="number" min="1" step="1" value={Number.isNaN(line.quantity)?"":line.quantity} onChange={e=>changeLine(line.id,"quantity",e.target.value===""?NaN:Number(e.target.value))} /></label>
        <label>Цена за единицу, ₽<input type="number" min="0" step="0.01" value={Number.isNaN(line.price)?"":line.price} onChange={e=>changeLine(line.id,"price",e.target.value===""?NaN:Number(e.target.value))} /></label>
        {quote.items.length>1&&<button className="secondary" type="button" onClick={()=>removeLine(line.id)}>Удалить позицию</button>}
      </fieldset>)}
      <button className="secondary" type="button" onClick={addLine}>Добавить позицию</button>
      <p aria-live="polite"><strong>{quoteSum===null?"Проверьте количество и цены":"Итого: "+quoteSum.toLocaleString("ru-RU",{style:"currency",currency:"RUB"})}</strong></p>
      <label>Условия (необязательно)<textarea value={quote.terms} onChange={e=>changeQuote("terms",e.target.value)} /></label>
      <button disabled={!quoteValid} onClick={saveQuote}>Скачать КП (HTML)</button>
      <small>Откройте файл в браузере и выберите печать в PDF. Данные не отправляются.</small>
    </details>
    {error&&<p role="alert">{error}</p>}<small>На базе <a href="https://github.com/excalidraw/excalidraw">Excalidraw</a> · MIT. Схема редактируется вручную.</small>
  </aside><section className="canvas" aria-label="Редактор схемы"><Excalidraw initialData={initial} excalidrawAPI={setApi} langCode="ru-RU"/></section></div>;
}
createRoot(document.getElementById("root")).render(<App/>);
