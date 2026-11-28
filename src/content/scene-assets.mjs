import { mkdir } from "node:fs/promises";
import { join } from "node:path";
export async function prepareSceneAssets({plan,directory,imageProvider,speechProvider}) {
  if(!Array.isArray(plan?.scenes)||!plan.scenes.length||plan.scenes.length>12) throw new Error("Invalid scene plan");
  if(!imageProvider || !speechProvider) throw new Error("Image and speech providers required");
  let duration=0;
  for(const scene of plan.scenes){
    if(!Number.isInteger(scene.seconds)||scene.seconds<1||typeof scene.visual!=="string"||!scene.visual.trim()||typeof scene.narration!=="string"||!scene.narration.trim())throw new Error("Invalid scene");
    duration+=scene.seconds;
  }
  if(duration>60)throw new Error("Scene duration exceeds limit");
  await mkdir(directory,{recursive:true});
  const assets=[];
  for(const [index,scene] of plan.scenes.entries()){
    const imagePath=join(directory,"scene-"+index+".png");
    const audioPath=join(directory,"scene-"+index+".wav");
    await imageProvider.fetchImage({prompt:scene.visual,outputPath:imagePath});
    await speechProvider.synthesizeSpeech({text:scene.narration,outputPath:audioPath});
    assets.push({imagePath,audioPath,caption:scene.narration,durationSeconds:scene.seconds});
  }
  return assets;
}
