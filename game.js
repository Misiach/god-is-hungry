'use strict';
const $=id=>document.getElementById(id), canvas=$('c');
const gl=canvas.getContext('webgl',{antialias:true,xrCompatible:true});
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);

/* ---------- world (axis aligned boxes: centre x,y,z + size) ---------- */
const solids=[], scenery={lobby:[],god:[],maze:[],heaven:[]};
function box(area,x,y,z,w,h,d,c,solid=true,glow=0){
  const b={x,y,z,w,h,d,c,glow};scenery[area].push(b);if(solid)solids.push(b);return b;}

// PLAYGROUND: nothing but tunnels, carved out of a 3D grid of cells
const L=(...a)=>box('lobby',...a);
const RED=[.45,.09,.08],BLUE=[.08,.16,.42],YEL=[.55,.42,.06],GRN=[.08,.3,.14],PUR=[.24,.09,.32],COLS=[RED,BLUE,YEL,GRN,PUR];
const C=2.4, open=new Set();
function carve(i0,j0,k0,i1=i0,j1=j0,k1=k0){for(let i=Math.min(i0,i1);i<=Math.max(i0,i1);i++)for(let j=Math.min(j0,j1);j<=Math.max(j0,j1);j++)
  for(let k=Math.min(k0,k1);k<=Math.max(k0,k1);k++)open.add(i+','+j+','+k);}
carve(-1,0,-1,1,0,1);                                   // spawn den
carve(-6,0,0,-2,0,0);carve(-6,0,0,-6,2,0);carve(-6,2,0,-6,2,-4);carve(-6,2,-4,0,2,-4);   // west, climb, high run
carve(2,0,0,5,0,0);carve(5,0,0,5,0,4);carve(5,0,4,5,-1,4);carve(5,-1,4,2,-1,4);carve(2,-1,4,2,0,4);carve(2,0,4,0,0,4);carve(0,0,4,0,0,2); // east, drop under
carve(0,0,-2,0,0,-4);carve(0,0,-4,0,2,-4);              // north, shaft up
carve(3,0,0,3,1,0);carve(3,1,0,3,1,-4);                 // second way up
carve(0,1,-4,4,1,-4);carve(4,1,-4,4,1,-7);              // to the ritual room
carve(-3,0,0,-3,0,5);carve(-3,0,5,-3,-1,5);carve(-3,-1,5,-6,-1,5); // dead end, low
const ROOMC=[4,1,-9];carve(3,1,-10,5,1,-8);
const FIRE=[ROOMC[0]*C,ROOMC[1]*C,ROOMC[2]*C], ROOM={x0:FIRE[0]-1.5*C,x1:FIRE[0]+1.5*C,z0:FIRE[2]-1.5*C,z1:FIRE[2]+1.5*C,y:FIRE[1]};
const SPAWN=[0,0,0], DARK=[.11,.06,.06], BLOOD=[.35,.01,.01];
const walls=new Set();
for(const id of open){const[i,j,k]=id.split(',').map(Number);
  const room=i>=3&&i<=5&&j===1&&k<=-8&&k>=-10, base=room?DARK:COLS[Math.abs(i*3+j*5+k*7)%5];
  for(const[a,d]of[[0,-1],[0,1],[1,-1],[1,1],[2,-1],[2,1]]){const n=[i,j,k];n[a]+=d;const key=n.join(',');if(open.has(key))continue;
    if(!walls.has(key)){walls.add(key);const[x,y,z]=n;
      L(x*C,y*C+C/2,z*C,C,C,C,room?DARK:COLS[Math.abs(x*3+y*5+z*7)%5].map(v=>(x+y+z)%2?v:v*.65));}
    if(a!==1){const q=[i*C,j*C+C*.5,k*C];q[a]+=d*(C/2-.03);const z=[C-.16,.07,C-.16];z[a]=.06;L(...q,...z,base.map(v=>v*1.7),false);}}}
for(let i=0;i<12;i++){const a=i/12*6.283,x=FIRE[0]+Math.cos(a)*1.7,z=FIRE[2]+Math.sin(a)*1.7,y=FIRE[1];
  L(x,y+.15,z,.1,.3,.1,[.7,.65,.5],false);L(x,y+.36,z,.05,.1,.05,[1,.6,.15],false,1);
  L(FIRE[0]+Math.cos(a)*.95,y+.016,FIRE[2]+Math.sin(a)*.95,.45,.012,.14,BLOOD,false);}
for(let i=0;i<20;i++)L(ROOM.x0+.02,FIRE[1]+.4+rnd()*1.6,FIRE[2]-3+rnd()*6,.02,.1+rnd()*.5,.06,BLOOD,false);
// faint blood drips along the way to the ritual room
for(let k=-5;k>=-7;k--)L(4*C+(rnd()-.5),C+.012,k*C,.2,.01,.5,BLOOD,false,.3);
const LAMPS=[[0,2,0,2,1.8,1.3],[-6*C,2,0,.5,.8,1.4],[-6*C,2*C+2,-4*C,1.2,.4,.9],[5*C,2,0,1.3,.5,.3],[5*C,-C+2,4*C,.3,1,.5],
  [0,2,4*C,1,.9,.4],[0,2*C+2,-4*C,.4,.6,1.3],[3*C,C+2,-2*C,.9,.3,.3],[-6*C,-C+2,5*C,.7,.3,1]];

// GOD DIMENSION: 34 x 34 black hall, 7 x 7 square hole
const G=200, HOLE=3.5, GW=17, FL=[.09,.08,.09];
for(const s of[-1,1]){box('god',G+s*(GW+HOLE)/2,-.5,0,GW-HOLE,1,GW*2,FL);
  box('god',G,-.5,s*(GW+HOLE)/2,HOLE*2,1,GW-HOLE,FL);
  box('god',G+s*GW,8,0,1,18,GW*2,[.04,.02,.03]);box('god',G,8,s*GW,GW*2,18,1,[.04,.02,.03]);
  box('god',G+s*HOLE,-7,0,.1,12,HOLE*2,[.07,0,0],false);box('god',G,-7,s*HOLE,HOLE*2,12,.1,[.07,0,0],false);
  box('god',G+s*(HOLE+.1),.02,0,.2,.04,HOLE*2+.4,[.5,.02,.02],false,.6);box('god',G,.02,s*(HOLE+.1),HOLE*2-.02,.04,.2,[.5,.02,.02],false,.6);}

