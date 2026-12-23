{
const $=i=>document.getElementById(i), R=Math.random, PI=Math.PI, TAU=PI*2;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const seg=(p,a,b)=>cl((p-a)/(b-a));                 // 0..1 while p goes a..b
const io=t=>t*t*(3-2*t), out=t=>1-(1-t)**3, mix=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const root=document.documentElement, body=document.body;
let W=0,H=0,D=1,FD=1,SD=1,CD=1,MD=1,Ql=0,opened=false,playing=false,now=0,scrollV=0,lastY=0;
const px={x:-999,y:-999,vx:0,vy:0};

/* ---------- pictures used on canvas ---------- */
const pic={};
for(const n of ['leaf','mg1','mg2','jasmine','petal1','petal2','lotus','bell','procession']){const im=new Image();pic[n]=im;im.onload=()=>{if(n==='procession'){if(W)makeProc();return}const c=document.createElement('canvas'),s=Math.min(1,96/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.ceil(im.naturalWidth*s);c.height=Math.ceil(im.naturalHeight*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);c.complete=true;c.naturalWidth=c.width;c.naturalHeight=c.height;pic[n]=c};im.src='a/'+n+'.webp'}

/* ---------- names, letter by letter (Latin only) ---------- */
{let i=0;for(const s of document.querySelectorAll('#names h1 span')){const t=s.textContent;s.textContent='';
  for(const word of t.split(' ')){const w=document.createElement('span');w.style.cssText='display:inline-block;overflow:visible;padding:0;white-space:nowrap';
    for(const c of word){const b=document.createElement('b');b.textContent=c;b.style.setProperty('--i',i++);w.append(b)}
    s.append(w,' ')}}}

/* ---------- lamps glowing in the courtyard ---------- */
const world=$('world');
for(const [x,y] of [[4,69],[11,67],[19,72],[27,70.5],[33,64],[40,61],[60,61],[67,64],[73,70.5],[81,72],[89,67],[96,69],[12,73.5],[88,73.5],[50,73.5]]){
  const g=document.createElement('div');g.className='glow';g.style.cssText=`left:${x}%;top:${y}%;animation-delay:${-R()*3}s;animation-duration:${1.6+R()*1.6}s`;world.append(g)}

/* ---------- muggu: drawn thread by thread; finished threads are kept as one picture ---------- */
const mug=$('muggu'),mg=mug.getContext('2d'),lines=[];
{const curve=(fn,cls='',n=360)=>{const d=new Path2D();let L=0,px0,py0;for(let i=0;i<=n;i++){const [x,y]=fn(i/n*TAU);if(i){d.lineTo(x,y);L+=Math.hypot(x-px0,y-py0)}else d.moveTo(x,y);px0=x;py0=y}lines.push({d,L,c:cls==='y'?'#f5b81c':'#fff6dc'})};
 const pol=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
 curve(t=>pol(232,t));
 curve(t=>pol(262+22*Math.cos(12*t),t),'y');curve(t=>pol(262-22*Math.cos(12*t),t));
 for(let k=0;k<2;k++)curve(t=>{const a=t*5+k*PI/12;return pol(330+46*Math.cos(a*12/5),a)},k?'y':'',900);
 const petal=(r0,r1,w,n,off,cls)=>{for(let i=0;i<n;i++){const a=(i+off)/n*TAU;curve(t=>{const u=t/TAU,s=u<.5?u*2:2-u*2,side=u<.5?1:-1;return pol(mix(r0,r1,s),a+side*w*Math.sin(PI*s**.8)*(1-.25*s))},cls,36)}};
 petal(384,470,.15,16,0,'');petal(384,434,.085,16,0,'y');petal(404,492,.13,16,.5,'');
 for(let i=0;i<16;i++){const [x,y]=pol(452,(i+.5)/16*TAU);lines.push({dot:[x,y],c:'#fff6dc'})}}
const thread=(g,l,q)=>{g.strokeStyle=g.fillStyle=l.c;if(l.dot){g.beginPath();g.arc(l.dot[0],l.dot[1],8*q,0,TAU);g.fill();return}g.lineWidth=2.8;g.lineCap='round';g.setLineDash(q<1?[l.L*q,l.L]:[]);g.stroke(l.d)};
const bakeC=document.createElement('canvas');bakeC.width=bakeC.height=1000;const bk=bakeC.getContext('2d');bk.translate(500,500);let baked=0;
function drawMuggu(p){if(drawMuggu.p===p)return;drawMuggu.p=p;const n=lines.length,q=i=>io(seg(p,.02+i/n*.42,.16+i/n*.42));let full=0;while(full<n&&q(full)>=1)full++;
 if(full<baked){bk.clearRect(-500,-500,1000,1000);baked=0}for(;baked<full;baked++)thread(bk,lines[baked],1);
 mg.setTransform(1,0,0,1,0,0);mg.clearRect(0,0,1000,1000);mg.drawImage(bakeC,0,0);mg.translate(500,500);for(let i=full;i<n;i++){const k=q(i);if(k<=0)break;thread(mg,lines[i],k)}}
for(const [id,c] of [['fl','#ffb93a'],['rwheel','#ffcf7a']]){const g=$(id).getContext('2d');g.translate(350,350);g.scale(.7,.7);for(const l of lines)thread(g,{...l,c},1)}
{const g=$('rays').getContext('2d');g.translate(320,320);g.fillStyle='#f6c1b4';for(let i=0;i<24;i++){g.beginPath();g.moveTo(0,0);g.arc(0,0,460,i/24*TAU,(i+.5)/24*TAU);g.fill()}}
/* words of the invitation light up as they are read */
{const p=document.querySelector('#solicit p');p.innerHTML=p.textContent.split(' ').map(w=>`<span>${w}</span>`).join(' ')}
const words=[...document.querySelectorAll('#solicit span')];

/* ---------- the silk curtain: verlet cloth on WebGL ---------- */
const cloth={N:21,M:20,ready:false,loose:false,lift:1};
{const c=$('cloth'),gl=c.getContext('webgl',{alpha:true,antialias:false,powerPreference:'high-performance'});
 const N=cloth.N,M=cloth.M,P=new Float32Array(N*M*3),Q=new Float32Array(N*M*3),Nn=new Float32Array(N*M*3);
 let box=null;
 cloth.rest=(drop=0)=>{const h=H*.60,w=Math.min(W*.97,h*1.25),x0=(W-w)/2,y0=H*.335;box={w,h,x0,y0};
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=(j*N+i)*3;P[k]=x0+w*i/(N-1);P[k+1]=y0+h*j/(M-1)-drop;P[k+2]=Math.sin(i*1.1)*w*.018;Q.set(P.subarray(k,k+3),k)}cloth.loose=false;cloth.rel=0};
 cloth.release=()=>{cloth.loose=true;cloth.rel=now};
 const pin=i=>i%4===0;                                // held at six points along the pole
 cloth.step=t=>{const {w,h,x0,y0}=box,rx=w/(N-1)*1.03,ry=h/(M-1),free=cloth.loose?(now-cloth.rel)/45:-1;
  const g=cloth.loose?H*.00075:H*.00016;
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=(j*N+i)*3;
   if(j===0&&pin(i)&&i>free){P[k]=x0+w*i/(N-1);P[k+1]=y0;P[k+2]=0;Q[k]=P[k];Q[k+1]=P[k+1];Q[k+2]=0;continue}
   const x=P[k],y=P[k+1],z=P[k+2],a=cloth.loose?.992:.975;
   const wind=(Math.sin(t*1.3+i*.32+j*.18)+Math.sin(t*2.1-i*.21+j*.33)*.6)*w*.00042*(j/M+.15);
   let ax=wind*.2+(cloth.loose?0:(x0+w*i/(N-1)-x)*.012),az=wind*.6-(cloth.loose?0:(z-Math.sin(i*1.1+t*.35)*w*.02)*.03),ay=g-scrollV*.006*(j/M);
   const dx=x-px.x,dy=y-px.y,dd=dx*dx+dy*dy,rad=w*.16;
   if(dd<rad*rad){const f=(1-Math.sqrt(dd)/rad);az-=f*w*.004;ax+=px.vx*f*.05;ay+=px.vy*f*.03}
   P[k]+=(x-Q[k])*a+ax;P[k+1]+=(y-Q[k+1])*a+ay;P[k+2]+=(z-Q[k+2])*a+az;Q[k]=x;Q[k+1]=y;Q[k+2]=z}
  const link=(a,b,r)=>{const dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1,f=(d-r)/d*.5;P[a]+=dx*f;P[a+1]+=dy*f;P[a+2]+=dz*f;P[b]-=dx*f;P[b+1]-=dy*f;P[b+2]-=dz*f};
  for(let it=0;it<4;it++){for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=(j*N+i)*3;if(i<N-1)link(k,k+3,rx);if(j<M-1)link(k,k+N*3,ry)}
   for(let i=0;i<N;i++)if(pin(i)&&i>free){P[i*3]=x0+w*i/(N-1);P[i*3+1]=y0;P[i*3+2]=0}}
 };
 if(gl){
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec3 p,n;attribute vec2 u;uniform vec2 r;uniform float lift;uniform float o;varying vec2 v;varying vec3 m;void main(){v=u;m=n;float s=1.0/(1.0-p.z/(r.x*5.0+1500.0));vec2 q=vec2((p.x-r.x*.5)*s,(p.y-lift-o-r.y*.5)*s);gl_Position=vec4(q.x/r.x*2.0,-q.y/r.y*2.0,-p.z/4000.0,1);}'));
  gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;varying vec3 m;uniform sampler2D t;void main(){vec3 n=normalize(m);if(n.z<0.0)n=-n;vec3 l=normalize(vec3(-.55,-.45,.72));float d=max(dot(n,l),0.0);float s=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.0),26.0);vec3 c=texture2D(t,v).rgb;c=c*(.52+.66*d)+vec3(1.,.86,.5)*s*.20;gl_FragColor=vec4(c,1);}'));
  gl.linkProgram(pr);gl.useProgram(pr);
  const uv=new Float32Array(N*M*2),ix=[];for(let j=0;j<M;j++)for(let i=0;i<N;i++){uv.set([i/(N-1),j/(M-1)],(j*N+i)*2);if(i<N-1&&j<M-1){const a=j*N+i;ix.push(a,a+1,a+N,a+1,a+N+1,a+N)}}
  const at=(n,s,data,use)=>{const b=gl.createBuffer(),l=gl.getAttribLocation(pr,n);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,use);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,0,0);return b};
  const bp=at('p',3,P,gl.DYNAMIC_DRAW),bn=at('n',3,Nn,gl.DYNAMIC_DRAW);at('u',2,uv,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);const ur=gl.getUniformLocation(pr,'r'),ul=gl.getUniformLocation(pr,'lift'),uo=gl.getUniformLocation(pr,'o');
  const im=new Image();im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);cloth.ready=true};im.src='a/cloth.webp';
  cloth.size=()=>{c.width=W*CD;c.height=H*.69*CD;gl.viewport(0,0,c.width,c.height)};
  cloth.draw=()=>{for(let j=0;j<M;j++)for(let i=0;i<N;i++){const l=(j*N+Math.max(i-1,0))*3,r=(j*N+Math.min(i+1,N-1))*3,u=(Math.max(j-1,0)*N+i)*3,d=(Math.min(j+1,M-1)*N+i)*3,k=(j*N+i)*3;
     const ax=P[r]-P[l],ay=P[r+1]-P[l+1],az=(P[r+2]-P[l+2])*1.7,bx=P[d]-P[u],by=P[d+1]-P[u+1],bz=(P[d+2]-P[u+2])*1.7;
     Nn[k]=ay*bz-az*by;Nn[k+1]=az*bx-ax*bz;Nn[k+2]=ax*by-ay*bx}
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   if(!cloth.ready)return;gl.uniform2f(ur,W,H*.69);gl.uniform1f(uo,H*.31);gl.uniform1f(ul,cloth.lift);
   gl.bindBuffer(gl.ARRAY_BUFFER,bp);gl.bufferSubData(gl.ARRAY_BUFFER,0,P);gl.bindBuffer(gl.ARRAY_BUFFER,bn);gl.bufferSubData(gl.ARRAY_BUFFER,0,Nn);
   gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0)};
 }else{const g=c.getContext('2d'),im=new Image();im.src='a/cloth.webp';cloth.size=()=>{c.width=W*CD;c.height=H*.69*CD};
  cloth.draw=()=>{g.setTransform(CD,0,0,CD,0,0);g.clearRect(0,0,W,H);if(!im.complete||!im.naturalWidth||!box)return;const n=40,sw=im.naturalWidth/n,w=box.w/n,t=now/1000;
   for(let i=0;i<n;i++){const f=cloth.loose?Math.max(0,(now-cloth.rel)/1000-i/n*.45):0,y=box.y0-H*.31-cloth.lift+f*f*H*1.1+Math.abs(Math.sin(i/n*PI*5))*box.h*.02,s=Math.sin(i*.55+t*1.2);g.drawImage(im,i*sw,0,sw,im.naturalHeight,box.x0+i*w,y,w+.7,box.h+s*box.h*.012);g.fillStyle=s>0?`rgba(255,235,170,${s*.10})`:`rgba(50,10,0,${-s*.20})`;g.fillRect(box.x0+i*w,y,w+.7,box.h+s*box.h*.012)}}}
}

