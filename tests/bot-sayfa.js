// Sayfa içinde çalışan bot: gerçek tuş girdileriyle oynar.
window.bot=(day,ups,ders,log0)=>{const g=SK.game,P=g.P,K=g.key,dt=1/30,maxT=400;if(!log0){Object.assign(g.save,{day,bag:0,shoe:0,stam:0,pass:0,money:0},ups);g.startDay();}
const log=log0||{day,steals:0,banks:0,strikes:0,earned:0,chases:0,stuck:0,sinif:0};let path=null,pi=0,rt=0,mode='go',sp=null,wasCh=0,lastP=[0,0,0],still=0,hold=0;
const ang=(a,b)=>{let d=(a-b)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
const walk=(x,y,z,run)=>{rt-=dt;if(!path||rt<=0){path=SK.path(P.x,P.y,P.z,x,y,z);pi=1;rt=.5}if(!path)return true;let q=path[pi];while(q&&Math.hypot(q.x-P.x,q.z-P.z)<.3)q=path[++pi];if(!q)return true;P.yaw=Math.atan2(-(q.x-P.x),-(q.z-P.z));K.KeyW=true;K.ShiftLeft=run;return false};
let cap=[4,6,8,10][g.save.bag],q=[120,220,330,450,800][day];
for(let i=0;i<maxT/dt&&(g.st==='play'||g.st==='fade');i++){if(g.st==='fade'){window._log=log;return 'fade'}
 K.KeyW=K.KeyE=K.KeyC=K.ShiftLeft=false;const G=g.guards(),ch=G.some(a=>a.st==='chase'),danger=G.some(a=>g.sees(a)>0);if(ch&&!wasCh)log.chases++;wasCh=ch;
 const full=g.bag.length>=cap||(g.bag.length&&(ch||g.DAYLEN-g.time<35));
 if(ders&&g.les&&!g.bag.length&&mode!=='exit'&&!ch||P.seat&&g.les){const d=G.find(a=>a.kind==='d');sp=null;if(!P.seat){if(walk(1.14,8,-6.95,true)||g.target&&g.target.k==='seat'){K.KeyW=false;P.yaw=Math.PI/2;P.pitch=-.6;K.KeyE=true}}else{if(g.les.cur)g.answer(g.les.cur.opts.indexOf(Math.random()<.8?g.les.cur.ok:g.les.cur.opts[0]));const s=g.spots.find(s=>s.item&&s.f===2&&s.zone&&Math.hypot(s.x-.42,s.z+6.95)<2.3);if(s&&d.at&&d.ph==='yaz'&&d.pt>1.3&&g.bag.length<cap){P.yaw=Math.atan2(-(s.x-.42),-(s.z+6.95));P.pitch=Math.atan2(s.y-9.17,Math.hypot(s.x-.42,s.z+6.95));if(g.target&&g.target.k==='item')K.KeyE=true}if(g.bag.length>=cap)g.stand()}}
 else if(full||mode==='bank'){mode='bank';sp=null;if(walk(-10.6,0,5.5,ch||P.y<6)){P.yaw=Math.PI/2;P.pitch=0;K.KeyE=true}if(!g.bag.length){mode='go';path=null;log.banks++;if(g.earned>=q)mode='exit'}}
 else if(mode==='exit'){if(walk(0,0,28.6,true)){P.yaw=Math.PI;K.KeyE=true}}
 else{K.gold=Math.hypot(G[0].x-P.x,G[0].z-P.z)>0&&g.save.day===4;if(!sp||!sp.item){const c=g.spots.filter(s=>s.item&&!s.zone&&(s.z<8||(s.item==='altin'&&K.gold)));c.sort((a,b)=>SK.items[b.item].val-SK.items[a.item].val);sp=c[Math.floor(Math.random()*Math.min(5,c.length))];path=null}
  const back=sp.z>9,tz=back?9.3:sp.z>7?6.7:sp.z,tx=back?Math.min(Math.max(sp.x,-6),6):Math.abs(sp.x)>9.5?sp.x-Math.sign(sp.x)*.9:sp.x;
  const near=Math.hypot(P.x-tx,P.z-tz)<1&&P.y>7;const inK=P.y>7&&P.z>2.7;K.KeyC=inK&&(near||g.bag.length>0);
  if(walk(tx,8,tz,!inK&&P.y<7)||near&&g.target&&g.target.k==='item'){K.KeyW=false;const c=g.cam.position,d=Math.hypot(sp.x-c.x,sp.z-c.z);P.yaw=Math.atan2(-(sp.x-c.x),-(sp.z-c.z));P.pitch=Math.atan2(sp.y+.06-c.y,d);const n=g.bag.length;K.KeyE=!danger;log._n=n}
  if(!inK&&danger&&g.bag.length&&0)K.KeyW=false}
 const b0=g.bag.length;g.tick(dt);if(g.bag.length>b0){log.steals++;if(g.les)log.sinif++;sp=null;hold=0}
 if(K.KeyW){if(Math.hypot(P.x-lastP[0],P.z-lastP[2])<.01){still+=dt;if(still>1.5){log.stuck++;log.at=[P.x,P.y,P.z].map(v=>+v.toFixed(2));still=0;path=null;sp=null}}else still=0}lastP=[P.x,P.y,P.z];
}log.earned=g.earned;log.strikes=g.strikes;log.t=Math.round(g.time);log.st=g.st;return log};
window.botRun=async(d,u,ders)=>{let r=bot(d,u,ders);for(let n=0;r==='fade'&&n<4;n++){await new Promise(f=>setTimeout(f,1000));if(SK.game.st!=='play')break;r=bot(d,u,ders,window._log)}return {...window._log,...(r==='fade'?{}:r),st:SK.game.st,day2:SK.game.save.day,strikes:SK.game.strikes,earned:SK.game.earned,t:Math.round(SK.game.time)}};