box('god',G,-11,0,HOLE*2,.1,HOLE*2,[.55,.03,.02],false,1);

// MAZE: 7 x 7 cells, fixed layout
const MX=400,N=7,S=2.4, links=new Set(), key=(a,b)=>Math.min(a,b)+'_'+Math.max(a,b);
const nbs=i=>{const x=i%N,y=i/N|0,r=[];if(x>0)r.push(i-1);if(x<N-1)r.push(i+1);if(y>0)r.push(i-N);if(y<N-1)r.push(i+N);return r;};
{const seen=new Set([0]),st=[0];while(st.length){const c=st[st.length-1],n=nbs(c).filter(v=>!seen.has(v));
  if(!n.length){st.pop();continue;}const p=n[rnd()*n.length|0];links.add(key(c,p));seen.add(p);st.push(p);}}
const cell=i=>[MX+(i%N)*S,0,(i/N|0)*S], cellAt=p=>Math.max(0,Math.min(N-1,Math.round((p[0]-MX)/S)))+N*Math.max(0,Math.min(N-1,Math.round(p[2]/S)));
const M=(...a)=>box('maze',...a), WALL=[.2,.19,.16], mid=(N-1)*S/2;
M(MX+mid,-.25,mid,N*S,.5,N*S,[.1,.1,.09]);
for(let i=0;i<N*N;i++){const x=i%N,y=i/N|0,[cx,,cz]=cell(i);
  if(x===0)M(cx-S/2,1.5,cz,.2,3,S+.2,WALL);if(y===0)M(cx,1.5,cz-S/2,S+.2,3,.2,WALL);
  if(x===N-1||!links.has(key(i,i+1)))M(cx+S/2,1.5,cz,.2,3,S+.2,WALL);
  if(y===N-1||!links.has(key(i,i+N)))M(cx,1.5,cz+S/2,S+.2,3,.2,WALL);}
const EXIT=cell(N*N-1), DOOR=[EXIT[0],0,EXIT[2]+S/2-.12];
M(DOOR[0],1.1,DOOR[2],1.2,2.2,.04,[.8,.95,.8],false,.9);

// HEAVEN
const H=600,HY=30;
box('heaven',H,HY-.3,0,12,.6,12,[.95,.93,.85]);
for(const a of[-5,5])for(const b of[-5,5]){box('heaven',H+a,HY+2.5,b,.7,5,.7,[1,.97,.88]);box('heaven',H+a,HY+5.2,b,1.3,.4,1.3,[1,.85,.4]);}
for(let i=0;i<60;i++)box('heaven',H-25+rnd()*50,HY-6-rnd()*5,-25+rnd()*50,3+rnd()*5,1,3+rnd()*5,[.92,.94,1],false,.7);

/* ---------- renderer ---------- */
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);
  if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}
  gl.linkProgram(p);return p;}
const world=prog(`attribute vec3 p,n;uniform mat4 vp;uniform vec3 o,s;uniform float yaw;varying vec3 w,nn;
void main(){float c=cos(yaw),q=sin(yaw);mat3 r=mat3(c,0,-q,0,1,0,q,0,c);w=r*(p*s)+o;nn=r*n;gl_Position=vp*vec4(w,1);}`,
`precision mediump float;varying vec3 w,nn;uniform vec3 col,eye,fpos,fdir,fog,amb;uniform float flash,glow,red,dens;
uniform vec3 lp[4],lc[4];
void main(){vec3 n=normalize(nn),l=amb*(.7+.3*abs(n.y)+.15*n.x);
for(int i=0;i<4;i++){vec3 d=lp[i]-w;float r=length(d);l+=lc[i]*max(dot(n,d/r),0.15)/(1.+.12*r*r);}
vec3 d=w-fpos;float r=length(d);l+=flash*vec3(1.,.95,.8)*smoothstep(.82,.95,dot(d/r,fdir))*max(dot(n,-d/r),.2)*2.2/(1.+.025*r*r);
float g=fract(sin(dot(floor(w*9.),vec3(12.9,78.2,37.7)))*4375.5);
vec3 c=col*(.88+.24*g)*l+col*glow;c=mix(c,vec3(c.r*1.4+.06,c.g*.3,c.b*.3),red);
c=mix(fog,c,exp(-length(w-eye)*dens));gl_FragColor=vec4(c,1);}`);
const hud=prog(`attribute vec3 p;uniform mat4 m;varying vec2 u;void main(){u=p.xy+.5;gl_Position=m*vec4(p.xy,0,1);}`,
`precision mediump float;varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=texture2D(t,vec2(u.x,1.-u.y));}`);
const loc={},U=(p,n)=>loc[(p===world?'w':'h')+n]??=gl.getUniformLocation(p,n);
const cube=[];for(const[n,a,b]of[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[0,0,1],[1,0,0]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[0,1,0],[1,0,0]]])
  for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])cube.push(...n.map((v,k)=>(v+i*a[k]+j*b[k])/2),...n);
const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(cube),gl.STATIC_DRAW);
function draw(x,y,z,w,h,d,c,yaw=0,glow=0){gl.uniform3f(U(world,'o'),x,y,z);gl.uniform3f(U(world,'s'),w,h,d);gl.uniform1f(U(world,'yaw'),yaw);
  gl.uniform3fv(U(world,'col'),c);gl.uniform1f(U(world,'glow'),glow);gl.drawArrays(gl.TRIANGLES,0,36);}
const mul=(a,b)=>{const r=new Float32Array(16);for(let c=0;c<4;c++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)r[c*4+i]+=a[k*4+i]*b[c*4+k];return r;};
const persp=(f,a,n,z)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0]);};
const trans=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
const rotY=a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]);};
const rotX=a=>{const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);};

