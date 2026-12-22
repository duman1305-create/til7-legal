import {boardImageHeader,encodeImageBytes} from './board-image-bytes.mjs';

const limit=262144;
const invalid=()=>{throw Error('invalid_file_content');};
import {lessonJPEG} from './lesson-image-input.mjs';
export {lessonJPEG} from './lesson-image-input.mjs';

export async function readWebLessonImage(file,{window:win,document:doc,active}){
 let input,clean,bitmap,canvas,output,checked;
 const guard=()=>{if(!active())throw Error('scope_changed');};
 try{
  guard();if(!file||!['image/png','image/jpeg'].includes(file.type)||!Number.isSafeInteger(file.size)||file.size<20||file.size>limit)invalid();
  const value=await file.arrayBuffer();input=new Uint8Array(value);guard();if(input.length!==file.size)invalid();
  if(file.type==='image/png'){const text=encodeImageBytes(input);checked=boardImageHeader(text);guard();return text;}
  const jpeg=lessonJPEG(input);clean=jpeg.bytes;guard();if(typeof win.createImageBitmap!=='function')throw Error('jpeg_conversion_unavailable');
  bitmap=await win.createImageBitmap(new win.Blob([clean],{type:'image/jpeg'}));guard();
  if(bitmap.width!==jpeg.width||bitmap.height!==jpeg.height)invalid();
  const swap=jpeg.orientation>=5,w=jpeg.width,h=jpeg.height;canvas=doc.createElement('canvas');canvas.width=swap?h:w;canvas.height=swap?w:h;
  const context=canvas.getContext('2d');if(!context||typeof canvas.toBlob!=='function')throw Error('jpeg_conversion_unavailable');
  const transforms=[[1,0,0,1,0,0],[-1,0,0,1,w,0],[-1,0,0,-1,w,h],[1,0,0,-1,0,h],[0,1,1,0,0,0],[0,1,-1,0,h,0],[0,-1,-1,0,h,w],[0,-1,1,0,0,w]];
  context.setTransform(...transforms[jpeg.orientation-1]);context.drawImage(bitmap,0,0);bitmap.close();bitmap=null;guard();
  // Keep the real conversion flight until the browser callback and byte read settle.
  const blob=await new Promise((resolve,reject)=>{try{canvas.toBlob(resolve,'image/png');}catch(e){reject(e);}});guard();
  if(!blob||blob.type!=='image/png'||blob.size<67||blob.size>limit)throw Error('jpeg_png_too_large');
  output=new Uint8Array(await blob.arrayBuffer());guard();if(output.length!==blob.size)invalid();const text=encodeImageBytes(output);checked=boardImageHeader(text);
  if(checked.width!==(swap?h:w)||checked.height!==(swap?w:h))invalid();guard();return text;
 }finally{input?.fill(0);clean?.fill(0);output?.fill(0);checked?.bytes.fill(0);bitmap?.close();if(canvas){canvas.width=0;canvas.height=0;}}
}
