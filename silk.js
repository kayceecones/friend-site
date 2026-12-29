// Homepage motion: the silk hero, green silk, scroll-tied ribbon and closing threads.
// Draws with WebGL and canvas, no libraries. Honors the reduced-motion setting.
{
document.documentElement.classList.add('js');
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>x*x*(3-2*x);
const time=()=>still?12:performance.now()/1000;
// Runs a drawing function only while its section is on screen
const loop=(el,fn)=>{let on=false,id=0;const tick=()=>{fn();if(on)id=requestAnimationFrame(tick)};
 const io=new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v&&!on){on=true;tick()}else if(!v){on=false;cancelAnimationFrame(id)}});io.observe(el)};
const setup=(c,vs,fs,opt)=>{const gl=c.getContext('webgl',opt);if(!gl)return null;
 const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(h));return null}gl.attachShader(p,h)}
 gl.linkProgram(p);gl.useProgram(p);const m={};return{gl,p,u:n=>m[n]??=gl.getUniformLocation(p,n)}};
const size=(c,k)=>{const w=Math.max(2,Math.round(c.clientWidth*k)),h=Math.max(2,Math.round(c.clientHeight*k));if(c.width!==w||c.height!==h){c.width=w;c.height=h}return[w,h]};
const quad=g=>{const{gl,p}=g;gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)};
const tex=(gl,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 return cv=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv)}};
const VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const NOISE=`precision highp float;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
`;

/* 1. Hero silk with a crease that trails the cursor */
{const sec=$('#hero'),c=sec.querySelector('canvas');
const g=setup(c,VS,NOISE+`uniform vec2 r;uniform float t;uniform sampler2D k;
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.02+vec2(3.1,1.7);a*=.5;}return s;}
void main(){vec2 uv=gl_FragCoord.xy/r,e=vec2(.022,0.);
float k0=texture2D(k,uv).r;vec2 gr=vec2(texture2D(k,uv+e).r-texture2D(k,uv-e).r,texture2D(k,uv+e.yx).r-texture2D(k,uv-e.yx).r);
vec2 p=vec2(uv.x*r.x/r.y*.5+uv.y*.35,uv.y)*1.15-gr*.6;float T=t*.03;
vec2 q=vec2(fbm(p+vec2(0.,T)),fbm(p+vec2(5.2,-T*1.3)));
vec2 w=vec2(fbm(p+2.2*q+vec2(1.7,9.2)),fbm(p+2.2*q+vec2(8.3,2.8)-T));
float f=fbm(p+2.6*w),b=.5+.5*sin((f*2.2+w.x*1.6+p.x*.5)*6.2832);
vec3 col=mix(vec3(.15,.03,.07),vec3(.40,.06,.17),smoothstep(0.,1.,b*.6+f*.5));
col=mix(col,vec3(.80,.44,.38),pow(b,5.)*.4*smoothstep(.25,.75,w.y));
col*=mix(.55,1.05,smoothstep(0.,1.,uv.y*.8+uv.x*.3));
float l=dot(gr,normalize(vec2(-.5,.85)));
col+=vec3(.80,.40,.36)*max(-l,0.)*.45;col*=1.-clamp(l*1.3,0.,.5);
gl_FragColor=vec4(col+(h(gl_FragCoord.xy+t)-.5)*.02,1.);}`,{antialias:false,alpha:false});
if(g){quad(g);const{gl,u}=g,up=tex(gl,0),k=document.createElement('canvas'),x=k.getContext('2d');k.width=256;k.height=144;x.fillRect(0,0,256,144);
let tx=.7,ty=.4,sx=.7,sy=.4,last=-9,was=time();
sec.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();tx=(e.clientX-b.left)/b.width;ty=(e.clientY-b.top)/b.height;last=performance.now()/1000});
loop(sec,()=>{const t=time(),[w,h]=size(c,.65);
 if(!still&&performance.now()/1000-last>3){tx=.62+.27*Math.sin(t*.5);ty=.33+.17*Math.sin(t*.83)} // idle: draws by itself
 const steps=still?0:Math.min(15,Math.max(1,Math.round((t-was)*60)));was=t; // same feel at any frame rate
 for(let i=0;i<steps;i++){sx+=(tx-sx)*.09;sy+=(ty-sy)*.09;x.fillStyle='rgba(0,0,0,.03)';x.fillRect(0,0,256,144);
 const X=sx*256,Y=sy*144,B=x.createRadialGradient(X,Y,0,X,Y,17);B.addColorStop(0,'rgba(255,255,255,.1)');B.addColorStop(.5,'rgba(255,255,255,.035)');B.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=B;x.fillRect(X-17,Y-17,34,34)}
 up(k);gl.viewport(0,0,w,h);gl.uniform2f(u('r'),w,h);gl.uniform1f(u('t'),40+t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)})}}

