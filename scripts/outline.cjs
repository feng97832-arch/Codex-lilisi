const fs=require('fs'),dir=process.argv[2]+'/',src=fs.readFileSync(dir+'original.rgba');
const W=1536,H=2288,N=W*H;
const widths=[1.05],outputs=widths.map(()=>Buffer.from(src));
const ink=[31,4,21];
const arr=new Float32Array(N),tmp=new Float32Array(N),dist=new Float32Array(N).fill(36);
const g=[.009,.215,.552,.215,.009];
for(let i=2;i<N-2;i++)for(let j=-2;j<=2;j++)tmp[i]+=g[j+2]*src[(i+j)*4+3]/255;
for(let i=2*W;i<N-2*W;i++)for(let j=-2;j<=2;j++)arr[i]+=g[j+2]*tmp[i+j*W];
function mark(x,y) {
 let x0=Math.floor(x),y0=Math.floor(y);
 for(let t=y0-3;t<=y0+3;t++)for(let s=x0-3;s<=x0+3;s++){
  const p=t*W+s,dd=(x-s)*(x-s)+(y-t)*(y-t);
  if(dd<dist[p])dist[p]=dd;
 }
}
function segment(x,y,s,t){
 let n=Math.max(1,Math.ceil(5*Math.hypot(t-y,s-x)));
 for(let j=0;j<=n;j++)mark(x+(s-x)*j/n,y+(t-y)*j/n);
}
for(let i=0;i<N-W-1;i++){
 let v=arr[i]-.5,r=arr[i+1]-.5,d=arr[i+W]-.5,e=arr[i+W+1]-.5;
 if((v>=0)==(r>=0)&&(v>=0)==(d>=0)&&(v>=0)==(e>=0))continue;
 let x=i%W,y=(i/W)|0,pts=[];
 if((v>=0)!=(r>=0))pts.push([x+v/(v-r),y]);
 if((r>=0)!=(e>=0))pts.push([x+1,y+r/(r-e)]);
 if((d>=0)!=(e>=0))pts.push([x+d/(d-e),y+1]);
 if((v>=0)!=(d>=0))pts.push([x,y+v/(v-d)]);
 if(pts.length===4&&(v>=0)!=(v+r+d+e>=0))pts.unshift(pts.pop());
 for(let j=0;j<pts.length;j+=2)segment(...pts[j],...pts[j+1]);
}
for(let i=0;i<N;i++){
 if(dist[i]>7.5)continue;
 let p=i*4,origAlpha=src[p+3]/255,sd=Math.sqrt(dist[i])*(arr[i]>.5?-1:1);
 for(let j=0;j<widths.length;j++){
  const res=outputs[j],w=widths[j];
  let t=Math.max(0,Math.min(1,.5+(w-sd)/1.78)),coverage=t*t*(3-2*t);
  if(coverage<=origAlpha)continue;
  let newA=Math.round(255*coverage);
  if(newA<=src[p+3]||newA<2)continue;
  for(let c=0;c<3;c++)res[p+c]=Math.round((src[p+c]*origAlpha+ink[c]*(coverage-origAlpha))/coverage);
  res[p+3]=newA;
 }
}
outputs.forEach((o,i)=>fs.writeFileSync(dir+'width-'+widths[i]+'.rgba',o));