/* ---------- the sky over Hyderabad, looking east, 23 to 24 December 2026 ---------- */
// bright stars: right ascension (hours), declination (degrees), magnitude
const STARS=[[2.971,-40.3,2.9],[1.629,-57.24,.5],[6.977,-28.97,1.5],[3.791,24.11,2.9],[4.599,16.51,.9],[.221,15.18,2.8],[10.333,19.84,2],[3.136,40.96,2.1],[6.629,16.4,1.9],[12.9,55.96,1.8],[13.792,49.31,1.9],[2.065,42.33,2.1],[9.46,-8.66,2],[15.578,26.71,2.2],[.14,29.09,2.1],[.438,-42.31,2.4],[16.49,-26.43,1.1],[14.261,19.18,-.1],[5.546,-17.82,2.6],[8.375,-59.51,1.9],[6.399,-52.7,-.6],[5.278,46,.1],[7.577,31.89,1.6],[11.818,14.57,2.1],[.726,-17.99,2],[11.062,61.75,1.8],[5.438,28.61,1.6],[12.519,-57.11,1.6],[12.263,-17.54,2.6],[14.064,-60.37,.6],[2.12,23.46,2],[14.75,27.07,2.4],[5.992,44.95,1.9],[3.038,4.09,2.5],[14.111,-36.37,2.1],[11.031,56.38,2.3],[12.169,-22.62,3],[1.162,35.62,2.1],[3.405,49.86,1.8],[6.378,-17.96,2],[13.399,54.93,2.2],[8.06,-40,2.2],[5.471,-20.76,2.8],[11.897,53.69,2.4],[7.755,28.03,1.2],[7.655,5.22,.4],[10.14,11.97,1.4],[14.66,-60.83,0],[6.752,-16.72,-1.4],[13.42,-11.16,1],[9.133,-43.43,2.2],[15.738,6.43,2.6],[13.036,10.96,2.9],[7.14,-26.39,1.8],[3.967,-13.51,3],[12.573,-23.4,2.6],[12.497,-16.52,2.9],[12.694,-1.45,2.7]];
const ORI=[[5.92,7.41,.5],[5.419,6.35,1.6],[5.533,-.3,2.2],[5.604,-1.2,1.7],[5.679,-1.94,1.7],[5.796,-9.67,2.1],[5.242,-8.2,.2],[5.585,9.93,3.3],[5.58,9.49,3.6],[5.614,9.29,3.8]];
const ORL=[[0,1],[0,4],[1,2],[2,3],[3,4],[4,5],[2,6],[5,6],[0,7],[1,7]];
const LIB=[[14.848,-16.04,2.6],[15.283,-9.38,2.5],[15.592,-14.79,3.9],[15.068,-25.28,3.2]];
const LBL=[[3,0],[0,1],[1,2],[0,2]];
const FAINT=Array.from({length:210},()=>[R()*24,Math.asin(R()*2-1)*180/PI,4+R()*2]);
const LAT=17.48*PI/180;
const sky=$('sky'),sk=sky.getContext('2d',{alpha:false});
let S=0,AZ=80;                                               // pixels per radian at the horizon
const place=(ra,dec,hrs)=>{const ha=(.879+hrs*1.00274-ra)*PI/12,d=dec*PI/180,sa=Math.sin(d)*Math.sin(LAT)+Math.cos(d)*Math.cos(LAT)*Math.cos(ha),alt=Math.asin(sa);
  const az=Math.atan2(-Math.cos(d)*Math.sin(ha),Math.sin(d)*Math.cos(LAT)-Math.cos(d)*Math.sin(LAT)*Math.cos(ha));
  const dz=az-AZ*PI/180,k=2/(1+Math.cos(alt)*Math.cos(dz));
  return Math.cos(dz)<-.2?null:[W/2+S*k*Math.cos(alt)*Math.sin(dz),HZ()-S*k*Math.sin(alt),alt]};
const HZ=()=>H*.70;
let moonC=null;
const makeMoon=()=>{const r=Math.min(W*.16,H*.085)*SD;moonC=document.createElement('canvas');moonC.width=moonC.height=r*4;const g=moonC.getContext('2d');g.translate(r*2,r*2);
  let gr=g.createRadialGradient(0,0,r*.8,0,0,r*2);gr.addColorStop(0,'#fbe9a877');gr.addColorStop(1,'#fbe9a800');g.fillStyle=gr;g.fillRect(-r*2,-r*2,r*4,r*4);
  g.fillStyle='#fbf0c8';g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.clip();g.filter='blur('+r*.05+'px)';g.fillStyle='#f0e2b0';for(const [x,y,q] of [[-.3,-.25,.27],[.2,-.42,.2],[.14,.28,.28],[-.42,.32,.14],[.5,.02,.16],[-.02,-.02,.13]]){g.beginPath();g.arc(x*r,y*r,q*r,0,TAU);g.fill()}};
let landC;function makeLand(){landC=document.createElement('canvas');landC.width=W*SD;landC.height=H*SD;
 // earth
 const c=landC.getContext('2d'),hz=HZ(),t=0;c.scale(SD,SD);c.globalAlpha=.80;c.fillStyle='#03181d';c.beginPath();c.moveTo(0,H);c.lineTo(0,hz);for(let x=0;x<=W+20;x+=20)c.lineTo(x,hz-3*Math.sin(x*.011)-2*Math.sin(x*.031));c.lineTo(W,H);c.fill();
 c.globalAlpha=1;c.fillStyle='#03181d';
 for(let i=0;i<Math.ceil(W/64);i++){const x=(i+.5)*64+Math.sin(i*7.3)*24,h=(26+18*Math.sin(i*3.7+1))*(H/800);if(i%4===2){const q=h*2.1;for(let k=0;k<6;k++){const w=q*(.36-.036*k);c.fillRect(x-w,hz-q*(k+1)/7,w*2,q/7+1);c.fillRect(x-w-2,hz-q*(k+1)/7,w*2+4,2)}for(let k=-2;k<3;k++){c.beginPath();c.arc(x+k*q*.065,hz-q*.89,q*.03,0,TAU);c.fill()}continue}
  c.lineWidth=2.4;c.strokeStyle='#03181d';c.beginPath();c.moveTo(x,hz+2);c.quadraticCurveTo(x+4,hz-h*.5,x+2,hz-h);c.stroke();c.lineWidth=2;for(let k=0;k<7;k++){const a=-PI/2+(k-3)*.52+Math.sin(t*.9+i+k)*.05,l=h*.48;c.beginPath();c.moveTo(x+2,hz-h);c.quadraticCurveTo(x+2+Math.cos(a)*l*.7,hz-h+Math.sin(a)*l*.7,x+2+Math.cos(a)*l,hz-h+Math.sin(a)*l+l*.34);c.stroke()}}
}
/* sky lanterns through the night, fireworks at the muhurtham */
const lanS=document.createElement('canvas');{lanS.width=60;lanS.height=72;const g=lanS.getContext('2d'),q=g.createRadialGradient(30,40,2,30,40,30);q.addColorStop(0,'#ffb84488');q.addColorStop(1,'#ffb84400');g.fillStyle=q;g.fillRect(0,0,60,72);const l=g.createLinearGradient(0,18,0,54);l.addColorStop(0,'#d8481c');l.addColorStop(1,'#ffdc7c');g.fillStyle=l;g.beginPath();g.moveTo(19,24);g.quadraticCurveTo(30,12,41,24);g.lineTo(37,54);g.lineTo(23,54);g.fill()}
const LAN=Array.from({length:16},(_,i)=>({x:.04+.92*((i*7%16)+R()*.8)/16,y:(i+R()*.7)/16,s:.45+(i*.29%1)*.65}));
const boom=[],COL=['#ffd45a','#ff8fa8','#fff3cf','#7fe0cf','#ff9a3c','#e86bd0'];let nextB=0;
function lights(p,t,hz){const c=sk,a=seg(p,.44,.56)*(1-seg(p,.74,.82));
 if(a>0)for(const l of LAN){const y=1-((l.y+t*.018*l.s+p*1.5)%1),x=l.x*W+Math.sin(t*.5+l.y*9)*12;c.globalAlpha=a*Math.min(1,y*5)*(.6+.4*l.s);c.drawImage(lanS,x-30*l.s,y*hz-20,60*l.s,72*l.s)}
 if(p>.8&&!calm&&t>nextB&&boom.length<(Ql?110:230)){nextB=t+.28+R()*.45;const x=W*(.08+R()*.84),y=H*(R()<.75?.36+R()*.2:.05+R()*.2),col=COL[R()*COL.length|0],n=Ql?22:34,v=1.9+R()*1.7;for(let i=0;i<n;i++){const an=i/n*TAU,k=v*(i%2?1:.62);boom.push({x,y,vx:Math.cos(an)*k,vy:Math.sin(an)*k,l:1,c:col})}}
 for(let i=boom.length;i--;){const b=boom[i];b.l-=.0125;if(b.l<=0){boom.splice(i,1);continue}b.vx*=.982;b.vy=b.vy*.982+.017;b.x+=b.vx;b.y+=b.vy;c.globalAlpha=b.l*(b.l<.4&&R()<.4?.3:1);c.strokeStyle=c.fillStyle=b.c;const s=1.6+b.l*2;c.lineWidth=s*.7;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.vx*8,b.y-b.vy*8);c.stroke();c.fillRect(b.x-s/2,b.y-s/2,s,s)}
 c.globalAlpha=1}