/* 2. References: green silk behind */
{const sec=$('#refs'),c=sec.querySelector('.cloth');
const g=setup(c,VS,NOISE+`uniform vec2 r,m;uniform float t;
float H(vec2 fc){vec2 p=vec2(fc.x*.75+fc.y*.4,fc.y*1.15)/min(r.x,r.y)*.8;float T=t*.045;vec2 q=vec2(n(p*1.3+T),n(p*1.3+vec2(5.2,-T)));vec2 z=p+q*1.1;
return (n(z*1.5+T)*.62+n(z*3.1-T)*.24+.10*sin(z.x*5.+z.y*8.+q.x*7.))*.62;}
void main(){vec2 fc=gl_FragCoord.xy,uv=fc/r;float S=min(r.x,r.y),e=max(1.5,S*.003);
vec2 gr=vec2(H(fc+vec2(e,0.))-H(fc-vec2(e,0.)),H(fc+vec2(0.,e))-H(fc-vec2(0.,e)))*S/(2.*e);
vec3 N=normalize(vec3(-gr*1.05,1.)),P=vec3((m-uv)*r/S,.55),L=normalize(vec3(-.45,.7,.55)),V=vec3(0.,0.,1.);
float d=max(dot(N,L),0.),s=pow(max(dot(N,normalize(L+V)),0.),16.),D=length(P.xy),pool=exp(-D*D*3.2);
vec3 L2=normalize(P);float d2=max(dot(N,L2),0.),s2=pow(max(dot(N,normalize(L2+V)),0.),22.);
vec3 col=mix(vec3(.018,.042,.022),vec3(.075,.145,.068),d)+vec3(.40,.42,.26)*s*.14+pool*(vec3(.09,.11,.05)*d2+vec3(.80,.66,.42)*s2*.22);
gl_FragColor=vec4(col+(h(fc+t)-.5)*.014,1.);}`,{antialias:false,alpha:false});
if(g){quad(g);const{gl,u}=g,m={x:.7,y:.6,tx:.7,ty:.6,t:-9};
sec.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();m.tx=(e.clientX-b.left)/b.width;m.ty=1-(e.clientY-b.top)/b.height;m.t=performance.now()});
loop(sec,()=>{const t=time(),[W,H]=size(c,.6);if(performance.now()-m.t>4000){m.tx=.5+.32*Math.sin(t*.3);m.ty=.52+.25*Math.cos(t*.23)}
 m.x+=(m.tx-m.x)*.07;m.y+=(m.ty-m.y)*.07;gl.viewport(0,0,W,H);gl.uniform2f(u('r'),W,H);gl.uniform2f(u('m'),m.x,m.y);gl.uniform1f(u('t'),t);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)})}}

