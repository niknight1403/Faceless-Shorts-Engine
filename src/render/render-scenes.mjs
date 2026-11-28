import { mkdtemp, writeFile, rm, rename, stat } from "node:fs/promises";
import { dirname, join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run=promisify(execFile);
export async function renderScenes({assets,renderer,outputPath,ffmpegBin="ffmpeg",timeoutMs=120000}) {
  if(!Array.isArray(assets)||!assets.length||assets.length>12)throw new Error("Invalid scene assets");
  if(assets.some(a=>!Number.isInteger(a.durationSeconds)||a.durationSeconds<1)||assets.reduce((n,a)=>n+a.durationSeconds,0)>60)throw new Error("Invalid duration");
  const dir=await mkdtemp(join(dirname(outputPath),".scenes-"));
  try {
    const names=[];
    for(const [i,asset] of assets.entries()){
      const name="segment-"+i+".mp4";
      await renderer.render({...asset,outputPath:join(dir,name),speech:true});
      names.push(name);
    }
    await writeFile(join(dir,"concat.txt"),names.map(n=>"file '"+n+"'").join("\n")+"\n");
    const result=join(dir,"combined.mp4");
    await run(ffmpegBin,["-hide_banner","-loglevel","error","-y","-f","concat","-safe","1","-i","concat.txt","-c","copy","-movflags","+faststart",result],{cwd:dir,timeout:timeoutMs,maxBuffer:65536});
    const info=await stat(result);
    if(!info.size)throw new Error("Empty video");
    await rename(result,outputPath);
    return {sizeBytes:info.size,sceneCount:names.length};
  } finally {await rm(dir,{recursive:true,force:true});}
}
