import test from "node:test";
import assert from "node:assert/strict";
import {fetchYoutubeTrends} from "../src/content/youtube-trends.mjs";
test("ranks observed videos",async()=>{
 const results=await fetchYoutubeTrends({apiKey:"test",fetchImpl:async url=>{
 assert.equal(url.hostname,"www.googleapis.com");
 assert.equal(url.searchParams.get("regionCode"),"DE");
 return {ok:true,json:async()=>({items:[{id:"a",snippet:{title:"Small"},statistics:{viewCount:"10"}},{id:"b",snippet:{title:"Large"},statistics:{viewCount:"1000",likeCount:"100"}}]})};
 }});
 assert.equal(results[0].topic,"Large");
});
test("rejects quota failures",async()=>{
 await assert.rejects(fetchYoutubeTrends({apiKey:"test",fetchImpl:async()=>({ok:false,status:403})}),/403/);
});
