// Sales workflow extensions for Excalidraw. All amounts are in one currency.
export const templates = {
  b2b: {label:"B2B-продажи", stages:["Лиды","Квалификация","КП","Сделки"], rates:[40,60,30], leads:100, value:50000},
  freelance: {label:"Фриланс", stages:["Отклики","Диалоги","Тест","Заказы"], rates:[25,50,60], leads:40, value:15000},
  agency: {label:"Агентство", stages:["Запросы","Брифы","Сметы","Проекты"], rates:[70,65,35], leads:60, value:90000}
};
export function calculate({stages,rates,leads,value}) {
  if (!Array.isArray(stages)||stages.length<2||!Array.isArray(rates)||rates.length!==stages.length-1) throw Error("Неверное число этапов");
  if (!Number.isSafeInteger(leads)||leads<0||!Number.isFinite(value)||value<0) throw Error("Укажите неотрицательные лиды и средний чек");
  if (rates.some(r=>!Number.isFinite(r)||r<0||r>100)) throw Error("Конверсия должна быть от 0 до 100%");
  let expected=leads;
  const counts=[expected];
  for(const rate of rates){expected*=rate/100;counts.push(expected);}
  const won=counts.at(-1);
  return {counts,won,revenue:won*value};
}
export function sceneSkeleton(input) {
  const {counts,revenue}=calculate(input);
  const fmt=n=>n.toLocaleString("ru-RU",{maximumFractionDigits:1});
  const shapes=input.stages.map((stage,i)=>({
    type:"rectangle",id:"stage-"+i,x:i*245,y:0,width:195,height:95,
    backgroundColor:["#dbeafe","#ccfbf1","#fef3c7","#dcfce7"][i%4],fillStyle:"solid",roughness:1,
    label:{text:stage+"\n"+fmt(counts[i]),fontSize:17}
  }));
  const arrows=input.rates.map((rate,i)=>({type:"arrow",x:0,y:0,start:{id:"stage-"+i},end:{id:"stage-"+(i+1)},endArrowhead:"arrow",label:{text:fmt(rate)+"%",fontSize:14}}));
  return [...shapes,...arrows,{type:"text",x:0,y:155,text:"Ожидаемая выручка: "+fmt(revenue)+" ₽",fontSize:22}];
}
