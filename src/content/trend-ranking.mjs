export function rankTrends(items,{now=Date.now(),limit=10}={}) {
 if(!Array.isArray(items)||items.length>10000||!Number.isInteger(limit)||limit<1||limit>100||!Number.isFinite(now))throw new Error("Invalid ranking input");
 const unique=new Map();
 for(const item of items){
  if(typeof item?.topic!=="string"||!item.topic.trim()||item.topic.length>240||typeof item.source!=="string"||!item.source.trim())continue;
  const age=(now-Date.parse(item.observedAt))/3600000;
  if(!Number.isFinite(age)||age<0||age>168||!Number.isFinite(item.views)||item.views<0||!Number.isFinite(item.engagements)||item.engagements<0)continue;
  const score=Math.log1p(item.views)*Math.exp(-age/48)*(1+Math.min(1,item.engagements/Math.max(1,item.views)));
  const key=item.topic.trim().normalize("NFC").toLowerCase();
  if(!unique.has(key)||unique.get(key).score<score)unique.set(key,{topic:item.topic.trim(),source:item.source,observedAt:item.observedAt,score});
 }
 return [...unique.values()].sort((a,b)=>b.score-a.score||a.topic.localeCompare(b.topic)).slice(0,limit);
}