// text panels drawn on a 2D canvas, shown as quads in front of the eyes (works flat and in VR)
function panel(){const c=document.createElement('canvas');c.width=1024;c.height=256;const t=gl.createTexture();return{c,t,last:null};}
const P={corner:panel(),big:panel(),small:panel()};
function setText(p,text,color,size){const k=text+color;if(p.last===k)return;p.last=k;const x=p.c.getContext('2d');x.clearRect(0,0,1024,256);
  x.font=`bold ${size}px monospace`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=8;x.strokeStyle='#000';x.fillStyle=color;
  const ls=text.split('\n');ls.forEach((l,i)=>{const y=128+(i-(ls.length-1)/2)*size*1.15;x.strokeText(l,512,y,1000);x.fillText(l,512,y,1000);});
  gl.bindTexture(gl.TEXTURE_2D,p.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,p.c);
  for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);}

/* ---------- sound ---------- */
let ac,drone,droneGain;
function initAudio(){if(ac)return;ac=new AudioContext();drone=ac.createOscillator();droneGain=ac.createGain();drone.type='sawtooth';drone.frequency.value=41;
  const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=160;droneGain.gain.value=.05;drone.connect(f).connect(droneGain).connect(ac.destination);drone.start();}
function sting(freq,dur=1,vol=.12,type='sawtooth'){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=freq;
  o.frequency.exponentialRampToValueAtTime(freq*(.4+Math.random()),ac.currentTime+dur);g.gain.value=vol;g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+dur);
  o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+dur);}

/* ---------- player ---------- */
const me={id:Math.random().toString(36).slice(2,8),pos:[0,0,0],vel:[0,0,0],yaw:0,pitch:0,h:1.2,ground:false,
  phase:'lobby',t:0,light:false,black:false,head:[0,1.2,0],headYaw:0,hands:[null,null],dir:[0,0,-1]};
try{me.black=localStorage.getItem('gih_black')==='1';}catch(e){}
function go(phase,x,y,z,yaw=0){me.phase=phase;me.t=0;me.pos=[x,y,z];me.vel=[0,0,0];me.yaw=yaw;me.head=[x,y+me.h,z];grip=[null,null];}
const R=.28;
function overlaps(x,y,z,h){for(const b of solids)if(Math.abs(x-b.x)<b.w/2+R&&Math.abs(z-b.z)<b.d/2+R&&y<b.y+b.h/2-1e-4&&y+h>b.y-b.h/2+1e-4)return b;return null;}
function physics(dt){ // axis by axis against the boxes, with a small step-up
  const p=me.pos,h=Math.min(me.h,1.8)*.95;me.vel[1]-=12*dt;me.ground=false;
  const n=Math.max(1,Math.ceil(Math.hypot(...me.vel)*dt/.15)),s=dt/n;
  for(let k=0;k<n;k++){
    for(const a of[0,2]){const old=p[a];p[a]+=me.vel[a]*s;const b=overlaps(...p,h);if(!b)continue;
      const top=b.y+b.h/2;if(top-p[1]<.32&&!overlaps(p[0],top+.001,p[2],h))p[1]=top+.001;else p[a]=old;}
    const old=p[1];p[1]+=me.vel[1]*s;const b=overlaps(...p,h);
    if(b){if(me.vel[1]<0){p[1]=b.y+b.h/2;me.ground=true;}else p[1]=old;me.vel[1]=0;}}
}

/* ---------- multiplayer: tabs on one computer, or PeerJS room online ---------- */
const others=new Map();let host=true,send=()=>{},room='';
function online(code){room=code;const say=t=>$('net').textContent=t;
  const s=document.createElement('script');s.src='https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
  s.onerror=()=>say('Could not load online play (no internet?)');
  s.onload=()=>{const hostId='godishungry-'+code;let conns=[];
    const relay=(m,from)=>conns.forEach(c=>c!==from&&c.open&&c.send(m));
    const h=new Peer(hostId);
    h.on('open',()=>{host=true;send=m=>relay(m);say('Hosting room '+code);});
    h.on('connection',c=>{conns.push(c);c.on('data',m=>{relay(m,c);receive(m);});c.on('close',()=>conns=conns.filter(v=>v!==c));});
    h.on('error',e=>{if(e.type!=='unavailable-id'){say('Online error: '+e.type);return;}
      h.destroy();host=false;const p=new Peer();p.on('open',()=>{const c=p.connect(hostId);
        c.on('open',()=>{send=m=>c.open&&c.send(m);say('Joined room '+code);});c.on('data',receive);
        c.on('close',()=>say('Host left. Reload to rejoin.'));});});};
  document.head.appendChild(s);}
let channel=null;
if(window.BroadcastChannel){channel=new BroadcastChannel('god-is-hungry');channel.onmessage=e=>{if(!room)receive(e.data);};
  send=m=>channel.postMessage(m);}
function receive(m){
  if(m.k==='p'){others.set(m.id,{...m,seen:performance.now()});}
  if(m.k==='punch'&&m.to===me.id&&me.phase==='god')knock(m.v);
  if(m.k==='start'&&m.ids.includes(me.id))enterGod(m.ids);
  if(m.k==='end'&&m.ids.includes(me.id)&&me.phase==='god')finish(m.victim,m.fed);
  if(m.k==='world'){if(!host){fire=m.fire;charge=m.charge;}bread=m.bread;}
  if(host&&event&&m.k==='grab'&&!event.bread.holder&&event.ids.includes(m.id)){event.bread.holder=m.id;event.bread.hand=m.hand;}
  if(host&&event&&m.k==='throw'&&event.bread.holder===m.id){event.bread.holder=null;event.bread.v=m.v;}
}
const emit=m=>{send(m);receive(m);};
function knock(v){me.vel[0]+=v[0];me.vel[2]+=v[2];me.vel[1]=Math.max(me.vel[1],2.5);sting(90,.2,.3,'square');}