let procC=null;function makeProc(){const im=pic.procession;if(!im.complete||!im.naturalWidth)return;const h=Math.min(H*.17,190);procC=document.createElement('canvas');procC.height=h*SD;procC.width=im.naturalWidth*h/im.naturalHeight*SD;procC.getContext('2d').drawImage(im,0,0,procC.width,procC.height)}
function drawSky(p,t){
 const c=sk,hrs=1.15*seg(p,.14,.44)+7.3667*io(seg(p,.44,.78)),hz=HZ(),cam=io(seg(p,.42,.76));S=mix(Math.max(Math.min(W/2.3,H*.36),H*.36),Math.max(W/1.7,H*.95),cam);AZ=mix(W>H?116:79,101,cam);
 c.setTransform(SD,0,0,SD,0,0);
 const dusk=1-seg(hrs,0,1.6),g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#031f28');g.addColorStop(.62,'#07404b');g.addColorStop(1,dusk>.02?`rgb(${mix(16,150,dusk*.6)|0},${mix(98,84,dusk*.6)|0},${mix(102,82,dusk*.6)|0})`:'#106266');c.fillStyle=g;c.fillRect(0,0,W,H);
 const star=(s,big)=>{const q=place(s[0],s[1],hrs);if(!q||q[0]<-9||q[0]>W+9||q[1]<-9||q[2]<-.42)return q;
   const r=big?Math.max(1.1,3.5-s[2]*.55):.85,tw=.72+.28*Math.sin(t*2.4+s[0]*41);c.globalAlpha=(q[2]<0?.42:1)*(big?1:.55)*tw*(1-dusk*.35);
   c.fillStyle=big?'#fff3cf':'#bfe0d8';if(big){c.beginPath();c.arc(q[0],q[1],r,0,TAU);c.fill()}else c.fillRect(q[0]-r,q[1]-r,r*2,r*2);
   if(big&&s[2]<1.2){c.globalAlpha*=.3;c.beginPath();c.arc(q[0],q[1],r*2.6,0,TAU);c.fill()}return q};
 for(const s of FAINT)star(s,0);for(const s of STARS)star(s,1);
 const fig=(st,ln,a,col)=>{const q=st.map(s=>star(s,1));if(a<=0||q.includes(null))return q;c.globalAlpha=a;c.strokeStyle=col;c.lineWidth=1.8;c.beginPath();for(const [i,j] of ln){c.moveTo(q[i][0],q[i][1]);c.lineTo(mix(q[i][0],q[j][0],a),mix(q[i][1],q[j][1],a))}c.stroke();return q};
 const oa=seg(p,.12,.2)*(1-seg(p,.42,.5)),o=fig(ORI,ORL,oa,'#f5b81c');
 // moon, drifting slowly against the stars
 const m=place(5.566+hrs*.0479,27.55,hrs);
 if(m&&moonC){c.globalAlpha=1;const w=moonC.width/SD;c.drawImage(moonC,m[0]-w/2,m[1]-w/2,w,w)}
 c.font='600 17px Anek,sans-serif';c.textAlign='center';c.fillStyle='#ffd873';
 if(o[7]&&oa>0){c.globalAlpha=oa;c.fillText('Mrigasira',cl(o[7][0],50,W-50),o[7][1]-13)}
 lights(p,t,hz);
 c.globalAlpha=1;c.drawImage(landC,0,0,W,H);
 // Thula crossing the horizon
 const la=seg(p,.74,.86),L=fig(LIB,LBL,la,'#ffd873');
 if(la>0&&L[0]&&L[1]){c.globalAlpha=la;const pu=.5+.5*Math.sin(t*2.6);for(const i of [0,1]){c.strokeStyle='#ffd873';c.lineWidth=1.6;c.beginPath();c.arc(L[i][0],L[i][1],8+pu*7,0,TAU);c.stroke()}
   c.fillStyle='#ffd873';c.font='700 21px Arima,serif';c.font='700 27px Arima,serif';c.fillText('Thula',L[0][0],L[0][1]-48);c.font='600 17px Anek,sans-serif';c.fillText('rising in the east',L[0][0],L[0][1]-25)}
 // the wedding procession walks through the evening
 const q=seg(p,.0,.70);if(!procC)makeProc();
 if(procC&&q<1){const h=procC.height/SD,w=procC.width/SD,x=mix(-w*.42,W+30,q)+Math.sin(t*2)*1.5,y=hz+H*.205-h,n=26,sw=procC.width/n;c.globalAlpha=1;
   for(let i=0;i<n;i++){const X=x+i*sw/SD;if(X>W||X+sw/SD<0)continue;c.drawImage(procC,i*sw,0,sw,procC.height,X,y+Math.sin(i*.9-t*5.200)*1.9,sw/SD+.6,h)}}
 c.globalAlpha=1;
 const min=Math.round(19*60+hrs*60)%1440,hh=min/60|0;
 const T=`${(hh+11)%12+1}:${String(min%60).padStart(2,'0')}`,ap=hh>=12?'pm':'am';if(drawSky.k!==T){drawSky.k=T;$('tm').firstChild.data=T;$('tm').lastChild.textContent=ap}
}

/* ---------- sacred fire ---------- */
const ag=$('agni'),fc=ag.getContext('2d'),flames=[],sparks=[];let flameS,fr={x:0,y:0,w:1,h:1};
{flameS=document.createElement('canvas');flameS.width=flameS.height=64;const g=flameS.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.3,'#ffffffaa');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64)}
const tint=['#ffc65a','#ff9a24','#f2621a','#c92e14','#6e100e'].map(col=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.drawImage(flameS,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,64,64);return c});
function drawFire(p,t,power){const c=fc,w=Math.min(W*.58,H*.40),cx=W/2,cy=H*.66-w*.29*.55;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,fr.w,fr.h);c.translate(-fr.x,-fr.y);
 const u=w/300;for(let i=0;i<2;i++)if(R()<(Ql?.40:.66))flames.push({x:cx+(R()+R()-1)*46*u,y:cy+R()*10*u,vx:(R()-.5)*.5*u,vy:-(1.3+R()*1.7)*u*power,l:1,s:(24+R()*24)*u});
 if(R()<.5*power&&sparks.length<44)sparks.push({x:cx+(R()-.5)*50*u,y:cy-30*u,vx:(R()-.5)*1.2,vy:-(1.6+R()*2.4),l:1});
 c.globalCompositeOperation='lighter';
 for(let i=flames.length;i--;){const f=flames[i];f.l-=.0165;if(f.l<=0){flames.splice(i,1);continue}f.vx+=(cx-f.x)*.0016+Math.sin(t*5+f.y*.03)*.035*u;f.x+=f.vx;f.y+=f.vy;const s=f.s*(.35+f.l*.95);c.globalAlpha=Math.min(1,f.l*1.6)*.27;c.drawImage(tint[cl(((1-f.l)*5)|0,0,4)],f.x-s*.62,f.y-s*1.15,s*1.24,s*2)}
 c.fillStyle='#ffd36a';for(let i=sparks.length;i--;){const f=sparks[i];f.l-=.009;if(f.l<=0){sparks.splice(i,1);continue}f.vx+=(R()-.5)*.22;f.x+=f.vx;f.y+=f.vy;c.globalAlpha=f.l;c.fillRect(f.x,f.y,2.2,2.2)}
 c.globalAlpha=1;c.globalCompositeOperation='source-over'}
const STEP=[['౧','పరస్పరం ఆరోగ్యాన్ని కాపాడుకుంటూ','to nourish each other'],['౨','సమన్వయంతో శక్తిని పుంజుకుంటూ','to grow together in strength'],['౩','సంపదను పరిరక్షించుకుంటూ','to preserve our wealth'],['౪','సుఖ దుఃఖాలను పంచుకుంటూ','to share our joys and sorrows'],['౫','సంతాన సంరక్షణ చూసుకుంటూ','to care for our children'],['౬','ఆజన్మాంతం స్నేహబంధాన్ని వీడకుండా','to remain friends, lifelong'],['౭','సర్వదా, సర్వత్రా ఏకమై ఉంటూ','to be together forever']];
const foot='<g><path d="M8 8C13 6 17 10 16 16C15 21 15 24 15 28C15 34 11 37 8 36C4 35 3 31 4 27C5 23 4 20 3 16C2 12 4 9 8 8Z"/><circle cx="15" cy="5" r="2.900"/><circle cx="10" cy="3.500" r="2.100"/><circle cx="6.300" cy="4.200" r="1.800"/><circle cx="3.200" cy="6.200" r="1.600"/><circle cx="1" cy="9" r="1.400"/></g>';
const feet=STEP.map((s,i)=>{const d=document.createElement('div');d.className='ft';d.innerHTML=`<svg viewBox="-2 0 44 38" aria-hidden="true">${foot}<g transform="translate(40 0) scale(-1 1)">${foot}</g></svg>`;$('path').append(d);return d});
let stepN=-2;
function showStep(n){if(n===stepN)return;const up=n>stepN;stepN=n;feet.forEach((f,i)=>f.classList.toggle('on',i<=n));const b=$('sbox');b.style.opacity=0;b.style.transform=`translateY(${up?-14:14}px)`;
 clearTimeout(showStep.t);showStep.t=setTimeout(()=>{const s=STEP[n];b.innerHTML=s?`<p class="te n" lang="te">${s[0]}</p><p class="te t" lang="te">${s[1]}</p><h2>${s[2]}</h2>`:'<p class="te n" lang="te">సప్తపది</p><h2>Seven steps around the fire</h2>';b.style.opacity=1;b.style.transform='none'},calm?0:260);
 if(n>=0&&up&&!calm)for(let i=0;i<14;i++)sparks.push({x:W/2+(R()-.5)*60,y:H*.6,vx:(R()-.5)*5,vy:-(2+R()*4),l:1})}

