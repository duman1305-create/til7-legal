// Only the server's canonical, metadata-free RGBA PNG envelope is accepted.
const signature=[137,80,78,71,13,10,26,10],table=new Uint32Array(256);
for(let i=0;i<256;i++){let c=i;for(let j=0;j<8;j++)c=c&1?(c>>>1)^0xedb88320:c>>>1;table[i]=c>>>0;}
const fail=()=>{throw Error('material_view_unavailable');};
export async function validateMaterialPreviewPNG(bytes,width,height,{check=()=>{},signal,decompress=globalThis.DecompressionStream}={}){
 check();if(!(bytes instanceof Uint8Array)||bytes.length>10300000||bytes.length<57||!signature.every((b,i)=>bytes[i]===b)||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<1||height<1||width>1600||height>1600||width*height>2560000||typeof decompress!=='function')fail();
 const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);let offset=8,idat;
 for(const type of ['IHDR','IDAT','IEND']){
  if(offset+12>bytes.length)fail();const n=d.getUint32(offset);if(n>bytes.length-offset-12)fail();const got=String.fromCharCode(...bytes.subarray(offset+4,offset+8));if(got!==type)fail();
  let crc=0xffffffff;for(let i=offset+4;i<offset+8+n;i++)crc=(crc>>>8)^table[(crc^bytes[i])&255];if(((crc^0xffffffff)>>>0)!==d.getUint32(offset+8+n))fail();
  if(type==='IHDR'){if(n!==13||d.getUint32(offset+8)!==width||d.getUint32(offset+12)!==height||![8,6,0,0,0].every((v,i)=>bytes[offset+16+i]===v))fail();}
  else if(type==='IDAT'){if(n<1)fail();idat=bytes.subarray(offset+8,offset+8+n);}else if(n!==0)fail();offset+=n+12;check();
 }
 if(offset!==bytes.length)fail();const reader=new Blob([idat]).stream().pipeThrough(new decompress('deflate')).getReader(),stride=width*4+1,expected=stride*height;let total=0;
 const cancel=()=>{void reader.cancel().catch(()=>{});};signal?.addEventListener('abort',cancel,{once:true});if(signal?.aborted)cancel();
 try{while(true){check();const {value,done}=await reader.read();try{check();if(done)break;if(!(value instanceof Uint8Array)||total+value.length>expected)fail();for(let i=0;i<value.length;i++)if((total+i)%stride===0&&value[i]!==0)fail();total+=value.length;}finally{value?.fill(0);}}if(total!==expected)fail();}finally{signal?.removeEventListener('abort',cancel);cancel();}
}