/* 3. The ribbon: three rising loops, tied by scrolling */
{const sec=$('#steps'),c=sec.querySelector('canvas'),li=[...sec.querySelectorAll('li')];
const g=setup(c,`precision highp float;attribute vec2 a;uniform float t,yaw,head;uniform vec4 fit;uniform vec3 sh;varying vec3 N,T,P;varying vec2 q;
const float TAU=6.28318;
void curve(float s,out vec3 p,out vec3 d){float m=clamp(s,0.,3.),o=s-m,A=TAU*m;float vx=sh.x*1.8+TAU,f=m+.8*sin(A)/TAU,g=1.+.8*cos(A);
 p=vec3(sh.x*f+sin(A)+vx*o,sh.y*f-cos(A)+sh.y*1.8*o,sh.z*(s-1.5));d=vec3(sh.x*g+TAU*cos(A),sh.y*g+TAU*sin(A),sh.z);
 if(o!=0.){float k=o>0.?5.:6.;p.y+=k*o*o;d.y+=k*o*2.;}}
vec3 S(float s,float v){vec3 p,d;curve(s,p,d);d=normalize(d);vec3 n=normalize(vec3(-d.y,d.x,0.)),z=normalize(cross(d,n));
 float f=.34+.42*sin(s*2.3+t*.35)+.12*sin(s*6.-t*.6);vec3 W=cos(f)*z+sin(f)*n,U=cross(d,W);
 float end=smoothstep(head,head-.42,s),hw=.33*mix(.12,1.,end);
 float loose=1.+1.6*(1.-end);
 return p+W*v*hw+U*(.05*sin(v*4.5+s*5.+t*.7)+.028*sin(v*9.-s*8.+t*.9)+.05*v*v*sin(s*11.-t))*loose;}
vec3 ry(vec3 v){float C=cos(yaw),D=sin(yaw);v.x-=sh.x*1.5;v=vec3(C*v.x+D*v.z,v.y,-D*v.x+C*v.z);v.x+=sh.x*1.5;return v;}
void main(){float s=min(a.x,head),v=a.y,e=.012;vec3 p=S(s,v);
 vec3 ds=S(s+e,v)-S(s-e,v),dv=S(s,v+.03)-S(s,v-.03);T=ry(ds+vec3(sh.x*1.5,0.,0.))-vec3(sh.x*1.5,0.,0.);vec3 b=ry(dv+vec3(sh.x*1.5,0.,0.))-vec3(sh.x*1.5,0.,0.);
 N=cross(T,b);p=ry(p);P=p;q=a;float w=1.-p.z*.085;gl_Position=vec4(p.x*fit.x+fit.z*w,p.y*fit.y+fit.w*w,-p.z*.08*w,w);}`,
NOISE+`uniform float head;varying vec3 N,T,P;varying vec2 q;
void main(){if(q.x>head)discard;vec3 n0=normalize(N),t0=normalize(T),V=normalize(vec3(-P.xy*.05,1.));bool back=dot(n0,V)<0.;if(back)n0=-n0;
vec3 L=normalize(vec3(-.35,.8,.6)),L2=normalize(vec3(.8,-.1,.5)),H1=normalize(L+V),H2=normalize(L2+V);
t0=normalize(t0+n0*(n(vec2(q.x*3.,q.y*46.))-.5)*.16);
float d=dot(n0,L)*.5+.5;float k1=dot(t0,H1),k2=dot(t0,H2);
float s1=pow(sqrt(max(0.,1.-k1*k1)),38.)*pow(max(dot(n0,H1),0.),3.),s2=pow(sqrt(max(0.,1.-k2*k2)),20.)*pow(max(dot(n0,H2),0.),5.);
float rim=pow(1.-max(dot(n0,V),0.),3.);
vec3 lo=back?vec3(.20,.075,.07):vec3(.13,.018,.05),mi=back?vec3(.66,.38,.31):vec3(.47,.06,.18),hi=back?vec3(1.,.86,.74):vec3(.95,.62,.55);
vec3 col=mix(lo,mi,smoothstep(.15,1.,d));col+=hi*(s1*.55+s2*.22)+mi*rim*.35;
col*=1.-.22*smoothstep(.93,1.,abs(q.y));
gl_FragColor=vec4(col+(h(gl_FragCoord.xy)-.5)*.012,1.);}`,{antialias:true,alpha:true});
if(g){const{gl,p,u}=g,NS=1100,NV=18,v=[],ix=[];for(let i=0;i<=NS;i++)for(let j=0;j<=NV;j++)v.push(-1.4+5.9*i/NS,-1+2*j/NV);
for(let i=0;i<NS;i++)for(let j=0;j<NV;j++){const o=i*(NV+1)+j;ix.push(o,o+1,o+NV+1,o+1,o+NV+2,o+NV+1)}
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.enable(gl.DEPTH_TEST);
let sm=null;loop(sec,()=>{const b=sec.getBoundingClientRect(),pr=clamp(-b.top/(b.height-innerHeight)),[W,H]=size(c,Math.min(devicePixelRatio||1,2)),as=W/H;
 sm=sm===null||still?pr:sm+(pr-sm)*.09;const head=Math.min(3.6,-.05+sm*3.9);const k=head<1.02?0:head<2.02?1:2;li.forEach((e,i)=>e.classList.toggle('on',i===k));
 const tall=as<1,vh=tall?Math.max(12.4,6.2/as):Math.max(6.5,10.9/as),sy=2/vh,sx=sy/as,dx=tall?1.6:3.1,dy=tall?1.:1.25,cx=tall?-.02:-.05,cy=tall?.24:.06;
 gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform1f(u('t'),time());gl.uniform1f(u('yaw'),-.42+sm*.75);gl.uniform1f(u('head'),head);gl.uniform3f(u('sh'),dx,dy,.62);gl.uniform4f(u('fit'),sx,sy,cx-dx*1.5*sx,cy-dy*1.5*sy);
 gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0)})}}

