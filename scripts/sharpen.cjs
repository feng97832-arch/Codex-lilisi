const fs=require('fs'), dir=process.argv[2]+'/';
const a=fs.readFileSync(dir+'original.rgba'),w=1536,h=2288,N=w*h;
const luma=new Float32Array(N), alpha=new Float32Array(N),premul=new Float32Array(N);
for(let i=0;i<N;i++){
 const p=i*4;
 luma[i]=.25*a[p]+.63*a[p+1]+.12*a[p+2];
 alpha[i]=a[p+3]/255;
 premul[i]=luma[i]*alpha[i]
}
function gaussian(arr,s){
 const rad=Math.ceil(s*2.65),weights=Array.from({length:rad*2+1},(_,i)=>Math.exp(-.5*((i-rad)/s)**2));
 const tmp=new Float32Array(N),out=new Float32Array(N);
 for(let y=0;y<h;y++) for(let x=rad;x<w-rad;x++){
  const i=y*w+x;
  for(let k=-rad;k<=rad;k++)tmp[i]+=weights[k+rad]*arr[i+k];
 }
 for(let i=rad*w;i<N-rad*w;i++)if(alpha[i]){
  for(let k=-rad;k<=rad;k++)out[i]+=weights[k+rad]*tmp[i+k*w];
 }
 return out;
}
function mean(s){
 const color=gaussian(premul,s),mask=gaussian(alpha,s);
 for(let i=0;i<N;i++)color[i]/=Math.max(.00001,mask[i]);
 return color;
}
const small=mean(.74),wide=mean(1.65), clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
for (let gain of [.85]){
 let out=Buffer.from(a);
 for(let i=w;i<N-w;i++)if(alpha[i]>0){
  const L=luma[i],d=L-small[i],diff=small[i]-wide[i];
  let lo=L,hi=L;
  for(let j of [i-w,i+w,i-1,i+1,i-w-1,i-w+1,i+w-1,i+w+1])if(alpha[j]>.25){
    lo=Math.min(lo,luma[j]);hi=Math.max(hi,luma[j])
  }
  const edge=clamp((hi-lo-5)/28,0,1);
  const detail=clamp((hi-lo-60)/115,0,1);let adj=gain*edge*(d*(1.12-.64*detail)+(.53-.31*detail)*diff);
  adj=adj>=0? 19*Math.tanh(adj/19) : 31*Math.tanh(adj/31);
  adj=clamp(adj, lo-L-5,hi-L+3.5);
  const factor=clamp( (L-9)/24,0,1);
  if(adj<0)adj*=factor;
  const p=i*4;
  for(let c=0;c<3;c++){
   const old=a[p+c];
   const adjusted=adj<0?old+adj*(.55+.45*old/Math.max(L,12)):old+adj;
   out[p+c]=clamp(Math.round(adjusted),0,255)
  }
 }
 fs.writeFileSync(dir+'output-'+gain+'.rgba',out)
}


