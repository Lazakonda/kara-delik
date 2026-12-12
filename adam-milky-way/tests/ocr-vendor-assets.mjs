import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const vendor=new URL('../src/vendor/tesseract-assets/',import.meta.url);
for(const [name,len,sha] of [
  ['tesseract-core-lstm.wasm.js',3954181,'775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687'],
  ['eng.traineddata.gz',2952873,'45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91'],
]){
  const asset=await readFile(new URL(name,vendor));
  assert.equal(asset.length,len,name);
  assert.equal(createHash('sha256').update(asset).digest('hex'),sha,name);
}
for(const notice of ['core-LICENSE.txt','tessdata-best-LICENSE.txt','tessdata-naptha-LICENSE.txt']){
  assert.match(await readFile(new URL(notice,vendor),'utf8'),/Apache License/);
}
console.log('Verified pinned local OCR assets and upstream license texts.');
