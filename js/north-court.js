// Photographs 1–4. The frontages follow the existing bend. Depth is bounded by
// the library and the pitch. Local +Z points out to the street.
import * as T from 'three';
import {batches,map,face,attach,badge,gradient,plank,letter,pi} from './court-craft.js';
const silver=0xbfc9c8,iron=0x414c53,blue=0x366073,mint=0x8ac0b9;
function swept(g,w,d,z,section,m,segments=80){
  const geo=new T.PlaneGeometry(w,d,segments,1),p=geo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i);
    p.setXYZ(i,x,section(x),z-p.getY(i));
  }
  geo.computeVertexNormals();attach(g,geo,m,0,0,0);
}
function fascia(g,x,y,z,w,h,tex){
  const o=face(g,x,y,z,w,h,tex,0,true);
  o.material.side=T.FrontSide;
  return o;
}
export function northCourt(scene,{addCol,addWalk,reg,lbl,logo,apron}){
  const g=new T.Group();g.name='Nhà xe 1';g.position.set(10.18,0,-70.35);
  g.rotation.y=-1.038;scene.add(g);
  const {box,beam,finish}=batches(g);
  const cyl=new T.MeshStandardMaterial({color:0x5d8b92,side:T.DoubleSide,metalness:.29,roughness:.51});
  const crest=x=>3.52+1.39*(1-x*x/28.09);
  swept(g,10.6,6.27,.04,x=>crest(x)+.014*Math.cos(x*54),cyl,190);
  const sheet=new T.MeshStandardMaterial({color:mint,side:T.DoubleSide,roughness:.49,metalness:.22});
  swept(g,10.92,1.04,3.59,x=>3.43+.021*Math.cos(48*x),sheet,164);
  // Rolled edge shadows and the staggered back posts also read from B5.
  box(0,3.3,4.01,10.92,.088,.155,0,0x3c7476);
  for(let i=0;i<5;i++)box(0,3.193,2.53-1.19*i,10.46,.072,.094,0,0x355661);
  for(const sign of [-1,1]){
    const a=sign*5.138;
    for(let i=0;i<6;i++)box(a,1.906,-2.72+i*.923,.052,3.063,.049,0,iron);
    box(a,1.103,-.02,.056,.081,5.99,0,silver);
    // Red-white tubular rail delineating the apron.
    for(let j=0;j<4;j++)beam([a,.561,3.17+j*.29],[a,.561,3.46+j*.29],.033,j%2?silver:0xbb4740);
    for(let v of [3.17,4.33])beam([a,.177,v],[a,.562,v],.026,silver);
    addCol(g,a,3.75,.043,.58,{lo:0,hi:.62});
  }
  const deck=attach(g,new T.BoxGeometry(10.74,.251,7.27),apron,0,.126,.31,0,false);
  deck.name='Bê tông nhà xe';addWalk(g,0,.31,5.37,3.64,.252);
  for(const s of [-1,1]){
    box(s*5.22,1.94,s<0?1.8:0,.081,3.26,s<0?2.33:5.93,0,blue);
    addCol(g,s*5.22,s<0?1.8:0,.082,s<0?1.2:3.04);
    if(s<0)addCol(g,-5.14,-1.11,.058,1.804,{lo:.98,hi:1.17});
  }
  for(let j=0;j<3;j++){
    const z=2.98-2.94*j;
    box(0,3.368,z,10.64,.127,.105,0,iron);
    for(const x of (j===0?[-5.19,0,5.19]:[-5.19,-2.59,0,2.59,5.19])){
      box(x,1.82,z,.095,3.19,.105,0,silver);
      addCol(g,x,z,.069,.069);
      for(const s of [-1,1])if(x*s<5)beam([x,2.87,z],[x+s*.61,3.325,z],.034,silver);
    }
    for(let k=-8;k<8;k++){
      const x=k*.66,y=crest(x)-.13;
      beam([x,y,z],[x+.66,crest(x+.66)-.13,z],.045,iron);
      beam([x,y,z],[x+(k<0?.66:-.66),3.37,z],.026,silver);
    }
  }
  for(let k=-8;k<=8;k++)box(.64*k,crest(.64*k)-.074,0,.069,.091,6.16,0,iron);
  // Separate exit/entry kiosks and side guards. The visible lanes remain open.
  for(const s of [-1,1]){
    const x=s<0?-2.355:2.308;
    box(x,.946,2.34,.519,1.39,.49,0,0xb6aa90);
    box(x,1.394,2.599,.411,.291,.037,0,0x28383c);
    box(x,1.18,2.643,.381,.057,.11,0,0x75685f);
    addCol(g,x,2.34,.268,.28);
    for(const dx of [-1,1]){
      const a=x+dx*.592;
      beam([a,.412,1.17],[a,.412,3.19],.032,silver);
      for(const z of [1.17,3.19])beam([a,.253,z],[a,.412,z],.031,silver);
      addCol(g,a,2.18,.044,1.04,{hi:.51,lo:0});
    }
    face(g,x,2.971,3.126,2.37,.38,map(640,104,(c,w,h)=>{
      plank(c,0,0,w,h,0,s<0?'#8b343a':'#255b85');
      letter(c,s<0?'↓  LỐI RA  ↓':'↑  LỐI VÀO  ↑',320,52,72,570,'#fff');
    })).material.side=T.FrontSide;
  }
  // The third reader sits on the entry side. Keep the lane next to the central post free.
  for(let u of [-2.355,2.308,3.64]){
    if(u>3){
      box(u,.946,2.34,.473,1.39,.48,0,0xb8ae90);
      addCol(g,u,2.34,.24,.28);
    }
    box(u,1.584,2.355,.497,.285,.531,0,0x574c43);
    box(u,1.586,2.63,.414,.194,.021,0,0x253840);
    box(u,1.561,2.644,.31,.117,.012,0,0xb3b2a3);
    for(let k=0;k<4;k++)box(u-.02,1.594-.021*k,2.656,.214,.012,.011,0,0x514841);
    box(u,.815,2.593,.25,.27,.05,0,0x8d8066);
    box(u,.862,2.626,.15,.023,.025,0,0x242523);
    box(u,1.386,2.657,.32,.119,.028,0,0x202c31);
    box(u+.162,1.416,2.68,.044,.043,.023,0,0x319960);
  }
  for(let u of [2.04,4.83]){
   box(u,.61,1.58,.296,.078,.255,0,0xad9a78);
   for(let k of [-1,1])for(let v of [-1,1])box(u+.118*k,.435,1.58+v*.095,.04,.32,.044,0,0x918164);
   addCol(g,u,1.58,.15,.141,{hi:.68})
  }
  for(let s of [-1,1]){
    const u=s*5.12;
    for(let k=0;k<14;k++)beam([u,.538,4.33+.37*k],[u,.538,4.70+.37*k],.024,k%3?silver:0xb03539);
    for(let k=0;k<5;k++)for(let j of [-1,1])beam([u,.526,4.33+k*1.295],[u+.21*j,.139,4.33+k*1.295],.017,silver);
    addCol(g,u,6.923,.065,2.589,{lo:0,hi:.55})
  }
  // Cast-in-place approach. The narrow kerb of the old street stays underneath.
  const drive=new T.MeshStandardMaterial({name:'Bản sân trước',roughness:.86,color:0xa19a91});
  drive.map=apron.userData.nxConcrete;drive.normalMap=apron.userData.nxNormal;
  drive.normalScale.set(.31,.31);drive.color.set(0xc8c3bd);
  function path(x,z,w,d,y){
   const dgeo=new T.BoxGeometry(w,.104,d);
   const m=attach(g,dgeo,drive,x,y-.052,z,0,false);
   m.name='Nền xi măng trạm';
   const uv=dgeo.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,.059+(x+(uv.getX(i)-.5)*w+5.12)*.012,.122+(z+(uv.getY(i)-.5)*d+3.3)*.011);
   addWalk(g,x,z,w/2,d/2,y)
  }
  path(0,2.81,10.715,12.26,.258);
  path(6.68,.274,2.63,10.47,.237);
  // A tapered repaired joint visible in front of the card readers.
  let prev=[-5.144,.261,6.804];
  for(let i=1;i<=88;i++){
   const t=i/88,next=[-5.144+10.24*t,.261,6.804+1.48*t+.075*Math.sin(13*t)+.034*Math.sin(113*t)];
   beam(prev,next,.009+.006*t,0x555055);prev=next;
  }
  const tarp=new T.MeshStandardMaterial({color:0x95b7b8,metalness:.23,roughness:.62,side:T.DoubleSide});
  swept(g,3.75,2.7,-.9,x=>3.56-.08*Math.abs(x)+.019*Math.cos(41*x),tarp,116);
  g.children.at(-1).position.x=7.141;
  for(let i=0;i<4;i++)box(7.115,3.359,-2.14+i*.817,3.664,.06,.072,0,iron);
  for(let z of [-2.13,.214]){
    box(8.934,1.745,z,.079,3.423,.075,0,silver);
    beam([8.934,2.83,z],[7.54,3.356,z],.031,iron);
    addCol(g,8.934,z,.053,.053)
  }
  // A low raised reader hood, status LED, top canopy seam and edge tube.
  for(let u of [-2.355,2.308,3.64]){
    box(u,1.773,2.362,.562,.044,.585,0,0x413d38);
    for(let k of [-.174,.174])box(u+k,.89,2.611,.013,1.042,.026,0,0x706856);
    box(u,1.006,2.66,.286,.027,.163,0,0x343b3f)
  }

  for(let i=0;i<6;i++)box(0,3.477-i*.018,3.13+i*.151,10.801,.02,.027,0,0x75ada8);
  // The near face also carries the folded blue end curtain.
  for(let x of [-4.42,4.83]){
    box(x,2.362,2.991,x<0?1.407:.56,1.734,.048,0,0x255673);
    for(let j=0;j<5;j++)box(x+(j-2)*(x<0?.295:.105),2.362,3.022,.02,1.73,.025,0,0x25516b)
    addCol(g,x,3.001,x<0?.711:.292,.047,{lo:1.49,hi:3.23})
  }
  const label=map(384,256,(c,w,h)=>{
    plank(c,0,0,w,h,0,'#eae9e3');letter(c,'NHÀ XE SINH VIÊN',192,74,35,348,'#b43224');
    letter(c,'SỐ 1',192,164,46,342,'#b43224')
  });
  fascia(g,0,1.65,3.062,.36,.24,label);
  for(let i=0;i<=12;i++)box(7.85,.78,4.65-i*.36,.036,1.14,.04,0,0x545c5d);
  box(7.85,1.38,2.49,.079,.083,4.42,0,0x757f80);
  box(7.85,.29,2.49,.071,.071,4.42,0,0x6b7677);
  addCol(g,7.85,2.49,.043,2.213);
  addWalk(g,6.52,1.46,1.2,3.49,.225);
  attach(g,new T.BoxGeometry(2.45,.11,7.02),apron,6.5,.169,1.45,0,false).name='Lối phụ';
  const graphic=map(2048,288,(c,w,h)=>{
    c.beginPath();c.moveTo(0,h);c.quadraticCurveTo(w*.5,-h,w,h);c.closePath();
    c.fillStyle=gradient(c,0,h,'#297ba3','#479dca');c.fill();
    badge(c,logo,1024,51,32);letter(c,'TRƯỜNG ĐẠI HỌC ĐỒNG THÁP',1024,97,22,613,'#f7fafb');
    letter(c,'NHÀ XE SINH VIÊN SỐ 1',1024,188,100,1516,'#144c80');
    letter(c,'NHÀ XE SINH VIÊN SỐ 1',1024,182,100,1516,'#fff');
  });
  const front=fascia(g,0,4.189,3.215,10.64,1.532,graphic);front.material.emissiveIntensity=.39;
  box(0,3.393,4.079,10.92,.079,.087,0,silver);
  finish();
  const r=reg('Nhà để xe 1',g,10.18,-70.35,5,'cong');
  r.entry={x:4.91,z:-65.8};r.entryYaw=g.rotation.y;
  r.d='Mái vòm xanh cuối dãy B. Qua trạm bên phải, rẽ trái theo vạch vàng để vào gian đỗ. Hành lang gạch nằm bên phải.';
  lbl(r.n,r.x,6.3,r.z,.95);
  dining(scene,{addCol,addWalk,reg,lbl,logo});
}