/* 4. Threads unravel into the line field */
{const sec=$('#end'),c=sec.querySelector('canvas'),x=c.getContext('2d'),word=$('#word'),lamp=$('#lamp'),hd=word.querySelector('h2'),pt={x:0,y:0,k:0},lt={x:0,y:0,set:0};let sm=0;
sec.addEventListener('pointermove',e=>{const b=c.getBoundingClientRect();pt.x=e.clientX-b.left;pt.y=e.clientY-b.top;pt.k=1});
loop(sec,()=>{const d=Math.min(devicePixelRatio||1,2);size(c,d);const W=c.clientWidth,H=c.clientHeight,t=time(),b=sec.getBoundingClientRect(),pr=clamp(-b.top/(b.height-innerHeight)*1.25);
 sm+=(pr-sm)*(still?1:.1);x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);x.lineCap='round';x.lineWidth=1.2;
 const G=30,nc=Math.ceil(W/G)+2,nr=Math.ceil(H/G)+1;
 for(let j=0;j<nr;j++){const o=j/(nr-1)-.5;for(let i=0;i<nc;i++){const X=i*G+(j%2?G/2:0)-G/2,Y=j*G,k=X/W;
  const u=ease(clamp(sm*1.9-Math.abs(k-.5)*.9-.05)); // unravels from the middle outward
  const wd=150*Math.cos(k*6.3-t*.28)+46*Math.sin(k*3.1+t*.4),f=z=>H*.5+Math.sin(z*5.2+t*.35)*H*.12+Math.sin(z*2.1-t*.22)*H*.08+o*(150*Math.cos(z*6.3-t*.28)+46*Math.sin(z*3.1+t*.4));
  const y0=f(k),a0=Math.atan2(f(k+.01)-y0,W*.01);const y=y0+(Y-y0)*u;
  const rest=Math.sin(X*.006+t*.22)*1.3+Math.cos(Y*.008-t*.17)*1.3+Math.sin((X+Y)*.003+t*.1)*.9,dx=pt.x-X,dy=pt.y-Y,g=pt.k*Math.exp(-Math.hypot(dx,dy)/420),aim=Math.atan2(dy,dx);
  const a1=rest+Math.atan2(Math.sin(aim-rest),Math.cos(aim-rest))*g,a=a0+(a1-a0)*u,L=(G+1)*(1-u)+15*u,sh=Math.pow(.5+.5*Math.sin(k*9+o*3-t*.6),4);
  const cx=Math.cos(a)*L/2,cy=Math.sin(a)*L/2,al=(1-u)*(.3+.6*sh)+u*(.24+.4*g);
  x.strokeStyle=`rgba(${227-(1-u)*22|0},${201-(1-u)*95|0},${166-(1-u)*62|0},${al.toFixed(3)})`;x.beginPath();x.moveTo(X-cx,y-cy);x.lineTo(X+cx,y+cy);x.stroke()}}
 const hb=hd.getBoundingClientRect(),cb=c.getBoundingClientRect(),use=pt.k>.25;
 const gx=use?pt.x:W*(.5+.26*Math.sin(t*.3)),gy=use?pt.y:hb.top-cb.top+hb.height*(.5+.2*Math.cos(t*.22));
 if(!lt.set){lt.x=gx;lt.y=gy;lt.set=1}lt.x+=(gx-lt.x)*.07;lt.y+=(gy-lt.y)*.07;
 lamp.style.setProperty('--lx',lt.x+'px');lamp.style.setProperty('--ly',lt.y+'px');hd.style.setProperty('--tx',lt.x-(hb.left-cb.left)+'px');hd.style.setProperty('--ty',lt.y-(hb.top-cb.top)+'px');
 pt.k*=.992;const v=ease(clamp((sm-.5)/.35));word.style.opacity=lamp.style.opacity=v;word.style.pointerEvents=v>.5?'auto':'none';word.style.transform=`translateY(${(1-v)*24}px)`})}
}
