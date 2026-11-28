import { writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
export class LocalImageProvider {
  constructor({baseUrl="http://127.0.0.1:7860",timeoutMs=120000,fetchImpl=fetch}={}) {
    const url=new URL(baseUrl);
    if(url.protocol!=="http:" || !["127.0.0.1","localhost","[::1]"].includes(url.hostname) || url.username || url.password) throw new Error("Local image endpoint required");
    this.url=url.origin; this.timeoutMs=timeoutMs; this.fetchImpl=fetchImpl;
  }
  async fetchImage({prompt,outputPath}) {
    if(typeof prompt!=="string" || !prompt.trim() || prompt.length>1000) throw new Error("Invalid image prompt");
    const response=await this.fetchImpl(this.url+"/sdapi/v1/txt2img",{method:"POST",redirect:"error",signal:AbortSignal.timeout(this.timeoutMs),headers:{"content-type":"application/json"},body:JSON.stringify({prompt,width:512,height:896,steps:20,batch_size:1,n_iter:1})});
    if(!response.ok) throw new Error("Local image generation failed: "+response.status);
    const reader=response.body.getReader(); let total=0; const chunks=[];
    try { while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>16000000)throw new Error("Image response too large");chunks.push(Buffer.from(value));} } finally {await reader.cancel().catch(()=>{});}
    const encoded=JSON.parse(Buffer.concat(chunks).toString("utf8")).images?.[0];
    if(typeof encoded!=="string")throw new Error("Missing image");
    const png=Buffer.from(encoded,"base64");
    if(png.length<24 || png.length>10000000 || !png.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw new Error("Invalid PNG");
    await mkdir(dirname(outputPath),{recursive:true});await writeFile(outputPath,png,{mode:0o600});
    return {mimeType:"image/png",sizeBytes:png.length,provider:"local-stable-diffusion"};
  }
}