function dining(scene,{addCol,addWalk,reg,lbl,logo}){
  const g=new T.Group();g.name='Căn tin Chị Cương';scene.add(g);
  g.position.set(-.76,0,-57.09);g.rotation.y=-pi+.40675;
  const {batch,box,beam,finish}=batches(g);
  const post=batch(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.78,map:map(128,1024,(c,w,h)=>{
    plank(c,0,0,w,h,0,'#b9937f');
    for(let i=0;i<32;i++)for(let k=-1;k<2;k++)
      plank(c,k*114+(i%2)*57,i*32,111,29,1,['#8f5341','#a0664e','#8c4a39','#854433'][(i*13+k+5)%4]);
  })}));
  const garland=batch(new T.IcosahedronGeometry(1,0));
  const step=2.24,w=step*6;
  for(const [y,h,color] of [[.173,.329,0x726e67],[3.15,.145,0x828481],[5.99,.167,0x697777]])
    box(0,y,-1.31,w,h,2.99,0,color);
  box(0,6.147,-1.29,w+.376,.537,3.623,0,0x699b9c);
  for(let k=0;k<=139;k++)box((k-69.5)*.098,6.154,.535,.029,.504,.036,0,0x80aaa7);
  box(0,3.072,-2.73,w,5.68,.109,0,0x596365);
  addCol(g,0,-2.73,w/2,.061);addWalk(g,0,-1.3,w/2,1.49,.337);
  addCol(g,0,-1.3,w/2,1.5,{npc:true});
  for(let i=0;i<=6;i++){
    const u=step*(i-3);
    post(u,1.71,0,.165,2.873,.225);
    box(u,4.479,0,.13,2.917,.173,0,silver);addCol(g,u,0,.095,.119);
    for(const y of [3.02,5.61])beam([u,y-.244,.08],[u,y,.48],.026,silver);
    if(i===6)break;
    const x=u+step*.5;
    for(const y of [3.034,5.61]){
      box(x,y,.475,step,.042,.065,0,silver);
      for(let k=0;k<10;k++)box(u+(k+.5)*step/10,y-.035,.271,.018,.022,.43,0,silver);
    }
    for(const y of [3.242,.35]){
      if(i===2&&y<2)continue;
      for(const dy of [.113,.991])box(x,y+dy,.061,step,.071,.063,0,iron);
      for(let j=-5;j<=5;j++)box(x+j*.179,y+.529,.06,.035,.896,.041,0,iron);
      if(y<2)addCol(g,x,.06,step/2,.04,{lo:0,hi:1.36});
    }
    if(i!==2&&i<5){
      // Roller awning, alternating lengths, curved nose under the cloth.
      for(let j=-4;j<=4;j++){
        const x1=x+j*.229,h=(j<0&&i%3===0)?1.426:.629,col=j%2?0xf4f2df:0x366ca5;
        box(x1,2.913-h*.5,.163,.229,h,.055,0,col);
        box(x1,2.858-h,.199,.229,.115,.055,0,col,-.61);
        box(x1,2.798-h,.21,.229,.067,.095,0,col);
      }
    }
    if(i===5)for(let k=-6;k<=6;k++)box(x+k*.155,1.673,.161,.072,2.64,.129,.18,0x874d3e);
    if(i>=2)for(let j=0;j<12;j++){
      const a=x+(j-5.5)*.17;
      for(let k=0;k<6;k++){
        const l=1-k/8;
        if(i>2)garland(a+.016*Math.sin(j+k),4.29-k*.069*(1+.37*Math.sin(j*13)),.139,.048*l,.076,.05*l,j,k?0x825590:0x779549);
        if(i<5)garland(a+.014*Math.sin(k+j),2.755-k*.063*(1+.39*Math.cos(j*37)),-.034,.053*l,.091,.051,k,0x856197);
        if(k<2&&i!==2)garland(a+.028*k,1.355+.028*Math.sin(j),.122,.062,.056,.038,j,0x7b9947);
        garland(a,5.562-k*.116*(1+.28*Math.sin(j*3)),.33,.044*l,.093,.048*l,k,0x54854c);
      }
    }
    for(const y of [3.026,5.597]){
      box(x,y+.103,.159,step,.029,.035,0,0xe0e0d9);
      for(let j=0;j<4;j++){
       const a=u+step*(j+.5)/4;
       beam([a-.28,y+.103,.159],[a,y-.03,.414],.014,0xe1dfd4);
       beam([a+.28,y+.103,.159],[a,y-.03,.414],.014,0xb2c0c3)
      }
    }
    if(i>1){
     const z=-1.179;
     box(x,5.714,z,.034,.336,.034,0,iron);
     box(x,5.515,z,.234,.086,.227,0,iron);
     for(let j=0;j<3;j++){
      const a=j*2.094;
      box(x+.312*Math.cos(a),5.484,z-.312*Math.sin(a),.525,.027,.106,a,0x425258);
     }
    }
    if(i!==2){
      box(x,.952,-1.381,1.33,.08,.633,0,0xc6c5b9);
      for(const s of [-1,1])box(x+.52*s,.632,-1.38,.048,.613,.49,0,iron);
      addCol(g,x,-1.38,.666,.32,{lo:0,hi:1.01});
    }
  }
  face(g,-.5*step,3.568,.557,step-.09,1.345,map(768,478,(c,w,h)=>{
    plank(c,0,0,w,h,0,'#fbf9f1');plank(c,0,299,w,179,0,'#b54c28');
    letter(c,'CĂN TIN',w/2,128,142,682,'#273479');
    letter(c,'TRƯỜNG ĐẠI HỌC ĐỒNG THÁP',w/2,256,31,701,'#163555');
    letter(c,'CHỊ CƯƠNG',w/2,386,84,642,'white');
  }));
  face(g,-2*step,4.279,.55,2*step-.159,2.361,map(1024,544,(c,w,h)=>{
    plank(c,0,0,w,h,0,'#21568e');plank(c,8,8,w-16,h-26,0,'#ecf4fb');
    letter(c,'TRIẾT LÝ GIÁO DỤC VÀ HỆ GIÁ TRỊ CỐT LÕI CỦA TRƯỜNG ĐẠI HỌC ĐỒNG THÁP',512,68,29,957,'#954545');
    for(let k=0;k<3;k++){
      c.save();c.translate(262,306);c.rotate(k*2*pi/3);
      plank(c,-132,-172,253,68,29,['#1a90bc','#51a1de','#e9b1ab'][k]);c.restore();
    }
    badge(c,logo,262,306,88);
    for(let j=0;j<8;j++){
      const y=136+j*42;
      plank(c,572,y,361,37,0,'#c1d4e3');
      for(let k=0;k<8;k++)plank(c,580+k*44,y+5,27,24,0,'#849fae');
      plank(c,550,y+29,397,9,0,'#7691a2');
    }
  }));
  // Exposed rubble facing, downpipe and the two planted pots at the stair.
  for(let i=0;i<6;i++)if(i!==2)for(let k=0;k<8;k++){
    const a=(i-3)*step+(k+.5)*step*.125;
    box(a,.269,.204,.277,.153,.052,0,[0x656663,0x80786f,0x9f9286,0x72716e,0x999289][(k*7+i)%5]);
  }
  for(const i of [1,4,6])beam([(i-3)*step-.068,.179,.158],[(i-3)*step-.068,5.881,.158],.036,0x849195);
  for(const u of [-2.253,.012]){
    const z=.478;
    box(u,.34,z,.377,.306,.342,0,0x9d9483);
    box(u,.498,z,.416,.042,.409,0,0xcecbc3);
    for(let j=0;j<81;j++){
     const a=j*2.399,d=(1-j/82)*.179;
     garland(u+d*Math.sin(a),.55+j*.008,z+d*Math.cos(a),.084,.117,.084,a,j%3?0x497038:0x789454);
    }
    addCol(g,u,z,.202,.203,{lo:0,hi:1.23})
  }
  // A small stepped entrance and the corner return of the steel guardrail.
  box(-step/2,.236,.459,step-.207,.156,.533,0,0x80837e);
  box(-step/2,.178,.781,step-.153,.089,.111,0,0x97958b);
  addWalk(g,-step/2,.462,(step-.207)/2,.271,.309);
  for(const s of [-1,1]){
    const x=s*(w/2-.07);
    for(const y of [3.236,.34]){
      for(let j=0;j<13;j++)box(x,y+.51,-.166-j*.198,.042,.984,.036,0,iron);
      box(x,y+1.006,-1.311,.069,.067,2.68,0,iron);
    }
    addCol(g,x,-1.313,.064,1.331,{lo:0,hi:1.37});
  }
  finish();
  const r=reg(g.name,g,g.position.x,g.position.z,6,'tt');
  r.entry={x:-.59,z:-59.65};r.entryYaw=g.rotation.y;r.d='Căn tin hai tầng ở khúc cua trước nhà xe sinh viên số 1.';
  lbl(g.name,r.x,7.25,r.z,.92);
}
