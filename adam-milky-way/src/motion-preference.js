export const sceneMotionKey='adam-scene-motion-paused';
export function readMotionPreference(storage){
  try{return storage?.getItem(sceneMotionKey)==='1';}catch{return false;}
}
export function saveMotionPreference(storage,paused){
  try{if(paused)storage?.setItem(sceneMotionKey,'1');else storage?.removeItem(sceneMotionKey);}catch{}
}
