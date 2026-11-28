import {rankTrends} from "./trend-ranking.mjs";
export async function fetchYoutubeTrends({apiKey,region="DE",fetchImpl=fetch,now=Date.now()}={}){
 if(typeof apiKey!=="string"||!apiKey.trim()||!/^[A-Z]{2}$/.test(region))throw new Error("YouTube API key and region required");
 const url=new URL("https://www.googleapis.com/youtube/v3/videos");
 url.search=new URLSearchParams({part:"snippet,statistics",chart:"mostPopular",regionCode:region,maxResults:"50",key:apiKey});
 let response;
 try{response=await fetchImpl(url,{redirect:"error",signal:AbortSignal.timeout(10000)});}catch{throw new Error("YouTube trend request failed");}
 if(!response.ok)throw new Error("YouTube trend request failed: "+response.status);
 const data=await response.json();
 if(!Array.isArray(data.items))throw new Error("Invalid YouTube response");
 return rankTrends(data.items.map(item=>({topic:item.snippet?.title,source:"youtube:"+item.id,observedAt:new Date(now).toISOString(),views:Number(item.statistics?.viewCount),engagements:Number(item.statistics?.likeCount||0)+Number(item.statistics?.commentCount||0)})),{now});
}