/* ---------- overlay: toran, petals, talambralu ---------- */
const fx=$('fx'),fg=fx.getContext('2d');let hang=[],torY=-150,petals=[],grains=[],pile,pileC,pileA=0;
function buildToran(){const n=Math.max(11,Math.round(W/34)),g=W/n;hang=[];for(let i=0;i<=n;i++)hang.push({x:i*g,a:0,v:0,k:i%4===2?'str':'leaf',l:Math.min(62,26+W*.028)*(i%2?.86:1)})}
function drawToran(t){if(torY<-130)return;const c=fg;
 for(const h of hang){const L=h.k==='str'?h.l*1.35:h.l,near=Math.exp(-((h.x-px.x)**2)/3600)*(px.y<130?1:0);
  h.v+=-.022*Math.sin(h.a)*60/L+Math.sin(t*1.1+h.x*.013)*.0007-scrollV*.00035*(Math.sin(h.x)*.6+.7)+near*px.vx*.0016;h.v*=.968;h.a=cl(h.a+h.v,-1.3,1.3);
  c.save();c.translate(h.x,torY+7);c.rotate(h.a);
  if(h.k==='leaf'&&pic.leaf.complete)c.drawImage(pic.leaf,-L*.14,0,L*.28,L);
  else if(pic.mg1.complete){for(let k=0;k<4;k++)c.drawImage(k%2?pic.mg2:pic.mg1,-9,6+k*L*.2,18,18);if(pic.bell.complete)c.drawImage(pic.bell,-10,6+L*.8,20,30)}
  c.restore()}
 const s=17;for(let x=-4,i=0;x<W+s;x+=s*.82,i++)if(pic.mg1.complete&&pic.mg2.complete)c.drawImage(i%2?pic.mg1:pic.mg2,x-s/2,torY-5+Math.sin(i*1.9)*1.5,s,s)}
const kinds=['petal1','petal2','jasmine','mg1','petal1','mg2'];
function petal(x,y,vx=0,vy=0,burst=false){if(petals.length>(Ql?70:120))return;petals.push({x,y,vx,vy,r:R()*TAU,vr:(R()-.5)*.09,f:R()*TAU,vf:.03+R()*.07,s:11+R()*13,i:kinds[R()*kinds.length|0],burst})}
function burst(n,x,y,pow=1){if(calm)return;for(let i=0;i<n;i++){const a=R()*TAU,v=(3+R()*9)*pow;petal(x,y,Math.cos(a)*v,Math.sin(a)*v-4*pow,true)}}
function drawPetals(want){const c=fg;if(!calm&&opened&&petals.length<want&&R()<.12)petal(R()*W,-20,0,.6);
 for(let i=petals.length;i--;){const p=petals[i];p.vy=Math.min(p.vy+.055,p.burst?2.9:1.5);p.vx=p.vx*.965+Math.sin(p.f)*.05;p.x+=p.vx;p.y+=p.vy-scrollV*.12;p.r+=p.vr;p.f+=p.vf;if(p.y>H+30||p.y<-H*.6){petals.splice(i,1);continue}
  const im=pic[p.i];if(!im.complete)continue;c.save();c.translate(p.x,p.y);c.rotate(p.r);c.scale(.25+.75*Math.abs(Math.cos(p.f)),1);c.drawImage(im,-p.s/2,-p.s/2,p.s,p.s*im.naturalHeight/im.naturalWidth);c.restore()}}
const PW=3;
function pour(n,x=W/2,spread=W*.4){if(calm)return;for(let i=0;i<n&&grains.length<(Ql?260:460);i++)grains.push({x:x+(R()+R()-1)*spread,y:-10-R()*H*.45,vx:(R()-.5)*1.4,vy:2+R()*3,r:R()*PI,vr:(R()-.5)*.3,c:R()<.55?'#ffd23e':R()<.75?'#fffaf0':'#f7a81b',s:R()<.035})}
function drawRice(show){const c=fg;pileA+=((show?1:0)-pileA)*.09;if(pileA<.02){if(!show&&pile){pile.fill(0);pileC.getContext('2d').clearRect(0,0,1e4,1e4);if(!show)grains.length=0}return}
 c.globalAlpha=pileA;const g=pileC.getContext('2d');
 for(let i=grains.length;i--;){const r=grains[i];r.vy+=.24;r.vy*=.995;r.x+=r.vx;r.y+=r.vy;r.r+=r.vr;const k=cl(r.x/PW|0,1,pile.length-2),fl=H-2-pile[k];
  if(r.y>=fl){if(r.vy>4&&R()<.5){r.vy*=-.24;r.vx+=(R()-.5)*2;r.y=fl;continue}
   let q=k;for(let s=0;s<14;s++){if(pile[q-1]<pile[q]-1.1&&q>1)q--;else if(pile[q+1]<pile[q]-1.1&&q<pile.length-2)q++;else break}
   if(pile[q]<H*.12)pile[q]+=1.55;grain(g,q*PW+R()*PW,H-pile[q],r.r,r.c);grains.splice(i,1);continue}
  grain(c,r.x,r.y,r.r,r.c)}
 c.drawImage(pileC,0,0,W,H);c.globalAlpha=1}
function grain(c,x,y,r,col){c.save();c.translate(x,y);c.rotate(r);c.fillStyle=col;c.beginPath();c.ellipse(0,0,4,1.7,0,0,TAU);c.fill();c.restore()}

/* ---------- sound ---------- */
const mus=new Audio('a/calm.mp3'),mel=new Audio('a/bless.mp3');mus.loop=true;mus.preload=mel.preload='auto';let son=true,mv=0,duck=false;
function musicOn(){if(playing||!son)return;mus.volume=0;mv=0;mus.play().then(()=>{playing=true}).catch(()=>{});mel.muted=true;mel.play().then(()=>{mel.pause();mel.currentTime=0;mel.muted=false}).catch(()=>{mel.muted=false})}
function gatti(){if(!son)return;mel.currentTime=0;mel.volume=1;duck=true;mel.play().catch(()=>{duck=false})}
mel.onended=()=>{duck=false};
$('snd').onclick=()=>{son=!son;$('snd').setAttribute('aria-pressed',son);if(son){if(playing)mus.play().catch(()=>{});else musicOn()}else{mus.pause();mel.pause();duck=false}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){mus.pause();mel.pause();duck=false}else if(son&&playing)mus.play().catch(()=>{})});