/* ---------- playtest partner (stand-in for player two) ---------- */
let bot=null;
function toggleBot(){bot=bot?null:{id:'bot',pos:[me.pos[0]+1,me.pos[1],me.pos[2]],v:[0,0],vy:0,yaw:0,phase:'lobby'};}
function updateBot(dt){if(!bot)return;const p=bot.pos;
  if(me.phase==='lobby'&&bot.phase==='lobby'){const d=dist(p,me.pos);if(d>1.1){const s=Math.min(5,d*2)*dt;p[0]+=(me.pos[0]-p[0])/d*s;p[2]+=(me.pos[2]-p[2])/d*s;}p[1]=me.pos[1];}
  if(bot.phase==='god'){p[0]+=bot.v[0]*dt;p[2]+=bot.v[1]*dt;bot.v[0]*=1-3*dt;bot.v[1]*=1-3*dt;
    for(const a of[0,2]){const c=a?0:G;p[a]=Math.max(c-16,Math.min(c+16,p[a]));}
    if(bot.vy<0||(Math.abs(p[0]-G)<HOLE&&Math.abs(p[2])<HOLE)){bot.vy-=12*dt;p[1]+=bot.vy*dt||-.01;if(!bot.vy)bot.vy=-.1;}}
}

/* ---------- ritual + God Dimension ---------- */
let fire=false,event=null,charge=0,bread=null,worldT=0;
const SOLO_SECONDS=10;
// bread: the host owns it; players only ask to grab or throw it
function holdPoint(p,hand){const h=p.hands&&p.hands[hand];if(h)return[...h.p||h];const y=p.yaw||0;
  return[p.pos[0]-Math.sin(y)*.6,p.pos[1]+(p.h||1.2)*.65,p.pos[2]-Math.cos(y)*.6];}
function breadTick(dt,all){const b=event.bread;
  if(b.holder){const p=all.find(q=>q.id===b.holder&&q.phase==='god');
    if(p){b.pos=holdPoint(p,b.hand);return;}b.holder=null;}
  const over=Math.abs(b.pos[0]-G)<HOLE&&Math.abs(b.pos[2])<HOLE;
  b.v[1]-=12*dt;for(let k=0;k<3;k++)b.pos[k]+=b.v[k]*dt;
  for(const[k,c]of[[0,G],[2,0]])b.pos[k]=Math.max(c-16,Math.min(c+16,b.pos[k]));
  if(!over&&b.pos[1]<.09){b.pos[1]=.09;b.v=[0,0,0];}}
function grab(from,reach,hand){if(me.phase!=='god'||!bread||bread.holder||Math.hypot(...bread.pos.map((v,k)=>v-from[k]))>reach)return false;
  emit({k:'grab',id:me.id,hand});sting(300,.1,.08,'triangle');return true;}
function throwBread(v){if(bread&&bread.holder===me.id)emit({k:'throw',id:me.id,v});}
const inRoom=p=>p[0]>ROOM.x0&&p[0]<ROOM.x1&&p[2]>ROOM.z0&&p[2]<ROOM.z1&&p[1]>ROOM.y-.6&&p[1]<ROOM.y+C;
const players=()=>[{id:me.id,pos:me.pos,phase:me.phase},...others.values(),...(bot?[bot]:[])];
function hostTick(dt){
  if(!host)return;const all=players().map(p=>p.id===me.id?{...p,yaw:me.headYaw,h:me.h,hands:me.hands}:p);
  if(!event){const inside=all.filter(p=>p.phase==='lobby'&&inRoom(p.pos));
    const busy=all.some(p=>p.phase!=='lobby');
    // two or more light it at once, one person alone has to wait
    if(!fire){charge=inside.length&&!busy?charge+dt/(inside.length>=2?.5:SOLO_SECONDS):0;if(charge>=1){fire=true;charge=0;sting(80,2,.2);}}
    if(fire&&inside.some(p=>dist(p.pos,FIRE)<.65)){const ids=inside.map(p=>p.id),a=Math.random()*6.283,d=9+Math.random()*5;
      event={ids,time:50,bread:{pos:[G+Math.sin(a)*d,.09,Math.cos(a)*d],v:[0,0,0],holder:null,hand:0}};fire=false;
      if(bot&&ids.includes('bot')){bot.phase='god';bot.pos=[G+2,0,6];bot.v=[0,0];bot.vy=0;}emit({k:'start',ids});}
  }else{event.time-=dt;breadTick(dt,all);
    const victim=all.find(p=>event.ids.includes(p.id)&&p.pos[1]<-3&&Math.abs(p.pos[0]-G)<HOLE+.5);
    const fed=event.bread.pos[1]<-3;
    const left=event.ids.filter(id=>all.some(p=>p.id===id));
    if(victim||fed||event.time<=0||!left.length){emit({k:'end',ids:event.ids,victim:victim?victim.id:null,fed});
      if(bot&&bot.phase==='god'){bot.phase='lobby';bot.pos=[1,0,0];}event=null;}}
  worldT-=dt;if(worldT<0){worldT=.05;emit({k:'world',fire,charge,bread:event&&{pos:[...event.bread.pos],holder:event.bread.holder}});}
}
function enterGod(ids){const i=ids.indexOf(me.id),a=i/ids.length*6.283;const x=G+Math.sin(a)*7,z=Math.cos(a)*7;
  go('god',x,0,z,Math.atan2(x-G,z));sting(55,3,.3);}
function finish(victim,fed){bread=null;
  if(victim===me.id){go('lobby',...SPAWN);me.note='you were given to god';me.noteT=6;return;}
  if(victim||fed){go('mazeIn',MX,0,0,Math.PI);trap=false;chaser=null;sting(220,1.5);}
  else{me.ring={at:[...me.pos],t:0};me.phase='starving';me.t=0;sting(48,4,.35);}
}
let trap=false,chaser=null,godDist=0,wasDark=false;
const darkNow=t=>Math.sin(t*5.3)+Math.sin(t*13.1)<-.2;
// the watcher: shows up at the edge of your view; catch it with your eyes once and it never returns
const figure={pos:null,wait:12,life:0,gone:false};
const inTunnel=(x,y,z)=>open.has(Math.round(x/C)+','+Math.floor(y/C)+','+Math.round(z/C));
function clearLine(a,b){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.15);
  for(let i=1;i<=n;i++)if(!inTunnel(...a.map((v,k)=>v+(b[k]-v)*i/n)))return false;return true;}
