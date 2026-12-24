export const MAX_SCREENSHOT_BYTES = 12000000;
const accepted = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
const highEfficiency=new Set(['image/heic','image/heif']);
export const screenshotAccept='image/png,image/jpeg,image/webp,image/heic,image/heif,.heic,.heif';

export function screenshotDecodeFailure(file){
  const mime=file?.type?.toLowerCase();
  return highEfficiency.has(mime)||(!mime&&/\.(?:heic|heif)$/i.test(file?.name||''))?'decode-heif':'decode';
}

export function checkScreenshotFile(file) {
  if (!file?.size) return 'empty';
  if (file.size > MAX_SCREENSHOT_BYTES) return 'size';
  if (accepted.has(file.type?.toLowerCase()) || screenshotDecodeFailure(file)==='decode-heif' ||
      (!file.type && /\.(?:png|jpe?g|webp)$/i.test(file.name || ''))) return null;
  return 'type';
}

const heifBrands=new Set(['mif1','msf1','heic','heix','hevc','hevx','heim','heis','hevm','hevs']);
export async function screenshotHeaderMatches(file) {
  const bytes=new Uint8Array(await file.slice(0,64).arrayBuffer());
  const has=(offset,...signature)=>signature.every((byte,i)=>bytes[offset+i]===byte);
  const tag=(offset)=>String.fromCharCode(...bytes.subarray(offset,offset+4));
  const mime=file.type?.toLowerCase()||'';
  const name=file.name||'';
  if(mime==='image/png'||!mime&&/\.png$/i.test(name))return has(0,137,80,78,71,13,10,26,10);
  if(mime==='image/jpeg'||mime==='image/jpg'||!mime&&/\.jpe?g$/i.test(name))return has(0,255,216,255);
  if(mime==='image/webp'||!mime&&/\.webp$/i.test(name))return tag(0)==='RIFF'&&tag(8)==='WEBP';
  if(screenshotDecodeFailure(file)!=='decode-heif'||bytes.length<16||tag(4)!=='ftyp')return false;
  const size=new DataView(bytes.buffer).getUint32(0);
  if(size<16||size>file.size)return false;
  if(heifBrands.has(tag(8)))return true;
  for(let at=16;at+4<=Math.min(bytes.length,size);at+=4)if(heifBrands.has(tag(at)))return true;
  return false;
}

export function checkScreenshotDimensions(width, height) {
  if (!(width >= 80 && height >= 80)) return 'small';
  if (width * height > 24_000_000 || Math.max(width, height) > 12000) return 'dimensions';
  return null;
}

export function moveImageCursor(point, key, large = false) {
  const step = large ? .1 : .02;
  const shift = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[key];
  return shift ? point.map((value, index) => Math.max(0, Math.min(1, value + shift[index]))) : point;
}