/* ---------- the opening: an ink drawing on bare cloth; every touch bleeds real colour into it ---------- */
const keep=[];let t0=1e12,wet=0,flood=0,lastB=0;const blooms=[],drops=[];
const pc=$('paint'),pg=pc.getContext('webgl',{alpha:true,antialias:false}),ink={};const p2=pg?null:pc.getContext('2d');let pu=null,ptex=null,inkOK=false,base2=null;
if(pg){const g=pg,sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(o));return o},pr=g.createProgram();
 g.attachShader(pr,sh(g.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}'));
 g.attachShader(pr,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 v;uniform vec2 r;uniform float d;uniform vec3 b[16];uniform sampler2D k,z;
 void main(){vec2 p=v*r;vec4 a=texture2D(z,p/420.),q=texture2D(z,p/97.+.3);
  float f=9e3;for(int i=0;i<16;i++)if(b[i].z>0.)f=min(f,length(p-b[i].xy)-b[i].z);
  f+=(a.r-.5)*120.+(q.g-.5)*34.;
  float w=smoothstep(0.,-14.,f),weave=.965+.035*sin(p.x*2.1)*sin(p.y*2.1)+(q.b-.5)*.05;
  float ln=min(1.,pow(1.-texture2D(k,v).r,.72)*1.45);ln*=smoothstep(0.,.22,d-length((v-vec2(.5,.74))*vec2(.55,.75))-a.g*.25);
  vec3 c=mix(vec3(.925,.886,.784)*weave,vec3(.34,.13,.08),ln*.92);
  float h=smoothstep(95.,0.,f);vec3 dye=mix(vec3(.98,.76,.20),mix(vec3(.80,.12,.16),vec3(.04,.42,.44),step(.52,a.b)),smoothstep(70.,8.,f));
  c=mix(c,c*dye*1.1,h*.95);
  float rim=smoothstep(-34.,-2.,f)*w*.55;                       // wet edge where the dye pools
  gl_FragColor=vec4(c*(1.-w)+vec3(.30,.05,.07)*rim*w,(1.-w)+rim*w);}`));
 g.linkProgram(pr);g.useProgram(pr);const bf=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,bf);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(pr,'p');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
 pu={};for(const n of ['r','d','b','k','z'])pu[n]=g.getUniformLocation(pr,n);g.uniform1i(pu.k,0);g.uniform1i(pu.z,1);
 // soft cloud noise, made once
 const N=256,px=new Uint8Array(N*N*4),oct=(s)=>{const G=Array.from({length:s*s},()=>R());return(x,y)=>{const u=x/N*s,w=y/N*s,i=u|0,j=w|0,a=io(u-i),b=io(w-j),q=(i,j)=>G[(j%s)*s+i%s];return mix(mix(q(i,j),q(i+1,j),a),mix(q(i,j+1),q(i+1,j+1),a),b)}};
 for(let c=0;c<4;c++){const A=oct(6),B=oct(14),C=oct(34),E=oct(80);for(let y=0;y<N;y++)for(let x=0;x<N;x++)px[(y*N+x)*4+c]=255*cl((A(x,y)*.5+B(x,y)*.27+C(x,y)*.15+E(x,y)*.08-.5)*1.5+.5)}
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,N,N,0,g.RGBA,g.UNSIGNED_BYTE,px);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);
 ptex=g.createTexture()}
function inkCloth(){                                      // the same view as the first scene, but only its lines
 if(!(pg||p2)||!ink.t||!ink.c||opened)return;const s=Math.min(devicePixelRatio||1,1.75),c=document.createElement('canvas');c.width=W*s;c.height=H*s;const g=c.getContext('2d');g.scale(s,s);g.fillStyle='#fff';g.fillRect(0,0,W,H);
 const mr=$('moon').getBoundingClientRect();g.strokeStyle='#333';g.lineWidth=2;g.beginPath();g.arc(mr.x+mr.width/2,mr.y+mr.height/2,mr.width/2,0,TAU);g.stroke();g.lineWidth=1.2;g.beginPath();g.arc(mr.x+mr.width/2,mr.y+mr.height/2,mr.width/2+7,0,TAU);g.stroke();
 g.globalCompositeOperation='multiply';const x=(W-wd.ww)/2;for(const k of [-1,0,1]){if(k&&wd.ww>=W)continue;g.save();g.translate(x+k*wd.ww+(k?wd.ww:0),wd.top);if(k)g.scale(-1,1);g.drawImage(ink.t,0,0,wd.ww,wd.hh);g.restore()}
 g.globalCompositeOperation='source-over';const ch=wd.hh*.15,cw=ch*ink.c.naturalWidth/ink.c.naturalHeight,cx=W/2-cw/2,cy=wd.top+wd.hh*.615-ch;
 const m=document.createElement('canvas');m.width=cw*s;m.height=ch*s;const mc=m.getContext('2d');mc.drawImage(ink.f,0,0,m.width,m.height);mc.globalCompositeOperation='source-in';mc.fillStyle='#fff';mc.fillRect(0,0,m.width,m.height);g.drawImage(m,cx,cy,cw,ch);g.filter='brightness(0)';g.drawImage(ink.c,cx,cy,cw,ch);
 if(p2){pc.width=c.width;pc.height=c.height;base2=document.createElement('canvas');base2.width=c.width;base2.height=c.height;const b=base2.getContext('2d');b.fillStyle='#ece2c8';b.fillRect(0,0,c.width,c.height);b.globalCompositeOperation='multiply';b.globalAlpha=.8;b.drawImage(c,0,0);if(!inkOK){inkOK=true;ink.at=now}$('gate').classList.add('wetbg');return}
 pc.width=W*Math.min(s,1.5);pc.height=H*Math.min(s,1.5);const q=pg;q.viewport(0,0,pc.width,pc.height);q.activeTexture(q.TEXTURE0);q.bindTexture(q.TEXTURE_2D,ptex);q.texImage2D(q.TEXTURE_2D,0,q.RGBA,q.RGBA,q.UNSIGNED_BYTE,c);
 for(const [a,b] of [[q.TEXTURE_MIN_FILTER,q.LINEAR],[q.TEXTURE_WRAP_S,q.CLAMP_TO_EDGE],[q.TEXTURE_WRAP_T,q.CLAMP_TO_EDGE]])q.texParameteri(q.TEXTURE_2D,a,b);q.uniform2f(pu.r,W,H);if(!inkOK){inkOK=true;ink.at=now}$('gate').classList.add('wetbg')}
const bv=new Float32Array(48);
function drawPaint(ms){if(opened||!inkOK)return;
 for(let i=0;i<16;i++){const b=blooms[i],a=b?(ms-b.t)/1000:0;bv[i*3]=b?b.x:0;bv[i*3+1]=b?b.y:0;bv[i*3+2]=b&&a>0?b.m*(1-Math.exp(-a*b.k)):0}
 if(p2){const g=p2,s=pc.width/W;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,pc.width,pc.height);g.drawImage(base2,0,0);g.setTransform(s,0,0,s,0,0);
  const lobes=(i,k,fn)=>{const x=bv[i*3],y=bv[i*3+1],q=bv[i*3+2]*k;if(q<=2)return;for(let a=0;a<9;a++){const an=a*.698+i,d=q*(.34+.16*Math.sin(a*2.7+i*1.9));fn(x+Math.cos(an)*d,y+Math.sin(an)*d,q*(.56+.12*Math.sin(a*3.3+i)))}};
  const DY=['#f5b81c','#c21f2e','#0d6c70'];g.globalCompositeOperation='multiply';g.globalAlpha=.55;for(let i=0;i<blooms.length;i++)lobes(i,1.16,(x,y,q)=>{g.fillStyle=DY[(i+(x|0))%3];g.beginPath();g.arc(x,y,q,0,TAU);g.fill()});
  g.globalCompositeOperation='destination-out';g.globalAlpha=1;for(let i=0;i<blooms.length;i++)lobes(i,1,(x,y,q)=>{const e=g.createRadialGradient(x,y,q*.72,x,y,q);e.addColorStop(0,'#000');e.addColorStop(1,'#0000');g.fillStyle=e;g.beginPath();g.arc(x,y,q,0,TAU);g.fill()})}
 else{pg.uniform3fv(pu.b,bv);pg.uniform1f(pu.d,(ms-ink.at)/1000*.62);pg.drawArrays(pg.TRIANGLES,0,3)}
 // the pen sketches by itself until someone takes it
 const s=(ms-ink.at)/1000;let x,y;if(wet&&px.x>-900){x=px.x;y=px.y}else{const u=s*.9;x=W/2+Math.sin(u)*W*.26+Math.sin(u*3.1)*14;y=H*.70+Math.cos(u*1.7)*H*.09}
 pen.x=mix(pen.x??x,x,wet?.35:.12);pen.y=mix(pen.y??y,y,wet?.35:.12);tf($('pen'),`translate(${pen.x.toFixed(1)}px,${(pen.y).toFixed(1)}px) translate(-3%,-97%) rotate(${(Math.sin(s*7)*2.5).toFixed(2)}deg)`);
 if(wet&&!flood&&(ms-wet>3200||blooms.length>=10)){flood=ms;const m=Math.hypot(W,H);[[.5,.78],[.12,.45],[.88,.40],[.5,.12],[.2,.95]].forEach(([a,b],i)=>blooms.push({x:a*W,y:b*H,t:ms+i*170,m:m*.95,k:.85}));if(son){mel.currentTime=0;mel.volume=.9;mel.play().catch(()=>{})}}
 if(flood&&ms-flood>1900)finish()}
const pen={};
function paint(x,y){if(opened||$('open').disabled)return;musicOn();if(!inkOK){finish();return}if(!wet){wet=now;$('gate').classList.add('wet')}
 if(blooms.length<10&&!flood&&now-lastB>130){lastB=now;blooms.push({x,y,t:now,m:Math.min(W,H)*(.26+R()*.12),k:1.5});if(!calm)for(let i=0;i<9;i++){const a=R()*TAU,v=2+R()*5;drops.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,r:2+R()*4.5,l:1,c:['#f5b81c','#c21f2e','#0d6c70','#e8879a','#5d9c3f'][R()*5|0]})}}}
function drawDrops(){const c=fg;for(let i=drops.length;i--;){const d=drops[i];d.l-=.022;if(d.l<=0){drops.splice(i,1);continue}d.vy+=.16;d.x+=d.vx;d.y+=d.vy;c.globalAlpha=Math.min(1,d.l*2);c.fillStyle=d.c;c.beginPath();c.arc(d.x,d.y,d.r,0,TAU);c.fill()}c.globalAlpha=1}
function finish(){if(opened)return;opened=true;t0=now;body.classList.add('in');body.classList.remove('shut');$('gate').remove();torY=-140;burst(40,W/2,H*.5,1.1);const x=pg&&pg.getExtension('WEBGL_lose_context');if(x)x.loseContext()}
{const g=$('gate');let down=false;g.addEventListener('pointerdown',e=>{down=true;px.x=e.clientX;px.y=e.clientY;paint(e.clientX,e.clientY)});g.addEventListener('pointermove',e=>{if(down||e.pointerType==='mouse'&&wet){px.x=e.clientX;px.y=e.clientY;paint(e.clientX,e.clientY)}});
 for(const n of ['pointerup','touchend','click'])g.addEventListener(n,()=>{if(n==='pointerup')down=false;if(!$('open').disabled)musicOn()});
 $('open').onclick=e=>{if(!wet)paint(W/2,H*.72)};
 const need=['temple_ink','couple_ink','temple','couple','arch1','arch2','ganesha','elephant','mg1','mg2','strip'],b=$('open');let n=0;const ready=()=>{if(b.disabled){b.disabled=false;b.textContent='Touch the cloth to paint'}};
 for(const f of need){const im=new Image();im.src='a/'+f+'.webp';const one=()=>{n++;b.style.setProperty('--ld',n/need.length*100+'%');if(f==='temple_ink')ink.t=im;if(f==='couple_ink')ink.c=im;if(f==='couple')ink.f=im;if(ink.t&&ink.c&&ink.f&&!inkOK)inkCloth();if(n===need.length)ready()};im.decode().then(one,one)}setTimeout(ready,15000);
 // decode the rest of the paintings quietly, one by one, so no scene waits for its picture
 addEventListener('load',async()=>{for(const f of ['tree','bride','groom','r1','r2','r3','r4','peacock','fire','swing','garden','mandapam','dawn','boat']){const im=new Image();im.src='a/'+f+'.webp';try{await im.decode()}catch{}keep.push(im)}})}

/* a touch anywhere leaves a small shower of flowers */
addEventListener('pointerdown',e=>{if(!opened||calm||e.target.closest('a,button'))return;for(let i=0;i<5;i++){const a=R()*TAU;petal(e.clientX,e.clientY,Math.cos(a)*(1+R()*3),Math.sin(a)*(1+R()*3)-2.5,true)}for(let i=0;i<6;i++){const a=R()*TAU,v=1+R()*3;drops.push({x:e.clientX,y:e.clientY,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,r:1+R()*1.8,l:1,c:'#ffd873'})}},{passive:true});

/* ---------- motion graphics: the date, the reception, the muhurtham ---------- */
const mc2=$('mgc'),mx=mc2.getContext('2d',{alpha:false});
const K={pas:'#f5b81c',kum:'#a01522',teal:'#0a4f57',jas:'#fff6dc',lot:'#e89f9c',plum:'#74124c',ink:'#4d0a12',org:'#e2701a',leaf:'#3f7d3a'};
const back=t=>{t=cl(t);const s=1.9;return 1+(s+1)*(t-1)**3+s*(t-1)**2},inQ=t=>cl(t)**2.4;
function petalRing(c,x,y,n,r0,r1,w,col,rot,g){c.fillStyle=col;for(let i=0;i<n;i++){const k=back(cl(g*1.7-i/n*.7));if(k<=0)continue;c.save();c.translate(x,y);c.rotate(rot+i/n*TAU);c.beginPath();c.moveTo(r0,0);const R1=r0+(r1-r0)*k;c.quadraticCurveTo(mix(r0,R1,.55),-w*k,R1,0);c.quadraticCurveTo(mix(r0,R1,.55),w*k,r0,0);c.fill();c.restore()}}
function band(c,y,dir,t,g,h,a,b,dn){const s=h*1.15,off=((t*26*dir)%s+s)%s,sl=(1-out(g))*W*dir;c.save();c.translate(sl,0);c.fillStyle=a;c.fillRect(-W,y,W*3,h);c.fillStyle=b;for(let x=-s*2+off;x<W+s*2;x+=s){c.beginPath();if(dn){c.moveTo(x,y);c.lineTo(x+s/2,y+h*.78);c.lineTo(x+s,y)}else{c.moveTo(x,y+h);c.lineTo(x+s/2,y+h*.22);c.lineTo(x+s,y+h)}c.fill()}c.fillStyle=a;for(let x=-s*2+off;x<W+s*2;x+=s){c.beginPath();c.arc(x+s/2,dn?y+h*.24:y+h*.76,h*.11,0,TAU);c.fill()}c.restore()}
function word(c,s,x,y,px,font,col,g,mode){c.font=font.replace('$',px.toFixed(1));c.textAlign='left';c.textBaseline='alphabetic';const tw=c.measureText(s).width;let k=1;if(tw>W*.90){k=W*.90/tw;c.font=font.replace('$',(px*k).toFixed(1))}const L=c.measureText(s).width;let cx=x-L/2,n=s.length;c.fillStyle=col;
 for(let i=0;i<n;i++){const w=c.measureText(s.slice(0,i+1)).width-c.measureText(s.slice(0,i)).width,q=cl(g*(1+n*.07)-i*.07),e=back(q);if(q>0){c.save();c.globalAlpha=cl(q*4);
   if(mode==='drop')c.translate(cx,y-(1-e)*px*1.3);else if(mode==='spin'){c.translate(cx+w/2,y-px*.35);c.rotate((1-e)*2.4);c.scale(e,e);c.translate(-w/2,px*.35)}else c.translate(cx+(1-e)*px*1.6*(i%2?1:-1),y);
   c.fillText(s[i],0,0);c.restore()}cx+=w}}
function split(c,s,x,y,px,col,g){                       // big numerals built from two sliding halves
 c.font=`700 ${px}px Arima,serif`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=col;const o=(1-out(g))*W*.9,m=y-px*.33;for(const k of [-1,1]){c.save();c.beginPath();c.rect(-W,k<0?m-px*1.2:m,W*3,px*1.2);c.clip();c.fillText(s,x+o*k,y);c.restore()}}
function clockFace(c,x,y,rad,hr,mn,g,face,mark,hand,t){const e=back(g*1.4);if(e<=0)return;c.save();c.translate(x,y);c.scale(e,e);c.fillStyle=face;c.beginPath();c.arc(0,0,rad,0,TAU);c.fill();c.lineWidth=rad*.05;c.strokeStyle=mark;c.beginPath();c.arc(0,0,rad*.88,0,TAU);c.stroke();
 for(let i=0;i<12;i++){const a=i/12*TAU,q=back(cl(g*3-1-i*.09)),im=i%3?pic.mg2:pic.mg1,s=rad*(i%3?.17:.27)*q;if(q>0&&im.complete){c.save();c.translate(Math.sin(a)*rad*.70,-Math.cos(a)*rad*.70);c.rotate(a+t*.4);c.drawImage(im,-s/2,-s/2,s,s);c.restore()}}
 const sp=(1-io(cl(g*1.15)))*TAU*3;c.lineCap='round';c.strokeStyle=hand;for(const [a,l,w] of [[(hr+mn/60)/12*TAU-sp*.4,.40,.085],[mn/60*TAU-sp,.60,.055]]){c.lineWidth=rad*w;c.beginPath();c.moveTo(-Math.sin(a)*rad*.1,Math.cos(a)*rad*.1);c.lineTo(Math.sin(a)*rad*l,-Math.cos(a)*rad*l);c.stroke()}c.fillStyle=mark;c.beginPath();c.arc(0,0,rad*.07,0,TAU);c.fill();c.restore()}
function paisley(c,x,y,s,rot,col,dot){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.fillStyle=col;c.beginPath();c.moveTo(0,-1);c.bezierCurveTo(1.05,-.65,.95,.75,.1,.95);c.bezierCurveTo(-.75,1.05,-.95,.05,-.35,-.25);c.bezierCurveTo(.05,-.45,.2,-.75,0,-1);c.fill();c.fillStyle=dot;c.beginPath();c.arc(.08,.38,.24,0,TAU);c.fill();c.restore()}
const A7='700 $px Arima,serif',A6='600 $px Anek,sans-serif';
const card3=[
 (c,g,t)=>{c.fillStyle=K.pas;c.fillRect(0,0,W,H);const x=W/2,y=H*.43,m=Math.min(W,H*(W>H?.60:.72));
  petalRing(c,x,y,24,m*.30,m*.74,m*.075,'#fbcd4e',t*.06,g);petalRing(c,x,y,16,m*.24,m*.56,m*.08,K.org,-t*.09,g*1.1);petalRing(c,x,y,12,m*.2,m*.43,m*.085,K.kum,t*.12,g*1.2);
  c.fillStyle=K.jas;c.beginPath();c.arc(x,y,m*.285*back(g*1.5),0,TAU);c.fill();c.strokeStyle=K.kum;c.lineWidth=m*.008;c.beginPath();c.arc(x,y,m*.262*back(g*1.4),0,TAU);c.stroke();
  for(let i=0;i<8;i++){const a=i/8*TAU+t*.22,q=back(cl(g*2-.6-i*.08));if(q>0)paisley(c,x+Math.cos(a)*m*.50,y+Math.sin(a)*m*.50,m*.05*q,a+PI/2+Math.sin(t*2+i)*.15,i%2?K.teal:K.kum,K.pas)}
  split(c,'23',x,y+m*.125,m*.36,K.kum,cl(g*1.5-.25));
  word(c,'Wednesday',x,H*.115+18,Math.min(W*.105,H*.062),A7,K.ink,cl(g*2-.5),'drop');word(c,'December 2026',x,H*.845,Math.min(W*.115,H*.07),A7,K.ink,cl(g*2-.8),'slide');
  band(c,0,1,t,cl(g*2),H*.045,K.kum,K.pas,1);band(c,H*.955,-1,t,cl(g*2),H*.045,K.kum,K.pas,0)},
 (c,g,t)=>{c.fillStyle=K.kum;c.fillRect(0,0,W,H);const x=W/2,y=H*.42,m=Math.min(W,H*(W>H?.60:.68));
  c.save();c.translate(x,y);c.rotate(t*.05);c.fillStyle='#b32331';for(let i=0;i<18;i++){c.beginPath();c.moveTo(0,0);c.arc(0,0,Math.max(W,H)*out(g),i/18*TAU,(i+.5)/18*TAU);c.fill()}c.restore();
  petalRing(c,x,y,20,m*.34,m*.50,m*.05,K.lot,-t*.12,g*1.2);clockFace(c,x,y,m*.36,7,0,cl(g*1.15),K.jas,K.kum,K.ink,t);
  word(c,'Reception',x,H*.135,Math.min(W*.15,H*.085),A7,K.pas,cl(g*2-.5),'spin');word(c,'7 pm onwards',x,H*.83,Math.min(W*.13,H*.078),A7,K.jas,cl(g*2-.8),'drop');word(c,'Wednesday night, at the venue',x,H*.885,Math.min(W*.052,24),A6,K.lot,cl(g*2.200-1.1),'slide')},
 (c,g,t)=>{c.fillStyle=K.teal;c.fillRect(0,0,W,H);const x=W/2,y=H*.40,m=Math.min(W,H*.66);
  for(let i=0;i<5;i++){c.globalAlpha=.16;c.strokeStyle='#7fe0cf';c.lineWidth=2;c.beginPath();c.arc(x,y,m*(.42+((i/5+t*.03)%1)*.8)*out(g),0,TAU);c.stroke()}c.globalAlpha=1;
  for(let i=0;i<26;i++){const a=i*2.399,rr=m*(.45+(i*.618%1)*.5),q=back(cl(g*2-.5-(i%9)*.08)),s=(3+(i%4)*2)*q*(1+.25*Math.sin(t*3+i));if(s>0){c.save();c.translate(x+Math.cos(a+t*.02)*rr,y+Math.sin(a+t*.02)*rr*.85);c.rotate(PI/4);c.fillStyle=i%3?K.pas:K.jas;c.fillRect(-s/2,-s/2,s,s);c.restore()}}
  // Thula, the scales, tip and settle
  const e=back(g*1.4),tip=(Math.sin(t*1.5)*.05+(1-io(g))*Math.sin(g*16)*.5),L=m*.33;if(e>0){c.save();c.translate(x,y-m*.10);c.scale(e,e);c.strokeStyle=K.pas;c.fillStyle=K.pas;c.lineCap='round';c.lineWidth=m*.022;c.beginPath();c.moveTo(0,-m*.06);c.lineTo(0,m*.40);c.stroke();c.beginPath();c.ellipse(0,m*.415,m*.15,m*.03,0,0,TAU);c.fill();c.beginPath();c.arc(0,-m*.08,m*.035,0,TAU);c.fill();
   c.beginPath();c.moveTo(-Math.cos(tip)*L,-Math.sin(tip)*L);c.lineTo(Math.cos(tip)*L,Math.sin(tip)*L);c.stroke();
   for(const k of [-1,1]){const X=Math.cos(tip)*L*k,Y=Math.sin(tip)*L*k,dn=m*.21;c.lineWidth=m*.007;c.beginPath();c.moveTo(X,Y);c.lineTo(X-m*.10,Y+dn);c.moveTo(X,Y);c.lineTo(X+m*.10,Y+dn);c.stroke();c.fillStyle=K.pas;c.beginPath();c.arc(X,Y+dn,m*.115,0,PI);c.fill();const im=k<0?pic.lotus:pic.mg1,s=m*.17;if(im.complete){c.save();c.beginPath();c.rect(X-m,Y-m,m*2,m+dn);c.clip();c.drawImage(im,X-s/2,Y+dn-s*.72+Math.sin(t*2+k)*2,s,s*im.naturalHeight/im.naturalWidth);c.restore()}}c.restore()}
  word(c,'Sumuhurtham',x,H*.135,Math.min(W*.135,H*.082),A7,K.pas,cl(g*2-.5),'drop');split(c,'3:31 am',x,H*.815,Math.min(W*.2,H*.125),K.jas,cl(g*1.7-.5));word(c,'Thula lagnam, early hours of Thursday',x,H*.872,Math.min(W*.047,24),A6,'#9fe3d8',cl(g*2.200-1.1),'slide')}];
function drawMG(p,t){const c=mx;c.setTransform(MD,0,0,MD,0,0);c.globalAlpha=1;const u=cl(p,0,.9999)*3,k=Math.min(2,u|0),f=u-k;card3[k](c,cl(k?f/.5:.12+f/.45),t);
 if(k<2&&f>.74){const w=(f-.74)/.26,cols=k?[K.pas,K.lot,K.teal]:[K.lot,K.jas,K.kum],m=Math.hypot(W,H);
  if(!k)cols.forEach((q,i)=>{const e=inQ(cl(w*1.7-i*.28));if(e>0){c.fillStyle=q;c.beginPath();c.arc(W/2,H*.43,m*.72*e,0,TAU);c.fill()}});
  else cols.forEach((q,i)=>{c.fillStyle=q;const n=7;for(let b=0;b<n;b++){const e=io(cl(w*2.300-i*.42-b*.09));if(e<=0)continue;c.save();c.translate(W/2,H/2);c.rotate(-.35);c.fillRect(-m,-m*.62+b*m*1.24/n,m*2*e,m*1.24/n+1);c.restore()}})}}

/* ---------- small things ---------- */
$('lamps').innerHTML=STEP.map((s,i)=>`<button aria-label="Light lamp ${i+1}"><img src="a/diya.webp" alt=""></button>`).join('');
const lamps=[...$('lamps').children];lamps.forEach(l=>l.onclick=()=>{l.classList.toggle('lit');const r=l.getBoundingClientRect();burst(6,r.x+r.width*.8,r.y+20,.5)});
$('rain').onclick=()=>{burst(60,W*.2,H*.5,1.5);burst(60,W*.8,H*.5,1.5)};
$('shower').onclick=()=>{pour(200);burst(14,W/2,H*.3,1)};
$('copy').onclick=async e=>{const b=e.target;try{await navigator.clipboard.writeText('Sai Ganga Kalyana Mandapam, Srinivas Nagar, Hi-Tension Road, ECIL, Kapra, Hyderabad');b.textContent='Address copied'}catch{const r=document.createRange();r.selectNodeContents($('addr'));getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='Address selected'}setTimeout(()=>b.textContent='Copy address',2200)};
$('toVenue').onclick=e=>{e.preventDefault();$('veil').style.opacity=1;setTimeout(()=>{scrollTo(0,$('venue').offsetTop);cur.forEach(s=>s.p=null);setTimeout(()=>$('veil').style.opacity=0,120)},calm?0:360)};
addEventListener('pointermove',e=>{px.vx=e.clientX-px.x;px.vy=e.clientY-px.y;if(Math.abs(px.vx)>200)px.vx=0;if(Math.abs(px.vy)>200)px.vy=0;px.x=e.clientX;px.y=e.clientY},{passive:true});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){px.x=px.y=-999;px.vx=px.vy=0}});
document.querySelector('#tera .pin').addEventListener('click',e=>{if(cloth.loose&&e.target.id!=='shower')pour(60,e.clientX,50)});
const up=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('up')}),{threshold:.3});up.observe($('mand'));up.observe($('boat'));
const lampO=new IntersectionObserver(es=>{if(es[0].isIntersecting){lampO.disconnect();lamps.forEach((l,i)=>setTimeout(()=>l.classList.add('lit'),350+i*260))}},{threshold:.6});lampO.observe($('lamps'));
const T1=Date.parse('2026-12-23T19:00:00+05:30'),T2=Date.parse('2026-12-24T03:31:00+05:30');
let late=false;function count(){const n=Date.now(),a=n<T1&&!late,to=a?T1:T2;$('cl').textContent=a?'Reception begins in':n<T2?'Muhurtham in':'Married on';
 let s=Math.max(0,(to-n)/1000|0);const d=s/86400|0,h=(s%86400)/3600|0,m=(s%3600)/60|0;$('cn').textContent=n>=T2?'24 December 2026, 3:31 am':(d?d+'d ':'')+`${h}h ${String(m).padStart(2,'0')}m ${String(s%60).padStart(2,'0')}s`}
count();setInterval(count,1000);

const M=['moon','dusk','coup','names','date','cue','gan','bride','groom','groom2','rays','w1','w2','w3','w4','shower','c1','c2','c3','count','world','ar1','ar2','e1','e2','t1','t2','rwheel','p1','p2','fl','film','shot','ring','sw','st','gbg'].reduce((o,k)=>(o[k]=$(k),o),{});
/* ---------- layout ---------- */
const cur=['hero','ganesha','tera','night','rit','seven','swing','mg'].map(id=>({el:$(id),pin:$(id).querySelector('.pin'),p:null,top:0,len:1}));
let wd={},endY=1e9,venY=1e9;
/* every drawing surface is sized for the phone's speed: Ql 0 best, 1 medium, 2 light */
function surfaces(){const dp=devicePixelRatio||1;FD=Math.min(dp,[1.5,1.15,.9][Ql]);SD=Math.min(dp,[1.5,1.15,.8][Ql]);CD=Math.min(dp,[1.6,1.2,.9][Ql]);MD=Math.min(dp,[1.75,1.3,1][Ql]);mc2.width=W*MD;mc2.height=H*MD;
 fx.width=W*FD;fx.height=H*FD;fg.setTransform(FD,0,0,FD,0,0);sky.width=W*SD;sky.height=H*SD;
 const w=Math.min(W*.58,H*.40);fr={w:Math.round(Math.min(W,w*1.5)),h:Math.round(H*.56)};fr.x=(W-fr.w)/2;fr.y=H*.16;ag.width=fr.w;ag.height=fr.h;ag.style.cssText=`left:${fr.x}px;top:${fr.y}px;width:${fr.w}px;height:${fr.h}px`;
 pileC=document.createElement('canvas');pileC.width=W*FD;pileC.height=H*FD;pileC.getContext('2d').scale(FD,FD);if(pile)pile.fill(0);
 makeMoon();makeLand();procC=null;makeProc();cloth.size()}
function size(force){const w=root.clientWidth,h=innerHeight;if(!force&&w===W&&Math.abs(h-H)<130)return;W=w;H=h;D=Math.min(devicePixelRatio||1,2);root.style.setProperty('--vh',H/100+'px');
 surfaces();
 pile=new Float32Array(Math.ceil(W/PW)+2);
 const hh=H*1.12,ww=hh*1360/2048;wd={hh,ww,top:H*.42-hh*.205};world.style.cssText=`width:${ww}px;height:${hh}px;margin-left:${-ww/2}px;top:${wd.top}px;transform-origin:50% 61.5%`;
 buildToran();cloth.rest();
 for(const i of [0,2])world.children[i].style.display=ww<W?'':'none';
 M.sw.style.width=Math.min(W*1.04,H*.86)+'px';
 const aw=W>H?H*.74:W*1.14;for(const a of [M.ar1,M.ar2]){a.style.width=aw+'px';a.style.marginLeft=-aw/2+'px'}
 for(const s of cur){s.top=s.el.offsetTop;s.len=s.el.offsetHeight-2*H}endY=$('hosts').offsetTop;venY=$('venue').offsetTop;
 const cx=W/2,cy=H*.68,rx=Math.min(W*.40,H*.36),ry=Math.min(H*.205,rx*.92);
 cards.w=Math.min(W*.80,H*.47);inkCloth();feet.forEach((f,i)=>{const a=PI*.5+(i+1)/7*TAU,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry,dx=-Math.sin(a)*rx,dy=Math.cos(a)*ry,s=.82+.3*(Math.sin(a)+1)/2;f.style.transform=`translate(${x}px,${y}px) scale(${s},${s*.78}) rotate(${Math.atan2(dy,dx)+PI/2}rad)`;f.style.zIndex=Math.sin(a)>0?2:0})}

const cards=[...document.querySelectorAll('.card')],caps=[...document.querySelectorAll('.rc')];
/* the second painting opens up and the camera moves inside it: hands, her face, his smile, then the whole moment */
const SHOT=[[.73,.76,1.45],[.31,.25,1.32],[.62,.30,1.12],[.5,.5,1]],knots=[...document.querySelectorAll('.knot')],bars=document.querySelectorAll('#film b');let lastK=-1;
function filmCam(q,t){const on=q>0&&q<1;vis(M.film,on);if(!on){lastK=-1;return}
 const im=M.shot,iw=1122,ih=1402,base=Math.max(W*1.02,H*1.02*iw/ih);if(im._w!==base){im._w=base;im.style.width=base+'px'}
 if(W>H){SHOT[1]=[.40,.20,1];SHOT[2]=[.55,.235,1.02];SHOT[3]=[.5,.5,H*.78*iw/ih/base]}else{SHOT[1]=[.31,.25,1.32];SHOT[2]=[.62,.30,1.12];SHOT[3]=[.5,.5,Math.min(1,W/base)]}const hc=Math.min(H*.56,W*.94),wc=hc*.8-18,e=io(seg(q,0,.13))*(1-io(seg(q,.88,1)));
 const s=cl((q-.13)/.75)*4,k=Math.min(3,s|0),f=s-k,a=SHOT[k],b=SHOT[Math.min(3,k+1)],m=k<3?io(seg(f,.66,1)):0,dr=k<3?1+.09*f*(1-m):1+.03*f;   // hold with a slow push, then glide on
 let u=mix(a[0],b[0],m),v=mix(a[1],b[1],m),z=mix(a[2]*dr,b[2],m)*base,zh=z*ih/iw;
 let x=W/2-u*z,y=H*.47-v*zh;x=z<=W+1?(W-z)/2:cl(x,W-z,0);const yc=H*.48-zh/2;y=zh<H?mix(yc,cl(y,Math.min(H-zh,0),0),cl((zh-H*.8)/(H*.2))):cl(y,H-zh,0);
 const w0=wc,x0=W/2-wc/2,y0=H*.62-hc/2+9,Z=mix(w0,z,e),X=mix(x0,x,e),Y=mix(y0,y,e);tf(im,`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) scale(${(Z/base).toFixed(4)})`);
 op(im.previousElementSibling,seg(e,.35,.9));tf(bars[0],`translateY(${((1-e)*-100).toFixed(1)}%)`);tf(bars[1],`translateY(${((1-e)*100).toFixed(1)}%)`);
 knots.forEach((n,i)=>{const o=i===k?(i<3?seg(f,.08,.22)*(1-seg(f,.62,.74)):seg(f,.10,.3)*(1-seg(q,.86,.9))):0;st(n,o*e,`translateY(${((1-seg(f,.05,.3))*22).toFixed(1)}px) scale(${mix(.94,1,seg(f,.05,.35)).toFixed(3)})`)});
 // a ring of light as each knot is tied
 if(k<3&&s>0){const g=seg(f,.05,.5);tf(M.ring,`translate(${(X+(k===0?.74:k===1?.36:.62)*Z).toFixed(1)}px,${(Y+(k===0?.79:k===1?.25:.45)*Z*ih/iw).toFixed(1)}px) scale(${(.15+out(g)*2.300).toFixed(3)})`);op(M.ring,(1-g)*.9*e*(g>0?1:0));if(k!==lastK&&!calm){lastK=k;for(let i=0;i<16;i++){const an=R()*TAU,v=1.5+R()*4;drops.push({x:W/2,y:H*.45,vx:Math.cos(an)*v,vy:Math.sin(an)*v-1,r:1.200+R()*2.400,l:1,c:R()<.5?'#ffd873':'#fff3cf'})}}}else op(M.ring,0)}
/* fireflies around the swing */
const FF=Array.from({length:22},()=>({x:R(),y:.35+R()*.6,a:R()*9,s:.5+R()}));
function drawFlies(t,o){const c=fg;c.globalCompositeOperation='lighter';for(const f of FF){const s=(9+7*Math.sin(t*2.200*f.s+f.a))*f.s*1.6;if(s<3)continue;c.globalAlpha=o*.85;c.drawImage(tint[0],(f.x+Math.sin(t*.3*f.s+f.a)*.09)*W-s/2,(f.y+Math.cos(t*.4*f.s+f.a*2)*.05)*H-s/2,s,s)}c.globalAlpha=1;c.globalCompositeOperation='source-over'}
let flies=0;
/* ---------- scenes: p is 0..1 through the pinned part ---------- */
const op=(e,o)=>{o=Math.round(o*250)/250;if(e._o!==o){e._o=o;e.style.opacity=o}},tf=(e,t)=>{if(e._t!==t){e._t=t;e.style.transform=t}},vis=(e,v)=>{if(e._v!==v){e._v=v;e.style.visibility=v?'visible':'hidden'}},st=(e,o,t)=>{op(e,o);if(t!=null)tf(e,t)};
const inout=(p,a,b,c,d)=>io(seg(p,a,b))*(1-io(seg(p,c,d)));
const scene=[
 p=>{ // walk through the courtyard to the couple
  const arrive=calm?1:out(cl((now-t0)/3400)),q=io(seg(p,.02,.86)),z=mix(1,3.7,q);
  tf(M.world,`scale(${z}) translateY(${mix(0,1.5,q)}%)`);
  tf(M.moon,`translateY(${mix(0,-H*.16,q)}px) scale(${mix(1,1.35,q)})`);
  const small=(wd.hh*.150)/(H*.66),foot=wd.top+wd.hh*.615,k=small*z;
  const f=io(seg(p,.3,.86)),sc=mix(k,1,f),ty=mix(foot-H*1.03,0,f);
  st(M.coup,1,`translate(-50%,${ty}px) scale(${sc})`);
  op(M.dusk,.97*io(seg(p,.42,.9)));
  // two gateways fly past the camera
  for(const [e,a,b] of [[M.ar1,.05,.44],[M.ar2,.25,.67]]){const u=seg(p,a,b),on=u>0&&u<1;vis(e,on);if(on)st(e,Math.min(seg(u,0,.14),1-seg(u,.95,1)),`scale(${.32/(1-.87*u)})`)}
  const away=io(seg(p,.03,.12)),back=io(seg(p,.80,.92));if(opened)st(M.names,Math.max(1-away,back),`translateY(${back>0?(1-back)*26:-away*46}px)`);
  op(M.date,back>0?0:1);op(M.cue,seg(arrive,.9,1)*(1-seg(p,.02,.1)));
 },
 p=>{ // muggu draws itself around Ganesha
  drawMuggu(Math.round(p*400)/400);
  tf(mug,`translate(-50%,-50%) rotate(${(p*70).toFixed(2)}deg) scale(${mix(1.25,1,io(seg(p,0,.6))).toFixed(4)})`);
  const e=out(seg(p,.24,.56)),sw=Math.sin(p*26)*1.6*(1-seg(p,.5,.6));tf(M.e1,`translateX(${-(1-e)*W*.8}px) rotate(${sw}deg)`);tf(M.e2,`translateX(${(1-e)*W*.8}px) scaleX(-1) rotate(${sw}deg)`);
  const g=out(seg(p,.16,.44));st(M.gan,g,`translate(-50%,${mix(-34,-50,g)}%) scale(${mix(.7,1,g)})`);
  words.forEach((w,i)=>op(w,mix(.0,1,seg(p,.42+i/words.length*.38,.5+i/words.length*.38))))
 },
 (p,t)=>{ // bride, groom, curtain
  const a=inout(p,.0,.07,.215,.27),b=inout(p,.27,.33,.46,.515),c=inout(p,.515,.56,.63,.66),d=io(seg(p,.665,.72));
  const wide=W>H*.95,dx=wide?Math.min(W*.24,H*.37):W*.255,ds=wide?1:cl(W*.54/(H*.51*.656),.4,1);
  const j=io(seg(p,.5,.58));                                   // both take their places
  const bx=p<.4?mix(0,-W*.5-H*.4,io(seg(p,.215,.28))):mix(-W*.5-H*.4,-dx,j),bs=p<.4?1:ds,by=p<.4?0:-H*(wide?.03:.115);
  st(M.bride,1,`translate(-50%,${by}px) translateX(${bx+(p<.4?mix(-W*.6-H*.2,0,out(seg(p,0,.08))):0)}px) scale(${bs})`);
  const g=out(seg(p,.27,.34)),go=io(seg(p,.46,.52));
  st(M.groom2,1,`translate(-50%,0) translateX(${mix(W*.6+H*.4,0,g)+mix(0,W*.6+H*.4,go)}px)`);
  st(M.groom,seg(p,.64,.655),`translate(-50%,${by}px) translateX(${dx}px) scale(${ds})`);
  for(const [e,o] of [[M.w1,a],[M.w2,b],[M.w3,c],[M.w4,d]])st(e,o,`translateY(${(1-o)*18}px)`);
  vis(M.rays,d>0);if(d>0)st(M.rays,d,`rotate(${t*4}deg)`);
  const gr=out(seg(p,-.05,.12)),wd2=Math.sin(t*.8)*.5;tf(M.t1,`translateX(${mix(-70,W<H?-56:0,gr)}%) skewX(${wd2}deg)`);tf(M.t2,`translateX(${mix(70,W<H?56:0,gr)}%) scaleX(-1) skewX(${wd2}deg)`);
  op(M.shower,d);if(M.shower._p!==(d>.6))M.shower.style.pointerEvents=(M.shower._p=d>.6)?'auto':'none';
  if(p>.655&&!cloth.loose){cloth.release();if(opened){gatti();setTimeout(()=>{if(cloth.loose){burst(40,W*.5,H*.4,1.4);pour(320)}},620)}}
  if(p<.63&&cloth.loose)cloth.rest(H*.2);
  cloth.lift=mix(-H*.72,0,out(seg(p,-.02,.07)));
  if(!cloth.loose||now-cloth.rel<2600){cloth.step(t);cloth.draw();cloth.off=false}else if(!cloth.off){cloth.off=true;cloth.lift=9e4;cloth.draw()}
 },
 (p,t)=>{drawSky(p,t);const f=(e,o)=>st(e,o,`translateY(${(1-o)*14}px)`);f(M.c1,1-io(seg(p,.13,.2)));f(M.c2,inout(p,.23,.29,.42,.48));f(M.c3,io(seg(p,.77,.85)));const l=p>.6;if(l!==late){late=l;count()}},
 (p,t)=>{ // four paintings turn past like pages of an album
  const pos=io(seg(p,.07,.15))+io(seg(p,.65,.74))+io(seg(p,.83,.92)),cw=cards.w,inn=out(seg(p,-.06,.05));
  cards.forEach((c,i)=>{const d=i-pos,a=Math.abs(d),on=a<1.9;vis(c,on);if(!on)return;
   tf(c,`translate(-50%,-50%) translate3d(${(d*cw*(1-.12*a)).toFixed(1)}px,${((1-inn)*H*.5).toFixed(1)}px,${(-a*230).toFixed(1)}px) rotateY(${(-d*46).toFixed(2)}deg)`);op(c,1-seg(a,1.2,1.9));
   const s=Math.round(-150+300*seg(d,.70,.06));if(c._s!==s){c._s=s;c.lastElementChild.style.setProperty('--sh',s*1.5+'%')}
   op(caps[i],(1-seg(a,.12,.42))*(i===1?1-seg(p,.175,.2)*(1-seg(p,.615,.64)):1));tf(caps[i],`translateX(${(d*60).toFixed(1)}px)`)});
  filmCam(seg(p,.17,.63),t,inn);
  tf(M.rwheel,`translate(-50%,-50%) rotate(${(pos*48+t*1.500).toFixed(2)}deg)`);
  const pe=out(seg(p,.0,.12)),dn=Math.sin(t*1.200)*1.6;tf(M.p1,`translateX(${-(1-pe)*70}%) rotate(${dn.toFixed(2)}deg)`);tf(M.p2,`translateX(${(1-pe)*70}%) scaleX(-1) rotate(${dn.toFixed(2)}deg)`)},
 (p,t)=>{drawFire(p,t,.75+.5*p);st(M.fl,.10+.62*p,`rotate(${(p*150+t*2).toFixed(2)}deg)`);showStep(p<.07?-1:cl(((p-.07)/.125)|0,0,6))},
 (p,t)=>{ // the swing comes down out of the flowers
  const d=out(seg(p,-.12,.22)),sw=Math.sin(t*1.250),k=mix(.4,1,d),z=1+.045*sw*k;
  tf(M.sw,`translate(-50%,${((1-d)*-105).toFixed(2)}%) rotate(${(Math.sin(t*.62)*.7+cl(scrollV,-30,30)*.03).toFixed(3)}deg) scale(${z.toFixed(4)}) translateY(${(-Math.abs(sw)*.9).toFixed(3)}%)`);
  tf(M.gbg,`translate(-50%,${(-p*9).toFixed(2)}%) scale(${mix(1.12,1,p).toFixed(4)})`);st(M.st,io(seg(p,.2,.36)),`translateY(${((1-seg(p,.2,.36))*20).toFixed(1)}px)`);flies=seg(p,-.02,.15)},
 (p,t)=>drawMG(p,t)
];

/* ---------- one loop for everything, with a speed guard ---------- */
let ema=16,slow=0;
function guard(dt){if(!opened||now-t0<4500||dt>180)return;ema+=(dt-ema)*.05;slow=ema>23?slow+1:0;if(slow>45&&Ql<2){Ql++;slow=0;ema=16;surfaces()}}
let prev=performance.now();
function frame(ms){guard(ms-prev);now=ms;drawPaint(ms);const dt=Math.min(50,ms-prev);prev=ms;now=ms;const t=calm?0:ms/1000,y=scrollY;scrollV=calm?0:cl(mix(scrollV,y-lastY,.35),-90,90);lastY=y;
 cur.forEach((s,i)=>{const q=(y-s.top)/s.len,vis=y>s.top-H&&y<s.top+s.len+H*1.02;if(s.on!==vis){s.on=vis;s.pin.style.visibility=vis?'':'hidden'}if(!vis){s.p=null;return}
  s.p=s.p==null||calm?q:s.p+(q-s.p)*(1-Math.exp(-dt/120));if(Math.abs(q-s.p)<1e-5)s.p=q;
  scene[i](cl(s.p,-.1,1),t);
  const o=cl((y-s.top-s.len)/H);tf(s.pin,o>0?`scale(${(1-o*.09).toFixed(4)}) translateY(${(-o*4).toFixed(2)}%)`:'none');op(s.pin,1-o*.55)});
 fg.clearRect(0,0,W,H);
 const end=endY-y,tt=!opened?-150:y<cur[0].top+cur[0].len+H*.35||end<H*.35?0:-150;torY+=(tt-torY)*.07;
 drawRice(y>cur[2].top+cur[2].len*.6&&y<cur[2].top+cur[2].len+H*.45);
 if(flies>0&&y<cur[6].top+cur[6].len+H&&y>cur[6].top-H)drawFlies(t,flies);else flies=0;drawDrops();if(opened)drawPetals(y<cur[1].top+H?12:end<H?18:y>cur[3].top-H*.5&&y<cur[4].top-H*.5?0:y>cur[7].top-H*.4&&y<venY-H*.3?0:y>cur[5].top-H?5:9);drawToran(t);
 px.vx*=.8;px.vy*=.8;
 if(playing&&son){const tv=duck?.55:.8;mv+=(tv-mv)*.018;try{mus.volume=cl(mv)}catch{}}
 requestAnimationFrame(frame)}
size(true);addEventListener('resize',()=>size());addEventListener('load',()=>{if(!opened)size(true)});addEventListener('orientationchange',()=>setTimeout(()=>size(true),250));if(document.fonts)document.fonts.ready.then(()=>{for(const s of cur){s.top=s.el.offsetTop}endY=$('hosts').offsetTop});new ResizeObserver(()=>{endY=$('hosts').offsetTop}).observe($('venue'));
requestAnimationFrame(frame);
window.wed={open,cur,get Q(){return Ql}};
}