// horizontal angle between where you face and a point
function offView(p){const x=p[0]-me.head[0],z=p[2]-me.head[2],f=Math.hypot(me.dir[0],me.dir[2])||1,l=Math.hypot(x,z)||1;
  return Math.acos(Math.max(-1,Math.min(1,(x*me.dir[0]+z*me.dir[2])/(f*l))));}
function lookedAt(p){return[1.2,1.85].some(h=>{const q=[p[0],p[1]+h,p[2]],d=q.map((v,k)=>v-me.head[k]),l=Math.hypot(...d);
  return(d[0]*me.dir[0]+d[1]*me.dir[1]+d[2]*me.dir[2])/l>.9&&clearLine(me.head,q);});}
function findSpot(){const cells=[...open];
  for(let n=0;n<400;n++){const[i,j,k]=cells[Math.random()*cells.length|0].split(',').map(Number);
    if(open.has(i+','+(j-1)+','+k))continue; // needs a floor, not mid-shaft
    const p=[i*C+(Math.random()-.5)*1.7,j*C,k*C+(Math.random()-.5)*1.7],a=offView(p),d=Math.hypot(p[0]-me.head[0],p[2]-me.head[2]);
    if(a>.6&&a<.85&&d>1.3&&d<9&&clearLine(me.head,[p[0],p[1]+1.7,p[2]]))return p;}
  return null;}
function figureTick(dt){
  if(figure.gone||me.phase!=='lobby'){figure.pos=null;return;}
  if(figure.pos){figure.life-=dt;
    if(lookedAt(figure.pos)){figure.pos=null;figure.gone=true;sting(70,.5,.1);}
    else if(figure.life<0){figure.pos=null;figure.wait=15+Math.random()*25;}}
  else{figure.wait-=dt;if(figure.wait<0){figure.pos=findSpot();if(figure.pos)figure.life=7;else figure.wait=.5;}}}
function story(dt){me.t+=dt;figureTick(dt);
  if(me.phase==='starving'&&me.t>5){go('stuck',...cell(0),Math.PI);godDist=6.6;wasDark=false;
    // face down the first open corridor
    const n=nbs(0).find(v=>links.has(key(0,v)));me.stuckDir=n===1?[1,0]:[0,1];me.yaw=n===1?-Math.PI/2:Math.PI;}
  else if(me.phase==='stuck'){const d=darkNow(me.t);if(d&&!wasDark){godDist=Math.max(.9,godDist-.45);sting(60+Math.random()*500,.6,.16);}wasDark=d;
    if(me.t>15){go('lobby',...SPAWN);me.note='';sting(400,2,.06,'sine');}}
  else if(me.phase==='mazeIn'&&dist(me.pos,DOOR)<1.1){me.phase='mazeOut';me.t=0;trap=true;chaser=[DOOR[0],0,DOOR[2]+.6];sting(130,2,.3);}
  else if(me.phase==='mazeOut'){
    let target=me.pos;const a=cellAt(chaser),b=cellAt(me.pos);
    if(a!==b){const prev={[b]:b},q=[b];while(q.length){const c=q.shift();for(const n of nbs(c))if(links.has(key(c,n))&&!(n in prev)){prev[n]=c;q.push(n);}}
      const nx=prev[a],c=cell(a),along=Math.abs((cell(nx)[0]-c[0])?chaser[2]-c[2]:chaser[0]-c[0]);target=along>.15?c:cell(nx);}
    const d=dist(chaser,target);if(d>.01&&dist(chaser,me.pos)>1.1&&me.t>1.5){const s=Math.min(d,1.7*dt);chaser[0]+=(target[0]-chaser[0])/d*s;chaser[2]+=(target[2]-chaser[2])/d*s;}
    if(Math.random()<dt*.8)sting(70+Math.random()*90,.5,.07);
    if(me.t>2&&dist(me.pos,cell(0))<1){me.phase='passed';me.t=0;chaser=null;sting(523,3,.12,'sine');sting(784,3,.08,'sine');}}
  else if(me.phase==='passed'&&me.t>4)go('heaven',H,HY+.05,2);
  else if(me.phase==='heaven'&&me.pos[1]<HY-12){go('lobby',...SPAWN);me.black=true;try{localStorage.setItem('gih_black','1');}catch(e){}
    me.note='COSMETIC CLAIMED: black face';me.noteT=6;}
  if(me.phase==='god'&&me.pos[1]<-9){me.pos[1]=-9;me.vel=[0,0,0];} // wait for the host's verdict
  if(me.phase==='lobby'&&me.pos[1]<-20)go('lobby',...SPAWN);
}

/* ---------- input ---------- */
const EYE=.8,ARM=1.5;let baseY=0;
const keys={};let grip=[null,null],xr=null,refSpace,prevBtn={},punchCool=0;
function toggleLight(){me.light=!me.light;sting(900,.05,.05,'square');}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.code]=true;if(e.repeat)return;
  if(e.code==='KeyB')toggleLight();if(e.code==='KeyT')toggleBot();
  if(e.code==='KeyE'){if(bread&&bread.holder===me.id)throwBread([me.dir[0]*7,me.dir[1]*7+2,me.dir[2]*7]);else grab(me.head,2,0);}if(e.code==='Space')e.preventDefault();});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('mousemove',e=>{if(document.pointerLockElement!==canvas||me.phase==='stuck')return;me.yaw-=e.movementX*.0025;me.pitch=Math.max(-1.5,Math.min(1.5,me.pitch-e.movementY*.0025));});
canvas.addEventListener('click',()=>{if(document.pointerLockElement!==canvas){canvas.requestPointerLock?.();return;}punch(me.head,me.dir);});
function punch(from,dir){if(me.phase!=='god'||punchCool>0)return false;
  for(const p of players()){if(p.id===me.id||p.phase!=='god')continue;
    const d=[p.pos[0]-from[0],p.pos[1]+.7-from[1],p.pos[2]-from[2]],r=Math.hypot(...d),l=Math.hypot(dir[0],dir[2])||1;
    if(r<1.6&&(d[0]*dir[0]+d[2]*dir[2])/l>0){punchCool=.5;const v=[dir[0]/l*9,0,dir[2]/l*9];
      if(p.id==='bot'){bot.v=[v[0],v[2]];sting(90,.2,.3,'square');}else emit({k:'punch',to:p.id,v});return true;}}
  sting(200,.1,.05);punchCool=.3;return false;}
