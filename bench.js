var ma=[],C=[],k=Math.PI*2,e=e=>{let t;return()=>t??=e()},i=(e,t)=>e+Math.random()*(t-e),a=(e,t,n)=>Math.max(t,Math.min(n,e)),o=(e,t,n)=>e+(t-e)*n,s=e=>{let t=Math.hypot(...e);return[e[0]/t,e[1]/t,e[2]/t]},c=e=>Math.atan2(Math.sin(e),Math.cos(e)),l=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},u=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r;return i=i*i*(3-2*i),a=a*a*(3-2*a),o(o(l(n,r),l(n+1,r),i),o(l(n,r+1),l(n+1,r+1),i),a)},d=(e,t,n)=>(n=a((n-e)/(t-e),0,1))*n*(3-2*n),f=(e,t,n)=>[(e/255)**2.2,(t/255)**2.2,(n/255)**2.2],p=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],m=(e,t,n)=>[o(e[0],t[0],n),o(e[1],t[1],n),o(e[2],t[2],n)],h=(e,t,n)=>{let r=e[0]-t[0],i=e[1]-t[1],a=e[2]-t[2],o=Math.hypot(r/n[0],i/n[1],a/n[2]),s=Math.hypot(r/n[0]/n[0],i/n[1]/n[1],a/n[2]/n[2])||1e-6;return o*(o-1)/s},g=(e,t,n)=>{let r=Math.max(n-Math.abs(e-t),0)/n;return Math.min(e,t)-r*r*n*.25},_=(e,t,n,r)=>{let i=i=>(1-r)*(1-r)*e[i]+2*r*(1-r)*t[i]+r*r*n[i];return[i(0),i(1),i(2)]},v=[[`มะลิ`,0,.13],[`ส้มโอ`,1,.4],[`หมึก`,2,.77],[`ทองหยิบ`,3,.2],[`แดงน้อย`,4,.52]].map(([e,t,n])=>({name:e,kind:t,seed:n,meals:0})),y=[.62,.6,.58,.56,.6],b=e=>1-Math.exp(-e/70),x=e=>y[e]*(.86+.42*b(v[e].meals)),S={bkk:[13.75,100.5],cnx:[18.79,98.98],kkc:[16.44,102.83],korat:[14.97,102.1],cbi:[13.36,100.98],rayong:[12.68,101.28],hkt:[7.88,98.39],sgz:[7.2,100.6]},t=[{id:`garden`,color:`#86a55c`},{id:`sakura`,color:`#e58fa9`},{id:`piano`,color:`#d8ad5c`},{id:`lofi`,color:`#cf6f47`},{id:`box`,color:`#86b1cf`},{id:`moon`,color:`#7d82bd`},{id:`ranat`,color:`#b98a3a`}],ee={garden:`garden`,sakura:`sakura`,autumn:`piano`,winter:`box`},te=e=>e.track===`auto`?ee[e.theme]:e.track,w={lang:`th`,time:`day`,weather:`clear`,theme:`garden`,mistAmt:.8,rainAmt:1,bolt:!0,wind:1,leaves:1,lotus:!0,lamps:!0,bloom:1,carpet:.6,moss:.7,duck:.35,toro:!0,shishi:!0,glowShroom:!1,turtle:!0,bird:!0,cat:!0,coat:`orange`,face:`sharp`,eyec:`auto`,fry:!0,view:`pond`,live:!1,city:`bkk`,wagasa:!0,gusts:!0,bookT:!1,fishN:5,fishSp:1,fishSz:1,flies:2,butts:3,fireflies:30,frog:!0,track:`auto`,volM:.8,volN:.8,sound:!1,bright:1,quality:`auto`,gScale:1,gMsaa:`4`,gLeaves:1,gSoft:!0,gSway:`smooth`,gFur:12,fps:`auto`,adapt:!0,stats:!1};Object.keys(S),[...t.map(e=>e.id)];var T={...w},E=()=>T.theme===`sakura`||T.theme===`autumn`,ne=()=>T.lotus&&T.theme!==`winter`,D=2048,re=1152,O=1700,ie=Math.sin(.715),ae=Math.cos(.715);function oe(e,t){let n=(e-D/2)/O,r=-(t-re/2)/O,i=r*ae-ie,a=-r*ie-ae,o=-3/i;return[n*o,a*o]}function n(e,t,n){let[r,i]=oe(e,t),a=(3-n)/3;return[r*a,n,i*a]}function se(e,t,n){let r=(e-D/2)/O,i=-(t-re/2)/O,a=i*ae-ie,o=-i*ie-ae,s=Math.hypot(r,a,o);return[r/s*n,3+a/s*n,o/s*n]}function ce(e,t,n){let r=t-3,i=r*ae-n*ie,a=-r*ie-n*ae;return[D/2+O*e/a,re/2-O*i/a,a]}var le=-3.1,ue=-5.1,de=6.2,fe=3.9999999999999996,pe=(e,t=70)=>{let n=ce(e[0],e[1],e[2]);return n[0]>-t&&n[0]<2048+t&&n[1]>-t&&n[1]<1152+t},A={time:0,wet:0,raining:!1,misty:!1,mist:0,flash:0,nextBolt:10,pulses:[],reducedMotion:!1},me=[];function j(e,t,n,r){me.length<200&&me.push([e-le,t-ue,n,r])}var he=[[-230,1330],[-230,850],[40,778],[120,715],[158,640],[150,560],[112,505],[40,462],[-230,440],[-230,392],[80,384],[320,380],[600,372],[850,368],[1e3,380],[1150,412],[1300,458],[1450,512],[1600,580],[1730,640],[1880,690],[2030,730],[2110,830],[2030,900],[1990,960],[1935,1050],[1945,1160],[1990,1330]].map(e=>oe(e[0],e[1])),ge=[];he.forEach((e,t)=>{let n=he.length,r=he[(t+n-1)%n],i=he[(t+1)%n],a=he[(t+2)%n];for(let t=0;t<5;t++){let n=t/5,o=t=>.5*(2*e[t]+(i[t]-r[t])*n+(2*r[t]-5*e[t]+4*i[t]-a[t])*n*n+(3*e[t]-r[t]-3*i[t]+a[t])*n*n*n);ge.push([o(0),o(1)])}});var _e=-6.5,et=-9.5,tt=13,nt=8.7,rt=208,it=140,at=new Float32Array(29120);for(let e=0;e<it;e++)for(let t=0;t<rt;t++){let n=_e+(t+.5)/rt*tt,r=et+(e+.5)/it*nt,i=1e9,o=!1;for(let e=0,t=ge.length-1;e<ge.length;t=e++){let[s,c]=ge[t],[l,u]=ge[e],d=l-s,f=u-c,p=a(((n-s)*d+(r-c)*f)/(d*d+f*f||1),0,1);i=Math.min(i,(n-s-d*p)**2+(r-c-f*p)**2),c>r!=u>r&&n<d*(r-c)/f+s&&(o=!o)}at[e*rt+t]=Math.sqrt(i)*(o?1:-1)}function M(e,t){let n=a((e-_e)/tt*rt-.5,0,206.99),r=a((t-et)/nt*it-.5,0,138.99),i=n|0,s=r|0,c=n-i,l=r-s,u=s*rt+i;return o(o(at[u],at[u+1],c),o(at[u+rt],at[u+rt+1],c),l)}var ot=(e,t)=>{let n=ce(e,0,t);return n[0]>90&&n[0]<1880&&n[1]>420&&n[1]<1090&&!(n[0]>1180&&n[1]>655&&n[1]<930)};function st(){for(let e=0;e<200;e++){let e=i(le,3.1),t=i(ue,-1.1);if(M(e,t)>.28&&Math.hypot(e-F[0],t-F[1])>.45&&ot(e,t))return[e,t]}return[-.3,-2.8]}var N=[[1395,592,.17,1],[1500,628,.13,0],[1330,625,.115,0],[1800,1035,.17,0],[1735,985,.12,0],[1690,1075,.135,2],[560,470,.13,0],[660,440,.15,1],[455,500,.11,0]],P=.17,ct=[n(1203,688,P),n(1952,668,P),n(2105,818,P),n(1232,836,P)],lt=(e,t)=>m(m(ct[0],ct[1],e),m(ct[3],ct[2],e),t),ut=(e,t)=>[0,1,2,3].every(n=>{let r=ct[n],i=ct[(n+1)%4];return(i[0]-r[0])*(t-r[2])-(i[2]-r[2])*(e-r[0])>=0}),dt=oe(742,398),ft=oe(1012,408),F=oe(1118,935),I=(e,t)=>T.turtle?Math.min(M(e,t),Math.hypot(e-F[0],t-F[1])-.2):M(e,t),pt=[[545,800],[835,505],[905,1e3]].map(e=>oe(e[0],e[1])),mt=[[.052,.13],[.66,.12]].map(e=>lt(e[0],e[1])),ht=new Float32Array(N.length*4),gt=e=>{let[t,n,r]=N[e],i=oe(t,n),a=A.time*.35+e*2.1;return[i[0]+Math.sin(a)*.012,.012,i[1]+Math.cos(a*.8)*.009,r]},_t=[{density:2,pixels:26e5,msaa:4,leaves:1,petals:1,soft:!0,sway:`smooth`,fur:12},{density:1.75,pixels:13e5,msaa:4,leaves:.5,petals:.5,soft:!1,sway:`smooth`,fur:6},{density:1.4,pixels:72e4,msaa:2,leaves:.32,petals:.32,soft:!1,sway:`saver`,fur:4}],en={..._t[0],pixels:52e5,fur:16},tn=83e5,nn={auto:0,scale:1},rn={..._t[0]},an=(e,t)=>({density:t*e.gScale,supersample:!0,pixels:e.gMsaa===`8`?tn/2:tn,msaa:Number(e.gMsaa),leaves:e.gLeaves,petals:Math.max(.3,e.gLeaves),soft:e.gSoft,sway:e.gSway,fur:e.gFur});function on(e){let{quality:t}=T;Object.assign(rn,{supersample:!1},t===`custom`?an(T,e):t===`eco`?_t[2]:t===`sharp`?en:_t[nn.auto])}var sn=new Map;function cn(e,t){let n=sn.get(e);return n||sn.set(e,n=new Set),n.add(t),()=>void n.delete(t)}function L(e,...t){sn.get(e)?.forEach(e=>e(...t))}var ln=[],R={fry:[],pellets:[],hover:null,hoverTime:0},un=[[620,860],[1080,1010],[900,640],[330,1e3],[1250,570]];function dn(e){let t=[0,1,2,3,4,0,5,4,1,0,2,3,0,4,1,5,0,2][e%18],n=e<5,[r,a]=n?oe(un[e][0],un[e][1]):st(),o=i(0,k),s=n?x(e):i(.36,.56),c=s*T.fishSz;return{id:n?e:null,L0:s,x:r,z:a,a:o,L:c,kind:n?v[e].kind:t,seed:n?v[e].seed:Math.random(),y:-.12,ty:i(-.24,-.09),ph:i(0,6),sp:.1,cr:i(.11,.18),goal:st(),gt:i(6,14),bend:0,pec:i(0,6),glide:i(0,9),nib:0,slot:0,sx:Float32Array.from({length:22},(e,t)=>r-Math.cos(o)*c*t/21),sz:Float32Array.from({length:22},(e,t)=>a-Math.sin(o)*c*t/21)}}function fn(e,t){let n=e.goal[0],r=e.goal[1],o=e.cr*T.fishSp*(1+.35*Math.sin(A.time*.35+e.glide)),s=.75,l=e.ty,u=null;e.L+=((e.id==null?e.L0:x(e.id))*T.fishSz-e.L)*Math.min(1,t*.8),e.gt-=t;let d=e.x+Math.cos(e.a)*e.L*.02,f=e.z+Math.sin(e.a)*e.L*.02,p=9;for(let e of R.pellets){let t=Math.hypot(e.x-d,e.z-f);t<p&&(p=t,u=e)}if(u){n=u.x,r=u.z;{let t=e.id==null?.3:b(v[e.id].meals);s=2.4+t*.6,o=a(p*1.1,.1,.52+.2*t)}l=p<.7?-.028:-.09,p<.05&&(R.pellets.splice(R.pellets.indexOf(u),1),j(u.x,u.z,.035,.01),e.nib=.35,e.goal=st(),e.gt=9,function(e){if(e.id==null)return;let t=v[e.id];t.meals++,L(`petsChanged`),t.meals===80&&T.fry&&(pn(),L(`grownUp`,t.name),mi(`fry`)),L(`fed`,e.id)}(e))}else if(e.id!=null&&R.hover&&R.hoverTime>.7&&v[e.id].meals>=30&&Math.hypot(R.hover[0]-e.x,R.hover[1]-e.z)<2.4){let t=e.id*1.257+A.time*.12;n=R.hover[0]+Math.cos(t)*.24,r=R.hover[1]+Math.sin(t)*.2,l=-.05,s=1.2,o=a(Math.hypot(n-e.x,r-e.z)*.7,.07,.32)}else(Math.hypot(n-e.x,r-e.z)<.25||e.gt<0)&&(e.goal=st(),e.gt=i(8,18),e.ty=i(-.26,-.07));if(e.mom!=null){let t=ln.find(t=>t.id===e.mom);if(t){let i=t.L*.55+.1+.1*e.slot,c=(e.slot-1)*.13+Math.sin(A.time*.9+e.slot*2)*.05;n=t.x-Math.cos(t.a)*i-Math.sin(t.a)*c,r=t.z-Math.sin(t.a)*i+Math.cos(t.a)*c,o=a(Math.hypot(n-e.x,r-e.z)*1.5,.05,.6),s=3,l=t.y+.03}}let m=n-e.x,h=r-e.z,g=Math.hypot(m,h)||1;m/=g,h/=g;let _=e.x+Math.cos(e.a)*.32,y=e.z+Math.sin(e.a)*.32,S=Math.min(I(_,y),I(e.x,e.z)+.05);if(S<.3){let t=I(_+.08,y)-I(_-.08,y)+I(e.x+.08,e.z)-I(e.x-.08,e.z),n=I(_,y+.08)-I(_,y-.08)+I(e.x,e.z+.08)-I(e.x,e.z-.08),r=Math.hypot(t,n)||1,i=(.3-S)/.3*(u?1.2:2.6);m+=t/r*i,h+=n/r*i,s=Math.max(s,1.7)}for(let t of e.mom==null?ln:[])if(t!==e)for(let n of[0,9]){let r=e.x-t.sx[n],i=e.z-t.sz[n],a=Math.hypot(r,i);if(a<.3){let n=(.3-a)/.3*(u?.8:1.5);m+=r/(a||1)*n,h+=i/(a||1)*n,Math.abs(t.y-e.y)<.09&&(l+=e.kind+e.seed>t.kind+t.seed?-.07:.03)}}let C=a(a(c(Math.atan2(h,m)-e.a),-1.6,1.6)*1.6,-s,s);e.bend+=(C-e.bend)*Math.min(1,t*3.2),e.a+=e.bend*t,e.sp+=(o-e.sp)*Math.min(1,t*(o>e.sp?2.2:.9)),e.y+=(a(l,-.32,-.025)-e.y)*Math.min(1,t*1.4),e.ph+=t*(2.2+e.sp*17)*(e.mom==null?1:1.8),e.pec+=t*(1.5+(1-a(e.sp*3,0,1))*2.2),e.nib=Math.max(0,e.nib-t),e.x+=Math.cos(e.a)*e.sp*t,e.z+=Math.sin(e.a)*e.sp*t,function(e,t){let n=.03-I(e.x,e.z);if(n<=0)return;let r=I(e.x+.08,e.z)-I(e.x-.08,e.z),i=I(e.x,e.z+.08)-I(e.x,e.z-.08),a=Math.hypot(r,i)||1,o=n*Math.min(1,t*8);e.x+=r/a*o,e.z+=i/a*o}(e,t);let ee=e.L/21;e.sx[0]=e.x,e.sz[0]=e.z;let te=e.a+Math.PI;for(let t=1;t<22;t++){let n=Math.atan2(e.sz[t]-e.sz[t-1],e.sx[t]-e.sx[t-1]);n=te+a(c(n-te),-.085,.085),te=n,e.sx[t]=e.sx[t-1]+Math.cos(n)*ee,e.sz[t]=e.sz[t-1]+Math.sin(n)*ee}e.y>-.11&&Math.random()<t*(1.2+e.sp*9)&&j(e.sx[21],e.sz[21],.045,.0028*(1+e.sp*3))}function pn(){let e=rn.leaves<1?2:3,t=rn.leaves<1?6:15,n=[];if(T.fry){for(let r of ln)if(r.id!=null&&v[r.id].meals>=80)for(let i=0;i<e&&n.length<t;i++)n.push([r,i])}R.fry=n.map(([e,t])=>{let n=R.fry.find(n=>n.mom===e.id&&n.slot===t);if(!n){n=dn(20+e.id*3+t);let r=[e.kind,e.kind,(e.kind+2)%6][t];Object.assign(n,{id:null,mom:e.id,slot:t,L0:.115+.018*t,L:.03,kind:r,seed:(e.seed*3+t*.31)%1,x:e.x-Math.cos(e.a)*.3,z:e.z-Math.sin(e.a)*.3,a:e.a});for(let e=0;e<22;e++)n.sx[e]=n.x-Math.cos(n.a)*.004*e,n.sz[e]=n.z-Math.sin(n.a)*.004*e}return n})}var mn=[3,1,6,8,4],hn={st:`sit`,pad:3,yaw:2.5,t:i(22,45),p:[0,0,0],k:0,pit:.25,from:[0,0,0],to:[0,0,0],land:`sit`,dur:.5,hop:.2};function gn(e=-1){if(hn.st===`air`)return;let t,n;if(e>=0){let r=gt(e),a=i(0,k),o=[r[0]+Math.cos(a)*.34,-.03,r[2]+Math.sin(a)*.3];n=o,t=r,hn.pad=e,j(o[0],o[2],.05,.03),L(`plop`,o[0],.06)}else{n=[...hn.p];let e=null;for(let t=0;t<60;t++){let t=i(0,k),r=i(.38,.62),a=n[0]+Math.cos(t)*r,o=n[2]+Math.sin(t)*r;if(M(a,o)>.16&&!ut(a,o)&&N.every((e,t)=>{let n=gt(t);return Math.hypot(n[0]-a,n[2]-o)>n[3]+.05})){e=[a,-.02,o];break}}t=e||=[n[0]-.4,-.02,n[2]],j(n[0],n[2],.09,.02)}Object.assign(hn,{st:`air`,k:0,from:n,to:t,land:e>=0?`sit`:`gone`,yaw:Math.atan2(t[2]-n[2],t[0]-n[0]),dur:e>=0?.42:.55,hop:e>=0?.13:.24})}var _n={dawn:{L:[.8,.66,-.55],sun:[1.12,.84,.62],amb:[.8,.83,.95],sky:[.86,.7,.68],mist:[1.03,.96,.93],lamp:.2,night:0},day:{L:[-.42,1,-.38],sun:[1,1,1],amb:[1,1,1],sky:[.6,.7,.86],mist:[1,1,1],lamp:0,night:0},dusk:{L:[-.95,.66,-.55],sun:[1.5,.74,.3],amb:[.66,.54,.62],sky:[1.05,.5,.3],mist:[1.02,.78,.68],lamp:.75,night:.12},night:{L:[.5,1,-.45],sun:[.15,.22,.38],amb:[.115,.165,.3],sky:[.04,.07,.15],mist:[.26,.34,.5],lamp:1,night:1}},er=()=>{let e=new Date,t=e.getHours()+e.getMinutes()/60;return t>=5&&t<8?`dawn`:t>=8&&t<16.5?`day`:t>=16.5&&t<18.75?`dusk`:`night`},tr=e=>({sakura:{sun:[1,1,1],amb:[1.07,.99,1.03],sky:[1.1,.93,1],mist:[1.05,.97,1]},autumn:{sun:[1.12,.97,.78],amb:[1.05,.98,.9],sky:[1.05,.95,.86],mist:[1.04,.97,.9]},winter:{sun:[.95*e,+e,1.08*e],amb:[1.42,1.5,1.62],sky:[1.1,1.08,1.02],mist:[1,1.03,1.08]}}),z={phase:`day`,litPhase:`day`,sunFade:1,clockCheck:0},B={...structuredClone(_n.day),lampK:0},nr=Array.from({length:80},()=>({x:i(-2.5,2.4),y:i(.1,.95),z:i(-5.1,-2.1),a:i(0,k),b:i(0,k),s:i(.12,.3),f:i(.7,1.5)})),rr=[...N.map((e,t)=>()=>{let n=gt(t),r=e[3];return r?[n[0]+n[3]*.35,r===1?.165:.135,n[2]-n[3]*.2]:[n[0]+n[3]*.55,.03,n[2]-n[3]*.3]}),...[[.03,.94],[.13,.95],[.54,.94],[.4,.05],[.62,.95]].map(e=>()=>{let t=lt(e[0],e[1]);return[t[0],t[1]+.012,t[2]]})],ir=e=>e<N.length&&(!ne()||e===hn.pad&&hn.st!==`gone`&&!N[e][3]);function ar(e){let t=rr.map((e,t)=>t).filter(t=>!ir(t)&&!or.some(n=>n!==e&&n.pid===t));e.pid=t[Math.random()*t.length|0]??N.length,e.at=rr[e.pid]}var or=[],sr=[],cr=e=>{let t={at:()=>[0,0,0],p:[i(-1.5,1),1.2+e*.2,-3.2],v:[0,0,0],st:`fly`,t:i(2,5),yaw:i(0,k),hov:null,ht:0,ph:e*2,seed:0,pid:-1};return ar(t),t},lr=e=>({p:[i(-2,2),i(.6,1.1)+e*.1,i(-4.6,-3)],v:[0,0,0],goal:null,t:0,yaw:i(0,k),ph:i(0,k),seed:e%3?1:0,rest:0,fl:-1});function ur(e,t,n){for(let r of e){if(r===t)continue;let e=t.p.map((e,t)=>e-r.p[t]),i=Math.hypot(...e);if(i<.34){let r=(.34-i)/.34*n*9;i<.001&&(e[0]=1);for(let n=0;n<3;n++)t.v[n]+=e[n]/(i||1)*r}}}var dr=(e,t,n,r,i)=>{let a=t.map((t,n)=>t-e.p[n]),o=Math.hypot(...a)||1,s=Math.min(n,o*3.2);for(let t=0;t<3;t++)e.v[t]+=(a[t]/o*s-e.v[t])*Math.min(1,i*r),e.p[t]+=e.v[t]*i;return o},fr=(e,t,n)=>{Math.hypot(e.v[0],e.v[2])>.05&&(e.yaw+=c(Math.atan2(e.v[2],e.v[0])-e.yaw)*Math.min(1,t*n))},V={rect:[0,0,1,1],panX:.44,panY:.62,w:1,h:1},pr={pond:{p:[0,3,0],a:.715},low:{p:[-.42,.4,-1.42],a:.135},under:{p:[-.4,-.255,-1.98],a:-.05}},H={p:[...pr.pond.p],a:pr.pond.a,mode:`pond`,target:`pond`,moved:!0,fade:0},mr=(e,t)=>{let n=(e-D/2)/O,r=-(t-re/2)/O,i=Math.sin(H.a),a=Math.cos(H.a);return[n,r*a-i,-r*i-a]};function hr(e,t,n=0){let r=mr(e,t),i=(n-H.p[1])/r[1];if(!(i>0&&i<14)){if(H.p[1]<0&&r[1]<0)i=(-.5-H.p[1])/r[1];else return null}return[H.p[0]+r[0]*i,H.p[2]+r[2]*i]}function gr(e,t,n){let r=e-H.p[0],i=t-H.p[1],a=n-H.p[2],o=Math.sin(H.a),s=Math.cos(H.a),c=i*s-a*o,l=-i*o-a*s;return l<.05?[-9e3,-9e3,l]:[D/2+O*r/l,re/2-O*c/l,l]}function _r(){H.moved=!0;let e=V.w/V.h,t=D/re,n=1,r=1;e>t?r=t/e:n=e/t;let i=.004;n*=1-2*i,r*=1-2*i,V.rect=[i+(1-2*i-n)*V.panX,i+(1-2*i-r)*V.panY,n,r]}function ei(e){H.mode=e,H.p=[...pr[e].p],H.a=pr[e].a,H.moved=!0}function ti(e,t=!1){if(H.target===e&&!t)return;let n=e===`under`||H.mode===`under`;H.target=e,e===`under`&&mi(`dive`),t?ei(e):n?(H.fade=.38,L(`veil`,!0)):(H.mode=e,H.moved=!0)}var ni=(e,t)=>[(V.rect[0]+e/V.w*V.rect[2])*D,(V.rect[1]+t/V.h*V.rect[3])*re];function ri(e,t,n){let r=gr(e,t,n);return[(r[0]/D-V.rect[0])/V.rect[2]*V.w,(r[1]/re-V.rect[1])/V.rect[3]*V.h]}function ii(e,t,n=!1){let{rect:r}=V,i=r[0]*D,a=(r[0]+r[2])*D,o=r[1]*re,s=(r[1]+r[3])*re,c=!0,l=!0,u=!0,d=!0;for(let r=0;r<8;r++){let f=r&2?t[1]:e[1],p=gr(r&1?t[0]:e[0],n?-f:f,r&4?t[2]:e[2]);if(p[2]<.05)return!0;c&&=p[0]<i,l&&=p[0]>a,u&&=p[1]<o,d&&=p[1]>s}return!(c||l||u||d)}var ai=(e,t)=>t>-4.05?3:o(.8,1.05,u(e*1.3,3))-.22*d(.6,1.6,e)*d(-5.6,-4.8,t),oi=(e,t)=>{let n=-M(e,t);return d(ai(e,t)-.12,ai(e,t)+.05,n)*d(-.15,.35,e+.25*Math.sin(t*2))*d(-6.75,-6.6,t)};function si(e,t){let n=-M(e,t);if(n<0)return 0;let r=ai(e,t),i=0;if(n<r){let e=n/Math.min(r,.95);i=.36*Math.min(1,Math.sqrt(Math.min(1,e*2.6)))*(r>2?1:Math.sqrt(a((r-n)/.28,0,1)))}return e>-.2&&t<-6.65&&t>-7.3&&(i=.28*Math.sqrt(Math.max(0,1-((t+6.97)/.34)**2))),i*(.72+.56*u(e*2.6+7,t*2.6))}var ci=(e,t)=>{let n=-M(e,t);return n<0?Math.max(-.6,n*1.2):Math.min(.09,n*.7)+.02*u(e*3,t*3)},U={raft:.35,raftTimer:i(240,300),clearing:0,x:0,z:0,gust:0,gustTimer:i(8,14),gustLeft:0,leaves:[],nextLeaf:.6,petals:0},li=[f(204,36,22),f(226,74,26),f(238,140,40),f(170,24,24),f(206,176,60)],ui=[[206,176,58],[178,186,70],[190,128,48],[150,92,44],[214,150,52],[146,160,62]].map(e=>f(e[0],e[1],e[2]));function di(){if(T.theme===`winter`)return null;let e=T.theme===`autumn`,t=E(),n,r,a;if(t?U.petals>=(e?80:420)*rn.petals:U.leaves.length-U.petals>=48)return null;t&&U.petals++,Math.random()<(t?.55:.4)&&ma.length?[n,r,a]=ma[Math.random()*ma.length|0]:(n=i(-2.3,2.2),a=i(-4.6,-2.1),r=i(2.7,3.2)),t&&(n+=i(-.15,.15),a+=i(-.15,.15));let o=T.theme===`sakura`,s=e?li[Math.random()*5|0]:o?m(f(252,212,224),f(240,150,180),Math.random()):ui[Math.random()*ui.length|0],c={pet:t,mp:e,x:n,y:r,z:a,yaw:i(0,k),spin:i(-1.1,1.1),ph:i(0,k),fr:i(2.1,3.4),am:o?i(.3,.7):i(.5,1),sz:o?i(.022,.032):e?i(.042,.062):i(.075,.135),w:o?.95:e?.36:i(.62,.86),vf:o?i(.24,.42):i(.34,.56),c:p(s,i(.75,1.1)),st:0,life:i(22,40),flat:0,roll:i(0,k),tum:Math.random()<(o?.6:.25)?i(2,4):0,dx:0,dz:0};return U.leaves.push(c),c}var fi={},pi=()=>{let e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`};function mi(e){let t=fi[e];t?t.n++:fi[e]={d:pi(),n:1},L(`found`,e,!t)}var hi={};function gi(e,t,n,r){let i=t?(hi[e]??0)+n:0;hi[e]=i,i>=r&&i-n<r&&mi(e)}var _i=[{id:`cream`,paper:`#f6e3b8`,ink:`#3a2413`},{id:`pink`,paper:`#f6bccb`,ink:`#54162a`},{id:`red`,paper:`#d8462f`,ink:`#fff0d2`},{id:`sky`,paper:`#b9dbea`,ink:`#15364a`}],ea=[],ta={st:`off`,t:i(50,100),p:[0,9,0],v:[1,0,0],yaw:0,pit:0,k:0,carry:!1,ph:0,force:!1,look:void 0,a:[0,0,0],b:[0,0,0],c:[0,0,0],d:1},na=()=>T.shishi?[ft[0]-.3,.585,ft[1]-.045]:(e=>[e[0],e[1]+.045,e[2]])(lt(.03,.5)),ra=()=>ta.st!==`off`&&ta.st!==`under`,ia=(e,t)=>{let n=Math.cos(e),r=Math.sin(e),i=Math.cos(t),a=Math.sin(t);return[[n*i,a,r*i],[-n*a,i,-r*a],[-r,0,n]]},W=(e,t,n,r,i,a,o)=>[e[0]+t[0]*i+n[0]*a+r[0]*o,e[1]+t[1]*i+n[1]*a+r[1]*o,e[2]+t[2]*i+n[2]*a+r[2]*o],G,aa=new Set,oa=!1,sa=()=>oa,ca=class extends Error{};function la(){if(!(G.getExtension(`EXT_color_buffer_float`)??G.getExtension(`EXT_color_buffer_half_float`))&&!G.isContextLost())throw new ca(`Float render targets are not available`)}function ua(e){return aa.add(e),oa&&(e.create(),e.finish?.()),e}function da(e){aa.delete(e)&&oa&&e.destroy()}async function fa(e){la();for(let e of aa)e.create();let t=G.getExtension(`KHR_parallel_shader_compile`);if(t){let n=()=>pa.some(e=>!G.getProgramParameter(e.p,t.COMPLETION_STATUS_KHR));for(;!e?.aborted&&!G.isContextLost()&&n();)await new Promise(e=>setTimeout(e,16))}if(!e?.aborted&&!G.isContextLost()){for(let e of aa)e.finish?.();return oa=!0,!0}for(let e of aa)e.destroy();return!1}var pa=[];function r(e,t){let n=[],r={p:null,u:{},create(){let i=r.p=G.createProgram();n=[[G.VERTEX_SHADER,e],[G.FRAGMENT_SHADER,t]].map(([e,t])=>{let n=G.createShader(e);return G.shaderSource(n,`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`+t),G.compileShader(n),G.attachShader(i,n),n}),G.linkProgram(i)},finish(){if(!n.length)return;let e=r.p,t=!G.getProgramParameter(e,G.LINK_STATUS)&&!G.isContextLost(),i=t?[...n.map(e=>G.getShaderInfoLog(e)),G.getProgramInfoLog(e)].filter(Boolean).join(`
`):``;for(let e of n)G.deleteShader(e);if(n=[],t)throw Error(`Shader failed to build: ${i}`);r.u={};let a=G.getProgramParameter(e,G.ACTIVE_UNIFORMS)??0;for(let t=0;t<a;t++){let n=G.getActiveUniform(e,t).name;r.u[n.replace(`[0]`,``)]=G.getUniformLocation(e,n)}G.getProgramParameter(e,G.ACTIVE_UNIFORM_BLOCKS)&&G.uniformBlockBinding(e,0,0)},destroy(){for(let e of n)G.deleteShader(e);n=[],G.deleteProgram(r.p)}};return pa.push(r),ua(r)}function ha(e,t,n,r,i,a){let o=G.createTexture();return G.bindTexture(G.TEXTURE_2D,o),G.texImage2D(G.TEXTURE_2D,0,n,e,t,0,r,i,a),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.LINEAR),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,G.LINEAR),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE),o}function ga(e){let t=G.createFramebuffer();return G.bindFramebuffer(G.FRAMEBUFFER,t),G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,e,0),t}function _a(e,t,n){let r=Math.min(n,G.getParameter(G.MAX_SAMPLES)??n),i=G.createFramebuffer();G.bindFramebuffer(G.FRAMEBUFFER,i);let a=[[G.RGBA8,G.COLOR_ATTACHMENT0],[G.DEPTH_COMPONENT24,G.DEPTH_ATTACHMENT]].map(([n,i])=>{let a=G.createRenderbuffer();return G.bindRenderbuffer(G.RENDERBUFFER,a),G.renderbufferStorageMultisample(G.RENDERBUFFER,r,n,e,t),G.framebufferRenderbuffer(G.FRAMEBUFFER,i,G.RENDERBUFFER,a),a});return{f:i,free(){G.deleteFramebuffer(i);for(let e of a)G.deleteRenderbuffer(e)}}}function eo(e,t,n){let r=ha(e,t,G.RGBA8,G.RGBA,G.UNSIGNED_BYTE,null),i=ga(r),a=n===void 0?null:_a(e,t,n);return{t:r,r:i,f:a?.f??i,w:e,h:t,free(){G.deleteTexture(r),G.deleteFramebuffer(i),a?.free()}}}function to(e){G.bindFramebuffer(G.FRAMEBUFFER,e.f),G.viewport(0,0,e.w,e.h),G.clearColor(0,0,0,0),G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT)}function no(e){e.f!==e.r&&(G.bindFramebuffer(G.READ_FRAMEBUFFER,e.f),G.bindFramebuffer(G.DRAW_FRAMEBUFFER,e.r),G.blitFramebuffer(0,0,e.w,e.h,0,0,e.w,e.h,G.COLOR_BUFFER_BIT,G.NEAREST))}function ro(e,t,n,r){G.activeTexture(G.TEXTURE0+r),G.bindTexture(G.TEXTURE_2D,n),G.uniform1i(e.u[t],r)}var io=ua({vao:null,create(){this.vao=G.createVertexArray()},destroy(){G.deleteVertexArray(this.vao)}}),ao=`
#ifndef CAMU_
#define CAMU_
uniform vec3 uCP;
uniform vec4 uCV;
#endif
`,oo=ao+`
#define F uCV.z
#define HC uCP.y
#define SP uCV.x
#define CP uCV.y
const vec4 GR = vec4(${le}, ${ue}, ${de.toFixed(3)}, ${fe.toFixed(3)});
uniform vec4 uRect;
vec2 mainUV(vec2 P) {
  vec3 d = vec3(P.x, -${3 .toFixed(1)}, P.y);
  float yc = d.y*${ae.toFixed(6)}-d.z*${ie.toFixed(6)}, zc = max(-d.y*${ie.toFixed(6)}-d.z*${ae.toFixed(6)}, .2);
  return vec2(1024.+${O}.*d.x/zc, 576.-${O}.*yc/zc)/vec2(2048., 1152.);
}
vec4 proj(vec3 p) {
  vec3 d = p-uCP;
  float yc = d.y*CP-d.z*SP, zc = -d.y*SP-d.z*CP;
  vec2 px = vec2(1024.+F*d.x/zc, 576.-F*yc/zc)/vec2(2048., 1152.);
  vec2 q = (px-uRect.xy)/uRect.zw;
  return vec4((q.x*2.-1.)*zc, (1.-q.y*2.)*zc, (zc-5.2)*.2*zc, zc);
}
vec3 rayOf(vec2 uv) {
  vec2 a = (uv*vec2(2048., 1152.)-vec2(1024., 576.))/F;
  a.y = -a.y;
  return vec3(a.x, a.y*CP-SP, -a.y*SP-CP);
}
`,so=`
uniform sampler2D uH;
uniform float uWaveMix;
float wave(vec2 p) {
  vec2 h = texture(uH, p).xy;
  return mix(h.y, h.x, uWaveMix);
}
`,co=`
float h1(vec2 p) {
  p = fract(p*vec2(123.34, 456.21));
  p += dot(p, p+45.32);
  return fract(p.x*p.y);
}
`,lo=`${co}
uniform highp sampler2D uNoise;
vec4 corners(vec2 i) {
  return texelFetch(uNoise, ivec2(i)&255, 0);
}
vec2 h2(vec2 p) {
  float n = h1(p);
  return vec2(n, h1(p+n+7.1));
}
float vn(vec2 p) {
  vec2 i = floor(p), f = p-i;
  f = f*f*(3.-2.*f);
  vec4 c = corners(i);
  vec2 m = mix(c.xz, c.yw, f.x);
  return mix(m.x, m.y, f.y);
}
float fbm(vec2 p) {
  float s = 0., a = .5;
  for (int i = 0; i<4; i++) {
    s += a*vn(p);
    p = mat2(1.6, 1.2, -1.2, 1.6)*p+3.1;
    a *= .5;
  }
  return s;
}
`,uo=`
/* Overlapping scales. The one nearer the head lies on top. Answers the offset within a scale and its middle. */
vec4 scaleAt(vec2 q) {
  float col = floor(q.x);
  vec2 d = vec2(0), mid = vec2(0);
  for (int i = 0; i<2; i++) {
    float c = col-1.+float(i), off = .5*mod(c, 2.), r = floor(q.y-off+.5)+off;
    d = vec2(q.x-c, q.y-r);
    mid = vec2(c+.7, r);
    if (length(d*vec2(.62, 1.55))<1.)break;
  }
  return vec4(d, mid);
}
`,fo=`
uniform float uMist;
uniform vec3 uMistC;
float mistD(vec2 q, float h) {
  vec2 w = q*vec2(.75, 1.25)+vec2(uT*.055, uT*.018)+h*11.;
  float n = fbm(w+fbm(w*.7+uT*.02)*1.1);
  return smoothstep(.36, .80, n)*mix(1., .5, smoothstep(1.6, 3.4, abs(q.x+.2)));
}
vec3 mist(vec3 c, vec3 p) {
  if (uMist<.01)return c;
  vec3 ro = uCP;
  float a = 0.;
  for (int i = 0; i<3; i++) {
    float h = i == 0?.07:i == 1?.22:.42;
    if (p.y<h) {
      vec3 q = mix(ro, p, clamp((uCP.y-h)/(uCP.y-p.y), 0., 1.));
      a += (1.-a)*mistD(q.xz, h)*(i == 0?.40:i == 1?.34:.24);
    }
  }
  float d = length(p-ro);
  a = 1.-(1.-a)*exp(-max(d-3.2, 0.)*.15);
  return mix(c, vec3(.80, .835, .80)*uMistC, clamp(a, 0., .86)*uMist);
}
`,po=ao+`
uniform vec3 uL, uSunC, uAmbC;
uniform vec4 uLamp[8];
uniform float uLampK;
vec3 lamps(vec3 p, vec3 n) {
  vec3 s = vec3(0);
  if (uLampK<.01)return s;
  for (int i = 0; i<8; i++) {
    if (uLamp[i].w <= 0.)continue;
    vec3 d = uLamp[i].xyz-p;
    float q = dot(d, d);
    s += uLamp[i].w*(max(dot(n, d)/sqrt(q+1e-4), 0.)*.7+.3)/(1.+q*11.);
  }
  return s*vec3(1., .52, .17)*uLampK;
}
`,mo=`
uniform float uSak, uSakT, uMoss, uFall, uSnow;
uniform vec3 uPetA, uPetB;
float petals(vec2 p, float den, out vec3 col) {
  if (uFall>.5)p *= .60;
  vec2 i = floor(p), f = fract(p);
  float a = 0.;
  col = vec3(0);
  for (int y = -1; y<2; y++)for(int x = -1; x<2; x++) {
    vec2 g = vec2(x, y), q = i+g;
    if (h1(q+5.3)>den)continue;
    vec2 h = h2(q+17.);
    vec2 d = g+.15+.7*h-f;
    float an = h1(q+2.7)*6.2832;
    d = mat2(cos(an), sin(an), -sin(an), cos(an))*d;
    float e = length(vec2(d.x*1.75, d.y*(2.5-d.x*1.6)));
    e += .34*smoothstep(.13, .0, abs(d.y))*smoothstep(.12, .30, d.x);
    if (uFall>.5) {
      float ag = atan(d.y, d.x+.08);
      e = length(d+vec2(.08, 0))*(2.35-1.25*pow(abs(cos(ag*2.5)), 1.6));
    }
    float w = max(fwidth(p.x)*1.2, .05);
    float m = 1.-smoothstep(.62-w, .62+w, e);
    if (m>a) {
      a = m;
      col = mix(uPetA, uPetB, h.y)*(.86+.24*smoothstep(-.3, .3, d.x));
    }
  }
  return a;
}
`,ho=`
uniform float uUnder;
vec3 wcol(vec3 d) {
  vec3 lt = uAmbC*.45+uSunC*.65+vec3(.012, .018, .022);
  return mix(vec3(.010, .050, .042), vec3(.075, .235, .185), smoothstep(-.45, .60, d.y))*lt;
}
vec3 fogU(vec3 c, vec3 p) {
  vec3 v = p-uCP;
  float d = length(v);
  return mix(wcol(v/d), c, exp(-d*vec3(.58, .36, .44)));
}
`,go=`
out vec2 v;
void main() {
  v = vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position = vec4(v*2.-1., 0, 1);
}
`,_o=po+`
const vec3 SNOW = vec3(.80, .87, .96);
float snowK(vec3 p, float up, float th) {
  return smoothstep(th, th+.24, up*.88+(vn(p.xz*7.+p.y*3.)-.5)*.42+(vn(p.xz*23.)-.5)*.16);
}
#define LD uL
uniform float uLow;
uniform float uSun;
uniform highp sampler2DShadow uSM;
uniform mat4 uSMm;
uniform float uT, uWet;
float gobo(vec3 p) {
  vec2 q = p.xz-LD.xz/LD.y*p.y;
  float n = fbm(q*1.25+vec2(4.+uT*.012, 1.7));
  float b = .17*smoothstep(-1.5, -2.2, q.x)*smoothstep(-4.6, -3.9, q.y)+.13*smoothstep(.5, .9, q.x)*smoothstep(-3.2, -2.9, q.y)*smoothstep(-1.9, -2.2, q.y)+.04*smoothstep(.4, 1.4, q.x)*smoothstep(-4.8, -5.2, q.y);
  return smoothstep(.41, .54, n+b)*uSun;
}
float shad(vec3 p, float bias) {
  vec3 s = (uSMm*vec4(p, 1)).xyz*.5+.5;
  s.z -= bias;
  if (uLow>.5)return texture(uSM, s);
  float a = 0.;
  const float e = .7/2048.;
  a += texture(uSM, s+vec3(e, e*.4, 0));
  a += texture(uSM, s+vec3(-e*.4, e, 0));
  a += texture(uSM, s+vec3(-e, -e*.4, 0));
  a += texture(uSM, s+vec3(e*.4, -e, 0));
  return a*.25;
}
vec3 tone(vec3 c) {
  c = mix(c, vec3(dot(c, vec3(.3, .59, .11))), .04*uWet);
  c = 1.-exp(-c*1.25);
  return sqrt(clamp(c, 0., 1.));
}
`,es=r(`
layout(location = 0) in vec2 aT;
layout(location = 1) in vec4 iP;
layout(location = 2) in vec4 iA;
layout(location = 3) in vec4 iN;
layout(location = 4) in vec4 iC;
uniform int uMode;
uniform float uWind, uGrow;
out vec3 vP, vN;
out vec2 vT;
out float vG, vAO;
flat out vec4 vC;
`+oo+lo+_o+`
/* iP: position and size; iA: leaf axis and width; iN: facing and shade; iC: colour and kind */
void main() {
  float k = iC.w, t = aT.x, s = aT.y, sz = iP.w*uGrow;
  vec3 A = normalize(iA.xyz), N = normalize(iN.xyz);
  vec3 B = normalize(cross(N, A));
  N = cross(A, B);
  float gust = (.55+.45*sin(uT*.5+iP.x*.8+iP.z*.5)+.7*uWet)*uWind;
  float ph = iP.x*7.+iP.y*5.+iP.z*9.;
  float a1 = sin(uT*1.7+ph)*.6+sin(uT*2.9+ph*1.7)*.4;
  float w, bend;
  if (k<.5) {
    w = pow(sin(3.14159*pow(t, .72)), .8);
    bend = .35;
  } else if(k<1.5||k>3.5) {
    float q = pow(t, .86);
    w = pow(max(sin(3.14159*q), 0.), .62)*(1.06-.22*t)*(.96+.04*sin(t*13.+ph));
    bend = .30+.45*fract(ph*.37);
  } else if(k<2.5) {
    w = pow(sin(3.14159*pow(t, 1.25)*.86), .8);
    bend = .22;
    t *= 1.-.20*smoothstep(.55, 1., t)*(1.-abs(s));
  } else {
    w = (1.-t*t)*smoothstep(-.1, .15, t);
    bend = k<2.8?.5:.75;
  }
  float tw = a1*gust*(k<.5?.16:k<1.5?.10:k<2.5?.08:k>3.5?0.:.10);
  vec3 N2 = normalize(N+B*tw), A2 = normalize(A+N*tw*.7);
  vec3 B2 = normalize(cross(N2, A2));
  float cup = (k>.5&&k<1.5||k>3.5)?.10+.30*fract(ph*.71):.16;
  float wav = (k>.5&&k<1.5||k>3.5)?(sin(t*9.+s*2.+ph)*.030+sin(t*17.-ph)*.010)*abs(s):0.;
  vec3 p = iP.xyz+A2*t*sz+B2*s*w*iA.w*sz*.5+N2*sz*(-bend*t*t*.5+cup*w*iA.w*.5*s*s+wav);
  vec3 n = normalize(N2+A2*bend*t-B2*cup*2.*s*.8);
  if (k<3.5) {
    vec2 wd = vec2(sin(uT*.8+iP.x*1.3+iP.z), cos(uT*.63+iP.z*1.7))*gust;
    p += vec3(wd.x, 0., wd.y)*(k>.5&&k<1.5?.012:.006);
    if (k>.5&&k<1.5)p.y += sin(uT*.9+iP.x*2.)*.006*gust;
  }
  vP = p;
  vN = n;
  vT = vec2(t, s);
  vC = iC;
  vAO = iN.w;
  vG = 0.;
  if (uMode == 1) {
    gl_Position = uSMm*vec4(p, 1);
    return;
  }
  vG = gobo(iP.xyz);
  if (k>.5&&k<1.5)vG = max(vG, .45+.5*smoothstep(.42, .5, fract(ph*.53)));
  if (k>1.5&&k<2.5||k>.2&&k<.5)vG = max(vG, .62);
  if (uMode == 2)p.y = -p.y;
  if (uMode == 3) {
    p.xz += vec2(.42, .38)*(p.y+.3);
    p.y = -.3;
  }
  gl_Position = proj(p);
}
`,`
in vec3 vP, vN;
in vec2 vT;
in float vG, vAO;
flat in vec4 vC;
out vec4 o;
uniform int uMode;
uniform float uFall, uSnow;
`+lo+_o+fo+`
void main() {
  if (uMode == 1) {
    o = vec4(1);
    return;
  }
  if (uMode == 3) {
    if (vP.y<-.02)discard;
    o = vec4(1);
    return;
  }
  if (uMode == 2&&vP.y<.0)discard;
  float k = vC.w, t = vT.x, s = vT.y;
  vec3 V = normalize(uCP-vP), N = normalize(vN);
  vec3 alb = vC.rgb;
  float big = (k>.5&&k<1.5||k>3.5)?1.:0.;
  float back = dot(N, V)<0.?1.:0.;
  if (big>.5) {
    /* Veins and blotches */
    float mid = 1.-smoothstep(.012, .035, abs(s)*(.5+.5*sin(3.14*t)));
    float x = fract((t-abs(s)*.28)*7.)-.5;
    float sv = (1.-smoothstep(.03, .085, abs(x)))*smoothstep(.02, .1, abs(s))*(1.-smoothstep(.75, 1., abs(s)));
    float n = fbm(vec2(t*5., s*3.)+vC.xy*40.), n2 = fbm(vec2(t*8., s*7.)+vC.yz*30.);
    alb *= .78+.45*n;
    alb = mix(alb, alb*vec3(1.45, 1.38, 1.2)+.025, max(mid, sv*.55)*.8);
    N = normalize(N+cross(N, vec3(0, 0, 1))*(x*sv*1.1)+(vec3(n2, n, n2*n*2.)-.5)*.45);
    float old = k>3.5?.05:step(.7, fract(vC.x*91.))*.05;
    float br = smoothstep(.66, .80, n2*.75+n*.25+old+.13*smoothstep(.72, 1., max(abs(s), t)));
    alb = mix(alb, vec3(.15, .085, .03), br*.6);
  } else if(k<.5) {
    alb *= 1.+.35*(1.-smoothstep(.02, .12, abs(s)))-.12*smoothstep(.6, 1., abs(s));
  } else if(k<2.5&&k>1.5) {
    alb = mix(alb, alb*vec3(1.1, .75, 1.), 1.-smoothstep(.0, .45, t));
  }
  if (uFall>.5&&(k<.2||k>2.55&&k<3.5)) {
    float z = fbm(vP.xz*1.5+9.)+(fract(vC.x*97.)-.5)*.30;
    float wm = smoothstep(.43, .60, z);
    vec3 wc = k<.2?mix(vec3(.34, .115, .012), vec3(.36, .032, .012), smoothstep(.3, .7, fract(vC.y*71.))):vec3(.27, .165, .030);
    alb = mix(alb, wc*(.7+.6*fract(vC.z*53.)), wm*(k<.2?.86:.62));
  }
  float nl = dot(N, LD);
  if (back>.5) {
    N = -N;
    nl = -nl;
    alb = mix(alb, alb*1.05+.012, .6);
  }
  float sh = uMode == 2?.7:shad(vP+N*.006, .0016);
  if (k>1.5&&k<2.5||k>.2&&k<.5)sh = mix(sh, 1., .42);
  float sun = vG*sh*(1.-uWet);
  float sn = 0.;
  if (uSnow>.5&&(k<1.5||k>2.55)&&k<3.5) {
    sn = snowK(vP, N.y*.80+vAO*.34-.16, k<.2?.36:k>2.65&&k<2.75?.60:.40);
    alb = mix(alb, SNOW, sn);
    N = normalize(mix(N, vec3(0, 1, 0), sn*.55));
    nl = mix(nl, max(dot(N, LD), 0.), sn);
  }
  vec3 amb = mix(vec3(.46, .54, .45), vec3(.66, .75, .77), uWet)*(.62+.38*N.y)*vAO*uAmbC;
  if (k>1.5&&k<2.5)amb *= vec3(1.42, 1.20, 1.27);
  vec3 c = alb*(amb+sun*max(nl, 0.)*vec3(3.3, 3.05, 2.5)*uSunC+lamps(vP, N)*(big>.5?.75:1.6)*(k>1.5&&k<2.5?.45:1.));
  vec3 tr = alb*alb*vec3(3.3, 3.4, 1.5)+alb*vec3(.55, .56, .20);
  if (k>1.5&&k<2.5)tr = alb*1.25;
  tr *= 1.-sn;
  c += tr*max(-nl, 0.)*sun*(big>.5?2.5:1.9)*uSunC;
  vec3 H = normalize(LD+V);
  float g = big>.5?22.:16.;
  c += pow(max(dot(N, H), 0.), g)*sun*(big>.5?.75:.22)*vec3(1., .97, .9)*uSunC;
  float fr = pow(1.-max(dot(N, V), 0.), 4.);
  c += (mix(.018, .010, uWet)+fr*.12)*mix(vec3(.5, .62, .6), vec3(1.0, 1.15, 1.2), uWet)*vAO*uAmbC;
  c = mix(c, c*c*.35+c*.95, uWet);
  if (uWet>.01) {
    c += pow(max(dot(N, normalize(vec3(.1, 1., .2)+V)), 0.), 40.)*.28*uWet*vAO*uAmbC;
  }
  c = tone(c);
  if (uMode == 0)c = mist(c, vP);
  o = vec4(c, 1);
}
`);function ts(e,t,n){let r={...e,idx:t,cnt:t?.length??0,vao:null,vb:null,ib:null,create(){r.vao=G.createVertexArray(),r.vb=G.createBuffer(),r.ib=G.createBuffer(),G.bindVertexArray(r.vao),G.bindBuffer(G.ARRAY_BUFFER,r.vb),G.bufferData(G.ARRAY_BUFFER,r.d,G[n]);let e=0;[3,3,4,4].forEach((t,n)=>{G.enableVertexAttribArray(n),G.vertexAttribPointer(n,t,G.FLOAT,!1,56,e),e+=t*4}),G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,r.ib),r.idx&&G.bufferData(G.ELEMENT_ARRAY_BUFFER,r.idx,G.STATIC_DRAW),G.bindVertexArray(null)},destroy(){G.deleteVertexArray(r.vao),G.deleteBuffer(r.vb),G.deleteBuffer(r.ib)}};return ua(r)}var ns=e=>ts({d:new Float32Array(e*14),n:0},null,`DYNAMIC_DRAW`);function rs(e,t){let n={d:new Float32Array(e*14),n:0},r=[];t(n,r);let i=n.d.length/14;if(n.n>i)throw Error(`A mesh needs room for ${n.n} vertices, not ${i}`);return ts({d:n.d.slice(0,n.n*14),n:n.n},new Uint32Array(r),`STATIC_DRAW`)}function is(e,t){e.idx=new Uint32Array(t),e.cnt=t.length,sa()&&(G.bindVertexArray(e.vao),G.bufferData(G.ELEMENT_ARRAY_BUFFER,e.idx,G.STATIC_DRAW),G.bindVertexArray(null))}var K=function(e,t,n,r,i,a,o,s,c,l,u,d,f,p=0,m=0){let h=e.d,g=e.n++*14;h[g++]=t,h[g++]=n,h[g++]=r,h[g++]=i,h[g++]=a,h[g++]=o,h[g++]=s,h[g++]=c,h[g++]=l,h[g++]=u,h[g++]=d,h[g++]=f,h[g++]=p,h[g]=m};function as(e){G.bindBuffer(G.ARRAY_BUFFER,e.vb),G.bufferSubData(G.ARRAY_BUFFER,0,e.d,0,e.n*14)}function os(e){G.bindVertexArray(e.vao),G.drawElements(G.TRIANGLES,e.cnt,G.UNSIGNED_INT,0)}var ss=16,cs=1500,ls=e=>{for(let t=0;t<4;t++)G.vertexAttribPointer(t+1,4,G.FLOAT,!1,64,e*ss*4+t*16)};function us(e,t,n,r=[]){let i=[],a=[];for(let n=0;n<=e;n++)for(let r=0;r<=t;r++)i.push(n/e,r/t*2-1);for(let n=0;n<e;n++)for(let e=0;e<t;e++){let r=n*(t+1)+e,i=r+t+1;a.push(r,i,r+1,r+1,i,i+1)}let{bins:o,ordered:s}=function(e){let t=Math.max(1,Math.round(e.length/cs)),n=e.map(e=>({leaf:e,x:ce(e[0],e[1],e[2])[0]})),r=n.map(e=>e.x).sort((e,t)=>e-t),i=Array.from({length:t},()=>[]);for(let{leaf:e,x:a}of n){let n=0;for(;n<t-1&&a>=r[Math.floor((n+1)*r.length/t)];)n++;i[n].push(e)}let a=0;return{bins:i.map(e=>{let t=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let r of e)for(let e=0;e<3;e++)t[e]=Math.min(t[e],r[e]-r[3]*1.5),n[e]=Math.max(n[e],r[e]+r[3]*1.5);let r={start:a,n:e.length,min:t,max:n};return a+=e.length,r}),ordered:i.flat()}}(r),c=[],l={vao:null,inst:null,cnt:a.length,n:r.length,d:new Float32Array(Math.max(1,n)*ss),bins:o,create(){l.vao=G.createVertexArray(),c=[G.createBuffer(),G.createBuffer(),G.createBuffer()],l.inst=c[2],G.bindVertexArray(l.vao),G.bindBuffer(G.ARRAY_BUFFER,c[0]),G.bufferData(G.ARRAY_BUFFER,new Float32Array(i),G.STATIC_DRAW),G.enableVertexAttribArray(0),G.vertexAttribPointer(0,2,G.FLOAT,!1,0,0),G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,c[1]),G.bufferData(G.ELEMENT_ARRAY_BUFFER,new Uint16Array(a),G.STATIC_DRAW),G.bindBuffer(G.ARRAY_BUFFER,l.inst),G.bufferData(G.ARRAY_BUFFER,l.d,G.DYNAMIC_DRAW);for(let e=1;e<=4;e++)G.enableVertexAttribArray(e),G.vertexAttribDivisor(e,1);ls(0),G.bindVertexArray(null)},destroy(){G.deleteVertexArray(l.vao);for(let e of c)G.deleteBuffer(e);c=[]}};return s.forEach((e,t)=>l.d.set(e,t*ss)),ua(l)}function ds(e,t){e.n=e.bins[0].n=Math.min(t.length,e.d.length/ss);for(let n=0;n<e.n;n++)e.d.set(t[n],n*ss);e.n&&(G.bindBuffer(G.ARRAY_BUFFER,e.inst),G.bufferSubData(G.ARRAY_BUFFER,0,e.d,0,e.n*ss))}var fs=(e,t)=>e.n*t|0,ps=e=>e<.99?e**-.44:1;function ms(e,t,n=1,r=1){let i=fs(t,n);i<1||(G.uniform1f(es.u.uGrow,r),G.bindVertexArray(e.vao),e.bins.length>1&&(G.bindBuffer(G.ARRAY_BUFFER,e.inst),ls(t.start)),G.drawElementsInstanced(G.TRIANGLES,e.cnt,G.UNSIGNED_SHORT,0,i))}var hs=e=>e.bins.forEach(t=>ms(e,t)),gs={},_s=(e,t)=>gs[e]!==t&&(gs[e]=t,!0),ec=e=>{delete gs[e]},q={idx:[],need:!0,solid:0},tc=(e,t)=>{let n=[J.d,J.n,q.idx,q.need];J.d=e.m.d,J.n=0,q.idx=e.i||[],q.need=!e.i,t(),e.m.n=J.n;let r=!e.i;e.i=q.idx,[J.d,J.n,q.idx,q.need]=n,as(e.m),r&&is(e.m,e.i)};function nc(e,t,n,r){let i=[],a=[];for(let o=0;o<=e;o++)for(let c=0;c<=t;c++){let l=o/e*Math.PI,u=c/t*k,d=[Math.cos(l),Math.sin(l)*Math.cos(u),Math.sin(l)*Math.sin(u)],f=e=>[n[0]+d[0]*e,n[1]+d[1]*e,n[2]+d[2]*e],p=2.2;for(;p>.05&&r(f(p))>0;)p-=.03;let m=p;p+=.03;for(let e=0;e<12;e++){let e=(m+p)/2;r(f(e))>0?p=e:m=e}let h=f(m),g=s([0,1,2].map(e=>{let t=[...h],n=[...h];return t[e]+=.004,n[e]-=.004,r(t)-r(n)}));i.push(...h),a.push(...g)}return{P:new Float32Array(i),N:new Float32Array(a),nu:e,nv:t,n:i.length/3}}function rc(e,t,n,r,i,a,o,s,c,l,u,d=10){let f=J.d,p=J.n,m=p*14;for(let p=0;p<e.n;p++){let h=p*3,g=e.P[h],_=e.P[h+1],v=e.P[h+2],y=e.N[h],b=e.N[h+1],x=e.N[h+2],S=_*o;for(let e=0;e<3;e++)f[m+e]=t[e]+(n[e]*g+r[e]*S+i[e]*v)*a,f[m+3+e]=n[e]*y+r[e]*b+i[e]*x;f[m+6]=g,f[m+7]=_,f[m+8]=v,f[m+9]=s,f[m+10]=d,f[m+11]=c,f[m+12]=l,f[m+13]=u,m+=14}if(J.n+=e.n,q.need)for(let t=0;t<e.nu;t++)for(let n=0;n<e.nv;n++){let r=p+t*(e.nv+1)+n,i=r+e.nv+1;q.idx.push(r,i,r+1,r+1,i,i+1)}}function ic(e,t){let n=[J.d,J.n,q.idx,q.need],r=new Float32Array(e*14);J.d=r,J.n=0,q.idx=[],q.need=!0,t();let i=J.n,a=q.idx;if([J.d,J.n,q.idx,q.need]=n,i>e)throw Error(`A cast needs room for ${i} vertices, not ${e}`);return{d:r.slice(0,i*14),n:i,idx:a}}function ac(e,t,n,r,i,a,o=1){let s=J.d,c=J.n;s.set(e.d,c*14);for(let l=0;l<e.n;l++){let u=l*14,d=(c+l)*14,f=e.d[u]*a,p=e.d[u+1]*a*o,m=e.d[u+2]*a,h=e.d[u+3],g=e.d[u+4],_=e.d[u+5];for(let e=0;e<3;e++)s[d+e]=t[e]+n[e]*f+r[e]*p+i[e]*m,s[d+3+e]=n[e]*h+r[e]*g+i[e]*_}if(J.n+=e.n,q.need)for(let t of e.idx)q.idx.push(c+t)}function oc(e,t,n,r){for(let i=e;i<J.n;i++){let e=i*14,a=r?.(J.d,e)??[J.d[e+6],J.d[e+7],0];J.d.set([a[0],a[1],a[2],n,t,0,1,1],e+6)}}var sc=(e,t)=>[e[t],e[t+1],e[t+2]];function cc(e,t,n,r){let i=.001;lc(e,t,(e,t)=>{let a=n(e,t),o=n(Math.min(1,e+i),t),s=n(Math.max(0,e-i),t),c=n(e,t+i),l=n(e,t-i),u=[o[0]-s[0],o[1]-s[1],o[2]-s[2]],d=[c[0]-l[0],c[1]-l[1],c[2]-l[2]],f=[u[1]*d[2]-u[2]*d[1],u[2]*d[0]-u[0]*d[2],u[0]*d[1]-u[1]*d[0]],p=Math.hypot(...f)||1,m=r&&f[0]*(a[0]-r[0])+f[1]*(a[1]-r[1])+f[2]*(a[2]-r[2])<0?-p:p;K(J,...a,f[0]/m,p>1e-9?f[1]/m:1,f[2]/m,e,t,0,0,0,0,0,0)})}var J=ns(14e3);function lc(e,t,n){let r=J.n;for(let r=0;r<=e;r++)for(let i=0;i<=t;i++)n(r/e,i/t);for(let n=0;n<e;n++)for(let e=0;e<t;e++){let i=r+n*(t+1)+e,a=i+t+1;q.need&&q.idx.push(i,a,i+1,i+1,a,a+1)}}var uc={},dc=(e,t)=>uc[e*100+t]||(uc[e*100+t]=(()=>{let n=[];for(let r=0;r<=e;r++)for(let i=0;i<=t;i++){let a=r/e*Math.PI,o=i/t*k;n.push(Math.cos(a),Math.sin(a)*Math.cos(o),Math.sin(a)*Math.sin(o),r/e,i/t)}return new Float32Array(n)})());function fc(e,t,n,r,i,a,o,s,c,l,u=8,d=12){let f=dc(u,d),p=J.d,m=J.n,h=(u+1)*(d+1),g=m*14,_=t[0],v=t[1],y=t[2],b=n[0],x=n[1],S=n[2],C=r[0],ee=r[1],te=r[2];for(let t=0;t<h;t++){let n=t*5,r=f[n],u=f[n+1],d=f[n+2],m=r*i,h=u*a,w=d*o,T=r/i,E=u/a,ne=d/o,D=_*T+b*E+C*ne,re=v*T+x*E+ee*ne,O=y*T+S*E+te*ne,ie=1/(Math.sqrt(D*D+re*re+O*O)||1);p[g]=e[0]+_*m+b*h+C*w,p[g+1]=e[1]+v*m+x*h+ee*w,p[g+2]=e[2]+y*m+S*h+te*w,p[g+3]=D*ie,p[g+4]=re*ie,p[g+5]=O*ie,p[g+6]=l===1?f[n+4]:f[n+3],p[g+7]=l===1?f[n+3]:f[n+4],p[g+8]=l,p[g+9]=u,p[g+10]=s,p[g+11]=c,p[g+12]=0,p[g+13]=0,g+=14}if(J.n+=h,q.need)for(let e=0;e<u;e++)for(let t=0;t<d;t++){let n=m+e*(d+1)+t,r=n+d+1;q.idx.push(n,r,n+1,n+1,r,r+1)}}var pc=16,mc=8,hc=Array.from({length:9},(e,t)=>Math.cos(t/mc*k)),gc=Array.from({length:9},(e,t)=>Math.sin(t/mc*k));function _c(e,t){let n=e.length-1,r=J.n,i=(t,r)=>{let i=a(t,0,.9999)*n,o=i|0,s=i-o,c=e[Math.max(0,o-1)][r],l=e[o][r],u=e[o+1][r],d=e[Math.min(n,o+2)][r];return .5*(2*l+(u-c)*s+(2*c-5*l+4*u-d)*s*s+(3*l-c-3*u+d)*s*s*s)};for(let e=0;e<=pc;e++){let r=e/pc,s=Math.min(1,r+.03),c=Math.max(0,r-.03),l=i(r,0),u=i(r,1),d=i(r,2),f=i(s,0)-i(c,0),p=i(s,1)-i(c,1),m=i(s,2)-i(c,2),h=Math.hypot(f,p,m)||1;f/=h,p/=h,m/=h;let g=Math.hypot(m,f)||1,_=-m/g,v=f/g,y=p*v,b=m*_-f*v,x=-p*_,S=a(r,0,.9999)*n,C=S|0,ee=o(t[C],t[C+1],S-C)*(r>.985?.05:1);for(let e=0;e<=mc;e++){let t=hc[e],n=gc[e],i=_*t+y*n,a=b*n,o=v*t+x*n;K(J,l+i*ee,u+a*ee,d+o*ee,i,a,o,r,e/mc,2,0,4,0)}}if(q.need)for(let e=0;e<pc;e++)for(let t=0;t<mc;t++){let n=r+e*9+t,i=n+mc+1;q.idx.push(n,i,n+1,n+1,i,i+1)}}var el=9,tl=1,nl=4,rl=5,il=7,al=8,ol=.068,sl=[1,0,0],cl=[0,1,0],ll=[0,0,1],ul=e(()=>nc(34,30,[0,0,0],e=>{let t=g(h(e,[-.02,0,0],[.88,.53,.5]),h(e,[.32,-.1,0],[.52,.52,.48]),.25);return t=g(t,h(e,[-.72,.09,0],[.5,.25,.27]),.3),g(t,h(e,[.6,.27,0],[.4,.38,.38]),.25)})),dl=e(()=>nc(32,32,[0,0,0],e=>{let t=g(h(e,[.02,.03,0],[.48,.4,.37]),h(e,[-.26,-.03,0],[.42,.4,.37]),.2);return t=g(t,h(e,[.4,-.055,0],[.26,.15,.135]),.16)})),fl=e(()=>ic(420,()=>{let e=J.n;cc(10,14,(e,t)=>{let n=t*k,r=.115*(1-e)**.8+.003;return[.5+e*1.22,-.06-.03*e+Math.sin(n)*r*1.12,Math.cos(n)*r*.86]},[.9,-.07,0]),oc(e,el,nl,sc);for(let e of[1,-1]){let t=J.n;fc([.175,.055,e*.335],[.25,.1,e],cl,sl,.045,.082,.085,el,0,0,8,12),oc(t,el,tl)}})),pl=e(()=>ic(420,()=>{let e=J.n;cc(16,12,(e,t)=>{let n=o(.74,-1.2,e),r=.4*Math.sin(Math.min(1,e*1.9+.12)*Math.PI*.5)*(1-d(.35,1,e)*.93),i=(t-.5)*2,a=Math.sqrt(Math.max(0,1-i*i));return[n,.1+i*r+.08*e+.05*Math.sin(e*3),o(.39,.13,d(.35,1,e)**1.2)*(1-.18*i*i)+a*.085+.02-.12*(1-e)**6]},[-.2,.1,-1]),oc(e,el,al,(e,t)=>[e[t+6],e[t+7],0])})),ml=e(()=>ic(700,()=>{let e=J.n,t=[0,-.12,0];_c([[0,.14,0],[.01,.02,0],t],[.036,.03,.03]);for(let[e,n]of[[.2,-.05],[.2,.05],[-.12,0]])_c([t,[e*.55,-.135,n*.8],[e,-.175,n]],[.028,.026,.01]);oc(e,el,il)})),hl=e(()=>ic(200,()=>{let e=J.n;fc([0,0,0],sl,cl,ll,.5,.13,.07,el,0,0,10,10),cc(3,6,(e,t)=>[-.46-e*.17,(t-.5)*(.08+e*.3),0]),oc(e,el,rl,sc)})),gl=()=>void[ul(),dl(),fl(),pl(),ml(),hl()],_l=(e,t)=>e.map(e=>e*t),eu=2.22,tu=.136,nu=lt(.41,.7),ru={a:0,hy:0,hp:.2,hr:0,rl:0,tw:0,bl:0,hap:0,nb:3,dip:0,kb:0,ka:0,up:0,ds:0,t:i(50,90),sw:0,rt:6,k:0},iu=()=>T.cat&&!A.raining&&(T.theme!==`winter`||T.weather!==`rain`),au=()=>{let[e,t,n]=ia(eu,0);return W(nu,e,t,n,tu*1.86,-.17,-.136*.74)},ou=r(`
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec4 aU;
layout(location = 3) in vec4 aI;
out vec3 vP, vN;
out vec4 vU;
flat out vec4 vI;
uniform int uShadow;
uniform float uShell;
`+oo+so+`
uniform vec4 uPad[9];
void main() {
  vec3 p = aP, n = aN;
  if (aI.x<2.5&&aI.z>.5) {
    /* Lily pads are modelled around their own centre; aI.z says which pad, aI.w whether it turns with it */
    vec4 pad = uPad[int(aI.z-.5)];
    if (aI.w>.5) {
      mat2 turn = mat2(pad.z, pad.w, -pad.w, pad.z);
      p.xz = turn*p.xz;
      n.xz = turn*n.xz;
    }
    p.xz += pad.xy;
  }
  vec2 g = (p.xz-GR.xy)/GR.zw;
  p.y += clamp(wave(g), -.03, .03)*.9*smoothstep(.30, .08, p.y)*step(aI.x, 9.5);
  if (aI.x>9.5&&uShell>0.) {
    float pt = aU.w, ln = pt<.5?.072:pt<1.5?.045*smoothstep(.62, .05, aU.x)+.012:pt<2.5?.014:pt<3.5?.026*(1.-aU.x*.6):pt<4.5?.070:0.;
    p += (normalize(aN)+vec3(0., -.45, 0.)*uShell)*uShell*ln*.136;
  }
  vP = p;
  vN = n;
  vU = aU;
  vI = aI;
  if (uShadow == 1) {
    p.xz += vec2(.12, .02);
    p.y = -.3;
  }
  if (uShadow == 2)p.y = -p.y;
  gl_Position = proj(p);
}
`,`
in vec3 vP, vN;
in vec4 vU;
flat in vec4 vI;
out vec4 o;
uniform int uShadow;
uniform float uT, uWet, uNight;
uniform vec2 uFace;
uniform float uShell, uSun;
`+lo+uo+po+ho+fo+`
float goboC(vec3 p) {
  vec2 q = p.xz-uL.xz/uL.y*p.y;
  float n = fbm(q*1.25+vec2(4.+uT*.012, 1.7));
  float b = .13*smoothstep(.5, .9, q.x)*smoothstep(-3.2, -2.9, q.y)*smoothstep(-1.9, -2.2, q.y)+.04*smoothstep(.4, 1.4, q.x)*smoothstep(-4.8, -5.2, q.y);
  return smoothstep(.41, .54, n+b)*uSun;
}
/* Raises a surface by h metres, for detail finer than the model */
vec3 bump(vec3 N, float h) {
  vec3 dx = dFdx(vP), dy = dFdy(vP), a = cross(dy, N), b = cross(N, dx);
  float det = dot(dx, a);
  vec3 g = sign(det)*(dFdx(h)*a+dFdy(h)*b);
  return normalize(abs(det)*N-g);
}
/* Plates of a turtle shell seen from above: distance to the nearest seam, brightness, angle and number of the plate */
vec4 scutes(vec2 p) {
  float az = abs(p.y), rim = length(p/vec2(.99, .79-.05*p.x));
  float zig = abs(fract(p.x*2.6+.30)-.5)*2., spine = .165+.085*(1.-zig);
  float d, id;
  vec2 mid;
  if (rim>.845) {
    float a = atan(p.y/.79, p.x)/6.28318*24., f = fract(a);
    d = min(min(f, 1.-f)*.24, rim-.845);
    id = floor(a)+40.;
    mid = vec2(cos((floor(a)+.5)/24.*6.28318), sin((floor(a)+.5)/24.*6.28318))*vec2(.95, .76);
  } else if(az<spine) {
    float f = fract(p.x*2.6-.20);
    d = min(min(f, 1.-f)/2.6, (spine-az)*.85);
    id = floor(p.x*2.6-.20);
    mid = vec2((id+.5+.20)/2.6-.12, 0.);
  } else {
    float x = p.x*(1.-.22*(az-.2))*2.6+.30, f = fract(x);
    d = min(min(f, 1.-f)/2.6, min((az-spine)*.85, (.845-rim)*.78));
    id = floor(x)+(p.y>0.?10.:20.);
    mid = vec2((floor(x)+.5-.30)/2.6-.10, sign(p.y)*.42);
  }
  vec2 v = p-mid;
  return vec4(d, h1(vec2(id, 5.)), atan(v.y, v.x)*2., id);
}
void main() {
  if (uUnder>.5&&vP.y>.03&&vI.x<7.)discard;
  if (uShadow == 1) {
    o = vec4(1);
    return;
  }
  vec3 V = normalize(uCP-vP), N = normalize(vN);
  if (dot(N, V)<0.)N = -N;
  vec3 L = uL;
  vec3 c;
  float spec = .0, g = 30., al = 1.;
  float sd = vI.y;
  if (vI.x<.5) {
    /* Lily pad */
    float r = vU.x, a = vU.y;
    float k = 11.;
    float va = abs(fract(a/6.2831853*k+.5)-.5)/k*6.2831853*r;
    float vein = 1.-smoothstep(.004, .020, va);
    float fork = 0.;
    {
      float a2 = abs(fract(a/6.2831853*k)-.5)/k*6.2831853;
      fork = (1.-smoothstep(.003, .014, abs(a2-(r-.55)*.28)*r))*step(.55, r);
    }
    vein = max(vein, fork*.6)*(1.-smoothstep(.85, 1., r)*.7);
    float n = fbm(vP.xz*22.+sd*9.);
    c = mix(vec3(.050, .105, .022), vec3(.115, .19, .040), n);
    c = mix(c, vec3(.24, .25, .06), smoothstep(.5, .8, fbm(vP.xz*9.+sd*50.))*.6);
    c = mix(c, vec3(.20, .27, .09), vein*.30);
    c = mix(c, vec3(.30, .13, .06), smoothstep(.975, 1., r)*.45);
    c *= .72+.5*fbm(vec2(a*2., r*2.5)+sd*20.);
    c = mix(c, vec3(.3, .36, .14), 1.-smoothstep(.02, .05, r));
    N = normalize(N+vec3(n-.5, 0, fbm(vP.xz*22.+40.)-.5)*.5);
    spec = .10;
    g = 9.;
    vec2 dc = vP.xz*26.+sd*3.;
    vec2 id = floor(dc);
    vec2 h = h2(id);
    vec2 q = fract(dc)-.25-.5*h;
    float rad = .10+.13*h.x;
    float dd = length(q);
    if (h.y>.74-.25*uWet&&r<.9&&dd<rad) {
      float z = sqrt(1.-dd*dd/rad/rad);
      N = normalize(vec3(q.x/rad, z*.9, q.y/rad));
      spec = .9;
      g = 60.;
      c *= 1.12;
    }
  } else if(vI.x<1.5) {
    /* Petal */
    float t = vU.x;
    c = mix(vec3(.97, .86, .84), vec3(.86, .42, .58), smoothstep(.2, 1., t));
    c *= .95+.05*sin(vU.y*26.);
    c = c*c;
    c *= .55+.5*t;
    c *= .95;
    spec = .1;
  } else if(vI.x<2.5) {
    c = vec3(.85, .52, .06);
    c *= .7+.6*h1(floor(vU.xy*40.));
  } else if(vI.x<3.5) {
    c = vec3(.30, .14, .045)*(.8+.5*h1(floor(vP.xz*300.)));
    spec = .25;
  } else if(vI.x<4.5) {
    /* Frog */
    float n = fbm(vU.xy*vec2(7., 9.)+3.);
    if (vU.z<.5) {
      c = mix(vec3(.085, .16, .025), vec3(.15, .245, .045), n);
      c = mix(c, vec3(.03, .05, .012), .85*smoothstep(.54, .66, fbm(vU.xy*vec2(9., 13.)+8.)));
      c = mix(vec3(.50, .50, .28), c, smoothstep(-.35, .15, vU.w));
    } else if(vU.z<1.5) {
      c = vec3(.55, .40, .07);
      c = mix(c, vec3(.004), step(abs(vU.x-.5), .30)*step(vU.y, .62));
    } else {
      c = mix(vec3(.085, .15, .025), vec3(.15, .23, .045), n);
      c *= 1.-.45*smoothstep(.55, .66, fbm(vec2(vU.x*8., vU.y*3.)+6.));
    }
    spec = .5;
    g = 34.;
  } else if(vI.x<5.5) {
    /* Butterfly wing */
    float e = vU.x, a = vU.y;
    vec3 b1 = sd<.5?vec3(.86, .36, .04):vec3(.88, .86, .62);
    vec3 dk = vec3(.018, .014, .012);
    c = b1*(.8+.3*(1.-e));
    float vein = smoothstep(.10, .03, abs(fract(a*7.)-.5))*step(.2, e);
    c = mix(c, dk, vein*(sd<.5?.85:.25));
    float bor = smoothstep(sd<.5?.74:.86, sd<.5?.80:.93, e+.05*sin(a*40.));
    c = mix(c, dk, bor);
    if (sd<.5)c = mix(c, vec3(.5), bor*step(length(vec2(fract(a*13.)-.5, (e-.9)*9.)), .25));
    c += b1*.10*uAmbC;
  } else if(vI.x<6.5) {
    c = sd<.5?vec3(.62, .045, .02):vec3(.05, .035, .02);
    if (vU.z>.5)c = vec3(.20, .02, .015);
    c *= .85+.3*step(.5, fract(vU.x*9.));
    spec = .7;
    g = 40.;
  } else if(vI.x>9.5) {
    /* Cat: coat and face are painted from positions on the body */
    vec3 q = vU.xyz;
    float pt = vU.w, az = abs(q.z);
    float nz = fbm(q.xz*3.1+q.y*2.3+4.), fu = fbm(q.zx*vec2(30., 17.)+q.y*23.);
    vec3 wt = vec3(.70, .655, .585), ba, sp, ir;
    float tab = 1.;
    if (sd<.5) {
      ba = vec3(.56, .285, .105);
      sp = vec3(.30, .115, .032);
      ir = vec3(.42, .50, .10);
    } else if(sd<1.5) {
      ba = vec3(.026, .023, .022);
      sp = ba;
      ir = vec3(.85, .52, .05);
      tab = 0.;
    } else if(sd<2.5) {
      ba = wt;
      sp = wt;
      ir = vec3(.36, .52, .16);
      tab = 0.;
    } else if(sd<3.5) {
      ba = vec3(.275, .245, .210);
      sp = vec3(.070, .060, .052);
      ir = vec3(.45, .52, .14);
    } else if(sd<4.5) {
      ba = wt;
      sp = wt;
      ir = vec3(.12, .40, .72);
      tab = 0.;
    } else if(sd<5.5) {
      ba = vec3(.62, .50, .36);
      sp = ba;
      ir = vec3(.10, .38, .78);
      tab = 0.;
    } else if(sd<6.5) {
      ba = vec3(.030, .028, .032);
      sp = ba;
      ir = vec3(.50, .60, .10);
      tab = 0.;
    } else {
      ba = vec3(.46, .29, .125);
      sp = vec3(.060, .033, .016);
      ir = vec3(.40, .55, .16);
    }
    if (uFace.y>.5)ir = uFace.y<1.5?vec3(.86, .55, .05):uFace.y<2.5?vec3(.30, .56, .10):uFace.y<3.5?vec3(.10, .40, .78):vec3(.72, .24, .03);
    float st = 0., w = 0.;
    float L_ = .0;
    if (pt<.5) {
      st = smoothstep(.35, .75, sin(q.x*10.5+az*1.6+nz*2.2))*smoothstep(.45, .85, q.y);
      w = max(smoothstep(.55, .80, q.x+(nz-.5)*.3)*smoothstep(1.05, .75, q.y), smoothstep(.34, .16, q.y));
    } else if(pt<1.5) {
      st = smoothstep(.45, .80, cos(q.z*30.))*smoothstep(.32, .24, az)*smoothstep(.24, .34, q.y)*smoothstep(-.35, .0, q.x);
      st = max(st, smoothstep(.5, .8, sin(q.y*24.+1.))*smoothstep(.50, .60, az)*smoothstep(.12, .0, q.y));
      w = smoothstep(1.12, .92, length(vec2(q.z/.21, (q.y+.19)/.155)))*step(.1, q.x);
      w = max(w, smoothstep(.075, .045, az-.10*smoothstep(.1, -.15, q.y))*smoothstep(.30, .10, q.y)*step(.1, q.x)*(sd<.5||sd>1.5&&sd<2.5?1.:0.));
      w = max(w, smoothstep(-.24, -.34, q.y));
    } else if(pt<2.5)w = 0.;
    else if(pt<3.5) {
      st = smoothstep(.4, .7, sin(q.x*21.));
      w = smoothstep(.58, .70, q.x);
    } else {
      st = smoothstep(.2, .5, sin(q.x*32.));
      w = smoothstep(.84, .90, q.x)*(sd>2.5?0.:1.);
    }
    if (sd>6.5&&pt<.5) {
      vec2 k = vec2(q.x, q.y+az*.8)*vec2(4.3, 5.);
      k.x += .5*mod(floor(k.y), 2.);
      vec2 ki = floor(k), kh = h2(ki+3.);
      float kd = length((fract(k)-.5-(kh-.5)*.28)*vec2(1., 1.25))+(nz-.5)*.12;
      st = smoothstep(.36, .29, kd)*smoothstep(.25, .45, q.y);
      c = mix(ba, sp, st);
      c = mix(c, vec3(.33, .155, .05), smoothstep(.21, .14, kd)*st);
    } else c = mix(ba, sp, st*tab*.85);
    if (sd>1.5&&sd<2.5) {
      float a1, a2;
      if (pt<.5) {
        a1 = length((q-vec3(-.72, .95, -.32))/vec3(.52, .5, .52));
        a2 = min(length((q-vec3(.12, 1.1, .35))/vec3(.38, .5, .42)), length((q-vec3(-1.0, .7, .55))/vec3(.34, .4, .4)));
      } else if(pt<1.5) {
        a1 = length((q-vec3(.0, .42, -.42))/vec3(.62, .42, .42));
        a2 = length((q-vec3(-.02, .45, .46))/vec3(.62, .40, .40));
      } else if(pt<2.5) {
        a1 = q.z<9.?2.:2.;
        a2 = 2.;
        c = vI.z<0.?c:mix(vec3(.53, .245, .075), vec3(.035, .031, .032), step(0., q.z-10.));
      } else {
        a1 = pt>3.5?abs(q.x-.32)/.22:2.;
        a2 = pt>3.5?abs(q.x-.72)/.16:2.;
      }
      float e_ = (nz-.5)*.5;
      c = mix(c, vec3(.53, .245, .075), smoothstep(1.06, .96, a1+e_));
      c = mix(c, vec3(.035, .031, .032), smoothstep(1.06, .96, a2+e_));
    }
    if (sd>.5&&sd<1.5)w = pt<.5?smoothstep(.66, .84, q.x)*smoothstep(.62, .45, q.y)*smoothstep(.34, .2, az):0.;
    if (!(sd>1.5&&sd<2.5&&(pt<2.5)))c = mix(c, wt, w);
    else c = mix(c, wt, w*step(.5, pt));
    if (sd>4.5&&sd<5.5) {
      float dk = pt<.5?smoothstep(.55, .2, q.y)*.25+smoothstep(.2, -1.2, q.x)*.25:pt<1.5?smoothstep(1.15, .55, length(vec2(q.z/.52, (q.y+.05)/.36)))*step(.0, q.x):pt<2.5?1.:pt<3.5?smoothstep(.1, .6, q.x):.95;
      c = mix(ba, vec3(.095, .050, .032), dk*.93);
    }
    if (sd>5.5&&sd<6.5) {
      float tw_ = pt<.5?smoothstep(.50, .72, q.x+(nz-.5)*.15)*smoothstep(.42, .28, az):pt<1.5?w*smoothstep(-.02, -.06, q.y-.05*step(az, .05)):pt<2.5?0.:pt<3.5?smoothstep(.60, .72, q.x):smoothstep(.90, .95, q.x);
      c = mix(ba, wt, tw_);
    }
    if (pt<4.5) {
      float sn_ = vn(q.xz*vec2(25., 44.)+q.y*21.)*.55+vn(q.zy*vec2(43., 24.)-q.x*18.+7.)*.45;
      if (pt>2.5)sn_ = mix(.5, vn(vec2(q.x*30., q.y*16.)), .45);
      if (uShell>0.) {
        if (pt>.5&&pt<1.5&&q.x>.2&&(length(vec2(az-.235, q.y-.06))<.15||length(vec2(az, q.y+.10))<.10))discard;
        al = smoothstep(.22+.42*uShell, .36+.42*uShell, sn_)*(1.-.35*uShell);
        if (al<.03)discard;
      }
      c *= mix(.62, 1.12, uShell)*(.80+.40*sn_);
      c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, .94)*vec3(1.07, 1., .93);
      float oc = pt<.5?mix(.38, 1., smoothstep(.02, .62, q.y))*mix(1., .55, smoothstep(.55, .95, q.x)*smoothstep(1.1, .7, q.y)):pt<1.5?mix(.62, 1., smoothstep(-.38, .05, q.y)):pt<3.5&&pt>2.5?mix(.55, .95, q.x):1.;
      c *= oc;
    } else if(uShell>0.)discard;
    spec = .03;
    g = 9.;
    float px = max(fwidth(q.y)+fwidth(q.z), .004)*.6;
    if (pt>1.5&&pt<2.5) {
      float zz = q.z>5.?q.z-11.:q.z;
      float in_ = smoothstep(.80, .55, abs(q.y))*smoothstep(.86, .62, q.x)*step(.15, zz);
      c = mix(c, vec3(.42, .21, .18)*(.7+.35*q.x), in_*.75);
    }
    if (pt>4.5) {
      c = vec3(.62);
    }
    if (pt>.5&&pt<1.5&&q.x>.12) {
      float bk = sd>.5&&sd<1.5||sd>4.5&&sd<5.5?1.:0., be = max(bk, sd>5.5&&sd<6.5?1.:0.);
      c = mix(c, vec3(.86, .34, .32), .38*exp(-((az-.44)*(az-.44)+(q.y+.125)*(q.y+.125))/.0065)*(1.-be)*step(1.5, uFace.x));
      vec2 e = vec2((az-.225)/.112, (q.y-.058)/.118);
      float op = vI.w;
      if (op>.12&&uFace.x<1.5) {
        /* Sharp and sleepy eyes: almond shaped, with lifted corners */
        float sl = uFace.x>.5?1.:0., tl = mix(.30, .10, sl);
        vec2 p_ = vec2(az-.232, q.y-.060);
        p_ = mat2(cos(tl), -sin(tl), sin(tl), cos(tl))*p_;
        float W_ = .118, hu = mix(.066, .018, sl)*op, hl = mix(.060, .066, sl)*op;
        p_.y += .018*p_.x/W_;
        float R1 = (W_*W_+hu*hu)/(2.*hu), R2 = (W_*W_+hl*hl)/(2.*hl);
        float D_ = max(length(p_+vec2(0., R1-hu))-R1, length(p_-vec2(0., R2-hl))-R2);
        float lid = smoothstep(.030+px, .030-px, D_)*smoothstep(-.035, .02, p_.y+.02);
        c = mix(c, vec3(.018, .011, .009), max(smoothstep(.017+px, .017-px, D_), lid));
        vec2 ip = vec2(p_.x*cos(tl)+p_.y*sin(tl), q.y-.056);
        float rr = length(ip)/.095;
        vec3 ey = mix(ir*1.45, ir*.60, smoothstep(.25, 1., rr));
        ey = mix(ey, ir*.30, smoothstep(.0, .055, p_.y+.018*sl));
        float pw = mix(mix(.021, .034, sl), .056, uNight);
        ey = mix(ey, vec3(.004), smoothstep(pw+px, pw-px, length(vec2(ip.x, ip.y*pw/.070))));
        ey = mix(ey, vec3(1.7), smoothstep(.014+px, .014-px, length(vec2(q.z-(q.z>0.?.232:-.232)-.026, q.y-mix(.084, .058, sl)))));
        float em = smoothstep(px, -px, D_);
        c = mix(c, ey, em);
        spec = mix(spec, .7, em);
        g = mix(g, 70., em);
      } else if(op>.12) {
        float d = length(vec2(e.x, e.y/op));
        float k = px/.112;
        c = mix(c, vec3(.020, .012, .010), smoothstep(1.15+k, 1.15-k, d));
        vec3 ey = mix(ir*1.0, ir*.42, smoothstep(-.7, .8, e.y));
        ey = mix(ey, vec3(.006, .005, .006), smoothstep(1.+k, 1.-k, length((e-vec2(0., .06))/vec2(.84, .87))));
        float zs = (q.z-(q.z>0.?.225:-.225))/.112;
        ey = mix(ey, vec3(1.6), smoothstep(.20+k, .20-k, length(vec2(zs-.30, e.y-.38))));
        ey = mix(ey, vec3(.5), smoothstep(.12+k, .12-k, length(vec2(zs+.32, e.y+.38))));
        float em = smoothstep(1.+k, 1.-k, d);
        c = mix(c, ey, em);
        spec = mix(spec, .9, em);
        g = mix(g, 70., em);
      } else {
        float yy = .045+.075*(1.-e.x*e.x)-.035;
        float ln = smoothstep(.026+px, .026-px, abs(q.y-yy))*step(abs(e.x), 1.);
        c = mix(c, be>.5?vec3(.36, .31, .29):vec3(.045, .025, .018), ln);
      }
      c = mix(c, vec3(.46, .17, .15), smoothstep(1.+px*14., 1.-px*14., length(vec2(q.z/(.066+.35*(q.y+.085)), (q.y+.085)/.044))));
      vec2 m_ = vec2(az-.060, q.y+.150);
      float mo = smoothstep(.013+px, .013-px, abs(length(m_)-.060))*step(m_.y, .004);
      mo = max(mo, smoothstep(.012+px, .012-px, az)*step(-.150, q.y)*step(q.y, -.115));
      c = mix(c, bk>.5?vec3(.30, .24, .23):vec3(.16, .055, .045), mo*.9);
    }
    c += pow(1.-max(dot(N, V), 0.), 3.)*.012*(uAmbC+uSunC*.4);
    al *= vI.z;
  } else if(vI.x>7.5&&vI.x<8.5) {
    /* Turtle. Shell and head are painted from positions on the model; vU.w says which part */
    float pt = vU.w;
    vec3 q = vU.xyz;
    float n = fbm(q.xz*7.+q.y*5.+2.);
    if (pt<.5) {
      vec4 s = scutes(q.xz);
      float w = fwidth(s.x)+.002, groove = 1.-smoothstep(.006, .022+w, s.x), rings = .5+.5*sin(s.x*115.+n*5.);
      float close = 1.-smoothstep(.010, .035, w);
      c = mix(vec3(.052, .044, .016), vec3(.125, .098, .034), n);
      c = mix(c, vec3(.205, .165, .050), smoothstep(.035, .13, s.x)*(.35+.4*s.y));
      /* Worn yellow rays from the middle of each plate */
      c = mix(c, vec3(.36, .27, .070), smoothstep(.50, .95, vn(vec2(s.z*1.7+s.w*7., s.w*13.)+n*.8))*smoothstep(.02, .07, s.x)*smoothstep(.17, .08, s.x)*.42);
      c *= 1.-.14*rings*close*smoothstep(.015, .05, s.x);
      c = mix(c, vec3(.018, .014, .006), groove*.88);
      c = mix(c, vec3(.045, .085, .016), smoothstep(.56, .74, fbm(q.xz*5.+11.))*smoothstep(-.05, .25, q.y)*.45);
      N = bump(N, -groove*.0005+n*.0009);
      spec = .42;
      g = 34.;
    } else if(pt<1.5) {
      c = mix(vec3(.38, .29, .09), vec3(.05, .042, .02), smoothstep(.45, .6, n));
      spec = .2;
    } else if(pt<4.) {
      /* Skin: dark olive with thin yellow lines and small scales */
      vec2 k = pt<2.5?vec2(q.x*40., (atan(q.y, abs(q.z))+q.x*.6)*12.):vec2(q.x*27., q.y*19.+q.z*3.);
      vec4 s = scaleAt(k);
      float e = length(s.xy*vec2(.62, 1.55)), close = 1.-smoothstep(.25, .6, max(fwidth(k.x), fwidth(k.y)));
      c = mix(vec3(.034, .040, .017), vec3(.080, .088, .034), n);
      c *= 1.+close*(.22*h1(s.zw+floor(q.z))-.34*smoothstep(.7, 1., e));
      N = bump(N, n*.0007);
      float line;
      if (pt<2.5) {
        float az = abs(q.z);
        float h = q.y-.02-.10*q.x;
        line = smoothstep(.40, .85, sin((q.y+.05*sin(q.x*9.))*84.+1.2))*smoothstep(.05, .09, az);
        line = max(line, smoothstep(.60, .95, sin(q.z*62.))*smoothstep(.10, .13, q.y)*.6);
        c = mix(c, vec3(.50, .40, .075), line*.72);
        /* The red mark behind the eye */
        float ear = length(vec2((q.x+.115)*.42, h+.004))/.030;
        c = mix(c, vec3(.52, .055, .018), smoothstep(1.1, .8, ear)*step(.07, az));
        /* Beak and nostrils */
        float jaw = abs(q.y+.052-.02*smoothstep(.2, .0, q.x));
        c *= 1.-.7*smoothstep(.0085, .003, jaw)*smoothstep(-.02, .06, q.x);
        c = mix(c, vec3(.004), smoothstep(.0105, .006, length(vec2(q.z-sign(q.z)*.022, q.y-.028)))*step(.29, q.x));
      } else {
        line = smoothstep(.80, .97, sin(q.y*31.4+n*2.5+q.z))*smoothstep(1.02, .85, q.x);
        c = mix(c, vec3(.44, .36, .07), line*.62);
      }
      spec = .38;
      g = 30.;
    } else if(pt<4.5) {
      c = mix(vec3(.020, .017, .012), vec3(.16, .13, .085), q.x*.5);
      spec = .5;
    } else if(pt<5.5) {
      float r = q.x;
      c = mix(vec3(.42, .40, .07), vec3(.10, .09, .02), smoothstep(.42, .62, r));
      c = mix(vec3(.003), c, smoothstep(.17, .22, r));
      c = mix(c, vec3(.004), smoothstep(.10, .05, abs(vU.y-.5)*(1.+r)-.0)*step(.17, r)*step(r, .55));
      spec = 1.3;
      g = 80.;
    } else {
      /* Neck: loose skin in folds */
      float fold = .5+.5*sin(q.x*46.+sin(q.y*12.)*1.5);
      c = mix(vec3(.034, .040, .017), vec3(.085, .092, .036), n)*(.65+.45*fold);
      c = mix(c, vec3(.48, .39, .075), smoothstep(.55, .9, sin(q.y*50.27+.6))*.65);
      N = bump(N, fold*.0009);
      spec = .3;
    }
    if (vP.y<-.004) {
      c *= exp(vP.y*vec3(3.2, 2.2, 3.6));
      al = exp(vP.y*2.6);
    }
  } else if(vI.x>8.5) {
    /* Kingfisher */
    float pt = vU.w, sheen = pow(1.-max(dot(N, V), 0.), 1.5);
    vec3 q = vU.xyz;
    vec3 azure = mix(vec3(.004, .33, .62), vec3(.004, .52, .60), sheen), deep = mix(vec3(.004, .075, .20), vec3(.004, .15, .22), sheen), rust = vec3(.60, .165, .022), cream = vec3(.82, .76, .64);
    spec = .16;
    g = 14.;
    if (pt<.5||pt>2.5&&pt<3.5) {
      bool hd = pt>1.;
      float az = abs(q.z);
      vec2 k = hd?vec2(-q.x*17., (hd&&q.y>.1?q.z:q.y)*15.):vec2(-q.x*12., atan(q.z, q.y)*4.5);
      vec4 s = scaleAt(k);
      float e = length(s.xy*vec2(.62, 1.55)), close = 1.-smoothstep(.25, .6, max(fwidth(k.x), fwidth(k.y)));
      float soft = fbm(q.xy*vec2(9., 26.)+q.z*17.), j = (soft-.5)*.10;
      if (hd) {
        /* Blue cap with bright bars, rusty cheek, white flash behind it, blue moustache, white chin */
        vec3 cap = mix(deep, azure, .85*smoothstep(.55, .95, e)*close*.8+.35*(1.-close));
        c = cap;
        float line = .075+.10*smoothstep(.1, -.4, q.x)+j;
        float cheek = smoothstep(line+.03, line-.03, q.y);
        c = mix(c, rust, cheek);
        c = mix(c, cream, cheek*smoothstep(-.24, -.31, q.x+j)*smoothstep(.10, .15, az));
        c = mix(c, vec3(.010, .010, .012), smoothstep(.050, .034, abs(q.y-.030-.05*(q.x-.3)))*smoothstep(.20, .26, q.x)*smoothstep(.50, .42, q.x)*.9);
        float bar = q.y+.155+.10*(q.x+.1);
        c = mix(c, cap*1.1, smoothstep(.075, .05, abs(bar+j))*smoothstep(.36, .22, q.x)*step(.08, az));
        c = mix(c, cream, smoothstep(-.215, -.26, bar-.155+.02+j));
        c = mix(c, cap, smoothstep(-.40, -.46, q.x+j)*smoothstep(-.35, -.2, q.y));
      } else {
        c = mix(rust*(.85+.35*soft), deep, smoothstep(.14, .24, q.y+j-.12*q.x));
        c = mix(c, azure*1.25, smoothstep(.19, .11, az+j*.6)*smoothstep(.12, .24, q.y));
        c = mix(c, cream, smoothstep(.58, .74, q.x+j)*smoothstep(.02, .16, q.y+j)*smoothstep(.50, .40, q.y));
      }
      c *= 1.-close*.10*smoothstep(.75, 1., e);
      /* Down: fine hairs that lie back */
      float hair = vn(vec2(q.x*16., (hd?q.y:atan(q.z, q.y))*(hd?95.:48.)+q.z*9.));
      c *= .74+.24*soft+.30*hair;
      N = bump(N, soft*.0012);
    } else if(pt<1.5) {
      c = mix(vec3(.006, .004, .003), vec3(.05, .03, .02), smoothstep(.45, .6, q.x));
      spec = 1.6;
      g = 90.;
    } else if(pt<2.5||pt>7.5) {
      /* Wing: rows of small dotted coverts, then long flight feathers. u runs to the tip, v from front to back */
      bool open_ = pt<2.5;
      float u = q.x, v = q.y;
      vec2 k = open_?vec2(v*15., u*20.):vec2(u*17., v*9.);
      vec4 s = scaleAt(k);
      float e = length(s.xy*vec2(.62, 1.55)), close = 1.-smoothstep(.25, .6, max(fwidth(k.x), fwidth(k.y)));
      float quill = open_?smoothstep(.40, .46, v+.12*u):smoothstep(.44, .52, u+(v-.5)*(v-.5)*.5);
      vec3 cover = mix(deep*1.25, azure, smoothstep(.36, .20, length(s.xy-vec2(.95, 0.)))*close);
      cover *= 1.-close*.25*smoothstep(.8, 1., e);
      float f = open_?u*17.-v*6.+6.:v*9.+u*1.5, vane = fract(f), shaft = smoothstep(.10, .03, abs(vane-.35));
      vec3 long_ = mix(vec3(.004, .060, .10), vec3(.008, .20, .27), smoothstep(.0, .9, vane))*(.8+.4*h1(vec2(floor(f), 3.)));
      long_ = mix(long_, vec3(.012, .012, .014), open_?smoothstep(.55, 1., u)*.7:smoothstep(.6, 1., u)*.75);
      long_ = mix(long_, vec3(.05, .05, .055), shaft*.5);
      if (open_&&N.y*sign(uCP.y-vP.y)<-.2)long_ = mix(long_, rust, .6*smoothstep(.55, .2, v));
      c = mix(cover, long_, quill);
      if (open_) {
        /* Feather tips stand apart */
        float tip = .985-.075*pow(abs(vane-.5)*2., 2.)-(u>.55?.10*smoothstep(.30, .5, abs(vane-.5))*(u-.55)*4.:0.);
        if (v>tip&&v>.6)discard;
      }
      N = bump(N, smoothstep(.0, .3, vane)*smoothstep(1., .7, vane)*(open_?.0003:.0007)*quill);
      spec = .22;
    } else if(pt<4.5) {
      /* Bill: black, with a seam between the halves */
      c = mix(vec3(.012, .011, .012), vec3(.045, .040, .038), smoothstep(.02, .12, abs(q.z)));
      c *= 1.-.75*smoothstep(.012, .004, abs(q.y+.062+.03*(q.x-.5)/1.22));
      spec = .55;
      g = 40.;
    } else if(pt<5.5) {
      c = mix(vec3(.30, .34, .36), vec3(.62, .66, .66), smoothstep(.05, -.08, q.y));
      c = mix(c, vec3(.06, .09, .08), smoothstep(.03, .09, q.y));
      c = mix(c, vec3(.004), smoothstep(.03, .02, length(q.xy-vec2(.38, .02))));
      spec = 1.1;
      g = 30.;
    } else if(pt<6.5) {
      float f = q.y*7., vane = fract(f);
      c = mix(deep, azure, .25+.35*vane)*(.8+.4*h1(vec2(floor(f), 9.)));
      c = mix(c, vec3(.01, .02, .04), smoothstep(.75, 1., q.x)*.6);
    } else {
      c = vec3(.58, .080, .022)*(.75+.35*step(.45, fract(q.x*7.)));
      spec = .3;
    }
  } else {
    /* Dragonfly wing: clear, with veins */
    float e = vU.x, a = vU.y;
    float ln = max(smoothstep(.16, .04, abs(fract(e*15.+a*2.)-.5)), smoothstep(.14, .04, abs(fract(a*4.)-.5)));
    c = mix(vec3(.86, .93, .92), vec3(.20, .17, .14), ln*.55);
    al = mix(.50, .78, ln);
    if (e>.84&&e<.93&&a<.3) {
      c = vec3(.25, .02, .01);
      al = .9;
    }
    al *= vU.z;
    c = mix(c, vec3(.30, .10, .02), smoothstep(.22, .05, e)*.8);
    spec = .8;
    g = 18.;
  }
  float dap = mix(mix(.55, 1.3, smoothstep(.34, .62, fbm(vP.xz*1.5+vec2(uT*.02, 3.)))), .62, uWet);
  if (vI.x>9.5)dap = mix(mix(.10, 1.75, goboC(vP)), .62, uWet);
  float nl = clamp(dot(N, L)*.8+.2, 0., 1.);
  vec3 amb = mix(vec3(.22, .26, .2), vec3(.34, .38, .4), uWet)*uAmbC;
  c = c*(amb+nl*dap*mix(vec3(1.15, 1.05, .85)*uSunC, vec3(.75, .82, .84)*uAmbC, uWet)+lamps(vP, N));
  if (vI.x>.5&&vI.x<1.5)c += vec3(.10, .03, .045)*dap*uAmbC;
  vec3 Hh = normalize(L+V);
  c += pow(max(dot(N, Hh), 0.), g)*spec*dap*mix(vec3(1., .97, .88)*uSunC, vec3(.6, .68, .72)*uAmbC, uWet);
  float fr = pow(1.-max(dot(N, V), 0.), 4.)*(vI.x>9.5?.12:1.);
  c += fr*mix(vec3(.12, .15, .12), vec3(.22, .26, .28), uWet)*uAmbC;
  if (uUnder>.5) {
    c = fogU(vI.x<.5?c*.55+vec3(.02, .06, .008)*uSunC:c, vP);
    al = 1.;
  }
  c = sqrt(clamp(c, 0., 1.));
  if (uShadow == 0)c = mist(c, vP);
  o = vec4(c, al);
}
`),su={on:!1,t:0,a:0,r:.2,phase:`ready`,minutes:3},cu=()=>[H.mode===`low`?-.42:-.3,H.mode===`low`?-3.05:-2.72,su.r,su.a];function lu(e=!1){su.on&&(su.on=!1,L(`breath`),e&&(L(`chime`,0),mi(`calm`),L(`calmDone`)))}var uu=256,du=r(go,`
in vec2 v;
out vec4 o;
`+co+`
/* Cells left of and above the origin live in the far half of the table, and the edges meet */
vec2 cell(vec2 i) {
  i = mod(i, ${uu}.);
  return i-step(${uu/2}., i)*${uu}.;
}
void main() {
  vec2 i = floor(gl_FragCoord.xy);
  o = vec4(h1(cell(i)), h1(cell(i+vec2(1, 0))), h1(cell(i+vec2(0, 1))), h1(cell(i+vec2(1, 1))));
}
`),fu=ua({tex:null,create(){this.tex=G.createTexture(),G.bindTexture(G.TEXTURE_2D,this.tex),G.texStorage2D(G.TEXTURE_2D,1,G.RGBA8,uu,uu),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,G.NEAREST),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,G.NEAREST)},finish(){let e=ga(this.tex);G.viewport(0,0,uu,uu),G.disable(G.BLEND),G.disable(G.DEPTH_TEST),G.useProgram(du.p),G.bindVertexArray(io.vao),G.drawArrays(G.TRIANGLES,0,3),G.bindFramebuffer(G.FRAMEBUFFER,null),G.deleteFramebuffer(e)},destroy(){G.deleteTexture(this.tex),this.tex=null}}),pu=r(go,`
in vec2 v;
out vec4 o;
uniform sampler2D uH;
uniform vec4 uD[24];
uniform int uN;
uniform float uWet;
const vec2 px = 1./vec2(640., 412.);
void main() {
  vec2 c = texture(uH, v).xy;
  float l = texture(uH, v-vec2(px.x, 0)).x, r = texture(uH, v+vec2(px.x, 0)).x, a = texture(uH, v-vec2(0, px.y)).x, b = texture(uH, v+vec2(0, px.y)).x;
  float n = c.x*2.-c.y+.30*(l+r+a+b-4.*c.x);
  n = mix(n, c.x, .006);
  n *= mix(.9885, .972, uWet);
  vec2 w = v*vec2(${de.toFixed(2)}, ${fe.toFixed(2)});
  for (int i = 0; i<uN; i++) {
    float d = length(w-uD[i].xy)/uD[i].z;
    n += uD[i].w*(1.-d*d)*exp(-d*d*1.2);
  }
  vec2 e = min(v, 1.-v);
  n *= smoothstep(0., .03, min(e.x, e.y))*.12+.88;
  o = vec4(n, c.x, 0, 1);
}
`),mu=()=>{let e=new Uint8Array(62e3);for(let t=0;t<100;t++)for(let n=0;n<155;n++)e[(t*155+n)*4]=a((M(le+(n+.5)/155*de,ue+(t+.5)/100*fe)*.5+.5)*255,0,255);return{w:155,h:100,d:e}},Y=ua({tex:[],fbo:[],shore:null,cur:0,mix:1,create(){this.tex=[0,1].map(()=>ha(640,412,G.RGBA16F,G.RGBA,G.HALF_FLOAT,null)),this.fbo=this.tex.map(ga);let e=mu();this.shore=ha(e.w,e.h,G.RGBA8,G.RGBA,G.UNSIGNED_BYTE,e.d),function(){for(let e of Y.fbo)G.bindFramebuffer(G.FRAMEBUFFER,e),G.clearColor(0,0,0,1),G.clear(G.COLOR_BUFFER_BIT)}()},destroy(){for(let e of[...this.tex,this.shore])G.deleteTexture(e);for(let e of this.fbo)G.deleteFramebuffer(e);this.tex=[],this.fbo=[]}}),hu=new Float32Array(96);function gu(){G.useProgram(pu.p),G.bindVertexArray(io.vao),G.disable(G.BLEND),G.disable(G.DEPTH_TEST),G.viewport(0,0,640,412);let e=Math.min(24,me.length);for(let t=0;t<e;t++)hu.set(me[t],t*4);me.splice(0,e),G.bindFramebuffer(G.FRAMEBUFFER,Y.fbo[1-Y.cur]),ro(pu,`uH`,Y.tex[Y.cur],0),G.uniform4fv(pu.u.uD,hu),G.uniform1i(pu.u.uN,e),G.uniform1f(pu.u.uWet,A.wet),G.drawArrays(G.TRIANGLES,0,3),Y.cur=1-Y.cur}var _u={time:0,gust:0};function ed(e=A.time,t=U.gust){_u.time=e,_u.gust=t}var td=new Float32Array(32),nd={orange:0,black:1,calico:2,grey:3,white:4,siam:5,tux:6,spot:7},rd={sharp:0,sleepy:1,round:2},id={auto:0,gold:1,green:2,blue:3,copper:4};function ad(e){G.useProgram(e.p),e.u.uNoise&&G.uniform1i(e.u.uNoise,8),e.u.uCP&&G.uniform3f(e.u.uCP,H.p[0],H.p[1],H.p[2]),e.u.uCV&&G.uniform4f(e.u.uCV,Math.sin(H.a),Math.cos(H.a),O,0);let t=H.mode===`under`;if(e.u.uFace&&G.uniform2f(e.u.uFace,rd[T.face],id[T.eyec]),e.u.uCat){let t=.95*ru.kb*tu;G.uniform4f(e.u.uCat,nu[0]+Math.cos(eu)*t,eu,nu[2]+Math.sin(eu)*t,ru.a*(1-.25*ru.kb))}e.u.uWaveMix&&G.uniform1f(e.u.uWaveMix,Y.mix),e.u.uPad&&G.uniform4fv(e.u.uPad,function(){for(let e=0;e<N.length;e++){let[t,,n]=gt(e),r=e*2.4+Math.sin((A.time*.35+e*2.1)*.6)*.07;ht.set([t,n,Math.cos(r),Math.sin(r)],e*4)}return ht}()),e.u.uUnder&&G.uniform1f(e.u.uUnder,+!!t),e.u.uBr&&G.uniform4fv(e.u.uBr,cu()),G.uniform4fv(e.u.uRect,V.rect),e.u.uT&&G.uniform1f(e.u.uT,_u.time),e.u.uWet&&G.uniform1f(e.u.uWet,A.wet),e.u.uMist&&G.uniform1f(e.u.uMist,t?0:A.mist),e.u.uSun&&G.uniform1f(e.u.uSun,1-.42*A.mist),e.u.uFlash&&G.uniform1f(e.u.uFlash,A.flash);let n=(t,n)=>e.u[t]&&G.uniform3f(e.u[t],n[0],n[1],n[2]);n(`uL`,B.L),n(`uSunC`,B.sun.map(e=>e*z.sunFade)),n(`uAmbC`,B.amb),n(`uSkyC`,B.sky),n(`uMistC`,B.mist),e.u.uLamp&&G.uniform4fv(e.u.uLamp,td);let r=(t,n)=>e.u[t]&&G.uniform1f(e.u[t],n);r(`uLampK`,B.lampK),r(`uNight`,B.night),r(`uWind`,T.wind*(1+_u.gust*1.3)),r(`uRain`,T.rainAmt),r(`uExp`,T.bright),r(`uLow`,+!rn.soft),r(`uMoss`,T.moss),r(`uDuck`,T.theme===`winter`?0:T.duck),r(`uRaft`,E()?T.carpet*U.raft:0),e.u.uDrift&&G.uniform2f(e.u.uDrift,U.x,U.z);let i=T.theme===`sakura`;r(`uSakT`,+!!i),r(`uSak`,E()?T.carpet:0),r(`uFall`,+(T.theme===`autumn`)),r(`uSnow`,+(T.theme===`winter`)),n(`uPetA`,i?[.9,.5,.6]:[.62,.055,.02]),n(`uPetB`,i?[.97,.82,.85]:[.88,.36,.05])}function od(e=!1){if(G.uniform1f(ou.u.uShell,0),ru.a>.99){if(os(sd.m),e){let e=rn.fur;G.enable(G.BLEND),G.blendFuncSeparate(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA,G.ONE,G.ONE_MINUS_SRC_ALPHA),G.depthMask(!1);for(let t=1;t<=e;t++)G.uniform1f(ou.u.uShell,t/e),os(sd.m);G.depthMask(!0),G.disable(G.BLEND),G.uniform1f(ou.u.uShell,0)}}else G.enable(G.BLEND),G.blendFuncSeparate(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA,G.ONE,G.ONE_MINUS_SRC_ALPHA),os(sd.m),G.disable(G.BLEND)}var sd={m:ns(8e3),i:null},cd=e(()=>nc(46,36,[-.2,.48,0],e=>{let t=g(h(e,[-.72,.5,0],[.66,.52,.52]),h(e,[.3,.54,0],[.6,.5,.42]),.4);t=g(t,h(e,[.66,.78,0],[.32,.36,.3]),.25);for(let n of[1,-1])t=g(t,h(e,[-.7,.36,n*.36],[.5,.37,.25]),.14),t=g(t,h(e,[.48,.42,n*.27],[.3,.38,.19]),.14);return Math.max(t,.02-e[1])})),ld=e(()=>nc(46,44,[0,-.02,0],e=>{let t=h(e,[-.04,.04,0],[.56,.47,.52]);t=g(t,h(e,[.36,-.02,0],[.26,.17,.13]),.2);for(let n of[1,-1])t=g(t,h(e,[.12,-.14,n*.27],[.32,.25,.27]),.18),t=g(t,h(e,[.52,-.15,n*.078],[.135,.095,.11]),.07);return g(t,h(e,[.46,-.255,0],[.12,.07,.1]),.07)})),ud=()=>void[cd(),ld()],dd={st:`bask`,t:i(60,130),e:1,te:1,p:[F[0],.078,F[1]],yaw:.6,pit:.05,ph:0,k:0,goal:null,look:0,h:0,splashed:!1,from:[0,0,0]};function fd(){let e=dd;if(e.st!==`bask`&&e.st!==`hide`)return;e.te=1;let t=e.yaw;for(let e=0;e<30;e++){let e=i(0,k);if(M(F[0]+Math.cos(e)*.5,F[1]+Math.sin(e)*.5)>.3){t=e;break}}Object.assign(e,{st:`slide`,k:0,yaw:t})}var pd=()=>dd.p[1]<-.02,md=8,hd=0,gd=1,_d=3,ef=4,tf=5,nf=.076,rf=[1,0,0],af=[0,1,0],of=[0,0,1],sf=(e,t)=>{let n=Math.cos(e),r=Math.sin(e),i=1+.016*d(.9,1,t)*d(.1,-.8,n)*Math.cos(e*24);return[n*.99*t*i,r*(.79-.05*n)*t*i]},cf=e(()=>ic(1200,()=>{let e=J.n;cc(18,44,(e,t)=>{let[n,r]=sf(t*k,e);return[n,.52*Math.max(0,1-e**2.5)**.72+.028*Math.exp(-((r/.075)**2))*(1-e*e)+.035*d(.84,1,e)-.03,r]},[0,-.4,0]),oc(e,md,hd,sc);let t=J.n;cc(5,44,(e,t)=>{let[n,r]=sf(t*k,1-e);return[n,o(.005,-.125,d(0,.45,e)),r]},[0,.5,0]),oc(t,md,gd,sc)})),lf=e(()=>nc(26,26,[.02,0,0],e=>{let t=g(h(e,[-.02,.01,0],[.25,.155,.175]),h(e,[.17,0,0],[.165,.115,.115]),.09);t=g(t,h(e,[.02,-.075,0],[.24,.085,.135]),.05);for(let n of[1,-1])t=g(t,h(e,[.115,.07,n*.09],[.085,.06,.055]),.05);return t})),uf=e(()=>ic(120,()=>{let e=J.n;fc([0,0,0],of,af,rf,.03,.047,.05,md,0,0,8,12),oc(e,md,tf)})),df=e=>ic(620,()=>{let t=J.n,n=e?.56:.46;_c([[-.12,.02,0],[.14,.035,e?-.03:.02],[.32,-.01,e?.02:-.02],[n,-.07,e?.03:-.05]],e?[.15,.142,.115,.085]:[.17,.165,.12,.085]),oc(t,md,_d,(t,n)=>[t[n+6]*.8,t[n+7],e?1:2]);let r=J.n,i=[n+.055,-.085,e?.03:-.05],a=e?.115:.135;fc(i,rf,af,of,.135,.04,a,md,0,0,8,14),oc(r,md,_d,(t,n)=>[.8+(t[n]-i[0])*1.2,t[n+2]*2.2+.3,e?1:2]);for(let t=0;t<(e?5:4);t++){let n=J.n,r=(t/(e?4:3)-.5)*1.5,o=Math.cos(r),s=Math.sin(r);cc(3,6,(e,t)=>{let n=.021*(1-e*.93),r=t*k;return[i[0]+o*(.105+e*.1)-s*Math.cos(r)*n,i[1]-.004-e*e*.03+Math.sin(r)*n,i[2]+s*(a*.8+e*.1)+o*Math.cos(r)*n]}),oc(n,md,ef)}}),ff=e(()=>[df(!0),df(!1)]),pf=()=>void[cf(),lf(),uf(),ff()],mf=ns(4200),hf={m:mf,i:null},gf=[];function _f(){let e=dd,t=[...e.p,e.yaw,e.pit,e.e,e.look,e.ph];if(t.every((e,t)=>Math.abs(e-gf[t])<5e-4))return;gf=t;let[n,r,i]=ia(e.yaw,e.pit),{e:a,p:c}=e,l=e.st===`swim`?1:e.st===`bask`||e.st===`hide`?0:.6,u=(e,t,a)=>W(c,n,r,i,e*nf,t*nf,a*nf);tc(hf,()=>{ac(cf(),c,n,r,i,nf);let t=e.look*(1-l),d=(1-l)*a,f=s(n.map((e,n)=>e*Math.cos(t)+i[n]*Math.sin(t)+r[n]*.16*d)),p=s([f[2]*r[1]-f[1]*r[2],f[0]*r[2]-f[2]*r[0],f[1]*r[0]-f[0]*r[1]].map(e=>-e)),m=[p[1]*f[2]-p[2]*f[1],p[2]*f[0]-p[0]*f[2],p[0]*f[1]-p[1]*f[0]].map(e=>-e),h=m[0]*r[0]+m[1]*r[1]+m[2]*r[2]<0?m.map(e=>-e):m,g=u(.62,.06,0),_=W(g,f,h,p,o(.05,.62,a)*nf,(.03+.13*d)*nf,0),v=J.n;_c([u(.45,.02,0),g,g.map((e,t)=>o(e,_[t],.55)+r[t]*.02*nf),W(_,f,h,p,-.12*nf,-.01*nf,0)],[.2,.19,.155,.135].map(e=>e*nf)),oc(v,md,6),rc(lf(),_,f,h,p,nf,1,2,0,1,1,md);for(let e of[1,-1])ac(uf(),W(_,f,h,p,.128*nf,.062*nf,e*.128*nf),f,h,ep(p,e),nf);for(let t of[!0,!1])for(let c of[1,-1]){let d=Math.sin(e.ph+(t===c>0?0:Math.PI))*l,f=(t?.62:-.8)+d*(t?.75:-.6),p=l?Math.cos(e.ph+(t===c>0?0:Math.PI))*.22*l:0,m=s(n.map((e,t)=>i[t]*c*Math.cos(f)+e*Math.sin(f)+r[t]*p)),h=s(n.map((e,t)=>-i[t]*c*Math.sin(f)+e*Math.cos(f)));ac(ff()[+!t],u(t?.6:-.66,-.03,c*o(.26,t?.56:.5,a)),m,r,h,nf*o(.72,1,a))}let y=J.n;_c([u(-.8,0,0),u(-.95,-.02,.02),u(-1.08-.05*a,-.05,.05),u(-1.12-.12*a,-.07,.1)],[.085,.07,.04,.012].map(e=>e*nf)),oc(y,md,_d,(e,t)=>[e[t+6],e[t+7],3])})}var ep=(e,t)=>e.map(e=>e*t),tp=(e,t,n,r,i,a,o,s,c)=>e.push([...t,n,...r,i,...a,o,...s,c]);function np(e,t,n,r,i,a,o,s=0,c=0){for(let l=0;l<i;l++){let d=o+l/i*k,f=o+(l+1)/i*k,p=(d+f)/2,m=e.n;for(let t=0;t<r.length;t++){let[o,m]=r[t],h=r[Math.max(0,t-1)],g=r[Math.min(r.length-1,t+1)],_=g[1]-h[1],v=g[0]-h[0],y=Math.hypot(_,v)||1;for(let h of[d,f]){let f=i>8?h:p,g=1+(c?c*(u(Math.cos(h)*2+n[0]*9+5,Math.sin(h)*2+m*9+5)-.5):0);K(e,n[0]+Math.cos(h)*o*g,n[1]+m,n[2]+Math.sin(h)*o*g,Math.cos(f)*_/y,-v/y,Math.sin(f)*_/y,t/(r.length-1),(h===d?l:l+1)/i,a,s,0,0)}}for(let e=0;e<r.length-1;e++){let n=m+e*2;t.push(n,n+2,n+1,n+1,n+2,n+3)}}}function rp(e,t){let n=[],r=[];for(let t of e)r.length&&(t[0]!==r[0][0]||t[1]!==r[0][1])&&(n.push(r),r=[]),r.push(t);r.length&&n.push(r);for(let e=n.length-1;e>0;e--){let r=t(0,e+1)|0;[n[e],n[r]]=[n[r],n[e]]}return n.flat()}var ip=null,ap=()=>ip??={toro:op(),mushrooms:sp(),rock:cp()},op=()=>rs(5e3,(e,t)=>{let[n,r]=dt;np(e,t,[n,-.03,r],[[.235,0],[.23,.05],[.17,.085],[0,.095]],18,2,0,.2,.35);for(let i=0;i<3;i++){let a=i/3*k+.5;np(e,t,[n+Math.cos(a)*.085,.055,r+Math.sin(a)*.085],[[.032,0],[.026,.05],[.03,.105]],8,2,a,.5)}np(e,t,[n,.155,r],[[.03,0],[.125,.006],[.132,.03],[.088,.042],[.07,.046]],6,2,.26,.5),np(e,t,[n,.199,r],[[.074,0],[.074,.15]],6,2,.26,.5);for(let i=0;i<6;i++){let a=.26+(i+.5)/6*k,o=Math.cos(a),s=Math.sin(a),c=.33299999999999996,l=e.n;[[-1,.215],[1,.215],[1,c],[-1,c]].forEach(([t,i],a)=>K(e,n+o*.0665-s*.027*t,i,r+s*.0665+o*.027*t,o,0,s,[.1,.9,.9,.1][a]*.5+.02,[.1,.1,.9,.9][a]*.3+.03,5,.5,0,0)),t.push(l,l+1,l+2,l,l+2,l+3)}np(e,t,[n,.345,r],[[.06,0],[.15,-.01],[.156,.008],[.104,.044],[.056,.072],[.026,.084]],6,2,.26,.6),np(e,t,[n,.42700000000000005,r],[[.026,0],[.034,.018],[.026,.04],[0,.058]],10,2,0,.6)}),sp=()=>rs(9e3,(e,t)=>{[[640,384,5],[1165,436,6],[118,692,6],[1705,652,5],[1915,1068,4],[860,374,4],[52,772,4]].forEach(([n,r,i],o)=>{let[s,c]=oe(n,r);for(let n=0;n<i;n++){let r=n*2.4+o,i=.018+.03*Math.sqrt(n),u=s+Math.cos(r)*i*1.5,d=c+Math.sin(r)*i,f=.05+.045*l(n,o+4),p=.02+.018*l(o,n+9),m=Math.max(0,ci(u,d))+.012,h=l(n+3,o);np(e,t,[u,m,d],[[.0065,0],[.005,f*.5],[.0045,f]],7,2.7,0,h);let g=e.n;np(e,t,[u+.004*Math.cos(r),m+f-.004,d],[[.004,.002],[p*.92,0],[p,.006],[p*.86,.016],[p*.5,.026],[0,.03]],12,2.7,0,h);for(let t=g;t<e.n;t++)e.d[t*14+6]=1,e.d[t*14+7]=a((e.d[t*14+1]-m-f+.004)/.03,0,1)}})}),cp=()=>rs(900,(e,t)=>{np(e,t,[F[0],-.22,F[1]],[[.24,0],[.225,.15],[.19,.245],[.115,.285],[0,.293]],20,2,0,.23,.42)});function lp(e){let t=((e=0,n=1)=>(t.state=t.state*16807%0x7fffffff,e+t.state/0x7fffffff*(n-e)));return t.state=e,t}var up=null,dp=()=>up??=function(){let e=lp(11),t=lp(77),n=[],r=[],i=[],c=[],l=[],h=[];ma.length=C.length=0;let g=rs(6e4,(h,g)=>{function _(e,t,n){let r=h.n;for(let r=0;r<=e;r++)for(let i=0;i<=t;i++)n(r/e,i/t);for(let n=0;n<e;n++)for(let e=0;e<t;e++){let i=r+n*(t+1)+e,a=i+t+1;g.push(i,a,i+1,i+1,a,a+1)}}function v(e,t,n,r,i,a,o,s){let c=h.n;[e,t,n,r].forEach((e,t)=>K(h,...e,...i,s[t][0],s[t][1],a,o,0,0)),g.push(c,c+1,c+2,c,c+2,c+3)}let y=(e,t)=>ci(e,t)+si(e,t)*.8;_(170,120,(e,t)=>{let n=o(-5.2,5.2,e),r=o(-8.9,-1.2,t),i=y(n,r),a=y(n-.05,r)-y(n+.05,r),s=y(n,r-.05)-y(n,r+.05),c=Math.hypot(a,.1,s);K(h,n,i,r,a/c,.1/c,s/c,oi(n,r),si(n,r)>.02?.5:.85,0,0,0,0)}),v([-9,-.1,-8.8],[9,-.1,-8.8],[9,4,-8.8],[-9,4,-8.8],[0,0,1],4,0,[[0,0],[1,0],[1,1],[0,1]]);for(let t=0;t<11;t++){let n=t/11+.004,r=(t+1)/11-.004,i=e(),a=e(-.004,.004),o=(e,t,n)=>{let r=lt(e,t);return[r[0],r[1]+a+n,r[2]]},s=e(-.006,.012),c=o(n,-s,0),l=o(r,-s,0),u=o(r,1+s,0),d=o(n,1+s,0),f=e=>[e[0],e[1]-.028,e[2]],p=[[n*1.6,0],[r*1.6,0],[r*1.6,.55],[n*1.6,.55]];v(c,l,u,d,[e(-.02,.02),1,0],1,i,p),v(d,u,f(u),f(d),[0,.1,1],1,i,p),v(c,d,f(d),f(c),[-1,.1,0],1,i,p),v(l,u,f(u),f(l),[1,.1,0],1,i,p)}{let e=(e,t,n)=>{let r=lt(e,t);return[r[0],n,r[2]]},t=[[0,0],[1.6,0],[1.6,.1],[0,.1]];v(e(.008,.975,P-.03),e(1,.975,P-.03),e(1,.975,.004),e(.008,.975,.004),[0,.1,1],1,.35,t),v(e(.008,.02,P-.03),e(.008,.975,P-.03),e(.008,.975,.004),e(.008,.02,.004),[-1,.1,0],1,.2,t),v(e(0,.02,P-.035),e(1,.02,P-.035),e(1,.975,P-.035),e(0,.975,P-.035),[0,-1,0],1,.1,t)}let b=(t,n,r,i,a,o)=>{let s=e(0,50),c=(e,c)=>{let l=Math.sin(e)*Math.cos(c),d=Math.cos(e),f=Math.sin(e)*Math.sin(c),p=.8+.34*u(l*1.6+s,d*1.6+f*1.3+s)+.09*u(l*4+s,f*4+d*3);return[t+l*i*p,n+d*a*p,r+f*o*p]};_(14,20,(e,i)=>{let a=e*Math.PI*.8+.001,o=i*k,l=c(a,o),u=c(a+.06,o),d=c(a,o+.06),f=[u[0]-l[0],u[1]-l[1],u[2]-l[2]],p=[d[0]-l[0],d[1]-l[1],d[2]-l[2]],m=[p[1]*f[2]-p[2]*f[1],p[2]*f[0]-p[0]*f[2],p[0]*f[1]-p[1]*f[0]],g=Math.hypot(...m)||1;m[0]*(l[0]-t)+m[1]*(l[1]-n)+m[2]*(l[2]-r)<0&&(g=-g),e<.01&&(m=[0,1,0],g=1),K(h,...l,m[0]/g,m[1]/g,m[2]/g,e,i,2,s/50,0,0)})},x=[[1995,590,.27,.19,.2],[1990,668,.24,.19,.17],[2040,735,.19,.14,.14],[1905,652,.13,.09,.1],[1010,205,.24,.2,.18],[172,470,.1,.07,.08]];for(let[e,t,n,r,i]of x){let[a,o]=oe(e,t);b(a,.1,o,n,r,i)}for(let t=0;t<46;t++)b(e(.9,5.4),.06+e(0,.42),-7.75-e(0,.45),e(.13,.25),e(.09,.17),e(.12,.2));let S=(e,t)=>ci(e,t)+si(e,t),ee=f(74,118,58),te=f(52,94,56),w=f(132,150,62),T=f(168,176,84),E=(e,t)=>x.some(([n,r,i,,a])=>{let[o,s]=oe(n,r);return((e-o)/(i*.95))**2+((t-s)/(a*1.1))**2<1&&t>s-.05}),ne=0;for(;n.length<26e3&&ne++<42e4;){let t=e(-5,5),r=e(-7.4,-1.35),i=-M(t,r),o=si(t,r);if(i>.3&&n.length>9e3&&e()<.55||i<-.07||o<.03&&i>.1||ut(t,r)&&i<.02||E(t,r)&&e()<.93||i<0&&e()<.45)continue;let s=e()**1.6,c=d(.16,-.05,i),l=i<.02?e(.012,.2):S(t,r)-s*(i<.22?.26:.1)+e(-.01,.035);if(c>0&&(l=Math.max(.012,l-c*e(0,.12))),!pe([t,l,r]))continue;let f=S(t-.06,r)-S(t+.06,r),h=S(t,r-.06)-S(t,r+.06),g=[f*4+e(-.75,.75),1,h*4+e(-.75,.75)+.25],_=e(0,k),v=[Math.cos(_)+f*3,e(-.7,.25)-c*.5,Math.sin(_)+h*3+.15],y=+(t<-1.75&&r>-4.1),b=r<-6.6?.8:0,x=m(te,ee,a(u(t*1.7+30,r*1.7)*1.4-.2+e(-.25,.25),0,1));x=m(x,w,a(y*e(.4,1)+b*e(.3,1)+(e()<.1?.6:0),0,1)),e()<.035&&(x=T),x=p(x,e(.75,1.25)),tp(n,[t,l,r],e(.034,.066)*(y?.95:1),v,e(.52,.7),g,a(1-s*(i<.22?.5:.75)-c*.25,.22,1),x,0)}for(let t=0,r=0;t<46&&r<4e3;r++){let r=e(-4.5,4.5),i=e(-6,-1.5),a=-M(r,i);if(a<.03||a>.85||si(r,i)<.1||E(r,i)||ut(r,i))continue;let o=S(r,i)+.045;if(!pe([r,o,i],0))continue;t++,C.push([r,o,i]);let s=e(-.4,.4),c=e(.1,.7),l=m(f(196,104,206),f(222,150,232),e()),u=e(0,k),d=e(.024,.032);for(let e=0;e<5;e++){let t=u+e*k/5;tp(n,[r,o,i],d,[Math.cos(t),-Math.cos(t)*s-Math.sin(t)*c+.15,Math.sin(t)],.95,[s,1,c],1,p(l,1.1),2)}tp(n,[r,o+.004,i],.007,[1,0,0],1,[s,1,c],1,[.8,.7,.2],2)}for(let t=0;t<30;t++){let t=e(-4.6,.35),r=e(-7.7,-5.25),i=ci(t,r)+.08,o=9+e()*4|0,s=e(0,k);for(let c=0;c<o;c++){let l=s+c/o*k+e(-.2,.2),u=e(.55,.95),d=e(.75,1.25),h=m(f(48,92,42),f(92,134,62),e()*.8),g=e=>{let n=u*e*(.55+.35*e);return[t+Math.cos(l)*n,i+u*d*(e*1.05-e*e*.78),r+Math.sin(l)*n]};for(let t=2;t<24;t++){let r=t/24,i=g(r),o=g(r+.02),s=[o[0]-i[0],o[1]-i[1],o[2]-i[2]],c=Math.hypot(...s),u=.15*Math.sin(Math.PI*Math.min(1,r*.9+.12))**.8*(1.05-r*.55);if(pe(i))for(let t of[1,-1])tp(n,i,u,[-Math.sin(l)*t+s[0]/c*.45,-.12+s[1]/c*.3,Math.cos(l)*t+s[2]/c*.45],.21,[-s[0]/c*s[1]/c,1,-s[2]/c*s[1]/c],a(.35+r*.7,0,1),p(h,e(.85,1.15)),2.9)}}}let D=(t,n,r,a)=>{let o=Math.max(0,ci(t,n))+si(t,n)*.55;for(let s=0;s<r;s++){let r=e(0,k),s=e(0,.035),c=m(f(70,112,40),f(158,172,78),e()*e());tp(i,[t+Math.cos(r)*s,o,n+Math.sin(r)*s],a*e(.6,1.15),[Math.cos(r)*e(.15,.62),1,Math.sin(r)*e(.15,.62)],e(.03,.045),[Math.cos(r),.35,Math.sin(r)],e(.55,1),c,3)}};for(let t=0,n=0;t<62&&n<5e3;n++){let n=e(-4,4),r=e(-6.9,-1.5),i=-M(n,r),a=oi(n,r),o=i>-.02&&i<.07&&!ut(n,r);(o||a>.15&&a<.7)&&pe([n,.1,r])&&(n<-1.6&&e()<.5&&o||(t++,o&&r<-3.9&&e()<.65)||D(n,r,o?22:14,o?r<-3.6?e(.12,.2):e(.2,.34):e(.1,.2)))}for(let[e,t]of[[1925,1120],[1960,1010],[150,690],[1815,655],[30,800]])D(...oe(e,t),34,.34);[[[-40,240],[120,205],[260,245],[390,300],[500,350],[585,395]],[[-40,130],[130,100],[290,70],[430,75],[560,100]],[[40,-40],[190,20],[340,30],[480,60]],[[-40,215],[40,240],[120,300],[185,335]],[[200,215],[290,170],[400,175],[520,190]],[[-40,30],[60,40],[150,60]],[[1760,-40],[1640,70],[1530,150],[1430,240],[1370,320],[1310,400]],[[1470,200],[1470,300],[1500,390],[1535,490]],[[1600,95],[1660,190],[1700,290],[1690,350]],[[1190,-40],[1225,40],[1240,130]],[[1500,-40],[1420,40],[1340,100],[1300,190],[1280,290]],[[1530,150],[1580,240],[1610,330]],[[1100,-40],[1115,30]],[[880,-40],[950,10],[1030,30]],[[700,-40],[735,30]]].forEach((n,i)=>{let u=2.15+e(0,.55),d=n.map(([e,t],n)=>se(e,t,u+Math.sin(n*1.3+i)*.09)),g=d.length-1,v=e=>{let t=a(e,0,.9999)*g,n=t|0,r=t-n;return d[n].map((e,t)=>o(e,d[n+1][t],r))},y=n.length>4?.0085:.0055;_(g*5,6,(e,t)=>{let n=v(e),r=v(Math.min(1,e+.02)),i=v(Math.max(0,e-.02)),a=[r[0]-i[0],r[1]-i[1],r[2]-i[2]],o=Math.hypot(...a),s=[-a[1]/o,a[0]/o,0],c=[0,-a[2]/o,a[1]/o],l=t*k,u=y*(1-.75*e),d=s.map((e,t)=>e*Math.cos(l)+c[t]*Math.sin(l));K(h,...n.map((e,t)=>e+d[t]*u),...d,e,t,3,0,0,0)});let b=n.reduce((e,t,n,r)=>n?e+Math.hypot(t[0]-r[n-1][0],t[1]-r[n-1][1]):0,0)/9.5|0;for(let e=0;e<b;e++){let n=v((e+t())/b),r=[n[0]+t(-.05,.05),n[1]-t(-.02,.065),n[2]+t(-.05,.05)],i=3+t(0,3)|0;l.push([r,n]);for(let e=0;e<i;e++){let e=[r[0]+t(-.032,.032),r[1]+t(-.032,.032),r[2]+t(-.03,.03)],n=s([t(-.9,.9),t(-.45,.9),t(.15,1.1)]),i=s([n[1],-n[0],.001+t(-.2,.2)]),a=[n[1]*i[2]-n[2]*i[1],n[2]*i[0]-n[0]*i[2],n[0]*i[1]-n[1]*i[0]],o=t(0,k),l=t(.021,.028),u=p(m(f(255,240,243),f(250,186,207),t()**1.5),t(.88,1.06)),d=t(.8,1);for(let t=0;t<5;t++){let r=o+t*k/5,s=Math.cos(r),f=Math.sin(r);tp(c,e,l,i.map((e,t)=>e*s+a[t]*f+n[t]*.3),.84,n,d,u,2)}tp(c,e.map((e,t)=>e+n[t]*.004),.0058,i,1,n,1,f(206,92,110),2)}t()<.22&&tp(c,r,t(.045,.07),[t(-1,1),-t(.2,1),t(-.4,.6)],.42,[t(-.5,.5),.4,1],.9,m(f(128,86,58),f(126,140,62),t()),0)}let x=i===13,S=[...n].reduce((e,t,n,r)=>n?e+Math.hypot(t[0]-r[n-1][0],t[1]-r[n-1][1]):0,0),C=Math.max(3,S/(x?26:33)|0);for(let t=0;t<C;t++){let n=v((t+.6)/C),a=t%2?1:-1,o=e(),s=[a*e(.15,.95),-e(.35,1.1),e(-.45,.45)],c=[e(-.75,.75),e(.1,1),e(.25,1.1)],l=m(f(150,172,46),f(196,206,84),o);o<.22&&(l=f(118,146,92)),e()<.13&&(l=f(196,150,44)),(x||e()<.07)&&(l=m(f(150,98,44),f(182,128,66),e()));let u=e(.125,.185)*(x?1.15:1)*(i<6?.88:1.02);tp(r,[n[0],n[1]-.004,n[2]],u,s,e(.72,.9),c,e(.75,1),p(l,e(.8,1.1)),1),ma.push([n[0]+s[0]*u*.5,n[1]-u*.6,n[2]])}})}),_=[];for(let e of n){let t=Math.hypot(e[0]-dt[0],e[2]-dt[1]+.02)<.215&&e[1]<.42||Math.abs(e[0]-dt[0])<.2&&e[2]>dt[1]-.06,n=Math.abs(e[0]-ft[0]+.02)<.1&&e[2]>ft[1]-.26||Math.abs(e[0]-ft[0]+.24)<.14&&e[2]>ft[1]-.07;(e[15]!==2&&e[2]>-5&&(t||n)?h:_).push(e)}n.length=0;for(let e of _)n.push(e);for(let t=n.length-1;t>0;t--){let r=e()*(t+1)|0;[n[t],n[r]]=[n[r],n[t]]}return{mesh:g,shrubs:us(4,2,n.length,n),decorShrubs:us(4,2,h.length,h),grass:us(6,2,i.length,i),twigs:{broadLeaves:r,blossoms:c,clusters:l,rngState:t.state}}}(),fp=e=>({g:{d:new Float32Array(e*14),n:0},idx:[]});function pp(e){let t=lp(e.rngState),n=fp(14e3),r=fp(4e3),i=fp(3e3),c=[...e.blossoms],l=[],d=[],h=(e,t,n,r,i,c,l=5,u=9,d=0)=>{let f=n.length-1,p=e.n,m=f*l,h=e=>{let t=a(e,0,.9999)*f,r=t|0,i=t-r,o=e=>n[a(e,0,f)];return[0,1,2].map(e=>{let t=o(r-1)[e],n=o(r)[e],a=o(r+1)[e],s=o(r+2)[e];return .5*(2*n+(a-t)*i+(2*t-5*n+4*a-s)*i*i+(3*n-t-3*a+s)*i*i*i)})};for(let t=0;t<=m;t++){let n=t/m,a=h(n),l=h(Math.max(0,n-.01)),f=s(h(Math.min(1,n+.01)).map((e,t)=>e-l[t])),p=s(Math.abs(f[1])>.9?[1,0,0]:[-f[2],0,f[0]]),g=[f[1]*p[2]-f[2]*p[1],f[2]*p[0]-f[0]*p[2],f[0]*p[1]-f[1]*p[0]],_=o(r,i,n);for(let t=0;t<=u;t++){let i=t/u*k,o=p.map((e,t)=>e*Math.cos(i)+g[t]*Math.sin(i)),s=_*(1+(r>.04?.16*Math.sin(i*3+n*7)+.1*Math.sin(i*5-n*13):0));K(e,...a.map((e,t)=>e+o[t]*s),...o,n,t/u,c,d,0,0)}}for(let e=0;e<m;e++)for(let n=0;n<u;n++){let r=p+e*(u+1)+n,i=r+u+1;t.push(r,i,r+1,r+1,i,i+1)}return h},g=(e,n,r,i,a=5)=>{let o=s([t(-.9,.9),t(-.3,1),t(.1,1.1)]),l=s([o[1],-o[0],.001+t(-.2,.2)]),u=[o[1]*l[2]-o[2]*l[1],o[2]*l[0]-o[0]*l[2],o[0]*l[1]-o[1]*l[0]],d=t(0,k);for(let t=0;t<a;t++){let s=d+t*k/a,f=Math.cos(s),p=Math.sin(s);tp(c,e,n,l.map((e,t)=>e*f+u[t]*p+o[t]*.3),a<5?1.15:.84,o,i,r,2)}},_=[f(255,240,243),f(251,196,214),f(244,150,182)],v=(e,n)=>p(m(_[e],_[n],t()),t(.9,1.06));for(let[e,t,r,i]of[[1120,232,-.22,1],[1905,372,.14,1.1],[250,205,.2,.95]]){let[a,o]=oe(e,t);h(n.g,n.idx,[[a,-.05,o],[a+r*.25,.35,o+.02],[a+r*.55,.8,o-.03],[a+r*1.3,1.25,o+.04],[a+r*1.9,1.9,o]],.125*i,.075*i,3,7,12,1);for(let e=0;e<4;e++){let t=e/4*k+.6;h(n.g,n.idx,[[a,.1,o],[a+Math.cos(t)*.13,.055,o+Math.sin(t)*.11],[a+Math.cos(t)*.27,0,o+Math.sin(t)*.23]],.06*i,.015,3,4,7,1)}}for(let e of[[[.05,1.05,-5.2],[-.7,1.02,-4.95],[-1.5,.93,-4.8],[-2.3,.72,-4.7]],[[.1,1.15,-5.3],[-.5,.92,-5.6],[-1.3,.78,-5.8],[-2.1,.62,-5.9]],[[.1,1.1,-5.2],[.8,1.05,-5],[1.5,.92,-4.95],[2.1,.74,-4.95]],[[2.9,1.05,-4.7],[2.4,.98,-4.5],[1.9,.9,-4.3],[1.5,.8,-4.2]],[[.2,1,-5.4],[1,.8,-5.9],[1.9,.66,-6.2],[2.8,.5,-6.3]],[[-3.2,1.1,-5.2],[-2.7,.95,-5],[-2,.86,-4.9],[-1.4,.8,-5.1]]]){let r=h(n.g,n.idx,e,.028,.006,3,5,6);for(let e=0;e<34;e++){let n=(e+t())/34,i=r(n),a=o(.1,.19,Math.sin(n*3.1)),s=9+t(0,5)|0;d.push([i,a]);for(let e=0;e<s;e++){let e=[i[0]+t(-1,1)*a*1.15,i[1]+t(-.95,.55)*a,i[2]+t(-1,1)*a*.8];pe(e,40)&&g(e,t(.034,.046),v(0,+(t()<.6)),t(.62,1),3)}}}for(let[e,n,i]of[[40,300,2.6],[165,215,3.1],[300,330,2.8],[415,190,3.3],[530,255,2.7],[640,150,3.4],[770,115,3],[930,170,3.5],[1035,120,2.9],[1165,210,3.3],[1265,300,2.7],[1385,215,3.2],[1500,345,2.6],[1610,240,3.2],[1730,330,2.8],[1850,230,3.3],[1965,300,2.7]]){let a=[0,.35,.7,1].map(r=>se(e+Math.sin(e)*26*r*r+t(-7,7),-60+(n+60)*r,i-.05*r)),o=h(r.g,r.idx,a,.0055,.0016,3,5,5),s=n/8|0;for(let e=0;e<s;e++){let n=.12+(e+t())/s*.9,r=o(Math.min(1,n)),i=n>.92?3:t()<.6?2:1;for(let e=0;e<i;e++)g([r[0]+t(-.022,.022),r[1]+t(-.02,.02),r[2]+t(-.022,.022)],t(.019,.026),v(1,2),t(.85,1))}}let y=(e,t)=>ci(e,t)+si(e,t);for(let e=0,n=0;e<3600&&n<6e4;n++){let n=t(-4.8,4.8),r=t(-7.2,-1.4);if(-M(n,r)<.02||si(n,r)<.06||ut(n,r)||u(n*2+9,r*2)+t(-.25,.25)<.42)continue;let i=y(n,r)+t(.012,.045);if(!pe([n,i,r],20))continue;e++;let a=t(0,k);tp(l,[n,i,r],t(.024,.034),[Math.cos(a),t(-.35,.35),Math.sin(a)],.9,[t(-.5,.5),1,t(-.3,.6)],1,p(m(_[1],_[2],t()*.7),.95),2)}for(let e=0,n=0;e<150&&n<9e3;n++){let n=t(-4.6,4.6),r=t(-6.1,-1.5),i=-M(n,r);if(i<.03||i>.8||si(n,r)<.1||ut(n,r)||u(n*1.4+3,r*1.4+5)<.45)continue;let a=y(n,r)+.045;if(!pe([n,a,r],0))continue;e++;let o=p(m(f(238,92,146),f(250,150,186),t()),1.05),s=t(-.4,.4),c=t(.1,.7),d=t(0,k),h=t(.026,.036);for(let e=0;e<5;e++){let t=d+e*k/5;tp(l,[n,a,r],h,[Math.cos(t),-Math.cos(t)*s-Math.sin(t)*c+.15,Math.sin(t)],.95,[s,1,c],1,o,2)}}{let e=lt(.835,.42),t=s([-.16,1,.1]),n=s([t[1],-t[0],0]),r=[t[1]*n[2]-t[2]*n[1],t[2]*n[0]-t[0]*n[2],t[0]*n[1]-t[1]*n[0]],a=(i,a,o)=>[0,1,2].map(s=>e[s]+t[s]*a+(n[s]*Math.cos(o)+r[s]*Math.sin(o))*i),o=i.g.n;for(let e=0;e<=10;e++)for(let o=0;o<=56;o++){let s=e/10,c=o/56*k,l=1-.018*s*(1-Math.cos(o*Math.PI))/2,u=a(.33*s*l,.66-.135*s**1.35,c),d=[0,1,2].map(e=>t[e]+(n[e]*Math.cos(c)+r[e]*Math.sin(c))*(.25+.35*s));K(i.g,...u,...d,s,o/56,3.3,0,0,0)}for(let e=0;e<10;e++)for(let t=0;t<56;t++){let n=o+e*57+t,r=n+56+1;i.idx.push(n,r,n+1,n+1,r,r+1)}h(i.g,i.idx,[a(0,0,0),a(0,.33,0),a(0,.7050000000000001,0)],.0095,.0095,3,4,8)}return{trunks:n,streamers:r,wagasa:i,blossoms:rp(c,t),petals:l,farBoughs:d,rngState:t.state}}var mp=e=>rs(0,(t,n)=>{t.d=e.g.d,t.n=e.g.n,n.push(...e.idx)}),hp=(e,t,n,r,i,a,o,c=7)=>{n=s(n);let l=[n[1]*r[2]-n[2]*r[1],n[2]*r[0]-n[0]*r[2],n[0]*r[1]-n[1]*r[0]];l=s(l);let u=[n[1]*l[2]-n[2]*l[1],n[2]*l[0]-n[0]*l[2],n[0]*l[1]-n[1]*l[0]].map(e=>-e),d=[[0,1,.36],[.6,.92,.34],[-.6,.92,.34],[1.24,.7,.33],[-1.24,.7,.33],[2,.42,.34],[-2,.42,.34]];for(let r=0;r<c;r++){let[s,c,f]=d[r],p=Math.cos(s),m=Math.sin(s);tp(e,t,i*c,n.map((e,t)=>e*p+l[t]*m),f,u,o,a,.3)}};function gp(e,t){let n=lp(t.rngState),{clusters:r}=e,{farBoughs:i}=t,a=[],o=[],c=[],l={g:{d:new Float32Array(364e3),n:0},idx:[]},d=(e,t,r,i,a,o)=>{for(let c=0;c<a;c++){let a=s([r[0]+n(-.9,.9),r[1]+n(-.25,.9),r[2]+n(-.9,.9)]);tp(e,t,i*n(.75,1.1),a,.05,[n(-.6,.6),1,n(.1,.9)],o,p(m(f(36,78,48),f(74,116,66),n()),n(.8,1.1)),2.7)}},h=e=>{let t=u(e[0]*2.2+20,e[1]*3+e[2]*2)+n(-.22,.22);return p(t<.3?li[3]:t<.52?li[0]:t<.72?li[1]:t<.88?li[2]:li[4],n(.85,1.12))},g=(e,t,n,r)=>{let i=l.g.n;for(let i=0;i<=5;i++)for(let a=0;a<=7;a++){let o=i/5*Math.PI*.62,s=a/7*k,c=Math.sin(o)*Math.cos(s),d=Math.cos(o),f=Math.sin(o)*Math.sin(s),p=1+.22*(u(c*2+e[0]*30,f*2+e[2]*30)-.5);K(l.g,e[0]+c*t*p,e[1]+(d-.35)*n*p,e[2]+f*r*p,c/t*n,d,f/r*n,0,0,2.9,0,0,0)}for(let e=0;e<5;e++)for(let t=0;t<7;t++){let n=i+e*8+t,r=n+7+1;l.idx.push(n,r,n+1,n+1,r,r+1)}};r.forEach(([e,t],r)=>{let i=n()<.55?2:1;for(let t=0;t<i;t++){let t=[e[0]+n(-.05,.05),e[1]+n(-.05,.04),e[2]+n(-.05,.05)];hp(a,t,[n(-.8,.8),-n(.2,1),n(-.4,.5)],s([n(-.7,.7),n(-.1,.9),n(.3,1.1)]),n(.052,.078),h(t),n(.75,1),7)}if(r%5<4){let e=[n(-.7,.7),n(-.1,.7),n(-.1,.8)],i=[t[0]+n(-.03,.03),t[1]+n(-.03,.03),t[2]+n(-.03,.03)];d(o,i,e,n(.085,.125),24,n(.75,1)),r%11==0&&g([i[0]+e[0]*.03,i[1]+.034,i[2]+e[2]*.03],n(.022,.036),n(.02,.03),n(.02,.032))}}),i.forEach(([e,t],r)=>{for(let r=0;r<6;r++){let r=[e[0]+n(-1,1)*t*1.15,e[1]+n(-.95,.55)*t,e[2]+n(-1,1)*t*.8];pe(r,40)&&hp(a,r,[n(-.8,.8),-n(.1,1),n(-.4,.5)],s([n(-.7,.7),n(.1,1),n(.3,1.1)]),n(.062,.09),h(r),n(.6,1),5)}for(let i=0;i<4;i++){let a=[e[0]+n(-1,1)*t,e[1]+n(-.6,.4)*t,e[2]+n(-1,1)*t*.7];pe(a,40)&&(d(o,a,[n(-.7,.7),n(.1,.7),n(-.3,.6)],n(.12,.17),18,n(.7,1)),i<1&&r%2&&g([a[0],a[1]+.05,a[2]],n(.035,.06),n(.028,.04),n(.03,.05)))}});let _=(e,t)=>ci(e,t)+si(e,t);for(let e=0,t=0;e<430&&t<2e4;t++){let t=n(-4.8,4.8),r=n(-7.2,-1.4);if(-M(t,r)<.02||si(t,r)<.06||ut(t,r)||u(t*2+9,r*2)+n(-.25,.25)<.45)continue;let i=_(t,r)+n(.02,.05);if(!pe([t,i,r],20))continue;e++;let a=n(0,k);hp(c,[t,i,r],[Math.cos(a),n(-.3,.3),Math.sin(a)],s([n(-.5,.5),1,n(-.2,.6)]),n(.04,.058),h([t,i,r]),1,5)}return{maples:rp(a,n),mapleLitter:c,pine:rp(o,n),snow:l}}var _p={garden:function(){let{broadLeaves:e}=dp().twigs,t=us(12,8,e.length,e);return{meshes:()=>[],broadLeaves:t,dispose:()=>da(t)}},sakura:function(){let e=pp(dp().twigs),t=mp(e.trunks),n=mp(e.wagasa),r=mp(e.streamers),i=us(3,2,e.blossoms.length,e.blossoms),a=us(2,2,e.petals.length,e.petals);return{meshes:()=>T.wagasa?[t,n,r]:[t,r],canopy:i,litter:a,dispose:()=>[t,n,r,i,a].forEach(da)}},autumn:function(){let{twigs:e}=dp(),t=pp(e),n=gp(e,t),r=mp(t.trunks),i=mp(t.wagasa),a=us(3,2,n.maples.length,n.maples),o=us(2,2,n.mapleLitter.length,n.mapleLitter);return{meshes:()=>T.wagasa?[r,i]:[r],canopy:a,litter:o,dispose:()=>[r,i,a,o].forEach(da)}},winter:function(){let{twigs:e}=dp(),t=pp(e),n=gp(e,t),r=mp(t.trunks),i=mp(t.wagasa),a=mp(n.snow),o=us(3,1,n.pine.length,n.pine);return{meshes:()=>T.wagasa?[r,i,a]:[r,a],canopy:o,dispose:()=>[r,i,a,o].forEach(da)}}},em=new Map;function tm(){let e=T.theme,t=em.get(e);if(t&&[...em.keys()].at(-1)===e)return t;for(t??=_p[e](),em.delete(e),em.set(e,t);em.size>2;){let[e,t]=em.entries().next().value;t.dispose(),em.delete(e)}return t}var nm=null,rm=[],im=!1,am=null;ua({create(){rm=[],im=!1,am=null,nm=G.getExtension(`EXT_disjoint_timer_query_webgl2`)},destroy(){for(let e of rm)G.deleteQuery(e);rm=[],im=!1,am=null}});function om(){if(!nm||im||rm.length>=4)return;let e=G.createQuery();G.beginQuery(nm.TIME_ELAPSED_EXT,e),rm.push(e),im=!0}function sm(){var e;let t=G.getExtension(`WEBGL_debug_renderer_info`);return e=String(G.getParameter(t?t.UNMASKED_RENDERER_WEBGL:G.RENDERER)??``),(/^ANGLE \([^,]*, (.*), [^,]*\)$/.exec(e)?.[1]??e).replace(/^ANGLE Metal Renderer: /,``).replace(/^Vulkan [\d.]+ \((.*)\)$/,`$1`).replace(/ (Direct3D|OpenGL).*$/,``).replace(/ ?\(0x[0-9a-f]+\)/i,``).trim()}var cm=r(go,`
in vec2 v;
out vec4 o;
uniform sampler2D uOld, uNew;
uniform highp sampler2D uOldDepth, uNewDepth;
uniform float uMix;
void main() {
  o = mix(texture(uOld, v), texture(uNew, v), uMix);
  gl_FragDepth = uMix<.5?texture(uOldDepth, v).r:texture(uNewDepth, v).r;
}
`),lm=(e,t,n)=>{let r=G.createTexture(),i=n?G.NEAREST:G.LINEAR;return G.bindTexture(G.TEXTURE_2D,r),n?G.texStorage2D(G.TEXTURE_2D,1,G.DEPTH_COMPONENT24,e,t):G.texStorage2D(G.TEXTURE_2D,1,G.RGBA8,e,t),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,i),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,i),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE),r};function um(e,t,n,r){let i=_a(t,n,r),a=()=>{let e=lm(t,n,!1),r=lm(t,n,!0),i=G.createFramebuffer();return G.bindFramebuffer(G.FRAMEBUFFER,i),G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,e,0),G.framebufferTexture2D(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.TEXTURE_2D,r,0),{fbo:i,color:e,depth:r}},o=[a(),a()];return{pass:e,w:t,h:n,work:i.f,versions:o,newest:0,age:1,span:1,free(){i.free();for(let e of o)G.deleteFramebuffer(e.fbo),G.deleteTexture(e.color),G.deleteTexture(e.depth)}}}var dm={smooth:[3,1],saver:[5,2]},fm=0,pm=[],mm=0,hm=0;function gm(){fm=0,pm=[]}function _m(e,t){G.bindFramebuffer(G.FRAMEBUFFER,e.work),G.viewport(0,0,e.w,e.h),G.depthMask(!0),t&&(G.clearColor(0,0,0,0),G.clear(G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT))}function eh(e,t){e.newest=+!e.newest,e.age=0,e.span=t,G.bindFramebuffer(G.READ_FRAMEBUFFER,e.work),G.bindFramebuffer(G.DRAW_FRAMEBUFFER,e.versions[e.newest].fbo),G.blitFramebuffer(0,0,e.w,e.h,0,0,e.w,e.h,G.COLOR_BUFFER_BIT|G.DEPTH_BUFFER_BIT,G.NEAREST)}var th=r(`
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec4 aU;
layout(location = 3) in vec4 aI;
uniform int uMode;
out vec3 vP, vN;
out vec4 vU;
`+oo+`
uniform mat4 uSMm;
void main() {
  vP = aP;
  vN = aN;
  vU = aU;
  vec3 p = aP;
  if (uMode == 1) {
    gl_Position = uSMm*vec4(p, 1);
    return;
  }
  if (uMode == 2)p.y = -p.y;
  gl_Position = proj(p);
}
`,`
in vec3 vP, vN;
in vec4 vU;
out vec4 o;
uniform int uMode;
uniform float uNight;
uniform sampler2D uInk;
uniform vec4 uCat;
`+lo+_o+ho+fo+mo+`
vec3 mossC(vec3 p) {
  float a = fbm(p.xz*70.+p.y*55.), b = vn(p.xz*16.+p.y*13.);
  return mix(vec3(.030, .062, .008), vec3(.125, .200, .024), a*.75+b*.35);
}
vec3 vor(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float a = 9., b = 9.;
  vec2 id = i;
  for (int y = -1; y<2; y++)for(int x = -1; x<2; x++) {
    vec2 g = vec2(x, y), h = h2(i+g);
    float d = length(g+.15+.7*h-f);
    if (d<a) {
      b = a;
      a = d;
      id = i+g;
    } else if(d<b)b = d;
  }
  return vec3(a, b-a, h1(id+3.3));
}
float bump(vec2 p) {
  return fbm(p);
}
void main() {
  if (uMode == 1) {
    o = vec4(1);
    return;
  }
  if (uUnder<.5?vP.y<0.:vP.y>.02)discard;
  vec3 V = normalize(uCP-vP), N = normalize(vN);
  vec3 alb, emi = vec3(0), glo = vec3(0);
  float gl = .0, ao = 1., hard = 0.;
  float m = vU.z;
  if (m<.5) {
    /* Earth and gravel path */
    float n = fbm(vP.xz*9.);
    alb = mix(vec3(.020, .026, .012), vec3(.060, .050, .026), n);
    alb = mix(alb, mossC(vP), smoothstep(.60-.25*uMoss, .72-.22*uMoss, fbm(vP.xz*3.1+8.))*uMoss*.85);
    if (vU.y<.6)alb = mix(vec3(.012, .022, .008), vec3(.035, .060, .018), smoothstep(.35, .65, fbm(vP.xz*26.+vP.y*31.)));
    float pa = smoothstep(.35, .65, vU.x+(n-.5)*.5);
    if (pa>.01) {
      vec3 v1 = vor(vP.xz*38.), v2 = vor(vP.xz*71.+5.);
      float st = mix(.10, .44, v1.z*v1.z)*smoothstep(.02, .22, v1.y);
      st = max(st, mix(.08, .30, v2.z)*smoothstep(.03, .25, v2.y)*.8);
      vec3 gc = vec3(st)*mix(vec3(.92, .98, 1.08), vec3(1.12, 1., .86), v2.z);
      vec2 q = vP.xz*38.;
      N = normalize(N+vec3(v1.x-.4, 0., v2.x-.4)*.9);
      vec3 lv = vor(vP.xz*6.5);
      float lf = (1.-smoothstep(.09, .13, lv.x))*step(.62, lv.z);
      gc = mix(gc, vec3(.30, .19, .07)*(.6+lv.z*.7), lf);
      alb = mix(alb, gc, pa);
      hard = pa;
    }
    ao = vU.y;
    gl = .05;
    if (uSak>.01) {
      vec3 pc;
      float dn = smoothstep(.36, .66, fbm(vP.xz*1.25+4.))*.85+.12;
      float pm = petals(vP.xz*30., dn*uSak*1.15, pc);
      vec3 pc2;
      float p2 = petals(vP.xz*43.+7., dn*uSak*.8, pc2);
      alb = mix(alb, pc2*.80, p2);
      alb = mix(alb, pc*.86, pm);
      N = normalize(mix(N, vec3(0, 1, 0), max(pm, p2)));
      ao = mix(ao, 1., max(pm, p2)*.6);
    }
  } else if(m<1.5) {
    /* Wood */
    vec2 q = vec2(vU.x*4.+vU.w*31., vU.y);
    float gf = 1.-smoothstep(.15, .6, fwidth(q.x)*34.);
    float gr = mix(.47, fbm(vec2(q.x*34., q.y*3.2+vU.w*9.)), gf), wv = fbm(q*vec2(3., 2.)+vU.w*17.);
    float ring = .5+.5*sin((q.x*20.+wv*9.));
    vec3 bare = mix(vec3(.15, .095, .062), vec3(.27, .185, .125), gr*.7+ring*.3);
    vec3 pale = mix(vec3(.46, .40, .35), vec3(.62, .56, .50), gr);
    float wear = fbm(vec2(vP.x*9., vP.z*5.)+vU.w*5.)*.62+gr*.38;
    alb = mix(bare, pale, smoothstep(.33, .55, wear));
    alb *= .80+.35*vU.w;
    float cr = fbm(vec2(q.x*26., q.y*1.3+3.));
    alb *= 1.-.45*smoothstep(.60, .74, cr)*gf;
    {
      vec2 nq = vec2(fract(vU.x/1.6*11.)-.5, min(abs(vU.y-.045), abs(vU.y-.505)));
      float nd = length(vec2((abs(nq.x)-.25)*.145, nq.y));
      alb *= 1.-.75*(1.-smoothstep(.004, .007, nd));
    }
    N = normalize(N+vec3(gr-.5, 0., 0.)*.35);
    if (uSak>.01&&N.y>.7) {
      vec3 pc;
      float pm = petals(vP.xz*27.+3., (.06+.42*smoothstep(.42, .68, fbm(vP.xz*2.6+2.)))*uSak, pc);
      alb = mix(alb, pc*.88, pm);
    }
    if (uMoss>.01&&abs(vU.w-.3)>.002) {
      float en = min(vU.y, .55-vU.y);
      float me = fbm(vP.xz*vec2(7., 5.)+3.)*.80+.20*smoothstep(.09, .0, en)+.10*smoothstep(.9, .4, vP.x);
      float mo = smoothstep(.70-.20*uMoss, .80-.16*uMoss, me)*step(.7, N.y);
      alb = mix(alb, mossC(vP), mo*.88);
    }
    hard = step(.8, N.y);
    if (N.y<.5) {
      alb *= .30;
      ao = .6;
      alb = mix(alb, vec3(.030, .055, .010), smoothstep(.10, .015, vP.y+.03*fbm(vP.xx*20.))*uMoss*.9);
    }
    gl = .10;
  } else if(m<2.5) {
    /* Rock */
    float n = fbm(vP.xz*8.+vP.y*6.+vU.w*20.), n2 = fbm(vP.xz*32.+vP.yy*27.);
    alb = mix(vec3(.20, .16, .125), vec3(.48, .42, .35), n*.75+n2*.35-.05);
    float li = smoothstep(.62, .68, fbm(vP.xz*17.+vP.y*15.+vU.w*9.));
    alb = mix(alb, vec3(.42, .46, .36), li*.55*uMoss);
    float mk = uMoss*(abs(vU.w-.55)<.06?.42:1.), mo = smoothstep(.62-.34*mk, .74-.26*mk, fbm(vP.xz*6.+vP.y*5.+vU.w*7.)*.72+.30*clamp(N.y, -.3, 1.)+.10*smoothstep(.12, .0, vP.y))*step(.01, uMoss);
    alb = mix(alb, mossC(vP), mo*.94);
    N = normalize(N+(vec3(n2, fbm(vP.zy*30.), fbm(vP.xy*33.))-.5)*.75);
    N = normalize(mix(N, normalize(vN), mo*.5));
    ao = .45+.55*clamp(N.y+.4, 0., 1.);
    gl = .06*(1.-mo);
  } else if(m>2.88&&m<2.95) {
    alb = SNOW;
  } else if(m>2.55&&m<2.85) {
    /* Mushroom */
    float cap = step(.5, vU.x);
    alb = mix(vec3(.62, .56, .46), mix(vec3(.62, .30, .12), vec3(.80, .56, .30), vU.y), cap);
    alb = mix(alb, vec3(.85, .80, .70), cap*smoothstep(.62, .68, fbm(vP.xz*160.)));
    glo = mix(vec3(.02, .16, .13), vec3(.08, .95, .72), cap*(.35+.65*vU.y))*uNight*(.62+.18*sin(uT*.9+vU.w*30.));
    gl = .25;
  } else if(m>3.05&&m<3.15) {
    /* Bamboo */
    float nd = smoothstep(.030, .012, abs(fract(vU.x*vU.w+.5)-.5)), n = fbm(vec2(vU.y*14., vU.x*5.)+vP.x*3.);
    alb = mix(vec3(.30, .26, .085), vec3(.50, .42, .17), n);
    alb = mix(alb, vec3(.20, .24, .06), smoothstep(.5, .7, fbm(vP.xz*8.+vP.y*5.))*.6);
    alb *= 1.-.5*nd;
    alb = mix(alb, vec3(.05, .035, .015), step(1.5, vU.y));
    gl = .35;
  } else if(m>3.5&&m<3.9) {
    float n = vn(vec2(vU.y*22., vU.x*5.-uT*9.));
    alb = mix(vec3(.30, .38, .40), vec3(.95, 1., 1.), n);
    ao = 1.2;
    gl = .0;
  } else if(m>3.15&&m<3.5) {
    /* Red paper umbrella */
    float rr = vU.x, rib = abs(fract(vU.y*28.)-.5);
    alb = vec3(.60, .030, .022)*(.86+.28*fbm(vP.xz*26.));
    alb = mix(alb, vec3(.86, .80, .70), smoothstep(.60, .612, rr)*(1.-smoothstep(.70, .712, rr)));
    alb *= 1.-.55*smoothstep(.40, .49, rib)*smoothstep(.06, .2, rr);
    alb = mix(alb, vec3(.05, .03, .02), 1.-smoothstep(.055, .07, rr));
    alb *= 1.-.4*smoothstep(.975, .99, rr);
    gl = .18;
  } else if(m<3.5) {
    float n = fbm(vP.xy*40.);
    alb = mix(vec3(.11, .07, .04), vec3(.24, .19, .09), n);
    if (vU.w>.5) {
      /* Sakura bark with moss and lichen */
      float bk = fbm(vec2(vU.y*9., vU.x*46.));
      alb = mix(vec3(.055, .034, .026), vec3(.19, .135, .105), bk);
      alb *= .75+.5*smoothstep(.45, .55, fbm(vec2(vU.y*5., vU.x*80.)));
      N = normalize(N+vec3(bk-.5, (bk-.5)*1.4, 0.)*.8);
      float lc = smoothstep(.60, .66, fbm(vP.xy*15.+vP.z*9.));
      alb = mix(alb, vec3(.40, .45, .36), lc*.6*uMoss);
      float mo = smoothstep(.66-.28*uMoss, .76-.22*uMoss, fbm(vP.xy*7.+vP.z*6.)*.75+.34*smoothstep(.75, .0, vP.y))*step(.01, uMoss);
      alb = mix(alb, mossC(vP), mo*.92);
    }
  } else if(m<4.5) {
    float n = fbm(vP.xy*vec2(3., 2.5)), n2 = fbm(vP.xy*14.);
    vec2 bq = vP.xy*vec2(1.7, 1.7);
    vec2 bi = floor(bq), bf = fract(bq)-.5;
    vec2 bh = h2(bi+3.);
    float bo = smoothstep(.42, .30, length(bf-(bh-.5)*.22)/(.45+.42*bh.x))*step(.35, bh.y);
    alb = mix(vec3(.010, .020, .009), vec3(.060, .105, .030), smoothstep(.35, .70, n*.55+n2*.45));
    alb += bo*vec3(.075, .10, .028)*smoothstep(.2, 1.6, vP.y);
    alb = mix(alb, alb*vec3(4.2, 1.35, .8), uFall*smoothstep(.4, .6, fbm(vP.xy*.9+4.)));
    alb = mix(alb, vec3(.30, .36, .42)*(.6+.6*n2), uSnow*.75);
    alb = mix(alb, vec3(.52, .27, .34)*(.55+.7*n2)+bo*.10, uSakT*smoothstep(.5, 1.5, vP.y+n*.8)*.8);
    ao = 1.25;
  } else if(m>5.2) {
    vec2 cl = vec2(mod(vU.w+.01, 3.), 0.);
    cl = floor(vec2(cl.x, (vU.w+.01)/3.));
    vec3 ik = texture(uInk, (cl+vec2(1.-vU.x, 1.-vU.y))/vec2(3., 2.)).rgb;
    ik *= ik;
    alb = ik*.75;
    emi = ik*vec3(2.3, 1.45, .72)*(1.2-.75*length(vU.xy-vec2(.5, .35)));
  } else {
    vec2 g = abs(fract(vU.xy*vec2(2., 3.))-.5);
    vec2 ed = min(vU.xy, 1.-vU.xy);
    float fr = max(smoothstep(.455, .47, max(g.x, g.y)), 1.-smoothstep(.05, .07, min(ed.x, ed.y)));
    alb = mix(mix(vec3(.70, .60, .42), vec3(.78, .55, .55), uSakT), mix(vec3(.045, .026, .014), vec3(.34, .025, .018), uSakT), fr);
    emi = (1.-fr)*mix(vec3(2.1, .98, .27), vec3(2.1, .80, .52), uSakT)*(1.25-1.1*length(vU.xy-vec2(.5, .38)));
  }
  if (uSnow>.5&&m<3.5) {
    vec3 G = normalize(vN);
    float th = m<.5?mix(.36, .52, smoothstep(.3, .6, vU.x)):m<1.5?(abs(vU.w-.3)<.002?.42:.60):m<2.5?.50:m<2.85?.75:m<3.05?.42:m<3.15?.72:.56;
    float sn = m>2.88&&m<2.95?1.:snowK(vP, G.y*(m<.5?1.05:1.)-(m>.5&&m<1.5?.10*vn(vP.xz*2.1):0.), th);
    alb = mix(alb, SNOW*(.93+.07*vn(vP.xz*60.)), sn);
    N = normalize(mix(N, G+(vec3(vn(vP.xz*17.), .5, vn(vP.zx*17.+4.))-.5)*.25, sn));
    ao = mix(ao, min(1., ao+.35), sn);
    gl = mix(gl, .05, sn);
    hard *= 1.-sn;
  }
  float csh = 0.;
  if (uCat.w>.01&&m>.5&&m<1.5&&vP.y<.24&&vP.y>.1) {
    vec2 cd = vP.xz-uCat.xz;
    float cc = cos(uCat.y), cs_ = sin(uCat.y);
    vec2 cl = vec2(cd.x*cc+cd.y*cs_, -cd.x*cs_+cd.y*cc)-vec2(-.01, 0.);
    ao *= 1.-.80*uCat.w*smoothstep(1.45, .75, length((cl-vec2(.0, 0.))/vec2(.215, .095)));
    vec2 sh_ = LD.xz/LD.y*.075;
    cd += sh_;
    cl = vec2(cd.x*cc+cd.y*cs_, -cd.x*cs_+cd.y*cc);
    csh = uCat.w*smoothstep(1.15, .80, length(cl/vec2(.205, .090)));
  }
  float nl = max(dot(N, LD), 0.)*(1.-csh);
  float sun = gobo(vP)*(uMode == 2?.7:shad(vP+N*.004, .0014))*(1.-uWet)*(m>3.5?0.:1.);
  float wet = uWet*(m>3.5?0.:1.);
  alb *= 1.-.45*wet*step(.3, N.y+.3);
  vec3 amb = mix(vec3(.33, .38, .36), vec3(.66, .74, .78), uWet)*(.6+.4*N.y)*ao*uAmbC;
  vec3 c = alb*(amb+sun*nl*vec3(3.2, 2.95, 2.5)*uSunC+(m>3.5?vec3(0):lamps(vP, N)*2.))+emi*uLampK+glo;
  vec3 H = normalize(LD+V);
  c += pow(max(dot(N, H), 0.), 30.)*sun*gl*uSunC;
  float fr = .04+.96*pow(1.-max(dot(normalize(mix(N, vec3(0, 1, 0), .6)), V), 0.), 4.);
  c += wet*fr*vec3(.75, .85, .9)*uAmbC*max(N.y, 0.)*ao*(.7+.5*fbm(vP.xz*6.))*(m<.5?hard*.7:1.);
  if (uWet>.01&&hard>.4&&uMode == 0) {
    float sp = 0.;
    for (int i = 0; i<3; i++) {
      vec2 gq = vP.xz*(10.+float(i)*2.3)+float(i)*13.7;
      vec2 id = floor(gq);
      float t = uT*1.7+h1(id+float(i))*9.;
      vec2 h = h2(id+floor(t)*1.7);
      float ft = fract(t);
      float d = length(fract(gq)-.25-.5*h);
      float r = ft*.24;
      sp += smoothstep(.035, .0, abs(d-r))*(1.-ft)*(1.-ft)*step(.3, h.x);
    }
    c += sp*.30*uWet*uAmbC;
  }
  if (uUnder>.5) {
    c = fogU(c*.8, vP);
    o = vec4(sqrt(clamp(c, 0., 1.)), 1);
    return;
  }
  c = tone(c);
  if (uMode == 0)c = mist(c, vP);
  o = vec4(c, 1);
}
`),nh={t:3,ph:0,a:.36,v:0},rh=ns(1400);function ih(e,t,n,r,i,a,c=9,l=!0){let u=rh,d=u.n,f=t.length-1;for(let e=0;e<=f;e++){let l=t[Math.max(0,e-1)],d=t[Math.min(f,e+1)],p=s([d[0]-l[0],d[1]-l[1]+1e-5,d[2]-l[2]]),m=s(Math.abs(p[1])>.95?[1,0,0]:[-p[2],0,p[0]]),h=[p[1]*m[2]-p[2]*m[1],p[2]*m[0]-p[0]*m[2],p[0]*m[1]-p[1]*m[0]],g=o(n,r,e/f);for(let n=0;n<=c;n++){let r=n/c*k,o=m.map((e,t)=>e*Math.cos(r)+h[t]*Math.sin(r));K(u,...t[e].map((e,t)=>e+o[t]*g),...o,e/f,n/c,i,a,0,0)}}if(e)for(let t=0;t<f;t++)for(let n=0;n<c;n++){let r=d+t*(c+1)+n,i=r+c+1;e.push(r,i,r+1,r+1,i,i+1)}if(l)for(let n of[0,f]){let r=t[n],a=t[n?f-1:1],o=s([r[0]-a[0],r[1]-a[1],r[2]-a[2]]),l=u.n;K(u,...r,...o,.5,i>3.5?0:2,i,1,0,0);for(let e=0;e<=c;e++){let t=(d+n*(c+1)+e)*14;K(u,u.d[t],u.d[t+1],u.d[t+2],...o,.5,i>3.5?0:2,i,1,0,0)}if(e)for(let t=0;t<c;t++)e.push(l,l+1+t,l+2+t)}}var ah=null;function oh(){let e=rh,[t,n]=ft,r=ah?null:[];e.n=0;let i=Math.cos(nh.a),a=Math.sin(nh.a),s=e=>[t,.215+a*e,n+i*e];ih(r,[[t-.052,-.05,n],[t-.052,.12,n],[t-.052,.262,n]],.013,.012,3.1,2,8),ih(r,[[t+.052,-.05,n],[t+.052,.12,n],[t+.052,.262,n]],.013,.012,3.1,2,8),ih(r,[[t-.066,.215,n],[t+.066,.215,n]],.0065,.0065,3.1,1,6),ih(r,[s(-.2),s(-.07),s(.06),s(.21)],.03,.028,3.1,3,12);let c=[t+.004,.4,n+.15];ih(r,[[t-.4,.5,n-.1],[t-.2,.455,n+.025],c],.018,.016,3.1,3,9),ih(r,[[t-.3,-.03,n-.045],[t-.3,.25,n-.045],[t-.3,.53,n-.045]],.015,.014,3.1,3,8);let l=s(.185),u=nh.ph===0||nh.ph===3&&nh.a>.1?l[1]+.01:0,d=.0042+8e-4*Math.sin(A.time*23),f=c[0]-.001,p=c[2]+.012;ih(r,[[f,c[1]-.004,p-.008],[f,o(c[1],u,.35),p+.004],[f,o(c[1],u,.7),p+.01],[f,u,p+.012]],d,d*.8,3.7,1,6,!1);let m=nh.ph===2?Math.min(1,nh.t*2.4):+(nh.ph===1&&nh.a<-.25),h=s(.212);ih(r,[h,[t,h[1]*.72,h[2]+.022],[t,h[1]*.34,h[2]+.036],[t,-.01,h[2]+.042]],.017*m+1e-5,.01*m+1e-5,3.7,1,7,!1),as(e),r&&(ah=r,is(e,r))}var sh=2048;function ch(e,t){let n=G.createTexture();return G.bindTexture(G.TEXTURE_2D,n),G.texImage2D(G.TEXTURE_2D,0,G.DEPTH_COMPONENT24,e,e,0,G.DEPTH_COMPONENT,G.UNSIGNED_INT,null),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MIN_FILTER,t),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_MAG_FILTER,t),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_COMPARE_MODE,G.COMPARE_REF_TO_TEXTURE),G.texParameteri(G.TEXTURE_2D,G.TEXTURE_COMPARE_FUNC,G.LEQUAL),n}var lh=ua({matrix:new Float32Array(16),tex:null,dummy:null,fbo:null,dirty:!0,create(){this.tex=ch(sh,G.LINEAR),this.dummy=ch(1,G.NEAREST),this.fbo=G.createFramebuffer(),G.bindFramebuffer(G.FRAMEBUFFER,this.fbo),G.framebufferTexture2D(G.FRAMEBUFFER,G.DEPTH_ATTACHMENT,G.TEXTURE_2D,this.tex,0),G.drawBuffers([G.NONE]),this.dirty=!0},destroy(){G.deleteTexture(this.tex),G.deleteTexture(this.dummy),G.deleteFramebuffer(this.fbo)}}),uh=us(3,2,420),dh=us(12,8,48),fh=[[0,1],[.6,.92],[-.6,.92],[1.26,.68],[-1.26,.68]];function ph(e){{let t=1-e.flat,n=Math.sin(e.ph)*.75*t,r=Math.cos(e.yaw),i=Math.sin(e.yaw),a=e.tum?e.roll:Math.cos(e.ph*.7)*.5,o=Math.cos(a*t),s=Math.sin(a*t),c=[r,n,i],l=[-n*r,1,-n*i],u=[-i,0,r],d=l.map((t,n)=>t*o+u[n]*s+(e.st===1&&n!==1?.03*Math.sin(A.time*1.6+e.ph+n):0)),f=e.sz*Math.min(1,e.life/2.5),p=e.st===1?.003*Math.sin(A.time*1.7+e.ph)+.004:0;return[e.x-r*f*.5,e.y+p+(e.st?f*.03:0),e.z-i*f*.5,f,...c,e.w,...d,1,...e.c,e.pet?2:4]}}var mh=r(`
layout(location = 0) in vec4 aP;
layout(location = 1) in vec4 aC;
out vec4 vC;
uniform int uMode;
uniform float uPx;
`+oo+`
void main() {
  vC = aC;
  vec3 p = aP.xyz;
  if (uMode == 2)p.y = -p.y;
  gl_Position = proj(p);
  gl_PointSize = clamp(uPx*aP.w/gl_Position.w, 1., 480.);
}
`,`
in vec4 vC;
out vec4 o;
void main() {
  float d = length(gl_PointCoord-.5)*2.;
  if (d>1.)discard;
  float f = 1.-d;
  if (vC.a<0.) {
    o = vec4(vC.rgb*smoothstep(1., .35, d), 0.);
    return;
  }
  o = vec4(vC.rgb*(vC.a>.5?f*f*f*.55:exp(-d*d*60.)*1.6+f*f*f*.42), 0.);
}
`),hh=ns(1e3),gh=[],_h=!0,eg=ua({d:new Float32Array(5600),n:0,vao:null,vb:null,create(){this.vao=G.createVertexArray(),this.vb=G.createBuffer(),G.bindVertexArray(this.vao),G.bindBuffer(G.ARRAY_BUFFER,this.vb),G.bufferData(G.ARRAY_BUFFER,this.d.byteLength,G.DYNAMIC_DRAW);for(let e of[0,1])G.enableVertexAttribArray(e),G.vertexAttribPointer(e,4,G.FLOAT,!1,32,e*16);G.bindVertexArray(null)},destroy(){G.deleteVertexArray(this.vao),G.deleteBuffer(this.vb)}}),tg=ua({ctx:null,tex:null,create(){this.ctx??=function(){let e=document.createElement(`canvas`);e.width=768,e.height=512;let t=e.getContext(`2d`);return t.fillStyle=`#f3dfb4`,t.fillRect(0,0,768,512),t}(),this.tex=ha(1,1,G.RGBA8,G.RGBA,G.UNSIGNED_BYTE,null),ng()},destroy(){G.deleteTexture(this.tex)}});function ng(){G.activeTexture(G.TEXTURE0),G.bindTexture(G.TEXTURE_2D,tg.tex),G.pixelStorei(G.UNPACK_COLORSPACE_CONVERSION_WEBGL,G.NONE),G.texImage2D(G.TEXTURE_2D,0,G.RGBA8,G.RGBA,G.UNSIGNED_BYTE,tg.ctx.canvas)}function rg(e,t,n){let r=t%3*256,i=(t/3|0)*256,{paper:a,ink:o}=_i[n],s=tg.ctx,c;s.fillStyle=a,s.fillRect(r,i,256,256),s.strokeStyle=o,s.globalAlpha=.55,s.lineWidth=9,s.strokeRect(r+6,i+6,244,244),s.globalAlpha=1,s.fillStyle=o,s.textAlign=`center`,s.textBaseline=`middle`;try{c=[...new Intl.Segmenter(`th`,{granularity:`word`}).segment(e)].map(e=>e.segment)}catch{c=e.split(/(\s+)/)}let l=[],u=62;for(;u>=26;u-=4){s.font=`600 ${u}px "Noto Sans Thai","Leelawadee UI",system-ui,sans-serif`,l=[``];for(let e of c)s.measureText(l[l.length-1]+e).width>214&&l[l.length-1]?l.push(e.trimStart()):l[l.length-1]+=e;if(l.length*u*1.3<196&&l.every(e=>s.measureText(e).width<218))break}l.forEach((e,t)=>s.fillText(e,r+128,i+140+(t-(l.length-1)/2)*u*1.3,222)),sa()&&ng()}function ig(e,t,n,r,i,a,o=-1){let s=hh,c=Math.cos(a),l=Math.sin(a),u=(r,i,a)=>[e+r*c-a*l,t+i,n+r*l+a*c],d=(e,t,n,r)=>{let i=s.n;e.forEach((e,i)=>K(s,...e,...t,...r[i],n===5&&o>=0?5.5:n,n===5&&o>=0?o:.3,0,0)),_h&&gh.push(i,i+1,i+2,i,i+2,i+3)},f=[[0,0],[1,0],[1,1],[0,1]],p=r/2;for(let[e,t]of[[1,0],[0,1],[-1,0],[0,-1]]){let n=o>=0?1.1:1.32,r=[e*c-t*l,0,e*l+t*c],a=(n,r)=>u(e*p-t*p*n,r,t*p+e*p*n);d([a(-1,.012),a(1,.012),a(1,i),a(-1,i)],r,5,f);let s=p*n,m=(n,r,i)=>u(e*i-t*i*n,r,t*i+e*i*n);d([m(-1,i,s),m(1,i,s),m(1,i*1.32,p*.18),m(-1,i*1.32,p*.18)],[r[0]*.6,.8,r[2]*.6],1,[[0,0],[.1,0],[.1,.1],[0,.1]]),d([m(-1,0,s*.95),m(1,0,s*.95),m(1,.014,s*.95),m(-1,.014,s*.95)],r,1,[[0,0],[.1,0],[.1,.02],[0,.02]])}d([u(-p*.18,i*1.32,-p*.18),u(p*.18,i*1.32,-p*.18),u(p*.18,i*1.32,p*.18),u(-p*.18,i*1.32,p*.18)],[0,1,0],1,[[0,0],[.1,0],[.1,.1],[0,.1]]),d([u(-p*1.3,.013,-p*1.3),u(p*1.3,.013,-p*1.3),u(p*1.3,.013,p*1.3),u(-p*1.3,.013,p*1.3)],[0,1,0],1,[[0,0],[.1,0],[.1,.1],[0,.1]])}function ag(){hh.n=0,(_h=_s(`lamp`,T.lamps+`|`+(B.lampK>.2567)+`|`+ea.length))&&(gh=[]),td.fill(0),eg.n=0;let e=(e,t,n,r,i,a,o,s)=>{eg.d.set([e,t,n,r,i,a,o,s],eg.n++*8)};if(T.lamps){let t=0,n=(n,r,i,a,o,s)=>{ig(n,r,i,a,o,s);let c=.9+.07*Math.sin(A.time*7.3+t*3)+.05*Math.sin(A.time*13.1+t);td.set([n,r+o*.5,i,1.5*c],t*4),B.lampK>.02&&e(n,r+o*.5,i,a*7.5,+B.lampK*c,.5*B.lampK*c,.16*B.lampK*c,1),t++};mt.forEach((e,t)=>n(e[0],e[1]+.002,e[2],.125,.17,.25+t*.4));let r=a((B.lampK-.25)*3,0,1);B.lampK>.2567&&pt.forEach(([e,t],i)=>n(e+Math.sin(A.time*.11+i*2)*.1,.006+.003*Math.sin(A.time*1.3+i)-.16*(1-r),t+Math.cos(A.time*.09+i)*.07,.115,.125,i*1.1+A.time*.04))}if(ea.forEach((t,n)=>{let r=t.k,i=.75+.25*r,a=.93+.05*Math.sin(A.time*6.3+n*2),o=Math.max(B.lampK,.15)*r;ig(t.x,.004+.003*Math.sin(A.time*1.2+n)-.22*(1-r),t.z,.165*i,.2*i,t.yaw,t.slot),n>=ea.length-2&&td.set([t.x,.11,t.z,1.5*a*r],(6+ea.length-1-n)*4),e(t.x,.11,t.z,1.15,o*a,.52*o*a,.18*o*a,1)}),T.toro){let t=.92+.06*Math.sin(A.time*6.1+2);td.set([dt[0],.273,dt[1]+.06,1.25*t],20),B.lampK>.02&&e(dt[0],.273,dt[1]+.07,.72,.9*B.lampK*t,.46*B.lampK*t,.15*B.lampK*t,1)}if(T.glowShroom&&B.night>.05)for(let[t,n]of[[640,384],[1165,436],[118,692],[1705,652]]){let r=oe(t,n);e(r[0],.07,r[1]+.02,.42,.02*B.night,.26*B.night,.2*B.night,1)}if(T.theme===`winter`){let t=Math.min(560,T.leaves*(T.weather===`rain`?T.rainAmt*330:120))*Math.max(.5,rn.petals)|0,n=B.amb,r=T.wind*(T.weather===`rain`?.55:.16);for(let i=0;i<t;i++){let t=l(i,1),a=l(i,2),o=l(i,3),s=.26+.22*t,c=(a*2.9+A.time*s)%2.9;e(((o*6.4+A.time*r*(.7+.6*t)+Math.sin(A.time*.7+i)*.1)%6.4+6.4)%6.4-3.2,2.75-c,-5.6+4*l(i,4)+Math.sin(A.time*.5+i*2)*.08,.016+.016*a,.62*n[0]+.06,.66*n[1]+.06,.72*n[2]+.06,-1)}}let t=T.theme===`winter`?0:a(B.night*1.05,0,1)*(1-A.wet)+(z.phase===`dusk`?.35*(1-A.wet):0);if(t>.03)for(let n=0;n<T.fireflies;n++){let r=nr[n],i=A.time*r.s,a=Math.max(0,Math.sin(A.time*r.f+r.a))**2*Math.min(1,t);a<.02||e(r.x+Math.sin(i*2+r.a)*.35+Math.sin(i*5.1+r.b)*.08,Math.max(.05,r.y+Math.sin(i*3.1+r.b)*.16),r.z+Math.cos(i*1.7+r.b)*.3,.15,.62*a,.95*a,.2*a,0)}as(hh),_h&&is(hh,gh),eg.n&&(G.bindBuffer(G.ARRAY_BUFFER,eg.vb),G.bufferSubData(G.ARRAY_BUFFER,0,eg.d,0,eg.n*8))}function og(e,t){eg.n&&(ad(mh),G.uniform1i(mh.u.uMode,e),G.uniform1f(mh.u.uPx,O/(D*V.rect[2])*t),G.bindVertexArray(eg.vao),G.enable(G.BLEND),G.blendFunc(G.ONE,G.ONE),G.depthMask(!1),G.drawArrays(G.POINTS,0,eg.n),G.depthMask(!0),G.disable(G.BLEND))}function sg(){let e=ap(),t=[dp().mesh,...tm().meshes()];return T.turtle&&t.push(e.rock),T.toro&&t.push(e.toro),T.glowShroom&&t.push(e.mushrooms),t}function cg(e){let t=e===1?1:rn.leaves*(e===2?.5:1),n=dp(),r=tm(),i=ps(t),a=Math.min(1,t*1.15),o=[{batch:n.shrubs,share:t,grow:i},{batch:n.grass,share:1,grow:1}];return T.toro||T.shishi||o.push({batch:n.decorShrubs,share:1,grow:1}),r.canopy&&o.push({batch:r.canopy,share:a*T.bloom,grow:ps(a)}),r.litter&&e!==1&&T.carpet>.01&&o.push({batch:r.litter,share:T.carpet*t,grow:1}),r.broadLeaves&&o.push({batch:r.broadLeaves,share:1,grow:1}),o}var lg=null;function ug(e,t){fg(th,e,t),G.activeTexture(G.TEXTURE6),G.bindTexture(G.TEXTURE_2D,tg.tex),G.uniform1i(th.u.uInk,6)}function dg(e,t){lg!==es&&fg(es,e,t)}function fg(e,t,n){lg=e,G.disable(G.BLEND),G.enable(G.DEPTH_TEST),G.depthMask(!0),G.disable(G.CULL_FACE),ad(e),G.uniform1i(e.u.uMode,t),G.uniformMatrix4fv(e.u.uSMm,!1,lh.matrix),G.activeTexture(G.TEXTURE7),G.bindTexture(G.TEXTURE_2D,n),G.uniform1i(e.u.uSM,7)}function pg(){lg=null,G.activeTexture(G.TEXTURE7),G.bindTexture(G.TEXTURE_2D,null)}var mg=r(go,`
in vec2 v;
out vec4 o;
uniform sampler2D uScene, uRefl, uSdf, uFish, uShade;
uniform float uT, uWet, uFlash, uExp, uRain, uNight;
uniform vec3 uSkyC;
uniform float uDuck, uRaft;
uniform vec4 uBr;
uniform vec2 uDrift;
uniform float uLow;
`+oo+so+lo+po+fo+mo+`
vec2 vnG(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.-2.*f), du = 6.*f*(1.-f);
  vec4 r = corners(i);
  float a = r.x, b = r.y, c = r.z, d = r.w;
  return du*vec2(mix(b-a, d-c, u.y), mix(c-a, d-b, u.x));
}
vec2 ambient(vec2 p, float t) {
  /* Slope of the small natural ripples */
  vec2 s = vec2(0);
  vec2 w = vec2(vn(p*1.3+t*.13), vn(p*1.3+8.-t*.11))*1.4;
  s += vnG(p*3.1+w+vec2(t*.22, t*.31))*.026;
  s += vnG(vec2(p.x*4.6, p.y*8.5)+w*1.7+vec2(-t*.42, t*.5))*vec2(.022, .034);
  s += vnG(vec2(p.x*10., p.y*19.)+w*2.2+vec2(t*.5, -t*.9))*vec2(.014, .026);
  s += vnG(vec2(p.x*21., p.y*40.)+w*3.+vec2(-t*.8, t*1.3))*vec2(.006, .011);
  return s;
}
vec3 floorCol(vec2 uv, vec2 P, float d, out float shal) {
  /* Pond bed: deep is dark green, the shallow lower left corner shows gravel and leaves */
  float n = fbm(P*1.6+5.), n2 = fbm(P*9.);
  shal = (1.-smoothstep(.10, .27, uv.x+(n-.5)*.10))*smoothstep(.60, .80, uv.y+(n-.5)*.10);
  vec3 deep = mix(vec3(.010, .020, .013), vec3(.030, .044, .020), smoothstep(.35, .95, uv.y)*.8+n*.25);
  deep *= mix(.45, 1., smoothstep(.0, .55, d));
  vec3 mid = mix(deep, vec3(.060, .058, .018), smoothstep(.45, .75, n)*smoothstep(.45, .85, uv.y)*.55);
  if (shal<.003)return mid;
  vec3 b = mix(vec3(.065, .043, .012), vec3(.20, .135, .040), n2);
  vec2 q = P*19.+(n2-.5)*.7;
  vec2 i = floor(q);
  float a = 9.;
  float id = 0.;
  for (int y = -1; y<2; y++)for(int x = -1; x<2; x++) {
    vec2 g = vec2(x, y), h = h2(i+g);
    vec2 dv = (g+.2+.6*h-fract(q));
    float an0 = h.y*6.28;
    dv = mat2(cos(an0), sin(an0), -sin(an0), cos(an0))*dv;
    float dd = length(dv*vec2(1., 1.2+h.x*.9))/(.55+.6*h.x);
    if (dd<a) {
      a = dd;
      id = h1(i+g+2.);
    }
  }
  b *= mix(1., .6+.75*id, (1.-smoothstep(.45, .62, a))*.75);
  b *= mix(.72, 1.05, smoothstep(.85, .5, a));
  b = mix(b, vec3(.085, .075, .02), smoothstep(.45, .7, fbm(P*3.2+30.))*.6);
  b = mix(b, mix(vec3(.022, .050, .008), vec3(.060, .105, .016), n2), smoothstep(.40, .60, fbm(P*2.4+60.))*uMoss*.72);
  q = P*4.2;
  i = floor(q);
  vec2 h = h2(i+9.);
  vec2 l = fract(q)-.3-.4*h;
  float an = h.x*6.28;
  l = mat2(cos(an), sin(an), -sin(an), cos(an))*l;
  float le = length(l*vec2(1., 1.35));
  b = mix(b, mix(vec3(.34, .13, .022), vec3(.17, .10, .025), h.y)*(.8+.5*n2), (1.-smoothstep(.19, .215, le))*step(.62, h.x));
  return mix(mid, b, shal);
}
void main() {
  vec2 sc = vec2(v.x, 1.-v.y);
  vec2 uv = uRect.xy+sc*uRect.zw;
  vec4 sn = texture(uScene, v);
  vec3 rd = rayOf(uv);
  rd.y = min(rd.y, -.006);
  vec2 P = uCP.xz+rd.xz*(-HC/rd.y);
  float dist = length(vec3(P.x-uCP.x, HC, P.y-uCP.z));
  vec2 mu = mainUV(P);
  vec3 col = sn.rgb;
  if (sn.a<.996) {
    vec2 g = (P-GR.xy)/GR.zw;
    vec2 e = 1./vec2(640., 412.);
    vec2 dh = vec2(wave(g+vec2(e.x, 0))-wave(g-vec2(e.x, 0)), wave(g+vec2(0, e.y))-wave(g-vec2(0, e.y)))/(2.*GR.zw*e);
    dh = dh/(1.+length(dh)*1.4);
    float bg = 0.;
    if (uBr.w>.01) {
      vec2 bv = P-uBr.xy;
      float bd = length(bv), bz = (bd-uBr.z)/.050;
      bg = exp(-bz*bz);
      dh = mix(dh, dh*.35, uBr.w*smoothstep(uBr.z+.1, uBr.z-.1, bd));
      dh += bv/max(bd, .01)*bz*bg*.55*uBr.w;
      bg = (bg+.16*smoothstep(uBr.z+.02, uBr.z-.25, bd))*uBr.w;
    }
    float calm = mix(.45, 1., smoothstep(.02, .35, mu.x))*mix(.35, 1., smoothstep(.33, .5, mu.y));
    vec2 s = ambient(P, uT)*calm*(1.-.25*uWet)+dh*.75;
    vec2 rf = vec2(s.x, s.y*.75)*min(F/dist, 820.)*.13/vec2(2048., 1152.);
    vec2 fu = uv-rf;
    vec3 rf3 = rayOf(fu);
    rf3.y = min(rf3.y, -.006);
    vec2 FP = uCP.xz+rf3.xz*(-HC/rf3.y);
    float sd = (texture(uSdf, g).r-.5)*2.;
    vec2 fs = (fu-uRect.xy)/uRect.zw;
    fs.y = 1.-fs.y;
    float shal;
    vec3 fl = floorCol(mainUV(FP), FP, sd, shal);
    float under = smoothstep(.66, .95, P.x)*smoothstep(-3.0, -2.75, P.y)*(1.-smoothstep(-2.38, -2.05, P.y));
    fl *= 1.-.8*under;
    vec2 cq = P*5.+s*3.;
    cq += vec2(vn(cq*.6+uT*.4), vn(cq*.6-uT*.36+9.))*2.4;
    float ca = pow(1.-smoothstep(0., .15, abs(vn(cq+uT*.22)-.5)), 2.);
    fl *= 1.+ca*.75*(shal+.12)*(1.-uWet);
    fl *= 1.-.55*texture(uShade, fs).r*(1.-.6*uWet)*vec3(1);
    vec3 lit = mix(uAmbC*.5+uSunC*.5, uAmbC, uWet);
    fl = mix(fl*1.25, fl*vec3(1.05, 1.2, 1.2), uWet);
    {
      vec3 lm = lamps(vec3(FP.x, .0, FP.y), vec3(0, 1, 0));
      fl = fl*(lit+lm*2.4)+vec3(.016, .013, .007)*lm;
    }
    vec4 fi = texture(uFish, fs);
    vec3 fc = fi.a>.001?fi.rgb/fi.a:vec3(0);
    fc *= fc;
    vec3 w = mix(fl, fc, fi.a);
    /* Reflection: sample the leaves and the sky along the direction the water mirrors */
    float bn = fbm(P*vec2(.9, 1.2)+s*3.+20.);
    vec3 br = mix(vec3(.17, .20, .095)*lit, uSkyC, smoothstep(.30, .58, bn+(mu.y-.62)*.45));
    br *= mix(.12, 1., smoothstep(.36, .56, mu.y+(bn-.5)*.12));
    br *= 1.-.75*under;
    vec2 ru = (uv+vec2(s.x*1.1, -abs(s.y)*.5+s.y*.9)*vec2(.16, .30)-uRect.xy)/uRect.zw;
    ru.y = 1.-ru.y;
    vec4 mr = texture(uRefl, ru);
    vec3 mc = mr.a>.01?mr.rgb/mr.a:vec3(0);
    mc = min(mc*mc, vec3(1.));
    vec2 en = P*vec2(1.9, 3.0)+s*vec2(16., 34.)+vec2(3., 1.);
    float ev = fbm(en*1.15);
    float gl = smoothstep(.505, .635, ev+s.y*1.3);
    float gl2 = smoothstep(.42, .60, ev);
    float cosv = -rd.y/length(rd);
    float fre = .02+.98*pow(1.-cosv, 5.);
    vec3 refl = br*(gl*.60+gl2*.09)*(1.-shal*.72);
    float k = clamp(gl*.55+gl2*.08, 0., 1.)*(1.-shal*.7);
    vec3 dry = w*(1.-k*mix(.62, .35, fi.a))+refl*mix(1., .42, fi.a);
    float skyv = smoothstep(.30, .72, ev+s.y*1.5);
    vec3 grey = vec3(.50, .57, .60)*uAmbC*mix(.42, 1., smoothstep(.05, .45, dot(br, vec3(.5))*2.));
    dry = mix(dry, w*(mix(.86, .95, fi.a)-min(fre*.7, .6))+mc*(mix(.36, .16, fi.a)+min(fre*.9, .55)), mr.a);
    vec3 rn = w*.80*(1.-skyv*.30)+grey*(.05+skyv*.30)*(.5+fre*6.)*(1.-shal*.45);
    rn += vec3(.55, .62, .80)*skyv*uFlash*.34;
    rn = mix(rn, w*.9+mc*.30+grey*.03, mr.a*.8);
    vec3 c = mix(dry, rn, uWet);
    /* Wave crests */
    float crest = dot(dh, vec2(-.35, .94));
    vec3 li = mix(vec3(.62, .70, .72)*mix(uSkyC*1.3, lit, .5), vec3(.50, .56, .59)*uAmbC, uWet);
    c += li*max(crest, 0.)*mix(.55, .62, uWet)*(.35+dot(br, vec3(.5)));
    c *= 1.-clamp(-crest*.9, 0., .5);
    vec3 Nn = normalize(vec3(-s.x*2.2, 1., -s.y*2.2));
    vec3 L = normalize(vec3(-.42, 1., -.95)), Vv = normalize(-rd);
    c += pow(max(dot(Nn, normalize(L+Vv)), 0.), 2600.)*vec3(.9, .85, .72)*uSunC*(1.-uWet)*smoothstep(.12, .5, dot(br, vec3(.4)));
    c += mc*smoothstep(.30, .75, mc.r)*mr.a*.95*uLampK+mr.rgb*mr.rgb*(1.-mr.a)*.7;
    if (uNight>.01&&uWet<.99) {
      vec2 md = (uv-vec2(.455, .70)+s*vec2(.42, .95))*vec2(1.7778, 1.);
      float ml = length(md);
      float ok = uNight*(1.-uWet)*(1.-mr.a)*(1.-fi.a*.75);
      c += vec3(.86, .90, .98)*((1.-smoothstep(.030, .035, ml))*(.80+.25*vn(md*70.))+exp(-ml*11.)*.055)*ok;
    }
    if (uRaft>.005||uDuck>.01) {
      vec2 fp = P+s*.05-uDrift;
      float push = 1.-smoothstep(.10, .42, length(dh));
      float shr = 1.-smoothstep(.02, .36, sd);
      vec3 pl = lit*(.62+.5*smoothstep(.35, .65, fbm(P*1.5+3.)))+lamps(vec3(P.x, .01, P.y), vec3(0, 1, 0))*.9;
      if (uDuck>.01) {
        /* Duckweed */
        vec2 dp = P+s*.045+vec2(uT*.0012, 0.);
        float dm = fbm(dp*vec2(2.1, 2.9)+31.);
        float dn = clamp(shr*1.15*smoothstep(.36, .58, dm)+smoothstep(.62, .72, dm)*.45*smoothstep(.75, .25, sd), 0., 1.)*uDuck*1.5*mix(.45, 1., push);
        if (dn>.02) {
          vec2 q = dp*62., i = floor(q), f = fract(q);
          float a = 0.;
          vec3 dc = vec3(0);
          for (int y = -1; y<2; y++)for(int x = -1; x<2; x++) {
            vec2 g = vec2(x, y), id = i+g;
            if (h1(id+3.1)>dn)continue;
            vec2 h = h2(id+9.);
            float rr = .30+.22*h.x;
            float d = length(g+.2+.6*h-f);
            float m_ = 1.-smoothstep(rr-max(fwidth(q.x), .06), rr, d);
            if (m_>a) {
              a = m_;
              dc = mix(vec3(.10, .21, .022), vec3(.27, .40, .055), h.y)*(1.05-.5*d/rr*.5);
            }
          }
          c = mix(c, dc*pl*.95, a*.95);
        }
      }
      if (uRaft>.005) {
        /* Floating petals */
        float rf_ = fbm(fp*vec2(.95, 1.5)+7.);
        float dn = clamp((smoothstep(.53, .70, rf_)*.52+shr*.40+.025)*uRaft*mix(.30, 1., push), 0., .8);
        vec3 pc, pc2;
        if (uLow<.5) {
          float a2 = petals(fp*33.+11., dn*.6, pc2);
          c = mix(c, pc2*pl*.72, a2*.94);
        }
        float a1 = petals(fp*25., dn, pc);
        c = mix(c, pc*pl*.80, a1*.96);
      }
    }
    c += mix(vec3(.62, .80, .76), uSkyC*1.2, .35)*bg*.42*(.35+.65*sqrt(lit));
    if (uSnow>.5) {
      /* Thin ice along the shore */
      float e_ = sd+(fbm(P*2.6+3.)-.5)*.34;
      float ic = smoothstep(.20, .13, e_);
      if (ic>.003) {
        vec2 q = P*7.;
        float ck = smoothstep(.035, .0, abs(vn(q+vn(q*1.7)*1.3)-.5))*.8+smoothstep(.02, .0, abs(vn(q*2.3+9.)-.5))*.4;
        vec3 icl = mix(vec3(.24, .34, .42), vec3(.62, .72, .80), fbm(P*9.)*.55+smoothstep(.12, .0, e_)*.6);
        c = mix(c, icl*lit*(1.+ck*.4)+mc*mr.a*.12+lamps(vec3(P.x, 0., P.y), vec3(0, 1, 0))*icl*.6, ic*(.62+.3*smoothstep(.10, .02, e_)));
      }
    }
    c = sqrt(max(c, 0.));
    c = mist(c, vec3(P.x, 0., P.y));
    col = c*(1.-sn.a)+sn.rgb;
  }
  if (uWet>.01) {
    /* Rain streaks at four depths */
    vec2 sp = vec2(uv.x*1.7778, uv.y);
    float r = 0.;
    for (int i = 0; i<4; i++) {
      float fi = float(i);
      float z = mix(34., 11., fi/3.);
      vec2 q = sp;
      q.x += q.y*(.055+.008*fi);
      q = vec2(q.x*z*2.1, q.y*z*.16-uT*(2.5-.22*fi));
      q.y += h1(vec2(floor(q.x), fi))*17.;
      vec2 id = floor(q), f = fract(q);
      float h = h1(id+fi*31.);
      float x = abs(f.x-.2-.6*h1(id+5.));
      float L = .16+.16*h1(id+9.);
      float wd = max(.018+.006*fi, fwidth(q.x)*.7);
      r += step(clamp(.92-.5*uRain, .15, .9), h)*smoothstep(wd, 0., x)*smoothstep(0., .05, f.y)*smoothstep(L, L*.4, f.y)*(.13+.055*fi);
    }
    col = mix(col, vec3(.80, .86, .90)*(sqrt(uAmbC)*.95+.05), clamp(r, 0., .5)*uWet);
    float far = smoothstep(.45, .0, uv.y);
    col = mix(col, vec3(.47, .53, .54)*sqrt(uAmbC), far*.22*uWet);
  }
  if (uFlash>.004)col = mix(col, col*vec3(1.38, 1.46, 1.66)+vec3(.035, .045, .075), uFlash);
  if (uMist>.01) {
    /* Morning light and rays through the mist */
    col = mix(col, (col-.5)*.90+.5+vec3(.022, .014, -.012)*uSunC, uMist*.7*(1.-uNight));
    vec2 rv = uv-vec2(.12, -.55);
    float an = atan(rv.x, rv.y);
    float ry = vn(vec2(an*17.+uT*.03, uT*.05))*vn(vec2(an*39.-uT*.04, 3.+uT*.03));
    col += vec3(1., .86, .58)*sqrt(uSunC)*(1.-.45*uNight)*smoothstep(.22, .62, ry)*(1.-smoothstep(.15, 1., uv.y))*.24*uMist;
  }
  col *= uExp;
  vec2 vg = sc-.5;
  col *= 1.-dot(vg, vg)*mix(.22, .36, uWet);
  col += (h1(gl_FragCoord.xy+fract(uT)*61.)-.5)/160.;
  o = vec4(col, 1);
}
`),hg=r(`
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec4 aU;
layout(location = 3) in vec4 aI;
layout(std140) uniform Koi {
  vec4 uKoi[504];
};
uniform int uShadow;
out vec3 vP, vN, vT;
out vec4 vU;
out vec3 vF;
flat out vec4 vI;
`+oo+`
vec2 spineAt(int o, float u) {
  float q = clamp(u, 0., 1.)*21.;
  int i = min(20, int(q));
  vec4 v = uKoi[o+i/2];
  vec2 a = v.xy, b = v.zw;
  if ((i&1) == 1) {
    a = v.zw;
    b = uKoi[o+i/2+1].xy;
  }
  return mix(a, b, q-float(i));
}
mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s, -s, c);
}
/* The wave that runs down a swimming body, wider towards the tail */
float sway(float u, float phase) {
  return sin(phase-u*4.6)*(.1+.05*cos(u*3.)+1.05*u*u);
}
void main() {
  int o = gl_InstanceID*14;
  vec4 A = uKoi[o+11], B = uKoi[o+12], C = uKoi[o+13];
  float L = A.z, ph = A.w, sp = B.y, bend = B.z, beat = B.w;
  float part = aU.z, side = aI.y, t = aI.z, k = aI.w, fast = clamp(sp*2.2, 0., 1.);
  vec3 p = aP, n = aN;
  if (part>.5&&part<2.5) {
    /* Paired fins swing at the root, fold when the fish speeds up, and brake on the inside of a turn */
    float far = part<1.5?1.:.6, late = side>0.?0.:.5;
    vec3 root = part<1.5?vec3(.24, -.052, side*.074):vec3(.51, -.075, side*.036);
    float wave = sin(beat+late-t*1.3+part*2.);
    float fold = clamp(sp-.18, 0., .4)*1.5*far-wave*.15*far+clamp(side*bend*.25, -.3, .2);
    vec3 d = p-root;
    d.z *= side;
    d.xz = rot(-fold)*d.xz;
    d.z *= side;
    n.z *= side;
    n.xz = rot(-fold)*n.xz;
    n.z *= side;
    d.y += (wave*.030-cos(beat+late-t*2.4)*.012*t)*t*far;
    p = root+d;
  } else if(part>2.5&&part<4.5) {
    /* Dorsal and anal fins ripple, and lie down at speed */
    float low = part<3.5?1.:-1.;
    p.y -= low*t*.034*fast;
    p.x += t*.02*fast;
    p.z += (sin(ph*.5-k*3.-t*.8)*.017+sin(ph-p.x*4.6-t*1.5)*.012*fast+bend*.006)*t;
    n = normalize(n+vec3(0., .5*low, 0.));
  } else if(part>4.5&&part<5.5) {
    /* The tail trails behind the stroke that moves it, and hangs a little to one side */
    float d = p.x-.985, yaw = sin(ph-5.1-t*1.15)*(.26+.42*clamp(sp*2., 0., .9))*t;
    float lean = .42+.22*sin(ph*.5);
    p.z += p.y*lean*t+d*sin(yaw)+p.y*p.y*1.2*sin(ph-6.2)*t;
    p.x = .985+d*cos(yaw);
    n = normalize(vec3(sin(yaw), .55, cos(yaw)));
  } else if(part>6.5)p.z += side*sin(beat*1.7+t*2.)*.003*t;
  float roll = clamp(bend*.13, -.22, .22);
  p.yz = rot(roll)*p.yz;
  n.yz = rot(roll)*n.yz;

  float u = clamp(p.x, 0., 1.), e = .03;
  vec2 at = spineAt(o, u), f = normalize(spineAt(o, u-.045)-spineAt(o, u+.045)+vec2(1e-6, 0.));
  vec2 across = vec2(-f.y, f.x);
  at += across*sway(u, ph)*L*B.x;
  f = normalize(f-across*(sway(u+e, ph)-sway(u-e, ph))*B.x/(2.*e));
  across = vec2(-f.y, f.x);
  vec2 xz = at+(across*p.z-f*(p.x-u))*L;
  vP = vec3(xz.x, A.x+(p.y-.103)*L-A.y*L*u*.8, xz.y);
  vN = vec3(across.x*n.z-f.x*n.x, n.y, across.y*n.z-f.y*n.x);
  vF = vec3(-f.x, 0., -f.y);
  vU = aU;
  vT = vec3(t, k, part>4.5&&part<5.5?abs(k*2.-1.):aP.y);
  vI = C;
  vec3 q = vP;
  if (uShadow == 1) {
    q.xz += vec2(.10, .05)*(1.+(q.y+.6));
    q.y = -.5;
  }
  gl_Position = proj(q);
}
`,`
in vec3 vP, vN, vT;
in vec4 vU;
in vec3 vF;
flat in vec4 vI;
out vec4 o;
uniform int uShadow;
uniform float uT, uWet;
`+lo+uo+po+ho+`
/* Part numbers as in scenes/actors/fish.ts. On the body vU.xy is (snout to tail, back 0 to belly 1 with a sign). */
const vec3 WHITE = vec3(.93, .90, .84), RED = vec3(.74, .085, .016), ORANGE = vec3(.86, .27, .022), GOLD = vec3(.80, .47, .075), INK = vec3(.014, .014, .019);

float back(float v) {
  return 1.-smoothstep(.36, .70, abs(v));
}
/* Red plates: a few large ones along the back that reach down the sides, none on the lips and the root of the tail. */
float plates(vec2 s, float sd) {
  float n = vn(vec2(s.x*4.4+sd*31., s.y*1.5+sd*17.))*.7+vn(vec2(s.x*10.+sd*13., s.y*4.+sd*7.))*.3;
  return n-smoothstep(.30, .72, abs(s.y)+(vn(vec2(s.x*7.+sd*5., s.y*3.))-.5)*.3)*.55-smoothstep(.075, .03, s.x)*.4-smoothstep(.16, .36, abs(s.y))*smoothstep(.24, .17, s.x)*.4-smoothstep(.90, .97, s.x)*.4;
}
vec3 coat(vec2 s, float kind, float sd, float soft) {
  float ed = .010+soft;
  if (kind<.5)return mix(WHITE, RED, smoothstep(.425-ed, .425+ed, plates(s, sd)));
  if (kind<1.5)return mix(ORANGE, vec3(.90, .46, .12), smoothstep(.45, .85, abs(s.y)))*(.88+.24*vn(vec2(s.x*7., s.y*3.+sd*9.)));
  if (kind<2.5) {
    vec3 c = mix(WHITE, RED, smoothstep(.44-ed, .44+ed, plates(s, sd)));
    float k = vn(vec2(s.x*9.5+sd*23., s.y*4.2+sd*3.))*.75+vn(vec2(s.x*24.+sd, s.y*10.))*.25;
    return mix(c, INK, smoothstep(.635-ed, .635+ed, k)*(1.-smoothstep(.38, .62, abs(s.y)))*smoothstep(.20, .26, s.x));
  }
  if (kind<3.5)return mix(GOLD, vec3(.90, .72, .36), smoothstep(.4, .9, abs(s.y)))*(.92+.16*vn(vec2(s.x*6., s.y*2.+sd*9.)));
  if (kind<4.5) {
    float n = plates(s, sd+.37)+smoothstep(.12, .05, s.x)*.25;
    return mix(WHITE, RED, smoothstep(.20-ed, .20+ed, n));
  }
  float w = length(vec2(s.x-.118, s.y*.135))+(vn(vec2(s.x*46.+sd*9., s.y*9.))-.5)*.010;
  return mix(WHITE, RED, smoothstep(.034+ed*.1, .034-ed*.1, w));
}
void main() {
  if (uShadow == 1) {
    o = vec4(1);
    return;
  }
  float part = vU.z, kind = floor(vI.x+.5), sd = vI.y, metal = kind == 3.?1.:0.;
  vec3 N = normalize(vN), V = normalize(uCP-vP), T = normalize(vF);
  vec3 base;
  float a = 1., spec = .30, gloss = 38., thin = 0., shade = 1.;
  if (part<.5) {
    float u = vU.x, v = vU.y, av = abs(v), ca = cos(v*3.14159);
    vec2 q = vec2(u*46., v*12.), w = fwidth(q);
    float near_ = 1.-smoothstep(.22, .60, max(w.x, w.y));
    float cover = .222-.03*(ca+.15)*(ca+.15), behind = u-cover;
    float scaly = smoothstep(.0, .010, behind)*(1.-smoothstep(.955, .985, u));
    vec4 s = scaleAt(q);
    vec2 mid = s.zw/vec2(46., 12.);
    float soft = fwidth(u)*3.;
    /* Colour changes at the edge of a scale, not across it */
    base = mix(coat(vec2(u, v), kind, sd, soft+.02), coat(mid, kind, sd, soft), scaly*near_);
    float e = length(s.xy*vec2(.62, 1.55)), rim = smoothstep(.70, .98, e);
    float grow = scaly*near_*mix(1., .35, smoothstep(.45, .8, av));
    base *= 1.+grow*(.07-.27*rim+.08*(h1(s.zw+3.)-.5));
    base += grow*metal*vec3(.16, .11, .04)*(1.-rim);
    vec3 across = normalize(cross(N, T));
    N = normalize(N+grow*(T*(s.x*.11-.07)+across*s.y*.24));
    /* Head: smooth, a little rosy, with gill covers, nostrils and mouth */
    float head = 1.-smoothstep(-.004, .004, behind);
    base = mix(base, base*vec3(1., .95, .90), head);
    base *= 1.-.10*head*vn(vec2(u*60., v*14.)+sd*7.);
    float side = smoothstep(.22, .42, av)*(1.-smoothstep(.80, .95, av));
    shade *= 1.-.62*side*smoothstep(.016, .001, behind)*step(0., behind);
    shade *= 1.-.22*side*smoothstep(.006, .0, abs(behind+.062+.02*ca));
    float nose = length(vec2(u-.041, (av-.155)*.13));
    shade *= 1.-.75*smoothstep(.0052, .0030, nose);
    base = mix(base, base*1.12+.03, .5*smoothstep(.0085, .006, nose)*smoothstep(.004, .0055, nose));
    float lip = abs(vT.z+.0185+u*.32);
    shade *= 1.-.7*smoothstep(.0030, .0008, lip)*(1.-smoothstep(.028, .036, u))*smoothstep(.12, .25, av);
    base = mix(base, base*vec3(1., .84, .78), .5*(1.-smoothstep(.012, .03, u)));
    /* Lateral line */
    shade *= 1.-.20*grow*smoothstep(.030, .008, abs(av-.49))*step(.4, fract(q.x));
    /* The socket around the eye */
    float eye = length(vec2(u-.083, (av-.47)*.13));
    shade *= 1.-.45*smoothstep(.0205, .0125, eye);
    shade *= mix(.58, 1., smoothstep(-.75, .25, N.y));
    spec = mix(.34, .85, metal);
    gloss = mix(44., 26., metal);
  } else if(part<5.5) {
    /* Fins: bony rays that branch towards the edge, with clear skin between */
    float t = vU.x, x = vU.y*vU.w;
    float w = fwidth(x), one = pow(.5+.5*cos(x*6.28318), 2.5), two = pow(.5+.5*cos(x*12.56637), 2.);
    float ray = mix(one, max(one*.8, two*.8), smoothstep(.45, .75, t));
    ray = mix(ray, .42, smoothstep(.35, .9, w));
    vec3 skin = kind == 1.?ORANGE:kind == 3.?GOLD:kind == 4.?mix(RED, WHITE, .45):WHITE;
    vec3 tip = mix(skin, vec3(.86, .87, .84), .55);
    base = mix(skin, tip, smoothstep(.05, .7, t))*(.70+.42*ray)*(1.-.05*sin(t*120.)*(1.-smoothstep(.2, .5, fwidth(t*19.))));
    if (kind == 2.)base = mix(base, INK, smoothstep(.55, .7, vn(vec2(floor(x+.5)*1.7+sd*9., part*3.)))*one*smoothstep(.95, .5, t)*.8);
    if (part>2.5&&part<3.5&&(kind<.5||kind == 2.))base = mix(base, RED, .55*smoothstep(.45, .25, t)*step(.5, vn(vec2(vU.y*4.+sd*9., 3.))));
    a = mix(.97, .34, smoothstep(.02, .62, t))+.34*ray*smoothstep(.02, .3, t);
    a *= 1.-smoothstep(.0, 1., (t-(.95-.045*(1.-ray)))/.05);
    N = normalize(N+cross(N, T)*(.5-ray)*.35);
    if (dot(N, V)<0.)N = -N;
    thin = .55;
    spec = .16;
    gloss = 30.;
  } else if(part<6.5) {
    /* Eye: black pupil, thin gold ring, dark rim */
    float r = sin(vU.x*1.948), w = fwidth(r)+.02;
    base = mix(vec3(.62, .38, .09), vec3(.10, .07, .04), smoothstep(.76, .92, r));
    base = mix(vec3(.003), base, smoothstep(.60-w, .60+w, r));
    base = mix(base, coat(vec2(.083, .4), kind, sd, .02)*.45, smoothstep(.93, 1., r)*.8);
    spec = 1.4;
    gloss = 90.;
  } else {
    base = mix(coat(vec2(.03, .5), kind, sd, .02), WHITE, .4)*vec3(1., .88, .8);
  }
  vec3 L = uL;
  float nl = dot(N, L);
  if (thin>0.)nl = mix(nl, abs(nl), thin);
  float dif = mix(clamp(nl*.76+.24, 0., 1.), clamp(N.y*.4+.6, 0., 1.), uWet*.8);
  float dap = smoothstep(.34, .62, fbm(vP.xz*1.5+vec2(uT*.02, 3.)));
  dap = mix(mix(.62, 1.25, dap), .95, uWet);
  float cs = 0.;
  {
    vec2 c = vP.xz*7.;
    c += vec2(vn(c*.7+uT*.5), vn(c*.7-uT*.45+9.))*2.2;
    float n = abs(vn(c+uT*.3)-.5);
    cs = pow(1.-smoothstep(0., .17, n), 2.);
  }
  float under = smoothstep(.62, .95, vP.x)*smoothstep(-2.95, -2.75, vP.z)*(1.-smoothstep(-2.38, -2.12, vP.z));
  dap *= 1.-.72*under;
  vec3 amb = mix(vec3(.20, .24, .19), vec3(.32, .36, .37), uWet)*uAmbC;
  vec3 c = base*shade*(amb+dif*dap*mix(vec3(1.05, .98, .82)*uSunC, vec3(.62, .66, .68)*uAmbC, uWet)+cs*.42*max(N.y, 0.)*(1.-uWet)*(1.-under)*uSunC+lamps(vP, N)*.9);
  /* Wet skin: a tight glint on a soft sheen; metallic koi reflect in their own colour */
  float h = max(dot(N, normalize(L+V)), 0.);
  vec3 glint = (pow(h, gloss)*spec+pow(h, 9.)*spec*.16)*mix(vec3(1), base*1.6, metal);
  c += glint*dap*shade*mix(vec3(1., .96, .85)*uSunC, vec3(.5)*uAmbC, uWet);
  float edge = pow(1.-max(dot(N, V), 0.), 3.);
  c = mix(c, c*vec3(.45, .55, .42), edge*.6*(1.-thin));
  if (uUnder>.5) {
    c = c*1.15+base*shade*cs*.55*max(N.y, 0.)*uSunC;
    c = fogU(c, vP);
    c = sqrt(clamp(c, 0., 1.));
    a = thin>0.?min(1., a*1.15):1.;
    o = vec4(c*a, a);
    return;
  }
  float d = max(-vP.y, 0.);
  c *= exp(-d*vec3(1.5, 1.05, 1.7));
  a *= exp(-d*1.55);
  c = sqrt(clamp(c, 0., 1.));
  o = vec4(c*a, a);
}
`),gg=r(go,`
in vec2 v;
out vec4 o;
uniform sampler2D uFish, uSdf;
uniform float uT, uWet, uExp, uNight, uFall, uSnow, uSakT, uMoss;
uniform vec3 uSkyC;
`+oo+so+lo+po+ho+`
vec2 vg_(vec2 p) {
  float e = .05;
  return vec2(vn(p+vec2(e, 0))-vn(p-vec2(e, 0)), vn(p+vec2(0, e))-vn(p-vec2(0, e)))/(2.*e);
}
float caus(vec2 p) {
  vec2 c = p*4.6;
  c += vec2(vn(c*.6+uT*.42), vn(c*.6-uT*.38+9.))*2.3;
  return pow(1.-smoothstep(0., .17, abs(vn(c+uT*.24)-.5)), 2.);
}
float bed(vec2 p) {
  vec2 g = (p-GR.xy)/GR.zw;
  float sd = (texture(uSdf, g).r-.5)*2.;
  return -.56*smoothstep(-.02, .46, sd)+.035*(vn(p*5.)-.5);
}
void main() {
  vec2 sc = vec2(v.x, 1.-v.y), uv = uRect.xy+sc*uRect.zw;
  vec3 rd = normalize(rayOf(uv)), ro = uCP;
  vec3 wc = wcol(rd), c = wc;
  float tS = rd.y>.004?-ro.y/rd.y:9., t = .06, hit = 1.;
  for (int i = 0; i<34; i++) {
    vec3 p = ro+rd*t;
    if (t>tS||t>6.5) {
      hit = 0.;
      break;
    }
    float h = p.y-bed(p.xz);
    if (h<.004)break;
    t += max(h*.55, .018+t*.006);
  }
  if (hit>.5) {
    vec3 p = ro+rd*t;
    float n = fbm(p.xz*7.), n2 = fbm(p.xz*23.);
    vec2 q = p.xz*17.+(n2-.5)*.7, i = floor(q);
    float a = 9., id = 0.;
    for (int y = -1; y<2; y++)for(int x = -1; x<2; x++) {
      vec2 g = vec2(x, y), h = h2(i+g);
      float dd = length(g+.2+.6*h-fract(q))/(.55+.6*h.x);
      if (dd<a) {
        a = dd;
        id = h1(i+g+2.);
      }
    }
    vec3 b = mix(vec3(.10, .085, .045), vec3(.27, .215, .125), n*.6+n2*.4);
    b *= mix(1., .65+.8*id, 1.-smoothstep(.45, .62, a));
    b *= mix(.65, 1.08, smoothstep(.85, .45, a));
    b = mix(b, mix(vec3(.030, .075, .014), vec3(.085, .16, .030), n2), smoothstep(.42, .62, fbm(p.xz*2.2+60.)+.25*smoothstep(-.42, -.1, p.y))*(.35+.6*uMoss));
    c = b*(uAmbC*.42+uSunC*(.32+1.35*caus(p.xz))*(1.-.8*uWet)+uAmbC*.4*uWet+lamps(vec3(p.x, -.05, p.z), vec3(0, 1, 0))*1.4);
    c = mix(wc, c, exp(-t*vec3(.58, .36, .44)));
  } else if(rd.y>.004&&tS<7.5) {
    vec3 p = ro+rd*tS;
    vec2 g = (p.xz-GR.xy)/GR.zw, e = 1./vec2(640., 412.);
    vec2 dh = vec2(wave(g+vec2(e.x, 0))-wave(g-vec2(e.x, 0)), wave(g+vec2(0, e.y))-wave(g-vec2(0, e.y)))/(2.*GR.zw*e);
    dh = dh/(1.+length(dh)*1.4);
    vec2 s = dh*.9+vg_(p.xz*3.+uT*.25)*.05+vg_(p.xz*vec2(7., 11.)-uT*.4)*.045+vg_(p.xz*19.+uT*.7)*.02;
    float nd = dot(rd, normalize(vec3(-s.x*1.7, 1., -s.y*1.7)));
    float win = smoothstep(.20, .42, nd);
    vec3 fo = mix(vec3(.10, .20, .05), vec3(.34, .09, .03), uFall);
    fo = mix(fo, vec3(.50, .55, .60), uSnow);
    fo = mix(fo, vec3(.62, .34, .42), uSakT);
    float lv = smoothstep(.42, .60, fbm(p.xz*2.2+s*7.));
    vec3 up = mix(fo*(uAmbC+uSunC*.5), uSkyC*1.55, lv);
    vec3 ti = wc*1.35+vec3(.16, .26, .20)*caus(p.xz*.8+s*2.)*(uSunC*.55+uAmbC*.1);
    c = mix(ti, up, win);
    c += lamps(vec3(p.x, -.03, p.z), vec3(0, 1, 0))*.55*win;
    c += uSunC*pow(max(nd, 0.), 14.)*2.2*(1.-uWet);
    c = mix(wc, c, exp(-tS*vec3(.46, .28, .34)));
  }
  float an = rd.x/max(-rd.z, .2);
  float ry = vn(vec2(an*13.+rd.y*3.+uT*.07, uT*.10))*vn(vec2(an*31.-rd.y*2.-uT*.09, 4.+uT*.06));
  c += uSunC*vec3(.62, .95, .72)*smoothstep(.20, .62, ry)*smoothstep(-.42, .40, rd.y)*.17*(1.-uWet*.8);
  vec4 f = texture(uFish, v);
  if (f.a>.002) {
    vec3 fc = f.rgb/f.a;
    fc *= fc;
    c = mix(c, fc, f.a);
  }
  c = sqrt(clamp(c, 0., 1.));
  c *= uExp;
  vec2 vq = sc-.5;
  c *= 1.-dot(vq, vq)*.75;
  c += (h1(gl_FragCoord.xy+fract(uT)*61.)-.5)/160.;
  o = vec4(c, 1);
}
`),X={},_g=[],e_=e=>(_g.push(e),e),t_=()=>{for(let e of _g)e.free();_g=[]};ua({create(){},destroy:t_});function n_(e,t,n){t_();let r=[Math.max(2,e/2|0),Math.max(2,t/2|0)];X.fish=e_(eo(e,t,n)),X.top=e_(eo(e,t,n)),X.refl=e_(eo(...r,n)),X.shade=e_(eo(Math.max(2,e/10|0),Math.max(2,t/10|0))),o_()&&(X.last=e_(eo(e,t))),X.garden=e_(um(0,e,t,n)),X.mirror=e_(um(2,...r,n)),gm()}var Z={w:1,h:1},r_=()=>{let e=Math.min(rn.density,rn.supersample?4:devicePixelRatio||1),t=Math.sqrt(rn.pixels/(V.w*V.h)),n=Math.min(e,t)*nn.scale;Z.w=Math.max(2,V.w*n|0),Z.h=Math.max(2,V.h*n|0)};function i_(){let e=G.canvas;V.w=e.clientWidth||1,V.h=e.clientHeight||1,r_(),e.width=Z.w,e.height=Z.h,n_(Z.w,Z.h,rn.msaa),_r()}function a_(){r_(),n_(Z.w,Z.h,rn.msaa),_r()}var o_=()=>Z.w!==G.drawingBufferWidth||Z.h!==G.drawingBufferHeight;function s_(){G.bindFramebuffer(G.FRAMEBUFFER,o_()?X.last.r:null),G.viewport(0,0,Z.w,Z.h)}function c_(){o_()&&(G.bindFramebuffer(G.READ_FRAMEBUFFER,X.last.r),G.bindFramebuffer(G.DRAW_FRAMEBUFFER,null),G.blitFramebuffer(0,0,Z.w,Z.h,0,0,G.drawingBufferWidth,G.drawingBufferHeight,G.COLOR_BUFFER_BIT,G.LINEAR),G.bindFramebuffer(G.FRAMEBUFFER,null))}function l_(){J.n=0;let e=e=>e.filter(e=>e.p[1]<3.1).length;q.need=_s(`crit`,(hn.st===`gone`)+`|`+e(or)+`|`+e(sr)+`|`+(ra()?ta.carry?2:1:0)),q.need&&(q.idx=[]),function(){let e=hn;if(e.st===`gone`)return;let t=.052,[n,r,i]=ia(e.yaw,e.pit),a=e.st===`air`?Math.sin(Math.min(1,e.k)*Math.PI):0,s=1+.035*Math.sin(A.time*5.2)*(1-a),c=W(e.p,n,[0,1,0],i,0,t*.62,0);fc(c,n,r,i,t*1.05,t*.55*s,t*.72*s,4,0,0,12,16),fc(W(c,n,r,i,t*.72,t*.1,0),n,r,i,t*.62,t*.42,t*.6,4,0,0,10,14);for(let e of[1,-1]){fc(W(c,n,r,i,t*.82,t*.44,e*t*.36),i.map(t=>t*e),n,r,t*.17,t*.19,t*.18,4,0,1,8,14);let s=(e,t)=>e.map((e,n)=>o(e,t[n],a)),l=(a,o,l)=>_c(a.map((a,l)=>{let u=s(a,o[l]);return W(c,n,r,i,t*u[0],t*u[1],e*t*u[2])}),l.map(e=>e*t));l([[-.5,-.05,.38],[.06,.06,.98],[-.72,-.34,.92],[-.1,-.46,1.28]],[[-.6,0,.32],[-1.3,-.06,.62],[-2,-.12,.36],[-2.65,-.22,.52]],[.3,.23,.12,.1]),l([[.42,-.16,.46],[.42,-.2,.92],[.78,-.4,.92],[1,-.47,1.06]],[[.4,-.2,.42],[.12,-.34,.7],[-.2,-.42,.62],[-.45,-.46,.62]],[.19,.13,.09,.08])}}(),function(){let e=e=>e.p[1]<3.1;for(let t of or)if(e(t)){let[e,n,r]=ia(t.yaw,t.st===`sit`?.12:a(-t.v[1]*.2-.05,-.3,.3)),i=W(t.p,e,n,r,0,.012,0);fc(W(i,e,n,r,.012,0,0),e,n,r,.017,.01,.0088,6,0,1,6,8),fc(W(i,e,n,r,.032,.001,0),e,n,r,.0075,.0075,.0105,6,0,1,6,8),fc(W(i,e,n,r,-.038,.001,0),e,n,r,.042,.0046,.0046,6,0,0,10,7)}for(let t of sr)if(e(t)){let[e,n,r]=ia(t.yaw,.2);fc(W(t.p,e,n,r,0,.004,0),e,n,r,.02,.0034,.0034,6,1,0,6,6)}for(let t of sr)if(e(t)){let[e,n,r]=ia(t.yaw,.2),i=t.rest>0?.95+.42*Math.sin(t.ph):.3+1*Math.sin(t.ph);for(let a of[1,-1]){let s=Math.cos(i),c=Math.sin(i),l=[0,1,2].map(e=>r[e]*a*s+n[e]*c),u=[0,1,2].map(e=>n[e]*s-r[e]*a*c);lc(5,16,(r,i)=>{let a=o(1.22,-1.25,i),s=.054*(i<.52?.8+.36*Math.sin((.52-i)*3.6+.25):.66+.24*Math.sin((i-.52)*6.2))*(1-.16*Math.exp(-(((i-.52)/.05)**2)))*r;K(J,...[0,1,2].map(r=>t.p[r]+n[r]*.005+e[r]*Math.sin(a)*s+l[r]*Math.cos(a)*s),...u,r,i,0,0,5,t.seed)})}}(function(){if(!ra())return;let e=ta,t=e.st===`sit`,[n,r,i]=ia(e.yaw,e.pit),a=t?1+.012*Math.sin(A.time*4.5):1,o=e.p,s=(e,t,a)=>W(o,n,r,i,e*ol,t*ol,a*ol);rc(ul(),o,n,r,i,ol,a,0,0,1,1,el);let[c,l,u]=t?ia(e.yaw,.04+.05*Math.sin(A.time*.9)):[n,r,i],d=t?s(.76,.36,0):s(.86,.2,0);rc(dl(),d,c,l,u,ol,1,3,0,1,1,el),ac(fl(),d,c,l,u,ol),e.carry&&ac(hl(),W(d,c,l,u,1.32*ol,-.09*ol,0),u,l,c,ol);let f=t?.13:.3,p=J.n;if(cc(5,8,(e,t)=>{let n=(t-.5)*2;return s(-.92-e*(.5-.06*n*n),.12-.05*e-.03*n*n,n*(.1+e*f))}),oc(p,el,6),t)for(let t of[1,-1]){ac(pl(),o,n,r,_l(i,t),ol,a);let[s,c,l]=ia(e.yaw,0);ac(ml(),W(o,s,c,l,-.02*ol,-.66*ol,t*.13*ol),s,c,l,ol)}else for(let t of[1,-1]){let n=Math.sin(e.ph)*.95+.18,r=Math.sin(e.ph-.75)*.95+.1,i=J.n;cc(16,10,(e,i)=>{let a=Math.min(e,.42),o=e-a,c=Math.sin(n)*a+Math.sin(r)*o,l=Math.cos(n)*a+Math.cos(r)*o,u=.92*(1-.3*e)*Math.sqrt(Math.max(0,1-e**5))+.05,d=.42+.22*Math.sin(e*2.6)-.62*e*e;return s(d-i*u,.24+c*2.35-.1*i*i+.06*Math.sin(i*Math.PI),t*(.26+l*2.35))}),oc(i,el,2)}})(),q.need&&(q.solid=q.idx.length);for(let t of or)if(e(t)){let[e,n,r]=ia(t.yaw,t.st===`sit`?.12:-.05),i=t.st===`sit`,a=W(t.p,e,n,r,.012,.021,0);for(let o of[1,-1])for(let s of[0,1]){let c=i?-.1:Math.sin(A.time*61+s*2.2+t.ph)*.5+.12,l=Math.cos(c),u=Math.sin(c),d=[0,1,2].map(e=>r[e]*o*l+n[e]*u),f=s?-.22:.2;lc(8,3,(t,r)=>{let o=.072*t,c=.0205*(s?1.25:1)*Math.sin(Math.PI*Math.min(1,t*.86+.1))**.6*(r-.35);K(J,...[0,1,2].map(t=>a[t]+e[t]*(o*f-c-s*.01)+d[t]*o),...n,t,r,i?1:.62,0,7,0)})}}}(),as(J),q.need&&is(J,q.idx)}var u_=0,d_=1,f_=2,p_=3,m_=4,h_=5,g_=6,__=7;function e1(e){let t=e.length,n=e.slice(1).map(([t,n],r)=>(n-e[r][1])/(t-e[r][0])),r=e.map((e,r)=>{if(r===0)return n[0];if(r===t-1)return n[t-2];let i=n[r-1],a=n[r];return i*a<=0?0:2*i*a/(i+a)});return n=>{let i=0;for(;i<t-2&&n>e[i+1][0];)i++;let[o,s]=e[i],[c,l]=e[i+1],u=c-o,d=a((n-o)/u,0,1),f=d*d,p=f*d;return(2*p-3*f+1)*s+(p-2*f+d)*u*r[i]+(3*f-2*p)*l+(p-f)*u*r[i+1]}}var t1=e1([[0,0],[.006,.02],[.02,.0335],[.045,.0455],[.08,.0565],[.13,.0685],[.18,.0775],[.24,.085],[.32,.0925],[.42,.0945],[.52,.088],[.62,.0745],[.72,.0575],[.81,.041],[.89,.0275],[.94,.0195],[.975,.0125],[1,.004]]),n1=e1([[0,-.012],[.006,.003],[.02,.0135],[.045,.0255],[.08,.0385],[.13,.055],[.18,.0695],[.24,.084],[.33,.099],[.42,.103],[.52,.098],[.62,.0855],[.72,.069],[.81,.0535],[.89,.044],[.95,.0425],[1,.046]]),r1=e1([[0,-.012],[.006,-.024],[.02,-.0335],[.045,-.0425],[.08,-.053],[.13,-.066],[.18,-.0765],[.24,-.086],[.33,-.095],[.42,-.0965],[.52,-.09],[.62,-.076],[.72,-.0585],[.81,-.0455],[.89,-.0395],[.95,-.0395],[1,-.043]]),i1=(e,t,n)=>Math.exp(-(((e-t)/n)**2)),a1=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],o1=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],s1=(e,t)=>(n,r,i,a,o)=>{let s=e.n,c=.001;for(let t=0;t<=n;t++)for(let s=0;s<=r;s++){let l=t/n,u=s/r,d=o1(i(Math.min(1,l+c),u),i(Math.max(0,l-c),u)),f=o1(i(l,u+c),i(l,u-c)),p=i(l,u),m=a1(d,f),h=Math.hypot(...m),g=o&&o1(p,o(l)),_=g&&g[0]*m[0]+g[1]*m[1]+g[2]*m[2]<0?-1:1;m=h>1e-12?[m[0]/h*_,m[1]/h*_,m[2]/h*_]:[-1,0,0],K(e,...p,...m,...a(l,u))}for(let e=0;e<n;e++)for(let n=0;n<r;n++){let i=s+e*(r+1)+n,a=i+r+1;t.push(i,a,i+1,i+1,a,a+1)}},c1=64,l1=36,u1=e1([[0,0],[.12,.022],[.34,.17],[.48,.24],[1,1]]),d1=rs(5200,(e,t)=>{let n=s1(e,t);n(c1,l1,(e,t)=>function(e,t){let n=Math.sin(t),r=Math.cos(t),i=Math.abs(n),a=n1(e),s=r1(e),c=o(s,a,.47),l=1-d(.15,.27,e),u=o(1,.86,l),f=Math.sign(n)*i**o(1,.88,l)*t1(e),p=r>0?(a-c)*r**o(1.06,u,l):(s-c)*(-r)**.92,m=.222-.03*(r+.15)**2,h=d(.35,.75,i)*d(.11,.185,e)*(1-d(m,m+.008,e)),g=l*i1(e,.052,.018)*i1(i,.72,.25)*.004,_=i1(e,.012,.007)*.0022,v=h*.0055-g+_;return[e,c+p+r*v,f+Math.sign(n)*i*v]}(u1(e),(t*2-1)*Math.PI),(e,t)=>[u1(e),t*2-1,u_,0,0,0,0,0],e=>[u1(e)+.002,o(r1(u1(e)),n1(u1(e)),.47),0]);for(let e of[1,-1]){let t=[.083,.004,e*.0535],r=s([-.22,.2,e]),i=s(a1([0,1,0],r)),a=a1(r,i);n(10,16,(e,n)=>{let o=e*Math.PI*.62,s=n*k,c=Math.sin(o)*Math.cos(s)*.0125,l=Math.sin(o)*Math.sin(s)*.0125,u=Math.cos(o)*.0085;return[0,1,2].map(e=>t[e]+i[e]*c+a[e]*l+r[e]*u)},(t,n)=>[t,n,g_,0,0,e,0,0],()=>t.map((e,t)=>e-r[t]*.006));for(let[t,r,i,a]of[[.03,-.024,.036,.034],[.02,-.012,.031,.016]])n(6,6,(n,o)=>{let s=o*k,c=.0022*(1-.75*n);return[t+n*n*a*.65+Math.cos(s)*c,r-n*a*.55+Math.sin(s)*c,e*(i+n*a*.6)+Math.cos(s)*c]},(t,n)=>[t,n,__,0,0,e,t,0])}}),f1=rs(1500,(e,t)=>{let n=s1(e,t),r=(e,t,r,i,a,o)=>n(e,t,o,(e,t)=>[e,t,r,a,0,i,e,t]);for(let e of[1,-1]){let t=e1([[0,.15],[.12,.18],[.35,.19],[.65,.165],[.88,.125],[1,.085]]);r(12,18,d_,e,14,(n,r)=>{let i=o(1.32,.22,r)-.26*n*n,a=n*t(r);return[.232+r*.03+Math.cos(i)*a,-.05-r*.012-.22*a+Math.sin(r*Math.PI)*.022*n,e*(.074+Math.sin(i)*a)]}),r(8,10,f_,e,9,(t,n)=>{let r=o(.95,.12,n)-.2*t*t,i=t*o(.098,.062,n**2);return[.505+n*.028+Math.cos(r)*i,-.074-n*.006-.42*i,e*(.036+Math.sin(r)*i)]})}let i=e1([[0,.05],[.07,.088],[.16,.093],[.35,.07],[.7,.05],[.93,.047],[1,.03]]);r(7,26,p_,0,21,(e,t)=>{let n=o(.375,.735,t),r=e*i(t);return[n+r*.62,n1(n)-.004+r*.86,0]}),r(7,10,m_,0,8,(e,t)=>{let n=o(.775,.845,t),r=e*o(.085,.04,Math.max(0,t)**.8);return[n+r*.8,r1(n)+.004-r*.72,0]}),r(14,26,h_,0,22,(e,t)=>{let n=t*2-1,r=n*.6+n*Math.abs(n)*.06*e,i=e*(.115+.145*Math.abs(n)**1.25);return[.975+.012*n*n+Math.cos(r)*i,.0015+n*.041+Math.sin(r)*i*1.02,0]})}),p1=function(e){let t=null;return ua({create(){t=G.createBuffer(),G.bindBuffer(G.UNIFORM_BUFFER,t),G.bufferData(G.UNIFORM_BUFFER,e*4,G.DYNAMIC_DRAW)},destroy(){G.deleteBuffer(t),t=null},fill(e,n=e.length){G.bindBuffer(G.UNIFORM_BUFFER,t),G.bufferSubData(G.UNIFORM_BUFFER,0,e,0,n)},bind(){G.bindBufferBase(G.UNIFORM_BUFFER,0,t)}})}(2016),m1=new Float32Array(2016),h1=0;function g1(){let e=[...ln,...R.fry].sort((e,t)=>e.y-t.y);h1=Math.min(36,e.length);for(let t=0;t<h1;t++){let n=e[t],r=t*56;for(let e=0;e<22;e++)m1[r+e*2]=n.sx[e],m1[r+e*2+1]=n.sz[e];let i=a((n.y>-.06)*.1+n.nib*.2,0,.16),o=r+44;m1[o]=n.y,m1[o+1]=i,m1[o+2]=n.L,m1[o+3]=n.ph%(k*2),m1[o+4]=.03+.055*a(n.sp*2.2,0,1),m1[o+5]=n.sp,m1[o+6]=n.bend,m1[o+7]=n.pec%(k*2),m1[o+8]=n.kind,m1[o+9]=n.seed,m1[o+10]=n.nib,m1[o+11]=0}h1&&p1.fill(m1,h1*56)}var _1=e=>{h1&&(p1.bind(),G.bindVertexArray(e.vao),G.drawElementsInstanced(G.TRIANGLES,e.cnt,G.UNSIGNED_INT,0,h1))},e0=()=>_1(d1),t0=()=>_1(f1),n0=rs(9e3,(e,t)=>{N.forEach(([,,n,r],i)=>{let a=e.n;for(let t=0;t<=7;t++)for(let r=0;r<=48;r++){let a=t/7,o=.13+r/48*(k-.26),s=1+.025*Math.sin(o*5+i)+.018*Math.sin(o*11+i*3),c=n*a*s,l=.004+a**5*.014*(1+.6*Math.sin(o*3+i))+Math.sin(o*11)*.0016*a,u=Math.cos(o),d=Math.sin(o),f=-.35*a**4;K(e,u*c,l,d*c,u*f,1,d*f,a,o,0,0,0,i*.37+.1,i+1,1)}for(let e=0;e<7;e++)for(let n=0;n<48;n++){let r=a+e*49+n,i=r+48+1;t.push(r,i,r+1,r+1,i,i+1)}if(r){let a=r===1?1:.8,o=n*.35,s=-n*.2;[[9,.105,.22],[8,.098,.55],[7,.085,.88],[5,.064,1.15]].forEach(([n,r,c],l)=>{for(let u=0;u<n;u++){let d=u/n*k+l*.37+i,f=e.n,p=r*a;for(let t=0;t<=7;t++)for(let n=0;n<=5;n++){let r=t/7,l=n/5*2-1,u=.3*p*Math.sin(Math.min(1,r*1.02)**.75*Math.PI)**.8*l,f=c+r*.35-(1-r)*.25,m=Math.cos(f)*r*p+.008,h=Math.sin(f)*r*p+.018+l*l*.012*a,g=Math.cos(d),_=Math.sin(d);K(e,o+g*m-_*u,h,s+_*m+g*u,-g*Math.sin(f)- -_*l*.45,Math.cos(f),-_*Math.sin(f)-g*l*.45,r,l,0,0,1,0,i+1)}for(let e=0;e<7;e++)for(let n=0;n<5;n++){let r=f+e*6+n,i=r+5+1;t.push(r,i,r+1,r+1,i,i+1)}}});let c=e.n;for(let t=0;t<=4;t++)for(let n=0;n<=10;n++){let r=t/4*1.5,c=n/10*k;K(e,o+Math.cos(c)*Math.cos(r)*.02*a,.035+Math.sin(r)*.022*a,s+Math.sin(c)*Math.cos(r)*.02*a,Math.cos(c)*Math.cos(r),Math.sin(r),Math.sin(c)*Math.cos(r),n/10,t/4,0,0,2,0,i+1)}for(let e=0;e<4;e++)for(let n=0;n<10;n++){let r=c+e*11+n,i=r+11;t.push(r,i,r+1,r+1,i,i+1)}}})}),r0=ns(1280),i0=0;function a0(){let e=r0,t=Math.min(40,R.pellets.length);if(e.n=0,!t&&!i0)return;let n=[];for(let r of R.pellets.slice(0,t)){let t=e.n,i=.0095*Math.min(1,r.t*2);for(let t=0;t<=3;t++)for(let n=0;n<=7;n++){let a=t/3*1.5,o=n/7*k;K(e,r.x+Math.cos(o)*Math.cos(a)*i,Math.sin(a)*i*.8+r.h,r.z+Math.sin(o)*Math.cos(a)*i,Math.cos(o)*Math.cos(a),Math.sin(a),Math.sin(o)*Math.cos(a),0,0,0,0,3,0)}for(let e=0;e<3;e++)for(let r=0;r<7;r++){let i=t+e*8+r,a=i+8;n.push(i,a,i+1,i+1,a,a+1)}}t&&as(e),t!==i0&&is(e,n),i0=t}var o0=(e,t)=>Object.entries(t).forEach(([t,n],r)=>ro(e,t,n,r)),s0=e=>{ad(ou),G.uniform1i(ou.u.uShadow,e),ro(ou,`uH`,Y.tex[Y.cur],0)},c0=()=>T.turtle&&T.theme!==`winter`,l0=()=>{ne()&&os(n0),r0.cnt&&os(r0)},u0={slices:function(e){let t=[{weight:sg().reduce((e,t)=>e+t.cnt/3,0),draw(){ug(e,lh.tex),sg().forEach(os)}}];for(let{batch:n,share:r,grow:i}of cg(e))for(let a of n.bins)fs(a,r)&&ii(a.min,a.max,e===2)&&t.push({weight:fs(a,r)*n.cnt/3,draw(){dg(e,lh.tex),ms(n,a,r,i)}});return t},done:pg};function d0(e=!0){ed(),G.activeTexture(G.TEXTURE0+8),G.bindTexture(G.TEXTURE_2D,fu.tex),G.activeTexture(G.TEXTURE0);let t=lh.dirty;if(t&&(lh.dirty=!1,T.shishi&&oh(),lh.matrix=function(e){let t=s([e[1],-e[0],0]),n=[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],r=[0,.7,-4.4],i=e=>-(e[0]*r[0]+e[1]*r[1]+e[2]*r[2]);return new Float32Array([t[0]/4.6,n[0]/4.6,-e[0]/6,0,t[1]/4.6,n[1]/4.6,-e[1]/6,0,t[2]/4.6,n[2]/4.6,-e[2]/6,0,i(t)/4.6,i(n)/4.6,-i(e)/6,1])}(B.L),G.bindFramebuffer(G.FRAMEBUFFER,lh.fbo),G.viewport(0,0,sh,sh),G.enable(G.DEPTH_TEST),G.depthMask(!0),G.clear(G.DEPTH_BUFFER_BIT),function(){ug(1,lh.dummy),sg().forEach(os),T.shishi&&rh.cnt&&os(rh),dg(1,lh.dummy);for(let{batch:e,share:t,grow:n}of cg(1))for(let r of e.bins)ms(e,r,t,n);pg()}(),G.bindFramebuffer(G.FRAMEBUFFER,null)),H.mode===`under`){{ag(),g1(),a0(),T.turtle&&T.theme!==`winter`&&_f(),G.disable(G.CULL_FACE),to(X.fish),G.enable(G.DEPTH_TEST),G.depthMask(!0),G.disable(G.BLEND),T.turtle&&(ug(0,lh.tex),os(ap().rock),pg()),ad(hg),G.uniform1i(hg.u.uShadow,0),e0(),ad(ou),G.uniform1i(ou.u.uShadow,0),ro(ou,`uH`,Y.tex[Y.cur],0),l0(),T.turtle&&T.theme!==`winter`&&pd()&&os(mf),ad(hg),G.enable(G.BLEND),G.blendFunc(G.ONE,G.ONE_MINUS_SRC_ALPHA),G.depthMask(!1),t0(),G.depthMask(!0),G.disable(G.BLEND),no(X.fish),s_(),G.disable(G.DEPTH_TEST),ad(gg),o0(gg,{uFish:X.fish.t,uH:Y.tex[Y.cur],uSdf:Y.shore}),G.bindVertexArray(io.vao),G.drawArrays(G.TRIANGLES,0,3),eg.n=0;let e=.35+.65*Math.max(B.sun[1]*z.sunFade,.12),t=(t,n,r,i,a)=>eg.d.set([t,n,r,i,.55*a*e,.8*a*e,.66*a*e,-1],eg.n++*8);for(let e=0;e<70;e++){let n=l(e,1),r=l(e,2);t(H.p[0]-1.3+2.6*l(e,3)+Math.sin(A.time*.12+e)*.15,-.52+.48*((r+A.time*.008*(n-.3)+9)%1),-2.25-2.2*n+Math.cos(A.time*.1+e)*.1,.005+.006*r,.3)}for(let e=0;e<16;e++){let n=(A.time*.16+l(e,7))%1;t([-1.25,.35,-.1][e%3]+Math.sin(A.time*2+e)*.015,-.54+.54*n,[-3.1,-3.5,-2.75][e%3],.012+.01*l(e,8),.75*Math.min(1,(1-n)*6))}G.bindBuffer(G.ARRAY_BUFFER,eg.vb),G.bufferSubData(G.ARRAY_BUFFER,0,eg.d,0,eg.n*8),og(0,Z.w),c_()}return}let n=e||t||H.moved||A.flash>.02;H.moved=!1,g1(),a0(),ds(dh,U.leaves.filter(e=>!e.pet).map(ph)),ds(uh,U.leaves.filter(e=>e.pet).flatMap(e=>e.mp?function(e){let t=ph(e),n=[t[4],t[5],t[6]],r=s([t[8],t[9],t[10]]),i=[r[1]*n[2]-r[2]*n[1],r[2]*n[0]-r[0]*n[2],r[0]*n[1]-r[1]*n[0]],a=t[3],o=[e.x-n[0]*a*.3,t[1],e.z-n[2]*a*.3];return fh.map(([t,s])=>{let c=Math.cos(t),l=Math.sin(t);return[...o,a*s,n[0]*c+i[0]*l,n[1]*c+i[1]*l,n[2]*c+i[2]*l,.36,...r,1,...e.c,.3]})}(e):[ph(e)])),l_(),ag(),c0()&&_f(),ru.a>.01&&function(){let e=ru;tc(sd,()=>{let t=tu,n=e.kb,r=d(0,.72,n),i=.62*d(.42,1,n),c=nd[T.coat],l=1+.022*Math.sin(A.time*2.1),u=e.a,[f,p,m]=ia(eu,0),[h,g]=ia(eu,-i),_=(...[e,n,r])=>W(nu,f,p,m,e*t,n*t,r*t),v=Math.cos(i),y=Math.sin(i),b=1.12*r,x=-.03*y+.05*Math.sin(r*Math.PI),S=_(b,x,0),C=(...[e,n,r])=>W(S,h,g,m,e*t,n*t,r*t),ee=(e,t,n)=>[b+e*v+t*y,x-e*y+t*v,n],te=e.hap>0?0:e.bl>0?Math.abs(e.bl-.1)/.1:1;rc(cd(),S,h,g,m,t,l,0,c,u,1);let w=ia(eu+e.hy,e.hp),E=Math.cos(e.hr),ne=Math.sin(e.hr),D=w[0],re=w[1].map((e,t)=>e*E+w[2][t]*ne),O=w[2].map((e,t)=>e*E-w[1][t]*ne),ie=C(o(.9,1.06,d(.35,1,n)),o(1.2,.98,d(.35,1,n))+.022*Math.sin(A.time*2.1),.16*n),ae=(e,n,r)=>W(ie,D,re,O,e*t*.74,n*t*.74,r*t*.74);rc(ld(),ie,D,re,O,t*.74,1,1,c,u,te);for(let n of[1,-1]){let r=e.tw>0?Math.sin(e.tw*24+n)*.3*Math.min(1,e.tw*2.5):0,i=s([0,1,2].map(e=>re[e]+O[e]*n*(.3+r)-D[e]*(.02+r*.5))),a=s([0,1,2].map(e=>O[e]-i[e]*(O[0]*i[0]+O[1]*i[1]+O[2]*i[2])+D[e]*-.22*n)),o=[i[1]*a[2]-i[2]*a[1],i[2]*a[0]-i[0]*a[2],i[0]*a[1]-i[1]*a[0]].map(e=>-e),l=ae(-.05,.3,n*.3),d=o[0]*D[0]+o[1]*D[1]+o[2]*D[2]<0?-1:1;lc(9,18,(e,r)=>{let f=r*k,p=Math.cos(f),m=Math.sin(f),h=.225*Math.max(0,1-e**1.35)**.8+.004,g=m>0?.016:.075*(1-e*.7),_=s([0,1,2].map(t=>a[t]*p*.6+o[t]*d*m*(m>0?.8:1.4)+i[t]*e*.5));K(J,...[0,1,2].map(n=>l[n]+(i[n]*e*.5+a[n]*p*h+o[n]*d*m*g*(h/.225))*t),..._,e,p,n>0?m+11:+m,2,10,c,u,1)})}let oe=(e,t,n)=>{for(let r=e;r<J.n;r++){let e=r*14;n!=null&&(J.d[e+6]=n),J.d[e+8]=0,J.d[e+9]=t,J.d[e+10]=10,J.d[e+11]=c,J.d[e+12]=u,J.d[e+13]=1}},se=(e,n,r)=>{let i=J.n;_c(e,n.map(e=>e*t)),oe(i,r)},ce=(e,n,r,i,a=3)=>{let o=J.n;fc(e,h,g,m,n*t,r*t,i*t,10,c,0,8,12),oe(o,a,1)},le=o(.515,.625,n),ue=(e,t,n)=>{let r=t.map((t,n)=>t-e[n]),i=Math.hypot(...r),a=r.map(e=>e/i),o=Math.min(i,le*1.995),c=Math.sqrt(Math.max(0,le*le-o*o/4)),l=n[0]*a[0]+n[1]*a[1]+n[2]*a[2],u=s(n.map((e,t)=>e-a[t]*l));return e.map((e,t)=>e+r[t]*.5+u[t]*c)},de=(e,t,n,r)=>{let i=ue(e,t,n);r&&(i[1]=Math.max(i[1],.12)),se([_(...e),_(...i),_(...i.map((e,n)=>o(e,t[n],.72))),_(...t)],[.17,.128,.1,.092],3)},fe=ee(.42,.32,.25),pe=[1.34,.075,.23];de(fe,pe,[-.3,o(-.2,.35,n),o(.4,1,n)],!0),ce(_(...pe),.135,.08,.108);let me=ee(o(.42,.46,e.ka),o(.32,.2,e.ka),-.25),j=e.ka,he=1-j,ge=[1.34,.075,-.2],_e=[2.25,.25,-.8],et=[1.86,-1.17+e.up,-.74],tt=[0,1,2].map(e=>he*he*ge[e]+2*j*he*_e[e]+j*j*et[e]);de(me,tt,[o(-.3,-.5,j),o(-.2,.3,n),-.8],j<.05),ce(_(...tt),o(.135,.105,j),o(.08,.125,j),.105);for(let e of[1,-1]){let t=d(0,1,a(r*1.35-(e>0?0:.35),0,1)),i=[o(-.42,.74,t),.075+.14*Math.sin(t*Math.PI),e*.34],s=ee(-.72,.34,e*.3),c=[o(s[0]+.34,Math.max(s[0],i[0])+.3,n),o(.2,.42,n),e*o(.36,.42,n)];se([_(...s),_(...c),_(o(i[0],s[0],.35)-.1*n,i[1]+.14*n+.02,i[2]),_(...i)],[.26,.19,.105,.09],3),ce(_(i[0]+.07,i[1]-.005,i[2]),.15,.075,.098)}let nt=Math.sin(e.sw),rt=Math.sin(e.sw-.9),it=Math.sin(e.sw-1.7),at=d(.1,.9,n),M=(e,t)=>{let n=C(...e),r=C(...t);return n.map((e,t)=>o(e,r[t],at))};se([C(-1.28,.26,-.06*(1-at)),M([-1.62,.12,-.42],[-1.66,.52,-.05]),M([-1.36,.1,-.92+.04*nt],[-1.92,1,.08*nt]),M([-.78+.08*rt,.105+.07*Math.max(0,rt),-1.1],[-2.02,1.48,.26*rt]),M([-.24+.18*it,.13+.26*Math.max(0,it),-1.02-.05*it],[-1.82,1.86,.5*it])],[.135,.12,.112,.104,.062],4);for(let e of[1,-1])for(let n=0;n<3;n++){let r=-.135-.035*n,i=ae(.52,r,e*.17),a=ae(.48-.07*n,r+.07-.085*n,e*.98);lc(5,1,(e,r)=>{K(J,...[0,1,2].map(s=>o(i[s],a[s],e)+re[s]*t*(-.06*Math.sin(e*Math.PI)*(n-1)+(r-.5)*.02*(1-e*.7))),...D,e,r,0,5,10,c,u,1)})}})}(),T.shishi&&oh(),G.disable(G.CULL_FACE),function(e,t,n){if(n||rn.sway===`full`){for(let n of e){_m(n,!0);for(let e of t.slices(n.pass))e.draw();t.done(),eh(n,1),n.age=n.span}gm();return}let r=dm[rn.sway],i=r[0]+r[1];fm===0&&(mm=A.time,hm=U.gust,pm=e.map((e,n)=>({layer:e,frames:function(e,t){let n=e.reduce((e,t)=>e+t.weight,0),r=Array.from({length:t},()=>[]),i=0;for(let a of e)r[Math.min(t-1,Math.floor((i+a.weight/2)/(n||1)*t))].push(a),i+=a.weight;return r}(t.slices(e.pass),r[n])})));for(let t of e)t.age++;let a=fm;for(let{layer:e,frames:n}of pm){if(a>=0&&a<n.length){ed(mm,hm),_m(e,a===0);for(let e of n[a])e.draw();t.done(),a===n.length-1&&eh(e,i),ed()}a-=n.length}fm=(fm+1)%i}([X.garden,X.mirror],u0,n),to(X.shade),G.disable(G.DEPTH_TEST),G.disable(G.BLEND),ad(hg),G.uniform1i(hg.u.uShadow,1),e0(),t0(),s0(1),l0(),os(J),c0()&&os(mf),ad(es),G.uniform1f(es.u.uGrow,1),G.uniform1i(es.u.uMode,3),G.uniformMatrix4fv(es.u.uSMm,!1,lh.matrix),G.activeTexture(G.TEXTURE7),G.bindTexture(G.TEXTURE_2D,lh.tex),G.uniform1i(es.u.uSM,7),hs(dh),hs(uh),f0(X.refl,X.mirror),to(X.fish),G.enable(G.DEPTH_TEST),G.depthMask(!0),ad(hg),G.uniform1i(hg.u.uShadow,0),e0(),G.enable(G.BLEND),G.blendFunc(G.ONE,G.ONE_MINUS_SRC_ALPHA),G.depthMask(!1),t0(),G.depthMask(!0),G.disable(G.BLEND),c0()&&pd()&&(s0(0),G.enable(G.BLEND),G.blendFuncSeparate(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA,G.ONE,G.ONE_MINUS_SRC_ALPHA),os(mf),G.disable(G.BLEND)),no(X.fish),f0(X.top,X.garden),s_(),G.disable(G.DEPTH_TEST),ad(mg),o0(mg,{uScene:X.top.t,uRefl:X.refl.t,uSdf:Y.shore,uH:Y.tex[Y.cur],uFish:X.fish.t,uShade:X.shade.t}),G.bindVertexArray(io.vao),G.drawArrays(G.TRIANGLES,0,3),c_()}function f0(e,t){let{pass:n}=t;to(e),function(e){let t=e.versions[e.newest],n=e.versions[+!e.newest];G.useProgram(cm.p),ro(cm,`uOld`,n.color,0),ro(cm,`uNew`,t.color,1),ro(cm,`uOldDepth`,n.depth,2),ro(cm,`uNewDepth`,t.depth,3),G.uniform1f(cm.u.uMix,Math.min(1,e.age/e.span)),G.disable(G.BLEND),G.enable(G.DEPTH_TEST),G.depthMask(!0),G.depthFunc(G.ALWAYS),G.bindVertexArray(io.vao),G.drawArrays(G.TRIANGLES,0,3),G.depthFunc(G.LESS);for(let e=0;e<4;e++)G.activeTexture(G.TEXTURE0+e),G.bindTexture(G.TEXTURE_2D,null)}(t),function(e){ug(e,lh.tex),T.shishi&&rh.cnt&&os(rh),hh.cnt&&os(hh),dg(e,lh.tex),hs(dh),hs(uh),pg()}(n),s0(n),l0(),function(){if(!J.cnt)return;G.bindVertexArray(J.vao),G.drawElements(G.TRIANGLES,q.solid,G.UNSIGNED_INT,0);let e=J.cnt-q.solid;e>0&&(G.enable(G.BLEND),G.blendFuncSeparate(G.SRC_ALPHA,G.ONE_MINUS_SRC_ALPHA,G.ONE,G.ONE_MINUS_SRC_ALPHA),G.depthMask(!1),G.drawElements(G.TRIANGLES,e,G.UNSIGNED_INT,q.solid*4),G.depthMask(!0),G.disable(G.BLEND))}(),c0()&&!pd()&&os(mf),ru.a>.01&&od(n===0&&rn.fur>0),og(n,e.w),no(e)}var p0=e=>a(e/2.4,-1,1),m0=`koi-niwa-perf-2`,h0=()=>({app:`koi-niwa`,version:1,savedAt:new Date().toISOString(),settings:{...T},pets:v.map(e=>({...e})),book:{...fi}}),g0=0;function _0(){clearTimeout(g0),g0=window.setTimeout(ev,400)}function ev(){clearTimeout(g0),g0=0;try{localStorage.setItem(`koi-niwa`,JSON.stringify(h0()))}catch{}}function tv(){g0&&ev()}function nv(e){try{localStorage.setItem(m0,String(e))}catch{}}var Q=function(e){let t=e,n=new Set;return{get:()=>t,set(e){if(!Object.keys(e).every(n=>Object.is(e[n],t[n]))){t={...t,...e};for(let e of n)e()}},subscribe(e){return n.add(e),()=>void n.delete(e)}}}({status:`loading`,settings:{...T},pets:v.map(e=>({...e})),book:{...fi},bookDot:!1,tab:null,hidden:!1,playing:!1,dark:!1,live:{state:`loading`},breath:null,veil:!1,toast:null,stats:null,card:null}),rv=null,iv=[`theme`,`bloom`,`wagasa`,`toro`,`shishi`,`turtle`,`glowShroom`],av=[`quality`,`gScale`,`gMsaa`,`gLeaves`,`gSoft`,`gSway`,`gFur`,`adapt`],ov=()=>Q.set({dark:z.phase===`night`||z.phase===`dusk`});function sv(){let e=rv;rv={...T},A.raining=T.weather===`rain`&&T.theme!==`winter`,A.misty=T.weather===`mist`,z.phase=T.time===`auto`?er():T.time,ov(),function(e){for(;ln.length>e;)ln.pop();for(;ln.length<e;)ln.push(dn(ln.length))}(T.fishN),e&&iv.some(t=>e[t]!==T[t])&&(lh.dirty=!0),e&&e.theme!==T.theme&&function(){E()&&(U.gustTimer=2.5,U.raft=.35,U.raftTimer=i(240,300));for(let e of U.leaves)e.life=Math.min(e.life,i(.5,4));if(!(T.leaves<=.01))for(let e=0;e<(T.theme===`sakura`?90:T.theme===`autumn`?34:8);e++){let t=di();if(!t)break;if(e%2){let[e,n]=st();Object.assign(t,{x:e,z:n,y:.006,st:1,flat:1})}else t.y=i(.4,2.6)}}(),e&&av.some(t=>e[t]!==T[t])&&(nn.scale=1,on(devicePixelRatio),i_()),pn(),e?e.view!==T.view&&ti(T.view):ti(T.view,!0)}var cv=()=>{rv=null},lv={audio:null,refreshWeather:null};function uv(){R.hover=null,R.hoverTime=0}var dv=new Set([51,56,61,66,71,80,85]),fv=new Set([55,57,65,67,75,82,86,99]);function pv({code:e,wind:t}){let n=a(Math.round((.4+t/22)*10)/10,.2,2);return e===45||e===48?{weather:`mist`,wind:n}:e<51?{weather:`clear`,wind:n}:{weather:`rain`,rainAmt:dv.has(e)?.5:fv.has(e)?1.5:1,wind:n}}var mv=`koi-niwa-weather`;async function hv(e,t){let[n,r]=S[e],i=new URLSearchParams({latitude:String(n),longitude:String(r),current:`weather_code,wind_speed_10m`,timezone:`auto`}),a=new AbortController,o=()=>a.abort();t.addEventListener(`abort`,o);let s=setTimeout(o,1e4);try{let t=await fetch(`https://api.open-meteo.com/v1/forecast?${i}`,{signal:a.signal});if(!t.ok)throw Error(`Open-Meteo answered ${t.status}`);let{current:n}=await t.json(),r=Number(n?.weather_code??NaN),o=Number(n?.wind_speed_10m??NaN);if(!Number.isFinite(r)||!Number.isFinite(o))throw Error(`Open-Meteo sent an unexpected answer`);return{city:e,code:r,wind:o,at:Date.now()}}finally{clearTimeout(s),t.removeEventListener(`abort`,o)}}async function gv(e,t){let n=function(e){try{let t=JSON.parse(localStorage.getItem(mv)??`null`),n=t?Date.now()-t.at:NaN;return t?.city===e&&Number.isFinite(t.code)&&Number.isFinite(t.wind)&&n>=0&&n<216e5?t:null}catch{return null}}(e),r;if(n&&Date.now()-n.at<9e5)return n;try{r=await hv(e,t)}catch(e){if(n&&!t.aborted)return n;throw e}try{localStorage.setItem(mv,JSON.stringify(r))}catch{}return r}function _v(e){A.time+=e,function(e){H.fade>0&&(H.fade-=e,H.fade<=0&&(ei(H.target),L(`veil`,!1)));let t=pr[H.mode];if(H.mode===`under`){H.p=[t.p[0]+Math.sin(A.time*.11)*.16,t.p[1]+Math.sin(A.time*.23)*.022,t.p[2]+Math.sin(A.time*.07)*.08],H.a=t.a+Math.sin(A.time*.17)*.02;return}let n=0,r=1-Math.exp(-e*2.3);for(let e=0;e<3;e++){let i=t.p[e]-H.p[e];H.p[e]+=i*r,n+=Math.abs(i)}let i=t.a-H.a;H.a+=i*r,n+Math.abs(i)>8e-4&&(H.moved=!0)}(e),function(e){let t=su;if(t.a+=((t.on&&t.t>-.6?1:0)-t.a)*Math.min(1,e*1.8),!t.on||(t.t+=e,t.t<0))return;if(t.t>=180){lu(!0);return}let n=t.t%12,r=e=>e*e*(3-2*e);t.r=.17+.56*(n<4?r(n/4):n<6?1:1-r((n-6)/6));let i=n<4?`in`:n<6?`hold`:`out`,a=Math.ceil((180-t.t)/60);(i!==t.phase||a!==t.minutes)&&(t.phase=i,t.minutes=a,L(`breath`))}(e),A.wet+=a(+!!A.raining-A.wet,-e*.7,e*.7);for(let t of ln)fn(t,e);for(let t of R.fry)fn(t,e);(function(e){{let t=E()&&T.gusts&&T.wind>.05&&T.leaves>.01;if(U.gustTimer-=e,t&&U.gustTimer<0&&(U.gustLeft=i(4.5,7),U.gustTimer=i(20,38)),U.gustLeft=Math.max(0,U.gustLeft-e,E()&&U.clearing>8?.5:0),U.gust+=((t&&U.gustLeft>0?1:0)-U.gust)*Math.min(1,e*1.3),U.gust>.05){let t=e*(T.theme===`autumn`?9:34)*U.gust*T.leaves;for(t=(t|0)+ +(Math.random()<t%1);t--;){let e=di();e&&(e.x=i(-3.4,1.6),e.y=i(.9,3),e.z=i(-5,-2.1),e.life=i(9,20))}}}U.nextLeaf-=e,U.nextLeaf<0&&(T.leaves>.01&&(di(),Math.random()<.18&&di()),U.nextLeaf=(T.theme===`sakura`?i(.06,.24):T.theme===`autumn`?i(.3,1.1):i(.7,3)*(A.raining?.65:1))/Math.max(.1,T.leaves));for(let t of U.leaves)if(t.st===0){t.ph+=t.fr*e,t.yaw+=t.spin*e,t.roll+=t.tum*e;let n=Math.sin(t.ph),r=(.1+.1*Math.sin(A.time*.5)+U.gust*(.75+.25*Math.sin(t.ph)))*T.wind;t.x+=(Math.cos(t.yaw)*Math.cos(t.ph)*t.am+r)*e,t.z+=(Math.sin(t.yaw)*Math.cos(t.ph)*t.am*.8+.04)*e,t.y-=t.vf*(.55+.75*n*n+(A.raining?.5:0))*e;let i=M(t.x,t.z),a=ut(t.x,t.z),o=a?P+.006:i>0?.006:ci(t.x,t.z)+si(t.x,t.z)+.02;t.y<=o&&(t.y=o,t.st=i>0&&!a?1:2,t.st===1?(t.pet?Math.random()<.35&&j(t.x,t.z,.022,.004):(j(t.x,t.z,.05,.009),L(`plop`,t.x,.018)),t.dx=Math.cos(t.yaw)*.05,t.dz=Math.sin(t.yaw)*.04):t.life*=.6)}else if(t.flat=Math.min(1,t.flat+e*3),t.life-=e,t.st===1){t.dx+=(.012*Math.sin(A.time*.13+t.ph)-t.dx)*e*.5,t.dz+=(.01*Math.cos(A.time*.11+t.ph)-t.dz)*e*.5;for(let n of ln){let r=t.x-n.x,i=t.z-n.z,a=Math.hypot(r,i);a<.16&&n.y>-.13&&(t.dx+=r/(a||1)*e*.25,t.dz+=i/(a||1)*e*.25,t.spin+=e*.5)}M(t.x,t.z)<.12&&(t.dx*=.9,t.dz*=.9,t.dx+=(M(t.x+.06,t.z)-M(t.x-.06,t.z))*e*.3,t.dz+=(M(t.x,t.z+.06)-M(t.x,t.z-.06))*e*.3),t.x+=t.dx*e,t.z+=t.dz*e,t.yaw+=t.spin*.06*e}U.leaves=U.leaves.filter(e=>e.life>0||(e.pet&&U.petals--,!1))})(e),function(e){if(!E())return;U.raftTimer-=e,U.raftTimer<0&&E()&&U.clearing<=0&&(U.clearing=13,U.raftTimer=i(240,300));let t=U.clearing>0;U.clearing=Math.max(0,U.clearing-e);let n=t?Math.min(1,(13-U.clearing)/2.5):0;if(U.x+=e*(.0075+n*.2),U.z+=e*(-.003+n*.03),U.raft=t?Math.max(.04,U.raft-e*.085):Math.min(1,U.raft+e/235),t)for(let t of U.leaves)t.pet&&t.st===1&&(t.dx+=(.24-t.dx)*e*.8,t.life=Math.min(t.life,U.clearing+i(0,2)))}(e),function(e){for(let t of ea){t.life-=e,t.show=Math.max(0,t.show-e),t.k=a(t.k+(t.life>8?e*.7:-e*.13),0,1),t.vx+=(Math.sin(A.time*.06+t.slot*2)*.012-t.vx)*e*.2;let n=-.017,r=I(t.x,t.z);if(r<.34){let i=I(t.x+.08,t.z)-I(t.x-.08,t.z),a=I(t.x,t.z+.08)-I(t.x,t.z-.08);t.vx+=i*e*.35,n+=a*.12*(.34-r)/.34*2}for(let r of[...ea,...T.lamps?pt.map(e=>({x:e[0],z:e[1]})):[]])if(r!==t){let i=t.x-r.x,a=t.z-r.z,o=Math.hypot(i,a);o<.36&&(t.vx+=(i||.01)/(o||1)*e*.05,n+=a/(o||1)*.014)}t.x+=t.vx*e,t.z+=n*e,t.yaw+=t.spin*e}for(let e=ea.length;e--;)ea[e].life<=0&&ea.splice(e,1)}(e),function(e){let t=dd;if(!T.turtle||T.theme===`winter`)t.st=`bask`,t.p=[F[0],.078,F[1]];else if(t.e+=(t.te-t.e)*Math.min(1,e*(t.te<t.e?14:1.6)),t.look+=(Math.sin(A.time*.23)*.5+Math.sin(A.time*.61)*.2-t.look)*e,t.ph+=e*(t.st===`swim`?4.2:t.st===`bask`?0:7),t.st===`bask`)t.t-=e,t.p=[F[0],.078,F[1]],t.pit=.05,t.t<0&&fd();else if(t.st===`hide`)t.h-=e,t.h<0&&(t.st=`bask`,t.te=1);else if(t.st===`slide`){t.k+=e/1.5;let n=t.k,r=n<.55?n/.55*.17:.17+(n-.55)/.45*.24;t.p=[F[0]+Math.cos(t.yaw)*r,n<.55?.078-.03*n/.55:o(.048,-.1,((n-.55)/.45)**1.4),F[1]+Math.sin(t.yaw)*r],t.pit=n<.55?-.15:-.75,n>=.72&&!t.splashed&&(t.splashed=!0,j(t.p[0],t.p[2],.09,-.06),L(`plop`,t.p[0],.22),mi(`turtle`)),n>=1&&(t.splashed=!1,t.st=`swim`,t.t=i(28,55),t.goal=null)}else if(t.st===`swim`){t.t-=e;let n=t.t<0,r=n?[F[0]+.27,F[1]+.1]:t.goal;(!r||!n&&Math.hypot(r[0]-t.p[0],r[1]-t.p[2])<.15)&&(r=t.goal=st());let i=r[0]-t.p[0],o=r[1]-t.p[2],s=Math.hypot(i,o)||1;if(i/=s,o/=s,!n||s>.35){let e=t.p[0]+Math.cos(t.yaw)*.18,n=t.p[2]+Math.sin(t.yaw)*.18,r=I(e,n);if(r<.2){let t=I(e+.08,n)-I(e-.08,n),a=I(e,n+.08)-I(e,n-.08),s=Math.hypot(t,a)||1;i+=t/s*(.2-r)*9,o+=a/s*(.2-r)*9}}t.yaw+=a(c(Math.atan2(o,i)-t.yaw)*1.5,-1.1,1.1)*e;let l=.11+.03*Math.sin(t.ph);t.p[0]+=Math.cos(t.yaw)*l*e,t.p[2]+=Math.sin(t.yaw)*l*e,t.p[1]+=(-.1+.03*Math.sin(A.time*.4)-t.p[1])*e,t.pit*=1-e,n&&s<.16&&(t.st=`climb`,t.k=0,t.from=[...t.p])}else{t.k+=e/2.6;let n=Math.min(1,t.k),r=n*n*(3-2*n);t.yaw+=c(Math.atan2(F[1]-t.from[2],F[0]-t.from[0])-t.yaw)*e*3*(n<.7),t.p=[o(t.from[0],F[0],r),o(t.from[1],.078,Math.min(1,n*1.5)),o(t.from[2],F[1],r)],t.pit=.45*Math.sin(Math.min(1,n*1.3)*Math.PI),t.k>=1&&(t.st=`bask`,t.t=i(70,150),t.te=1)}}(e),function(e){let t=ru;if(t.a=a(t.a+(iu()?e*.9:-e*.9),0,1),t.a<=0)return;t.tw=Math.max(0,t.tw-e),t.bl=Math.max(0,t.bl-e),t.hap=Math.max(0,t.hap-e),t.nb-=e,t.rt-=e,t.nb<0&&(t.bl=.2,t.nb=i(2.5,6),Math.random()<.3&&(t.tw=Math.max(t.tw,.4))),t.rt<0&&(t.rl=Math.random()<.45?i(.14,.26)*(Math.random()<.5?1:-1):0,t.rt=i(3,8));let n=9,r=null;for(let e of ln){let t=Math.hypot(e.x-nu[0],e.z-nu[2]-.5);t<n&&!ut(e.x,e.z)&&(n=t,r=e)}let s=-.12,l=.24;r&&n<2.1&&t.hap<=0&&(s=a(c(Math.atan2(r.z-nu[2],r.x-nu[0])-eu),-.75,.62),l=a(.22-.2*(1.3-n),-.02,.22)),t.kb>.05&&(s=o(s,-.3,t.kb),l=o(l,-.24,t.kb)),t.hap>0&&(l=.34);let u=Math.min(1,e*2.6);if(t.hy+=(s-t.hy)*u,t.hp+=(l-t.hp)*u,t.hr+=(t.rl-t.hr)*u,t.sw+=e*(1.2+(n<.7?1.5:0)),t.t-=e,t.ds===0)t.t<0&&t.a>.9&&(t.ds=1,t.k=0);else{t.k+=e*.86;let n=t.k;if(t.kb=d(0,1.4,n)*(1-d(3.6,5.2,n)),t.ka=d(1.05,1.8,n)*(1-d(3.15,3.8,n)),t.up=n>1.8&&n<3.1?Math.sin((n-1.8)/.65*Math.PI)**2*.34:0,t.dip=t.kb,n>1.75&&t.ds===1||n>2.42&&t.ds===2){let e=au();if(j(e[0],e[2],.05,-.035),L(`plop`,e[0],.12),t.ds===1)mi(`paw`);else for(let t of ln)Math.hypot(t.x-e[0],t.z-e[2])<.55&&(t.sp+=.25,t.gt=0);t.ds++}n>5.2&&(t.ds=0,t.kb=t.ka=t.up=t.dip=0,t.t=i(70,150))}}(e),function(e){let t=ta;if(!T.bird){t.st=`off`,t.t=i(60,120);return}t.ph+=e*(t.st===`sit`?0:52);let n=[...t.p];if(t.st===`off`){t.t-=e,t.t<0&&((A.raining||A.wet>.3||B.night>.4)&&!t.force?t.t=30:(t.force=!1,Object.assign(t,{st:`in`,k:0,a:[2.5,1.75,-5.4],c:[1.2,.75,-4.3],b:na(),d:1.5,carry:!1}),t.p=[...t.a],L(`chirp`,1.2)));return}if(t.st===`sit`){if(t.t-=e,t.p=na(),t.pit=.78+.05*Math.sin(A.time*3),t.yaw+=c((t.look??1.4)-t.yaw)*e*5,Math.random()<e*.7&&(t.look=1.5+i(-.9,.9)),t.t<0){let e=[-.2,-3.2];for(let n=0;n<60;n++){let n=st(),r=Math.hypot(n[0]-t.p[0],n[1]-t.p[2]);if(r>.5&&r<1.5&&ea.every(e=>Math.hypot(e.x-n[0],e.z-n[1])>.3)){e=n;break}}let n=[...t.p];Object.assign(t,{st:`dive`,k:0,a:n,b:[e[0],-.03,e[1]],c:[o(n[0],e[0],.45),n[1]+.28,o(n[2],e[1],.45)],d:.62}),L(`chirp`,t.p[0])}return}t.k+=e/t.d;let r=Math.min(1,t.k);if(t.st===`under`){if(r>=1){let e=[t.b[0],0,t.b[2]];t.carry=Math.random()<.8,Object.assign(t,{st:`away`,k:0,a:e,c:[e[0]-.3,.75,e[2]-.1],b:[-2.9,1.7,-5],d:1.7}),j(e[0],e[2],.06,.03),L(`plop`,e[0],.14)}return}t.p=_(t.a,t.c,t.b,t.st===`in`?1-(1-r)**1.8:t.st===`dive`?r**1.35:r**1.25);let s=t.p.map((e,t)=>e-n[t]),l=Math.hypot(...s);if(l>1e-5&&(t.yaw=Math.atan2(s[2],s[0]),t.pit=Math.asin(a(s[1]/l,-1,1))),r>=1){if(t.st===`in`)t.st=`sit`,t.t=i(4,8);else if(t.st===`dive`){t.st=`under`,t.k=0,t.d=.5,t.p=[t.p[0],9,t.p[2]];let e=t.b[0],n=t.b[2];j(e,n,.08,-.085);for(let t=0;t<12;t++)j(e+i(-.16,.16),n+i(-.16,.16),.02,-.02);L(`plop`,e,.32),mi(`bird`);for(let t of ln)Math.hypot(t.x-e,t.z-n)<.9&&(t.sp+=.4,t.gt=0)}else t.st=`off`,t.t=i(190,380)}}(e),function(e){if(H.mode===`under`)return;let t=B.night>.8&&!A.raining&&A.wet<.1;gi(`firefly`,t&&T.fireflies>0&&T.theme!==`winter`,e,5),gi(`moon`,t,e,5),gi(`fly`,or.some(e=>e.st===`sit`),e,2),gi(`butt`,sr.some(e=>e.rest>0),e,2),gi(`bolt`,A.flash>.1,e,.01),gi(`petal`,U.gust>.6&&T.theme===`sakura`,e,1),gi(`maple`,U.gust>.6&&T.theme===`autumn`,e,1),gi(`snow`,T.theme===`winter`&&T.leaves>.05,e,3)}(e),function(e){if(!T.shishi)return;let t=nh;t.t-=e,t.ph===0?(t.a+=(.36-.12*a(1-t.t/7,0,1)-t.a)*Math.min(1,e*6),t.t<0&&(t.ph=1,t.v=0)):t.ph===1?(t.v-=e*9,t.a+=t.v*e,t.a<-.52&&(t.a=-.52,t.ph=2,t.t=1.15,L(`plop`,ft[0],.1))):t.ph===2?(Math.random()<e*22&&j(ft[0]+i(-.03,.03),ft[1]+.255+i(-.03,.05),i(.022,.04),-i(.012,.03)),t.t<0&&(t.ph=3,t.v=.4)):(t.v+=e*13,t.a+=t.v*e,t.a>.36&&(t.a=.36,t.v>1?(t.v*=-.22,L(`knock`,ft[0])):(t.ph=0,t.t=i(6.5,9.5)))),t.ph>=1&&t.ph<=2&&Math.random()<e*5&&j(ft[0],ft[1]+.16,.02,-.01)}(e),function(e){let t=hn;if(!T.frog||!ne())t.st=`gone`,t.t=2;else if(t.t-=e,t.st===`sit`){let e=gt(t.pad);t.p=[e[0]-.02,e[1],e[2]+.03],t.pit=.3,t.t<0&&gn()}else if(t.st===`air`){t.k+=e/t.dur;let n=Math.min(1,t.k);if(t.p=[0,1,2].map(e=>o(t.from[e],t.to[e],n)),t.p[1]+=Math.sin(n*Math.PI)*t.hop,t.pit=Math.cos(n*Math.PI)*.85,t.k>=1){if(t.st=t.land,t.st===`gone`){mi(`frog`),j(t.to[0],t.to[2],.075,-.075);for(let e=0;e<9;e++)j(t.to[0]+i(-.14,.14),t.to[2]+i(-.14,.14),.02,-.018);L(`plop`,t.to[0],.3),t.t=i(14,32);for(let e of ln)Math.hypot(e.x-t.to[0],e.z-t.to[2])<.8&&(e.sp+=.35,e.gt=0)}else j(t.to[0],t.to[2],.1,-.02),t.t=i(25,70),t.yaw=i(1.2,2.6)}}else t.t<0&&gn(mn[Math.random()*mn.length|0])}(e),function(e){let t=A.raining||A.wet>.3||B.night>.45||T.theme===`winter`;for(;or.length>T.flies;)or.pop();for(;or.length<T.flies;)or.push(cr(or.length));for(;sr.length>T.butts;)sr.pop();for(;sr.length<T.butts;)sr.push(lr(sr.length));for(let t of or)t.st!==`sit`&&ur(or,t,e);for(let t of sr)t.rest>0||ur(sr,t,e);for(let n of or)if(n.t-=e,t)n.st=`fly`,dr(n,[n.p[0]+.6,3.6,n.p[2]-.2],1.3,2,e),n.p[1]>3.3&&(n.p[1]=3.3,n.v=[0,0,0]),n.t=i(1,5),fr(n,e,5);else if(n.st===`sit`){let e=n.at();n.p=e,n.v=[0,0,0],(n.t<0||ir(n.pid)||ln.some(t=>t.y>-.05&&Math.hypot(t.x-e[0],t.z-e[2])<.09))&&(n.st=`fly`,ar(n),n.t=i(3,8),n.hov=null)}else if(n.t>0)n.ht-=e,(!n.hov||n.ht<0)&&(n.hov=[i(-1.9,1.7),i(.22,.75),i(-4,-2.3)],n.ht=i(.7,1.9)),dr(n,n.hov,1.7,5,e)<.3&&(n.p[1]+=Math.sin(A.time*6+n.ph)*6e-4),fr(n,e,9);else{if(ir(n.pid)){ar(n),n.t=i(1,3);continue}let t=n.at(),r=dr(n,[t[0],t[1]+(Math.hypot(t[0]-n.p[0],t[2]-n.p[2])>.12?.1:0),t[2]],1.2,5,e);fr(n,e,7),r<.02&&(n.st=`sit`,n.t=i(6,18),t[1]<.05&&j(t[0],t[2],.02,.003))}for(let n of sr){if(n.t-=e,t){dr(n,[n.p[0]-.5,3.6,n.p[2]-.4],.9,1.6,e),n.p[1]>3.3&&(n.p[1]=3.3,n.v=[0,0,0]),n.rest=0,n.goal=null,n.ph+=e*16,fr(n,e,4);continue}if(n.rest>0){n.rest-=e,n.ph+=e*2.1,n.rest<=0&&(n.goal=null);continue}(!n.goal||n.t<0)&&(n.fl=Math.random()<.5&&C.length?Math.random()*C.length|0:-1,n.fl>=0&&sr.some(e=>e!==n&&e.fl>=0&&Math.hypot(...C[e.fl].map((e,t)=>e-C[n.fl][t]))<.25)&&(n.fl=-1),n.land=n.fl>=0,n.goal=n.land?C[n.fl]:[i(-2.1,2),i(.3,1),i(-4.9,-2.5)],n.t=i(6,12)),n.ph+=e*(15+4*Math.sin(A.time*1.3+n.seed));let r=Math.hypot(...n.goal.map((e,t)=>e-n.p[t])),a=Math.min(1,r*1.5)*.3,o=dr(n,[n.goal[0]+Math.sin(A.time*2.3+n.ph*.05)*a,n.goal[1]+Math.sin(A.time*3.7+n.seed*2)*a*.8+Math.min(.12,r*.3),n.goal[2]+Math.cos(A.time*1.9)*a],.55,2.6,e);n.p[1]+=Math.max(0,Math.cos(n.ph))*e*.1*Math.min(1,r*3),fr(n,e,4),o<.045&&n.land?(n.rest=i(4,10),n.p=[n.goal[0],n.goal[1]+.012,n.goal[2]]):o<.12&&!n.land&&(n.goal=null)}}(e),function(e){if(function(e){z.clockCheck-=e,z.clockCheck<0&&(z.clockCheck=20,T.time===`auto`&&(z.phase=er()));let t=_n[z.phase],n=1-Math.exp(-e*1.5);z.litPhase===z.phase?z.sunFade=Math.min(1,z.sunFade+e*.9):(z.sunFade=Math.max(0,z.sunFade-e*1.6),z.sunFade<=0&&(z.litPhase=z.phase,B.L=s(t.L),L(`sunMoved`)));let r=tr(T.theme===`winter`&&T.weather===`rain`?.22:1)[T.theme];for(let e of[`sun`,`amb`,`sky`,`mist`])for(let i=0;i<3;i++)B[e][i]+=(t[e][i]*(r?r[e][i]:1)-B[e][i])*n;B.night+=(t.night-B.night)*n,B.lampK+=((T.lamps?Math.max(t.lamp,A.wet*.25):0)-B.lampK)*n}(e),A.mist+=a((A.misty?T.mistAmt:0)-A.mist,-e*.4,e*.4),A.raining&&A.wet>.8&&T.bolt){if(A.nextBolt-=e,A.nextBolt<0){A.nextBolt=i(16,42);let e=i(.45,.9);A.reducedMotion||(A.pulses=Math.random()<.5?[{d:0,a:e}]:[{d:0,a:e*.55},{d:.42,a:e}]),L(`thunder`,e,i(1.3,4.2))}}else A.nextBolt=Math.max(A.nextBolt,i(5,9));let t=0;for(let n of A.pulses)n.d-=e,n.d<=0&&(t=Math.max(t,n.a*Math.exp(n.d*5.5)*Math.min(1,-n.d*18+.2)));A.flash=t,A.pulses=A.pulses.filter(e=>e.d>-1.2)}(e),R.hover&&(R.hoverTime+=e);for(let t of R.pellets)t.t-=e,t.h>0&&(t.v-=e*3,t.h+=t.v*e,t.h<=0&&(t.h=0,j(t.x,t.z,.03,.012)));if(R.pellets=R.pellets.filter(e=>e.t>0),A.wet>.25){let t=e*170*A.wet*T.rainAmt;for(t=(t|0)+ +(Math.random()<t%1);t--;)j(i(le+.1,3),i(ue+.1,-1.1-.1),i(.015,.024),-i(.016,.036))}else if(Math.random()<e*.35){let[e,t]=st();j(e,t,.03,.006)}}var ey=1/60,ty={waitMs:8e3,windowMs:18e4,maxLosses:4},ny=()=>new Promise(e=>{setTimeout(e,0)}),ry=document.querySelector(`canvas`),iy=document.querySelector(`pre`),ay=[],oy=e=>{ay.push(e),iy.textContent=ay.join(`
`)},sy=e=>{let t=[...e].sort((e,t)=>e-t),n=e=>t[Math.min(t.length-1,Math.floor(t.length*e))]??0;return{avg:e.reduce((e,t)=>e+t,0)/(e.length||1),p50:n(.5),p95:n(.95),p99:n(.99)}},cy=e=>e.toFixed(2).padStart(6);localStorage.clear();var ly=[],uy=[],dy=0,fy=0,py=0,my=!1,hy=new MessageChannel,gy=[],_y=0,e2=!1,t2=()=>{e2||hy.port2.postMessage(0),e2=!0};hy.port1.onmessage=()=>{e2=!1;let e=performance.now();if(gy.length&&(n2||e>=_y)){let t=gy;gy=[],_y=n2?e:Math.max(_y+1e3/60,e);for(let n of t)n.fn(e)}gy.length&&t2()};var n2=!1;window.requestAnimationFrame=e=>(e=>(gy.push({fn:e}),t2(),gy.length))(t=>{let n=performance.now();e(t),n2&&$.readPixels(0,0,1,1,$.RGBA,$.UNSIGNED_BYTE,r2),my&&(ly.push(performance.now()-n),py&&uy.push(t-py),py=t)});var $,r2=new Uint8Array(4);(function(e,t){let n=new AbortController,{signal:r}=n,o=[],c=e=>{r.aborted||(console.error(e),Q.set({status:e instanceof ca?`unsupported`:`error`}))};return async function(){Q.set({status:`loading`}),function(e){let t=e.getContext(`webgl2`,{antialias:!1,alpha:!1,powerPreference:`high-performance`});if(!t)throw new ca(`WebGL2 is not available`);G=t,la()}(e);let n=sm(),l=/\b(Intel|UHD|Iris)\b/i.test(n)?!/\bArc\b.*\b[AB]\d{3}/i.test(n):/Radeon(\(TM\)| )?( Vega \d+)? Graphics/i.test(n);Q.set({card:{name:n,integrated:l}}),nn.auto=Math.max(matchMedia(`(pointer: coarse)`).matches&&Math.min(screen.width,screen.height)<1e3||l?1:0,function(){try{let e=Number(localStorage.getItem(m0));return e===1||e===2?e:0}catch{return 0}}()),nn.scale=1,on(devicePixelRatio),z.phase=z.litPhase=T.time===`auto`?er():T.time,z.sunFade=1,Object.assign(B,structuredClone(_n[z.phase]),{lampK:0}),B.L=s(B.L),A.nextBolt=i(7,14);for(let e of[dp,ap,tm,ud,pf,gl]){if(await ny(),r.aborted)return;e()}let u=await fa(r);if(r.aborted)return;if(!u)throw Error(`The graphics context was lost while starting`);i_(),cv(),sv(),function(){if(T.leaves<=.01)return;let e=T.theme;for(let t=0;t<(e===`sakura`?70:e===`autumn`?26:7);t++){let e=di();if(!e)break;let[t,n]=st();Object.assign(e,{x:t,z:n,y:.006,st:1,flat:1,life:i(8,36)})}for(let t=0;t<(e===`sakura`?24:e===`autumn`?12:4);t++){let e=di();e&&(e.y=i(.5,2.4))}}(),d0(!0);let d=t(e),f=function(e,t){let n=function(){let e=[],t=0,n=0,r=1/60,i=0;return{tick(i,a){return i>.002&&i<.1&&(e[t++%24]=i,t%8==0&&(r=[...e].sort((e,t)=>e-t)[Math.floor(e.length/3)])),++n<function(e,t){return t===`max`?1:t===`30`?Math.max(1,Math.round(e/30)):Math.max(1,Math.floor((e+15)/60))}(1/r,a)?!1:(n=0,!0)},steady(e){let t=Math.round(e/r)*r;if(t<=0||Math.abs(e-t)>r*.3)return e;i+=e-t;let n=i*.05;return i-=n,t+n},reset(){e=[],t=n=i=0},get hz(){return 1/r}}}(),r=0,i=0,o=0,s=0,c=0,l=1/60,u=0,d=!1,f={frames:0,time:0,cpu:0},p=e=>{r=requestAnimationFrame(p);let a=(e-i)/1e3;if(i=e,!n.tick(a,T.fps))return;let s=Math.max(0,(e-o)/1e3);o=e;try{m(s)}catch(e){h(),t(e)}};function m(t){let r=performance.now(),i=a(n.steady(t),0,.05);for(d&&(d=!1,i_()),T.stats&&om(),_v(i),s=Math.min(s+i,.05);s>=ey;s-=ey)gu();Y.mix=s/ey,d0(!1),T.stats&&function(e,t,r){f.frames++,f.time+=e,f.cpu+=performance.now()-t,f.time<.5||(Q.set({stats:{fps:Math.round(f.frames/f.time),hz:Math.round(n.hz),cpu:f.cpu/f.frames,gpu:r,width:Z.w,height:Z.h,msaa:rn.msaa,lowered:nn.scale<1,card:sm()}}),f={frames:0,time:0,cpu:0})}(t,r,function(){if(!nm||!im)return am;for(G.endQuery(nm.TIME_ELAPSED_EXT),im=!1;rm.length&&G.getQueryParameter(rm[0],G.QUERY_RESULT_AVAILABLE);){let e=rm.shift();G.getParameter(nm.GPU_DISJOINT_EXT)||(am=Number(G.getQueryParameter(e,G.QUERY_RESULT))/1e6),G.deleteQuery(e)}return am}()),e(),++u>30&&t<.2&&T.adapt&&function(e){let t=T.fps===`30`;if(c=Math.max(0,c+(e>(t?.042:.0235)?1:-.5)),l+=(e-l)*.08,c<=32)return;c=u=0;let n=T.quality===`auto`&&nn.auto<_t.length-1;if(!n&&nn.scale<=.5)return;let r=Z.w*Z.h;n&&(nv(++nn.auto),on(devicePixelRatio));let i=r*a((t?1/30:1/60)/l*.85,.3,.9);a_(),Z.w*Z.h>i&&(nn.scale=Math.max(.5,nn.scale*Math.sqrt(i/(Z.w*Z.h))),a_())}(t)}function h(){cancelAnimationFrame(r),r=0}return{start(){r||=(c=u=s=0,n.reset(),o=i=performance.now(),requestAnimationFrame(p))},stop:h,fit(){d=!0},get running(){return r!==0}}}(d.frame,c);o.push(f.stop,d.dispose,function(){let e=0,t=0,n=n=>{clearTimeout(e),Q.set({toast:{...n,id:++t}}),e=window.setTimeout(()=>Q.set({toast:null}),3600)},r=[cn(`sunMoved`,()=>{lh.dirty=!0,ov(),lv.audio?.sync()}),cn(`wishInk`,rg),cn(`wishesChanged`,()=>ec(`lamp`)),cn(`petsChanged`,_0),cn(`fed`,()=>Q.set({pets:v.map(e=>({...e}))})),cn(`grownUp`,e=>n({kind:`grownUp`,name:e})),cn(`found`,(e,t)=>{Q.set({book:{...fi},...t&&Q.get().tab!==`book`?{bookDot:!0}:{}}),t&&T.bookT&&n({kind:`found`,item:e}),_0()}),cn(`breath`,()=>Q.set({breath:su.on?{phase:su.phase,minutes:su.minutes}:null})),cn(`calmDone`,()=>n({kind:`calmDone`})),cn(`veil`,e=>Q.set({veil:e}))];return()=>{clearTimeout(e),Q.set({toast:null,veil:!1,breath:null}),r.forEach(e=>e())}}(),function(e,t,n){let r=[],i=0;return e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),t.stop(),oa=!1,_g=[],tv();let n=performance.now();r=[...r.filter(e=>n-e<ty.windowMs),n],r.length>=ty.maxLosses?Q.set({status:`lost`}):(Q.set({status:`recovering`}),clearTimeout(i),i=window.setTimeout(()=>Q.set({status:`lost`}),ty.waitMs))},{signal:n}),e.addEventListener(`webglcontextrestored`,async()=>{if(clearTimeout(i),!(r.length>=ty.maxLosses)){r.length>=2&&nn.auto<_t.length-1&&(nv(++nn.auto),on(devicePixelRatio));try{if(!await fa(n)||n.aborted)return;i_(),d0(!0),Q.set({status:`ready`}),t.start()}catch(e){if(n.aborted)return;console.error(e),Q.set({status:`lost`})}}},{signal:n}),()=>clearTimeout(i)}(e,f,r)),function(t){let n=function(e){let t=null,n=null,r=null,o=!1,s=!1,c=!1,l=0,u=0,d=()=>{if(t)return t;let e=window.AudioContext??window.webkitAudioContext;return!e||c?null:(t=new e,r=t.createGain(),r.gain.value=0,r.connect(t.destination),n=function(e,t){let n=e.sampleRate,r=e=>440*2**((e-69)/12),o=e=>e[Math.random()*e.length|0],s=(t,n)=>{let r=e.createGain();return r.gain.value=t,r.connect(n),r},c=e.createDynamicsCompressor();c.threshold.value=-16,c.ratio.value=3,c.attack.value=.02,c.release.value=.4,c.connect(t);let l=s(1,c),u=s(1,c),d=s(.95,l),f=1,p=1,m=!1,h=e.currentTime+1,g=e.createBuffer(2,n*4|0,n);for(let e=0;e<2;e++){let t=g.getChannelData(e),r=0;for(let e=0;e<t.length;e++){let i=e/n,a=.55*Math.exp(-i*.9)+.06;r+=(Math.random()*2-1-r)*a,t[e]=r*Math.exp(-i*1.55)*Math.min(1,i*60)}}let _=e.createConvolver();_.buffer=g,_.connect(s(.55,c));let v=s(1,_),y=s(1,v),b=e.createDelay(2),x=s(.32,b),S=e.createBiquadFilter();b.delayTime.value=.75,S.type=`lowpass`,S.frequency.value=1900,b.connect(S),S.connect(x),S.connect(s(.26,l)),S.connect(s(.22,v));let C=s(1,b),ee={};function te(t,i,a,o=0){let c=function(t){if(ee[t])return ee[t];let i=r(t),a=Math.max(8,Math.round(n/i-.5)),o=n*4.5|0,s=e.createBuffer(1,o,n),c=s.getChannelData(0),l=0,u=new Float32Array(a);for(let e=0;e<a;e++)l+=(Math.random()*2-1-l)*.42,u[e]=l;let d=a*.18|0,f=0;for(let e=0;e<a;e++)c[e]=u[e]-u[(e-d+a)%a],f+=c[e]/a;for(let e=0;e<a;e++)c[e]-=f;let p=.001**(1/(i*4.6));for(let e=a;e<o;e++)c[e]=p*.5*(c[e-a]+c[e-a-1<0?0:e-a-1]);let m=0;for(let e=0;e<o;e++)m=Math.max(m,Math.abs(c[e]));for(let e=0;e<o;e++)c[e]*=Math.min(1,(o-e)/(n*.5))/m;return ee[t]={b:s,r:i/(n/(a+.5))}}(i),l=e.createBufferSource(),u=e.createBiquadFilter(),f=e.createGain(),p=e.createStereoPanner();l.buffer=c.b,l.playbackRate.value=c.r,u.type=`lowpass`,u.frequency.value=1100+a*5200,f.gain.setValueAtTime(0,t),f.gain.linearRampToValueAtTime(a*.5,t+.004),p.pan.value=o,l.connect(u),u.connect(f),f.connect(p),p.connect(d),p.connect(s(.5,y)),p.connect(s(.45,C)),l.start(t),l.stop(t+4.5)}function w(t,n,i,a){let o=e.createGain(),c=e.createBiquadFilter();c.type=`lowpass`,c.Q.value=.3,c.frequency.setValueAtTime(380,t),c.frequency.linearRampToValueAtTime(900,t+i*.5),c.frequency.linearRampToValueAtTime(360,t+i),o.gain.setValueAtTime(0,t),o.gain.linearRampToValueAtTime(a,t+i*.38),o.gain.setValueAtTime(a,t+i*.6),o.gain.linearRampToValueAtTime(0,t+i+2.5),c.connect(o),o.connect(s(.55,d)),o.connect(s(.8,y));for(let[a,o]of[[-5,`triangle`],[5,`triangle`],[0,`sine`]]){let s=e.createOscillator();s.type=o,s.frequency.value=r(n),s.detune.value=a,s.connect(c),s.start(t),s.stop(t+i+2.6)}}let T=e.createBuffer(2,n*7|0,n);for(let e=0;e<2;e++){let t=T.getChannelData(e),r=0,i=0,a=0;for(let e=0;e<t.length;e++){let n=Math.random()*2-1;r=.99765*r+n*.099,i=.963*i+n*.2965,a=.57*a+n*1.0527,t[e]=(r+i+a+n*.1848)*.16}let o=n*.5|0;for(let e=0;e<o;e++){let n=e/o;t[e]=t[e]*Math.sqrt(n)+t[t.length-o+e]*Math.sqrt(1-n)}}let E=(t=1)=>{let n=e.createBufferSource();return n.buffer=T,n.loop=!0,n.loopEnd=6.5,n.playbackRate.value=t,n};function ne(t,n,i,a){let o=e.createOscillator(),c=e.createOscillator(),l=e.createGain(),u=e.createOscillator(),f=e.createGain(),p=r(n);o.type=`sine`,c.type=`triangle`;for(let e of[o,c])e.frequency.setValueAtTime(p*.972,t),e.frequency.exponentialRampToValueAtTime(p,t+.16);u.frequency.value=4.7,f.gain.setValueAtTime(0,t),f.gain.linearRampToValueAtTime(p*.0075,t+Math.min(1.2,i*.7)),u.connect(f),f.connect(o.frequency),f.connect(c.frequency),l.gain.setValueAtTime(0,t),l.gain.linearRampToValueAtTime(a,t+.22),l.gain.linearRampToValueAtTime(a*.72,t+i*.7),l.gain.linearRampToValueAtTime(0,t+i+.35),o.connect(l),c.connect(s(.22,l));let m=E(),h=e.createBiquadFilter();h.type=`bandpass`,h.frequency.value=p*2,h.Q.value=2.2,m.connect(h),h.connect(s(.35,l)),l.connect(s(.55,d)),l.connect(s(.95,y));for(let e of[o,c,u,m])e.start(t),e.stop(t+i+.4)}let D=(t,n,r,i,a)=>{let o=E(a),c=e.createBiquadFilter(),l=s(i,u);return c.type=t,c.frequency.value=n,c.Q.value=r,o.connect(c),c.connect(l),o.start(),l};D(`bandpass`,520,.7,.045,.9),D(`bandpass`,1500,.8,.018,1.13);let re=[D(`highpass`,2600,.4,0,1.3),D(`bandpass`,900,.5,0,.8)];function O(t,n,r,a=i(520,1250)){let o=e.createOscillator(),c=e.createGain(),l=e.createStereoPanner();o.frequency.setValueAtTime(a,t),o.frequency.exponentialRampToValueAtTime(a*i(1.5,2.1),t+.07),c.gain.setValueAtTime(0,t),c.gain.linearRampToValueAtTime(n,t+.004),c.gain.exponentialRampToValueAtTime(4e-4,t+i(.09,.16)),l.pan.value=r,o.connect(c),c.connect(l),l.connect(u),l.connect(s(.7*f,_)),o.start(t),o.stop(t+.2)}let ie=[[38,57,61,64,66],[35,54,57,62,66],[43,55,59,62,66],[40,55,59,62,64],[45,57,59,64,66]],ae=[[35,54,57,62,66],[43,55,59,62,66],[40,55,59,62,64],[42,54,57,61,64]],oe=[62,64,66,69,71,74,76,78,81,83],k=[[38,57,62,67,69],[43,55,58,62,67],[39,55,58,62,67],[46,50,58,62,67]],se=[62,63,67,69,70,74,75,79,81,82],ce=oe,le=!1,ue=0,de=e.currentTime+.15,fe=4,pe=de+1,A=!1,me=0;function j(e,t){let n=A?.4:.52;if(te(e,t[0]+12,.34,-.15),te(e+1.125,t[1],.2,.2),Math.random()<.6&&te(e+3,t[2],.2,-.25),me>0){if(me--,Math.random()<.75){let t=o(le?[74,75,79,81]:[74,76,78,81]);ne(e+.75,t-(A?12:0),.75*3.2,.075),ne(e+.75*4.4,t-(A?12:0)+(le?{74:-4,75:-1,79:-4,81:-2}[t]??0:o([-2,-5,-3])),.75*2.6,.06)}}else{for(let r=0;r<16;r++){let s=r%4==0?1.35:r%2==0?1:.38;if(Math.random()>n*s)continue;if(fe=a(fe+o([-2,-1,-1,1,1,2,0]),0,ce.length-1),r===0||r===8){let e=t.slice(1).map(e=>e%12);for(let t=0;t<4&&!e.includes(ce[fe]%12);t++)fe=a(fe+(t%2?-t-1:t+1),0,ce.length-1)}let c=e+r*.75/2+i(-.012,.018),l=i(.3,.52)*(r%4==0?1.12:.86)*(A?.8:1);te(c,ce[fe],l,i(-.4,.4)),Math.random()<.07&&fe>1&&te(c+.07,ce[fe-2],l*.6,.1)}Math.random()<.28&&(me=1)}}let he=(e,t,n,r,i)=>{e.gain.setValueAtTime(0,t),e.gain.linearRampToValueAtTime(n,t+r),e.gain.exponentialRampToValueAtTime(Math.max(1e-4,n*.001),t+r+i)},ge=(t,n,r,i,a,o,c=.003,l=0)=>{let u=e.createStereoPanner();u.pan.value=a;let f=u;if(l){let t=e.createBiquadFilter();t.type=`lowpass`,t.frequency.value=l,t.connect(u),f=t}u.connect(d),u.connect(s(o,y));for(let[a,o,s]of r){let r=e.createOscillator(),l=e.createGain();r.frequency.value=n*a,he(l,t,i*o,c,s),r.connect(l),l.connect(f),r.start(t),r.stop(t+c+s+.05)}},_e=(t,n,i,a=0)=>{let o=r(n),s=5.2-(n-48)*.055;if(ge(t,o,[[1,.62,s],[2.001,.26,s*.62],[3.004,.12,s*.42],[4.01,.055,s*.3],[5.02,.025,s*.2]],i*.42,a,.55,.006,900+i*2600),i>.2){let n=E(1),r=e.createGain(),a=e.createBiquadFilter();a.type=`lowpass`,a.frequency.value=420,he(r,t,i*.05,.002,.05),n.connect(a),a.connect(r),r.connect(d),n.start(t),n.stop(t+.08)}},et=(t,n,i,a,o=0)=>{let c=r(n),l=e.createOscillator(),u=e.createOscillator(),f=e.createGain(),p=e.createGain(),m=e.createStereoPanner(),h=e.createBiquadFilter();h.type=`lowpass`,h.frequency.value=2300,l.frequency.value=c,u.frequency.value=c,f.gain.setValueAtTime(c*1.1*i*3,t),f.gain.exponentialRampToValueAtTime(c*.06,t+.9),u.connect(f),f.connect(l.frequency),p.gain.setValueAtTime(0,t),p.gain.linearRampToValueAtTime(i*.26,t+.008),p.gain.exponentialRampToValueAtTime(i*.09,t+a*.8),p.gain.linearRampToValueAtTime(0,t+a+.25),m.pan.value=o,l.connect(h),h.connect(p),p.connect(m),m.connect(d),m.connect(s(.28,y));for(let e of[l,u])e.start(t),e.stop(t+a+.3)},tt=(e,t,n,i=0)=>ge(e,r(t),[[1,.6,2.4],[3.01,.2,1],[6.27,.07,.35],[9.1,.03,.15]],n*.3,i,.6,.001),nt=(e,t,n,r=0)=>ge(e,t,[[1,.75,.55],[2.76,.1,.16],[3.93,.16,.09],[9.2,.05,.03]],n*.42,r,.3,.001),rt=(e,t,n)=>ge(e,2870,t?[[1,.5,1.5],[1.52,.3,1.1],[2.31,.18,.6]]:[[1,.5,.07],[1.52,.35,.05],[2.31,.2,.04]],n*.12,.25,.5,.001),it=(t,n,i,a)=>{let o=e.createOscillator(),s=e.createGain(),c=e.createBiquadFilter();o.type=`triangle`,o.frequency.value=r(n),c.type=`lowpass`,c.frequency.value=420,s.gain.setValueAtTime(0,t),s.gain.linearRampToValueAtTime(a,t+.02),s.gain.setValueAtTime(a*.8,t+i*.7),s.gain.linearRampToValueAtTime(0,t+i),o.connect(c),c.connect(s),s.connect(d),o.start(t),o.stop(t+i+.05)},at=(t,n)=>{let r=e.createOscillator(),i=e.createGain();r.frequency.setValueAtTime(115,t),r.frequency.exponentialRampToValueAtTime(44,t+.11),he(i,t,n,.003,.22),r.connect(i),i.connect(d),r.start(t),r.stop(t+.3)},M=(t,n,r,a,o,c=0)=>{let l=E(1.2),u=e.createBiquadFilter(),f=e.createGain();u.type=n,u.frequency.value=r,u.Q.value=.8,he(f,t,a,.002,o),l.connect(u),u.connect(f),f.connect(d),c&&f.connect(s(c,y)),l.start(t,i(0,5)),l.stop(t+o+.05)},ot=(e,t,n)=>{for(let r=e;r<e+t;r+=i(.03,.35))M(r,`highpass`,i(1800,5e3),n*i(.3,1),.006)},st=e=>{M(e,`lowpass`,300,.35,.12),ot(e+.05,.9,.1)},N=0,P=(e,t)=>e.reduce((e,n)=>Math.abs(n-t)<Math.abs(e-t)?n:e),ct={garden(e,t){le=!1,ce=oe;let n=A?ae:ie,r=n[t%n.length];return r.slice(1).forEach((t,n)=>w(e,t,6,(A?.036:.032)*(n>2?.7:1))),w(e,r[0],6,.075),t>0&&j(e,r),6},sakura(e,t){le=!0,ce=se;let n=k[t%k.length];return n.slice(1).forEach((t,n)=>w(e,t,6,.032*(n>2?.7:1))),w(e,n[0],6,.075),t>0&&j(e,n),6},piano(e,t){let n=[[38,54,57,61,66],[35,50,57,61,62],[43,50,59,62,66],[45,52,59,62,64],[38,54,57,61,69],[42,52,57,61,64],[43,50,59,62,69],[45,50,55,59,64]][t%8];if(_e(e,n[0],.42,-.2),_e(e+.015,n[0]+12,.22,-.2),[1,2,3,2,4,3,2].forEach((t,r)=>{(r<3||Math.random()<.72)&&_e(e+.84*(r+1)*.5*2*.5+i(-.01,.015)+.42,n[t],i(.13,.22),-.1)}),t%8>0){let t=[66,69,71,73,74,76,78,81,83],r=2+(Math.random()*3|0),a=.84*(Math.random()<.5?1:2),s=N||74;for(let c=0;c<r&&a<5.88;c++)s=P(c===0?n.slice(1).map(e=>e+12).filter(e=>e>65):t,s+o([-4,-2,-2,2,3,5])),_e(e+a+i(0,.02),s,i(.26,.42),.15),a+=.84*o([.5,1,1,1.5,2]);N=s}return w(e,n[2],6.72,.012),6.72},lofi(e,t){let n=60/74,r=.17*n,a=[[50,53,57,60,64],[43,53,57,59,64],[48,52,55,59,62],[45,52,55,58,61]][t%4];if(ot(e,n*4,.022),et(e,a[1],.5,n*2.2,-.15),a.slice(2).forEach((t,r)=>et(e+.012*r,t,.42,n*2.2,.1*r)),Math.random()<.7&&a.slice(2).forEach((t,i)=>et(e+n*2.5+r+.01*i,t,.3,n*1.1,.1*i)),it(e,a[0]-12,n*1.6,.3),it(e+n*2.5+r,a[0]-12+(Math.random()<.5?7:0),n*1.1,.24),t>0){at(e,.55),Math.random()<.6&&at(e+n*1.5+r,.28),at(e+n*2.5+r,.42);for(let t of[1,3])M(e+n*t+.012,`bandpass`,1500,.16,.13,.25),M(e+n*t+.012,`highpass`,3800,.05,.1);for(let t=0;t<8;t++)M(e+n*t*.5+(t%2?r:0),`highpass`,7600,t%2?.02:.034,.035)}if(t%8>1){let t=[67,69,72,74,76,79,81],a=N||74;for(let s=0;s<8;s++)Math.random()<(s%2?.26:.34)&&(a=P(t,a+o([-5,-3,-2,2,3,4])),et(e+n*s*.5+(s%2?r:0)+.01,a,i(.26,.4),n*.9,.25));N=a}return n*4},box(e,t){let n=[[55,59,62],[52,55,59],[48,52,55],[50,54,57],[55,59,62],[47,50,54],[48,52,57],[50,54,60]][(t/2|0)%8];if(tt(e,n[0]+12,.42,-.3),tt(e+.46,n[1]+12,.24,-.1),tt(e+.92,n[2]+12,.24,-.1),t>1){let t=[74,76,79,81,83,86,88,91],r=N||83;[[0,1,2],[0,2],[0,1.5,2],[0,.5,1,2]][Math.random()*4|0].forEach((a,s)=>{r=P(s?t:n.map(e=>e+24).concat(n.map(e=>e+36)).filter(e=>e>73&&e<92),r+o([-5,-3,-2,2,3,5])),tt(e+.46*a+i(0,.012),r,i(.42,.62),.2)}),N=r}return .46*3*(t%16==15?1.35:1)},moon(e,t){let n=[[33,52,57,59,64],[29,53,57,60,64],[36,52,55,60,62],[31,50,55,59,62]][t%4];if(w(e,n[0]+12,11,.085),n.slice(1).forEach((t,n)=>w(e+n*.4,t,11,.03)),t>0){let t=[69,72,74,76,79,81,84],r=N||76,a=i(.6,1.6);for(;a<8.6;){let n=o([1.1,1.6,2.2,3]);r=P(t,r+o([-5,-3,-2,2,3,5])),ne(e+a,r,n,i(.05,.085)),a+=n+o([.15,.3,1.2])}N=r,Math.random()<.6&&te(e+i(1,5),n[2]+12,.16,-.4),Math.random()<.4&&te(e+i(5,9),n[3]+12,.14,.4)}return 11},ranat(e,t){let n=e=>262*2**(e/7),r=[0,1,2,4,5],s=e=>{let t=Math.floor(e/5);return r[e-t*5]+t*7},c=N||7,l=[0,0,4,1][(t/2|0)%4];for(let r=0;r<8;r++)if(r===7||Math.random()<.86){c=a(c+o([-2,-1,-1,1,1,2]),4,13),r===7&&(c=P([5,7,9,10,12],c));let l=n(s(c)),u=i(.34,.5)*(r%4==3?1.2:1);if(nt(e+.4*r,l,u,.15),nt(e+.4*r+.004,l/2,u*.8,-.15),r===7&&t%2)for(let t=1;t<9;t++)nt(e+.4*r+t*.062,t%2?l/2:l,u*(.55-.045*t),t%2?-.15:.15);else Math.random()<.16&&nt(e+.4*r+.2,n(s(c+o([-1,1]))),u*.6,.15)}return N=c,rt(e+.4*3,!0,.5),rt(e+.4*7,!1,.6),nt(e,n(l-7),.3,-.3),nt(e+1.6,n(l-7),.22,-.3),w(e,48+[0,0,7,2][(t/2|0)%4],3.2,.02),3.2}},lt={garden:1,sakura:1,piano:1.7,lofi:.46,box:1.5,moon:1,ranat:1.7},ut=`garden`,dt=!1;function ft(t){if(t===ut&&dt)return;let n=e.currentTime,r=[d,y,C];dt&&r.forEach(e=>{e.gain.cancelScheduledValues(n),e.gain.setValueAtTime(e.gain.value,n),e.gain.linearRampToValueAtTime(0,n+.45)}),setTimeout(()=>r.forEach(e=>e.disconnect()),dt?1500:0);let i=lt[t];d=s(.95*i,l),y=s(i,v),C=s(1,b),ut=t,ue=0,me=0,N=0,de=n+(dt?1.35:.9),st(n+(dt?.55:.1)),dt=!0}return{comp:c,change:ft,chime(t){let n=e.currentTime+.01;[[1,.5,2.6],[2.76,.22,1.4],[5.4,.08,.6]].forEach(([r,i,a])=>{let o=e.createOscillator(),c=e.createGain(),l=e.createStereoPanner();o.frequency.value=660*r,he(c,n,i*.16,.003,a),l.pan.value=t,o.connect(c),c.connect(l),l.connect(u),l.connect(s(.8*f,_)),o.start(n),o.stop(n+a+.05)})},purr(t){let n=e.currentTime+.02,r=E(.7),i=e.createBiquadFilter(),a=e.createGain(),o=e.createGain(),s=e.createOscillator(),c=e.createGain(),l=e.createStereoPanner();i.type=`lowpass`,i.frequency.value=230,s.frequency.value=25,c.gain.value=.5,o.gain.value=.5,s.connect(c),c.connect(o.gain),a.gain.setValueAtTime(0,n),a.gain.linearRampToValueAtTime(.5,n+.25),a.gain.setValueAtTime(.5,n+1.5),a.gain.linearRampToValueAtTime(0,n+2.1),l.pan.value=t,r.connect(i),i.connect(o),o.connect(a),a.connect(l),l.connect(u);for(let e of[r,s])e.start(n),e.stop(n+2.2)},chirp(t){let n=e.currentTime+.02;for(let r=0;r<3;r++){let i=n+r*.17,a=e.createOscillator(),o=e.createGain(),c=e.createStereoPanner();a.frequency.setValueAtTime(5200,i),a.frequency.exponentialRampToValueAtTime(6300,i+.03),a.frequency.exponentialRampToValueAtTime(4700,i+.1),he(o,i,.05,.008,.1),c.pan.value=t,a.connect(o),o.connect(c),c.connect(u),c.connect(s(.6*f,_)),a.start(i),a.stop(i+.14)}},schedule(t){for(;de<t;)de+=ct[ut](de,ue++);for(;h<t;){if(m&&!A){let t=i(3900,4700),n=i(-.8,.8),r=3+Math.random()*3|0,a=e.createOscillator(),o=e.createGain(),s=e.createStereoPanner(),c=i(.004,.011);a.frequency.value=t,s.pan.value=n,o.gain.setValueAtTime(0,h);for(let e=0;e<r;e++){let t=h+e*.062;o.gain.setValueAtTime(0,t),o.gain.linearRampToValueAtTime(c,t+.012),o.gain.linearRampToValueAtTime(0,t+.042)}a.connect(o),o.connect(s),s.connect(u),a.start(h),a.stop(h+r*.062+.05)}h+=i(.16,.7)}for(;pe<t;)O(pe,i(.012,.04),i(-.8,.8)),pe+=A?i(.08,.4):i(.9,4.5)},vols(t,n,r,i,a=`garden`){ft(a),f=n,p=r,m=i;let o=e.currentTime;l.gain.setTargetAtTime(t,o,.08),u.gain.setTargetAtTime(n,o,.08),v.gain.setTargetAtTime(t,o,.08),this.rain(A)},skipTo(e){de<e&&(de=e+.1),h<e&&(h=e+.2),pe<e&&(pe=e+.2)},rain(t,n=e.currentTime){A=t,re.forEach((e,r)=>{e.gain.cancelScheduledValues(n),e.gain.setTargetAtTime(t?[.1,.085][r]*Math.min(1.5,.35+.65*p):0,n,1.1)})},knock(t){let n=e.currentTime+.01,r=e.createStereoPanner();r.pan.value=t,r.connect(u),r.connect(s(.8*f,_));for(let[t,i,a]of[[610,.2,.11],[1130,.1,.06],[1980,.05,.03]]){let o=e.createOscillator(),s=e.createGain();o.frequency.setValueAtTime(t*1.05,n),o.frequency.exponentialRampToValueAtTime(t,n+.03),s.gain.setValueAtTime(0,n),s.gain.linearRampToValueAtTime(i,n+.002),s.gain.exponentialRampToValueAtTime(3e-4,n+a),o.connect(s),s.connect(r),o.start(n),o.stop(n+a+.02)}},thunder(t,n){let r=e.currentTime+n,a=E(.5),o=e.createBiquadFilter(),c=e.createGain(),l=e.createStereoPanner();o.type=`lowpass`,o.Q.value=.6,o.frequency.setValueAtTime(260,r),o.frequency.exponentialRampToValueAtTime(70,r+5),l.pan.value=i(-.5,.5),c.gain.setValueAtTime(0,r);let d=r;for(let e=0;e<7;e++)d+=i(.15,.7),c.gain.linearRampToValueAtTime(t*i(.25,.8)*Math.exp(-e*.34),d);c.gain.linearRampToValueAtTime(0,d+2.4),a.connect(o),o.connect(c),c.connect(l),l.connect(u),l.connect(s(.5*f,_)),a.start(r),a.stop(d+2.5)},plop(t,n){let r=e.currentTime;O(r+.01,n,t,i(300,460)),O(r+.06,n*.5,t,i(560,820))}}}(t,r),t)},f=()=>{o&&t&&n&&t.state===`running`&&(n.skipTo(t.currentTime),n.schedule(t.currentTime+2.2))},p=e=>{clearTimeout(u),u=window.setTimeout(()=>{o||t?.suspend()},e)},m=e=>void t?.resume().then(()=>{c||e?.()},()=>{}),h=()=>{if(!n)return;n.rain(A.raining);let e=e=>(e/.8)**1.6,t=z.phase===`night`&&T.theme!==`winter`;n.vols(e(T.volM),1.7*e(T.volN),T.rainAmt,t,te(T))},g=[cn(`plop`,(e,t)=>{o&&n?.plop(p0(e),t)}),cn(`knock`,e=>{o&&n?.knock(p0(e))}),cn(`chime`,e=>{o&&n?.chime(p0(e))}),cn(`purr`,e=>{o&&n?.purr(p0(e))}),cn(`chirp`,e=>{o&&n?.chirp(p0(e))}),cn(`thunder`,(e,t)=>{o&&n?.thunder(e,t)})];return{get on(){return o},toggle(){let t=d();t&&r&&(o=!o,clearTimeout(u),clearInterval(l),r.gain.cancelScheduledValues(t.currentTime),o?(m(f),h(),r.gain.setTargetAtTime(1.45,t.currentTime,.5),l=window.setInterval(f,300)):(r.gain.setTargetAtTime(0,t.currentTime,.25),p(1500)),e(o))},sync:h,setHidden(e){s=e,t&&o&&(s?t.suspend():m(f))},prime(){d()&&!o&&m(()=>p(800))},bell(){let e=d();e&&m(()=>{(function(e){let t=e.currentTime+.05;for(let n=0;n<3;n++)for(let[r,i,a]of[[1,.2,5],[2.01,.1,3.6],[2.74,.07,2.6],[5.1,.03,1.2]]){let o=e.createOscillator(),s=e.createGain(),c=t+n*2.6;o.frequency.value=392*r,s.gain.setValueAtTime(0,c),s.gain.linearRampToValueAtTime(i*.8,c+.008),s.gain.exponentialRampToValueAtTime(2e-4,c+a),o.connect(s).connect(e.destination),o.start(c),o.stop(c+a)}})(e),p(11500)})},dispose(){c=!0,o=!1,clearInterval(l),clearTimeout(u),g.forEach(e=>e()),t?.close().catch(()=>{}),t=n=r=null}}}(e=>{T.sound=e,Q.set({playing:e,settings:{...T}}),_0()});if(lv.audio=n,lv.refreshWeather=function(e){let t=0,n=null,r=()=>{clearTimeout(t),n?.abort()};async function i(){if(r(),!T.live||e.aborted)return;let a=n=new AbortController,{city:o}=T;Q.get().live.state!==`ok`&&Q.set({live:{state:`loading`}});let s=9e5;try{let e=await gv(o,a.signal);if(a.signal.aborted)return;Object.assign(T,pv(e)),Q.set({settings:{...T},live:{state:`ok`,wind:Math.round(e.wind),at:e.at}}),sv(),lv.audio?.sync(),_0()}catch{if(a.signal.aborted)return;Q.set({live:{state:`failed`}}),s=6e4}t=window.setTimeout(i,s)}return e.addEventListener(`abort`,r,{once:!0}),i(),()=>void i()}(r),o.push(()=>n.dispose()),T.sound){let e=[`click`,`keydown`],t=()=>{for(let n of e)removeEventListener(n,t);n.on||n.toggle()};for(let n of e)addEventListener(n,t,{signal:r})}let s=matchMedia(`(prefers-reduced-motion: reduce)`),c=()=>{A.reducedMotion=s.matches};c(),s.addEventListener(`change`,c,{signal:r});let l=new ResizeObserver(()=>{t.fit()});l.observe(e),o.push(()=>l.disconnect()),document.addEventListener(`visibilitychange`,()=>{n.setHidden(document.hidden),document.hidden&&tv()},{signal:r}),addEventListener(`pagehide`,tv,{signal:r})}(f),function(e,t){let n=null;e.addEventListener(`pointerdown`,t=>{t.isPrimary&&(n={x:t.clientX,y:t.clientY,panX:V.panX,panY:V.panY,dragging:!1},e.setPointerCapture(t.pointerId))},{signal:t}),e.addEventListener(`pointermove`,e=>{if(e.pointerType===`mouse`&&function(e,t){let[n,r]=ni(e,t),i=hr(n,r);!i||M(i[0],i[1])<.1?uv():((!R.hover||Math.hypot(R.hover[0]-i[0],R.hover[1]-i[1])>.25)&&(R.hoverTime=0),R.hover=i)}(e.clientX,e.clientY),!n||!e.isPrimary)return;let t=e.clientX-n.x,r=e.clientY-n.y;Math.hypot(t,r)>9&&(n.dragging=!0),n.dragging&&function(e,t,n,r){let{rect:i,w:o,h:s}=V,c=1-i[2],l=1-i[3];c>.02&&(V.panX=a(e-n/o*i[2]/c,0,1)),l>.02&&(V.panY=a(t-r/s*i[3]/l,0,1)),_r()}(n.panX,n.panY,t,r)},{signal:t}),e.addEventListener(`pointerup`,e=>{e.isPrimary&&(n&&!n.dragging&&!su.on&&function(e,t){let[n,r]=ni(e,t),a=hr(n,r),o=(n,r)=>{let i=ri(n[0],n[1],n[2]);return Math.hypot(i[0]-e,i[1]-t)<r};if(H.mode!==`under`){if(ru.a>.6&&o([nu[0]-.05,nu[1]+.1,nu[2]+.05],54)){ru.tw=1.2,ru.hap=2.4,ru.rl=Math.random()<.5?.24:-.24,ru.rt=3,L(`purr`,nu[0]),mi(`cat`),L(`hearts`,[nu[0],nu[1]+.26,nu[2]]);return}let e=ea.find(e=>o([e.x,.1,e.z],36));if(e){e.show=6;return}if(T.turtle&&T.theme!==`winter`&&(dd.st===`bask`||dd.st===`hide`)&&o(dd.p,38)){{let e=dd;e.st===`bask`?Math.random()<.3?fd():(e.st=`hide`,e.te=0,e.h=i(3.5,6.5)):e.st===`hide`&&fd()}return}if(hn.st===`sit`&&o(hn.p,30)){gn();return}let t=hr(n,r,P);if(t&&ut(t[0],t[1]))return}if(!a)return;let[s,c]=a;if(!(M(s,c)<.05||Math.hypot(s-H.p[0],c-H.p[2])>7)){if(j(s,c,.055,-.05),L(`plop`,s,.16),ru.a>.9&&ru.ds===0){let e=au();Math.hypot(e[0]-s,e[2]-c)<.75&&(ru.t=Math.min(ru.t,.7))}for(let e=0;e<6&&R.pellets.length<30;e++){let e=i(0,k),t=i(.02,.17);R.pellets.push({x:s+Math.cos(e)*t,z:c+Math.sin(e)*t,h:i(.05,.22),v:0,t:22})}}}(e.clientX,e.clientY),n=null)},{signal:t}),e.addEventListener(`pointercancel`,()=>{n=null},{signal:t}),e.addEventListener(`pointerleave`,uv,{signal:t})}(e,r),Q.set({status:`ready`}),f.start()}().catch(c),{dispose(){n.abort(),su.on&&lu(),tv();for(let e of o.reverse())e();o.length=0,function(){if(oa)for(let e of aa)e.destroy();oa=!1}(),lv.audio=lv.refreshWeather=null}}})(ry,function(e){let t=document.createElement(`div`);t.className=`overlay`,t.setAttribute(`aria-hidden`,`true`),e.after(t);let n=e=>{let n=document.createElement(`div`);return n.className=e,t.append(n),n},r=v.map(()=>n(`tag`)),i=Array.from({length:6},()=>n(`tag wish`)),o=new Set,s=(e,t)=>{let n=window.setTimeout(()=>{o.delete(n),e()},t);o.add(n)},c=(e,t,n,r,i)=>{e.classList.toggle(`on`,t!==null),t!==null&&(e.textContent!==t&&(e.textContent=t),e.style.transform=`translate(${n|0}px, ${r|0}px) translate(-50%, ${i})`)},l=cn(`hearts`,e=>{for(let t=0;t<3;t++)s(()=>{let[r,i]=ri(e[0],e[1],e[2]),a=n(`heart`);a.innerHTML=`<svg viewBox="0 0 24 24"><path d="M12 20.5C5 15.5 2.5 12 2.5 8.5A4.8 4.8 0 0 1 12 6.8a4.8 4.8 0 0 1 9.5 1.7c0 3.5-2.500 7-9.500 12Z"/></svg>`,a.style.left=`${r+(t-1)*15}px`,a.style.top=`${i-10}px`,s(()=>a.remove(),1700)},t*230)});return{frame(){i.forEach((e,t)=>{let n=ea.find(e=>e.slot===t);if(!n||n.show<=0){c(e,null,0,0,``);return}let[r,i]=ri(n.x,.26,n.z);c(e,n.t,a(r,80,V.w-80),i,`-100%`)});let e=Q.get().tab===`fish`;r.forEach((t,n)=>{let r=e&&v[n].name?ln.find(e=>e.id===n):void 0;if(!r){c(t,null,0,0,``);return}let[i,a]=ri(r.sx[5],H.mode===`under`?r.y+.05:0,r.sz[5]),o=i>10&&i<V.w-10&&a>10&&a<V.h-10&&!ut(r.sx[5],r.sz[5]);c(t,o?v[n].name:null,i,a,`-34px`)})},dispose(){l(),o.forEach(clearTimeout),t.remove()}}}),await new Promise(e=>{let t=Q.subscribe(()=>{Q.get().status===`ready`&&(t(),e())})}),$=ry.getContext(`webgl2`);var i2=$.getExtension(`WEBGL_debug_renderer_info`);oy(`GPU  ${i2?$.getParameter(i2.UNMASKED_RENDERER_WEBGL):$.getParameter($.RENDERER)}`),oy(`page ${innerWidth}x${innerHeight} dpr ${devicePixelRatio}  cores ${navigator.hardwareConcurrency}  visible ${document.visibilityState}`);var a2=$.getExtension(`EXT_disjoint_timer_query_webgl2`);oy(`GPU timer ${a2?`yes`:`no`}`);var o2=[],s2={},c2=e=>{if(!e)return`final picture`;for(let[t,n]of Object.entries(X))if(`work`in n?n.work===e||n.versions.some(t=>t.fbo===e):n.f===e||n.r===e)return t;return Y.fbo.includes(e)?`waves`:e===lh.fbo?`shadow map`:`other`},l2=$.bindFramebuffer.bind($),u2=!1,d2=()=>{u2&&$.endQuery(a2.TIME_ELAPSED_EXT),u2=!1};$.bindFramebuffer=(e,t)=>{if(a2&&my&&!n2&&e!==$.READ_FRAMEBUFFER){d2();let e=$.createQuery();$.beginQuery(a2.TIME_ELAPSED_EXT,e),u2=!0,o2.push({q:e,name:c2(t)})}l2(e,t)};for(let e of[`drawElements`,`drawElementsInstanced`,`drawArrays`]){let t=$[e].bind($);$[e]=(...n)=>{dy++,fy+=e===`drawArrays`?0:n[1]/3*(n[4]??1),t(...n)}}var f2=()=>{for(;o2.length&&$.getQueryParameter(o2[0].q,$.QUERY_RESULT_AVAILABLE);){let{q:e,name:t}=o2.shift();s2[t]=(s2[t]??0)+$.getQueryParameter(e,$.QUERY_RESULT)/1e6,$.deleteQuery(e)}};async function p2(e,t){Object.assign(T,w,t,{adapt:!1,fps:`max`}),sv(),await new Promise(e=>setTimeout(e,1e3)),n2=!0,await new Promise(e=>setTimeout(e,500)),uy=[],py=0,my=!0,await new Promise(e=>setTimeout(e,2e3)),my=n2=!1,d2(),f2();let n=sy(uy);oy(`${e.padEnd(18)} ${cy(n.avg)} ms a frame, p99${cy(n.p99)}  (${(1e3/n.avg).toFixed(0)} fps)`)}async function m2(e,t,n=6){Object.assign(T,w,t),sv(),await new Promise(e=>setTimeout(e,1500)),ly=[],uy=[],dy=fy=py=0;for(let e of Object.keys(s2))delete s2[e];my=!0;let r=setInterval(f2,5),i=performance.now();await new Promise(e=>setTimeout(e,n*1e3)),my=!1,d2();let a=(performance.now()-i)/1e3;await new Promise(e=>setTimeout(e,400)),f2(),clearInterval(r);let o=uy.length+1,s=sy(uy),c=sy(ly),l=Object.entries(s2).map(([e,t])=>[e,t/o]).sort((e,t)=>t[1]-e[1]);oy(``),oy(`${e}  canvas ${ry.width}x${ry.height}`),oy(`  fps ${(o/a).toFixed(1)}  gap p50${cy(s.p50)} p95${cy(s.p95)} p99${cy(s.p99)}  late ${uy.filter(e=>e>s.p50*1.5).length}/${o}`),oy(`  cpu avg${cy(c.avg)} p95${cy(c.p95)}   draws ${(dy/o).toFixed(0)}  triangles ${(fy/o/1e3).toFixed(0)}k`),oy(`  gpu total${cy(l.reduce((e,[,t])=>e+t,0))}   ${l.map(([e,t])=>`${e} ${t.toFixed(2)}`).join(`  `)}`)}var h2={quality:`custom`,gLeaves:1,gScale:1,gMsaa:`4`,gFur:12},g2={"everything on":{},"half resolution":{gScale:.5},"no smooth edges":{gMsaa:`0`},"sway saver":{gSway:`saver`},"leaves 30%":{gLeaves:.3},"hard shadows":{gSoft:!1},"no cat":{cat:!1},"fur off":{gFur:0},"one fish":{fishN:1}};oy(`Flat out, one change at a time`);for(let[e,t]of Object.entries(g2))await p2(e,{...h2,...t});await p2(`saver`,{quality:`eco`}),await p2(`underwater`,{quality:`sharp`,view:`under`}),await m2(`auto day`,{}),await m2(`sharp day`,{quality:`sharp`}),await m2(`saver day`,{quality:`eco`}),location.hash===`#all`&&(await m2(`sharp sakura`,{quality:`sharp`,theme:`sakura`}),await m2(`sharp night rain`,{quality:`sharp`,time:`night`,weather:`rain`}),await m2(`underwater`,{quality:`sharp`,view:`under`})),oy(`
done`),window.result=ay.join(`
`);