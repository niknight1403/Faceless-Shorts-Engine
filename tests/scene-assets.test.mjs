import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { prepareSceneAssets } from "../src/content/scene-assets.mjs";
import { createSubtitles } from "../src/content/subtitles.mjs";
test("scene assets preserve order and duration",async()=>{
 const directory=await mkdtemp(join(tmpdir(),"shorts-"));
 const calls=[];
 const scenes=[{visual:"forest",narration:"One",seconds:2},{visual:"sea",narration:"Two",seconds:3}];
 try{
 const assets=await prepareSceneAssets({plan:{scenes},directory,imageProvider:{fetchImage:async x=>calls.push(x.prompt)},speechProvider:{synthesizeSpeech:async x=>calls.push(x.text)}});
 assert.deepEqual(calls,["forest","One","sea","Two"]);
 assert.deepEqual(assets.map(x=>x.durationSeconds),[2,3]);
 assert.match(createSubtitles(scenes),/00:00:02,000 --> 00:00:05,000/);
 }finally{await rm(directory,{recursive:true,force:true});}
});
test("invalid duration fails before provider calls",async()=>{
 await assert.rejects(prepareSceneAssets({plan:{scenes:[{visual:"x",narration:"y",seconds:61}]},directory:"unused",imageProvider:{},speechProvider:{}}),/duration/);
});