function walk(mx,mz,yaw,speed,dt){const l=Math.max(1,Math.hypot(mx,mz)),s=Math.sin(yaw),c=Math.cos(yaw);
  const tx=(mx*c+mz*s)/l*speed,tz=(-mx*s+mz*c)/l*speed,k=Math.min(1,(me.ground?12:2)*dt);
  me.vel[0]+=(tx-me.vel[0])*k;me.vel[2]+=(tz-me.vel[2])*k;}

/* ---------- frame ---------- */
let last=0,time=0,sendT=0;
function step(dt){time+=dt;punchCool-=dt;me.noteT-=dt;
  for(const[id,o]of others)if(performance.now()-o.seen>4000)others.delete(id);
  if(!xr){const stuck=me.phase==='stuck';
    const low=keys.KeyC||overlaps(me.pos[0],me.pos[1]+.001,me.pos[2],1.2);me.h=low?.75:1.2;
    if(!stuck){walk((keys.KeyD?1:0)-(keys.KeyA?1:0),(keys.KeyS?1:0)-(keys.KeyW?1:0),me.yaw,keys.ShiftLeft?5:3.5,dt);
      const wall=[[.15,0],[-.15,0],[0,.15],[0,-.15]].some(([x,z])=>overlaps(me.pos[0]+x,me.pos[1]+.05,me.pos[2]+z,.9));
      if(keys.Space&&(me.ground||wall))me.vel[1]=wall?3:5.2;physics(dt);}
    me.head=[me.pos[0],me.pos[1]+me.h,me.pos[2]];me.headYaw=me.yaw;const c=Math.cos(me.pitch);
    me.dir=[-Math.sin(me.yaw)*c,Math.sin(me.pitch),-Math.cos(me.yaw)*c];}
  updateBot(dt);hostTick(dt);story(dt);
  sendT-=dt;if(sendT<0){sendT=.07;send({k:'p',id:me.id,pos:[...me.pos],yaw:me.headYaw,h:me.h,black:me.black,light:me.light,phase:me.phase,
    hands:me.hands.map(h=>h&&h.p)});}
  if(droneGain)droneGain.gain.value=me.phase==='heaven'?0:me.phase==='god'?.06+.14*(1-godLeft()/50):.05;
}
let godStart=0;const godLeft=()=>me.phase==='god'?Math.max(0,50-me.t):50;
function ape(p,yaw,h,black,hands){const fur=[.11,.09,.08],s=Math.sin(yaw),c=Math.cos(yaw);
  const at=(x,y,z)=>[p[0]+x*c+z*s,p[1]+y,p[2]-x*s+z*c];const part=(x,y,z,w,hh,d,col)=>draw(...at(x,y,z),w,hh,d,col,yaw);
  part(0,h-.55,0,.6,.6,.38,fur);part(0,h-.05,0,.42,.4,.38,fur);
  part(0,h-.08,-.2,.3,.28,.04,black?[.008,.008,.008]:[.45,.43,.42]);
  for(const e of[-.07,.07])part(e,h-.02,-.23,.05,.05,.02,[.85,.8,.7]);
  [-1,1].forEach((k,i)=>{part(k*.18,.18,0,.2,.36,.25,fur);const w=hands&&hands[i]||at(k*.45,h-.85,-.1);
    draw(...w,.17,.17,.2,fur,yaw);const sh=at(k*.36,h-.3,0);for(let t=.25;t<1;t+=.25)draw(...sh.map((v,j)=>v+(w[j]-v)*t),.13,.13,.13,fur,yaw);});}
// black hallucination: flickering silhouette that always faces you
function shade(p,size=1){const yaw=Math.atan2(p[0]-me.head[0],p[2]-me.head[2]),j=()=>(Math.random()-.5)*.04*size,k=[0,0,0];
  const s=Math.sin(yaw),c=Math.cos(yaw);const part=(x,y,w,h,z=0,col=k,glow=0)=>draw(p[0]+(x*c+z*s)*size+j(),p[1]+y*size+j(),p[2]+(-x*s+z*c)*size+j(),w*size,h*size,.14*size,col,yaw,glow);
  part(0,1.15,.5,1);part(0,1.9,.34,.42);part(-.38,1.05,.11,1.25);part(.38,1.05,.11,1.25);part(-.14,.35,.14,.7);part(.14,.35,.14,.7);
  for(const e of[-.07,.07])part(e,1.93,.045,.03,-.09,[.9,.9,.9],1);}
function env(){const e={lights:[],amb:[.2,.2,.25],fog:[.008,.008,.012],red:0,dens:.035,flash:me.light?1:0};
  const lamp=(x,y,z,r,g,b)=>e.lights.push([[x,y,z],[r,g,b]]);
  if(me.phase==='lobby'){const f=Math.sin(time*31)*Math.sin(time*7.3)>.8?.4:1,k=.8+.2*Math.sin(time*17);
    const near=[...LAMPS].sort((p,q)=>Math.hypot(p[0]-me.head[0],p[1]-me.head[1],p[2]-me.head[2])-Math.hypot(q[0]-me.head[0],q[1]-me.head[1],q[2]-me.head[2]));
    near.slice(0,3).forEach((l,i)=>lamp(l[0],l[1],l[2],...l.slice(3).map(v=>v*(i?1:f))));
    const m=fire?3:.8;lamp(FIRE[0],FIRE[1]+1,FIRE[2],m*k,m*.35*k,m*.1*k);}
  else if(me.phase==='god'||me.phase==='starving'){const r=me.phase==='god'?Math.min(1,me.t/50):1;
    e.amb=[.12+.35*r,.1,.11];e.fog=[.1*r,0,0];e.red=r*.75;e.dens=.03;lamp(G,-4,0,3,.1,.05);lamp(G,7,0,2+6*r,.6,.6);}
  else if(me.phase==='stuck'){const on=darkNow(me.t)?0:1;e.amb=[.02+.2*on,.02+.17*on,.02+.17*on];e.flash*=on;e.dens=.08;}
  else if(me.phase==='heaven'){e.amb=[.95,.92,.85];e.fog=[.75,.85,1];e.dens=.018;}
  else{e.amb=trap?[.13,.05,.05]:[.16,.15,.13];e.dens=.09;lamp(EXIT[0],2.2,EXIT[2],trap?1.5:.5,trap?.1:1.2,trap?.1:.6);}
  while(e.lights.length<4)lamp(0,-99,0,0,0,0);return e;}
function hudText(){
  let big='',small=me.noteT>0?me.note:'',bc='#fff';const blink=Math.sin(time*9)>-.3,ph=me.phase;
  if(ph==='god'){const n=Math.ceil(godLeft());big=blink?'GOD IS HUNGRY.':'';bc='#f22';small=`feed god: ${n}`;}
  if(ph==='starving'){big=blink?'GOD IS STARVING.\nWHAT HAVE YOU DONE.':'';bc='#f22';}
  if(ph==='stuck')small='god paralyzed you.';
  if(ph==='mazeOut'&&me.t<3.5)small='the exit was a trap. go back.';
  if(ph==='passed'){big='CONGRATULATIONS.\nYOU PASSED.';bc='#ffe9a0';}
  if(ph==='heaven'&&me.t<8)small='jump down to claim your reward';
  return{corner:'B for flashlight',big,small,bc};}
function render(view,proj,eye){const e=env();
  gl.clearColor(...e.fog,1);gl.enable(gl.DEPTH_TEST);gl.useProgram(world);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
  const ap=gl.getAttribLocation(world,'p'),an=gl.getAttribLocation(world,'n');gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(an);
  gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,24,12);
  const u=(n,v)=>gl.uniform3fv(U(world,n),v);
  gl.uniformMatrix4fv(U(world,'vp'),false,mul(proj,view));u('eye',eye);u('fpos',me.head);u('fdir',me.dir);u('fog',e.fog);u('amb',e.amb);
  gl.uniform1f(U(world,'flash'),e.flash);gl.uniform1f(U(world,'red'),e.red);gl.uniform1f(U(world,'dens'),e.dens);
  gl.uniform3fv(U(world,'lp[0]'),e.lights.flatMap(l=>l[0]));gl.uniform3fv(U(world,'lc[0]'),e.lights.flatMap(l=>l[1]));
  const ph=me.phase,area=ph==='lobby'?'lobby':ph==='god'||ph==='starving'?'god':ph==='heaven'?'heaven':'maze';
  for(const b of scenery[area])draw(b.x,b.y,b.z,b.w,b.h,b.d,b.c,0,b.glow);
  const where=p=>p==='lobby'?'lobby':p==='god'||p==='starving'?'god':p==='heaven'?'heaven':'maze';
  for(const p of[...others.values(),...(bot?[bot]:[])])if(where(p.phase)===area)ape(p.pos,p.yaw,p.h||1.2,p.black,p.hands);
  me.hands.forEach(h=>h&&draw(...h.p,.13,.13,.16,[.11,.09,.08],me.headYaw));
  if(area==='lobby'){if(!fire&&charge>0)for(let i=0;i<Math.ceil(charge*14);i++){const k=(time*.7+i*.173)%1;
      draw(FIRE[0]+Math.sin(i*7)*.3,FIRE[1]+k*(.3+charge),FIRE[2]+Math.cos(i*5)*.3,.06,.06,.06,[1,.4,.05],i,1);}
    if(fire)for(let i=0;i<24;i++){const k=(time*1.5+i*.137)%1;draw(FIRE[0]+Math.sin(i*7+time*3)*.4*(1-k),FIRE[1]+k*1.6,FIRE[2]+Math.cos(i*5+time*4)*.4*(1-k),.3*(1-k),.3*(1-k),.3*(1-k),[1,.55*(1-k),.05],i,1);}
    if(figure.pos)shade(figure.pos,.95);}
  if(area==='god')shade([G,-6,0],2.6);
  if(ph==='god'&&bread){const[x,y,z]=bread.pos;draw(x,y,z,.36,.16,.18,[.62,.38,.13],0,.12);draw(x,y+.08,z,.28,.07,.15,[.75,.52,.22],0,.12);}
  if(ph==='starving')for(let i=0;i<14;i++){const a=i/14*6.283,c=me.ring.at;shade([c[0]+Math.sin(a)*(3+i%2),c[1],c[2]+Math.cos(a)*(3+i%2)]);}
  if(ph==='stuck'&&me.t<13){const c=cell(0);shade([c[0]+me.stuckDir[0]*godDist,0,c[2]+me.stuckDir[1]*godDist],1.35);}
  if(chaser)shade(chaser,1.2);}
function renderHud(view,proj){const t=hudText();
  setText(P.corner,t.corner,'#ddd',64);setText(P.big,t.big,t.bc,96);setText(P.small,t.small||'','#eee',48);
  gl.useProgram(hud);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  const a=gl.getAttribLocation(hud,'p');gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,24,0);
  // the cube's front face doubles as a flat quad
  const quad=(p,x,y,w)=>{gl.bindTexture(gl.TEXTURE_2D,p.t);let m;
    if(xr){m=mul(proj,new Float32Array([w,0,0,0,0,w/4,0,0,0,0,1,0,x,y,-1.5,1]));}
    else{const asp=canvas.width/canvas.height,W=Math.min(2,w*1.1*(asp<1?1.7:1));const sx=p===P.corner?-1+W/2:0,sy=p===P.corner?-.9:y*1.5;
      m=new Float32Array([W,0,0,0,0,W/4*asp,0,0,0,0,1,0,sx,sy,0,1]);}
    gl.uniformMatrix4fv(U(hud,'m'),false,m);gl.drawArrays(gl.TRIANGLES,24,6);};
  quad(P.corner,-.4,-.45,.6);quad(P.big,0,.2,1.5);quad(P.small,0,-.22,1.1);
  gl.disable(gl.BLEND);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);}
function flatFrame(ms){if(xr)return;const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;step(dt);
  const w=canvas.clientWidth,h=canvas.clientHeight;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const view=mul(rotX(-me.pitch),mul(rotY(-me.yaw),trans(-me.head[0],-me.head[1],-me.head[2]))),proj=persp(1.25,w/h,.05,120);
  render(view,proj,me.head);renderHud(view,proj);requestAnimationFrame(flatFrame);}

/* ---------- VR ---------- */
function xrFrame(ms,frame){if(!xr)return;xr.requestAnimationFrame(xrFrame);const dt=Math.min(.05,(ms-last)/1000||.014);last=ms;
  const pose=frame.getViewerPose(refSpace);if(!pose)return;
  const q=pose.transform.orientation,hp=pose.transform.position,fwd=o=>[-2*(o.x*o.z+o.w*o.y),-2*(o.y*o.z-o.w*o.x),-(1-2*(o.x*o.x+o.y*o.y))];
  const s=Math.sin(me.yaw),c=Math.cos(me.yaw),turn=v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];
  if(!baseY&&hp.y>.3)baseY=hp.y;
  const eye=EYE+Math.max(-.4,Math.min(.3,hp.y-(baseY||hp.y)));
  const toWorld=p=>{const r=turn([p.x-hp.x,p.y-hp.y,p.z-hp.z]);return[me.pos[0]+r[0]*ARM,me.pos[1]+eye+r[1]*ARM,me.pos[2]+r[2]*ARM];};
  const solidAt=w=>me.phase==='lobby'?[[0,0,0],[.07,0,0],[-.07,0,0],[0,-.07,0],[0,.07,0],[0,0,.07],[0,0,-.07]].some(o=>!inTunnel(w[0]+o[0],w[1]+o[1],w[2]+o[2]))
    :solids.some(b=>Math.abs(w[0]-b.x)<b.w/2+.07&&Math.abs(w[1]-b.y)<b.h/2+.07&&Math.abs(w[2]-b.z)<b.d/2+.07);
  me.h=eye+.1;me.dir=turn(fwd(q));me.headYaw=Math.atan2(-me.dir[0],-me.dir[2]);
  const stuck=me.phase==='stuck';let push=[0,0,0],n=0;
  for(const src of xr.inputSources){if(!src.gripSpace||src.handedness==='none')continue;const i=src.handedness==='left'?0:1;
    const g=frame.getPose(src.gripSpace,refSpace);if(!g)continue;const w=toWorld(g.transform.position),prev=me.hands[i];
    const rel=[w[0]-me.pos[0],w[1]-me.pos[1],w[2]-me.pos[2]];
    const touch=solidAt(w);
    // a touching hand stays where it landed and the body moves around it
    if(!touch||stuck)grip[i]=null;
    else{if(!grip[i]||Math.hypot(...w.map((v,k)=>grip[i][k]-v))>.9)grip[i]=[...w];
      push=push.map((v,k)=>v+grip[i][k]-w[k]);n++;}
    const v=prev?rel.map((x,k)=>(x-prev.rel[k])/dt):[0,0,0],sq=!!src.gamepad?.buttons[1]?.pressed;
    if(sq&&!prevBtn['sq'+i]&&grab(w,.45,i))prevBtn.held=i;
    if(!sq&&prevBtn['sq'+i]&&prevBtn.held===i)throwBread(v.map((x,k)=>x+me.vel[k]));
    prevBtn['sq'+i]=sq;
    if(!touch&&!sq&&Math.hypot(...v)>1.8)punch(w,v);
    me.hands[i]={p:grip[i]||w,rel};
    const gp=src.gamepad;if(!gp)continue;const down=j=>{const k=i+'_'+j,d=!!gp.buttons[j]?.pressed,hit=d&&!prevBtn[k];prevBtn[k]=d;return hit;};
    const ax=gp.axes[2]||0,ay=gp.axes[3]||0;
    if(i===1){if(down(5))toggleLight();const d=Math.abs(ax)>.7;if(d&&!prevBtn.snap&&!stuck)me.yaw-=Math.sign(ax)*Math.PI/6;prevBtn.snap=d;}}
  if(!stuck){if(n){for(let k=0;k<3;k++)me.vel[k]=Math.max(-6,Math.min(6,push[k]/n/dt));}
    else if(me.ground){me.vel[0]*=1-6*dt;me.vel[2]*=1-6*dt;}
    physics(dt);}
  me.head=[me.pos[0],me.pos[1]+eye,me.pos[2]];step(dt);
  const layer=xr.renderState.baseLayer;gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const rig=mul(trans(hp.x,hp.y,hp.z),mul(rotY(-me.yaw),trans(-me.head[0],-me.head[1],-me.head[2])));
  for(const v of pose.views){const p=layer.getViewport(v);gl.viewport(p.x,p.y,p.width,p.height);gl.clear(gl.DEPTH_BUFFER_BIT);
    const view=mul(v.transform.inverse.matrix,rig);render(view,v.projectionMatrix,me.head);renderHud(view,v.projectionMatrix);}}
async function enterVR(){bot=null;initAudio();if(room==='')join();
  const s=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor']});await gl.makeXRCompatible();
  baseY=0;s.updateRenderState({depthNear:.08,depthFar:120,baseLayer:new XRWebGLLayer(s,gl)});refSpace=await s.requestReferenceSpace('local-floor');xr=s;$('menu').hidden=true;$('menu').style.display='none';
  s.onend=()=>{xr=null;me.hands=[null,null];$('menu').style.display='';requestAnimationFrame(flatFrame);};s.requestAnimationFrame(xrFrame);}
let joined=false;
function join(){const c=$('room').value.trim().toLowerCase().replace(/[^a-z0-9]/g,'');if(c&&!joined){joined=true;online(c);}}
$('play').onclick=()=>{initAudio();join();$('menu').style.display='none';canvas.requestPointerLock?.();};
$('vr').onclick=()=>enterVR().catch(e=>$('net').textContent='VR failed to start: '+e.message);navigator.xr?.isSessionSupported('immersive-vr').then(ok=>$('vr').hidden=!ok);
window.__game={me,go,toggleBot,punch,get bot(){return bot},get fire(){return fire},get event(){return event},figure,offView,get bread(){return bread},get charge(){return charge},grab,throwBread,FIRE,open,C,cell,DOOR,get chaser(){return chaser}};
requestAnimationFrame(flatFrame);
