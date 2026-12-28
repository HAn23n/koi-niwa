var C=(e,t)=>{let n=Math.cos(e),r=Math.sin(e),i=Math.cos(t),a=Math.sin(t);return[[n*i,a,r*i],[-n*a,i,-r*a],[-r,0,n]]},O=(e,t,n,r,i,a,o)=>[e[0]+t[0]*i+n[0]*a+r[0]*o,e[1]+t[1]*i+n[1]*a+r[1]*o,e[2]+t[2]*i+n[2]*a+r[2]*o],ha=[],oo=[],i=Math.PI*2,a=(e,t)=>e+Math.random()*(t-e),o=(e,t,n)=>Math.max(t,Math.min(n,e)),s=(e,t,n)=>e+(t-e)*n,c=e=>{let t=Math.hypot(...e);return[e[0]/t,e[1]/t,e[2]/t]},l=e=>Math.atan2(Math.sin(e),Math.cos(e)),u=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)},d=(e,t)=>{let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r;return i=i*i*(3-2*i),a=a*a*(3-2*a),s(s(u(n,r),u(n+1,r),i),s(u(n,r+1),u(n+1,r+1),i),a)},f=(e,t,n)=>(n=o((n-e)/(t-e),0,1))*n*(3-2*n),p=(e,t,n)=>[(e/255)**2.2,(t/255)**2.2,(n/255)**2.2],m=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],h=(e,t,n)=>[s(e[0],t[0],n),s(e[1],t[1],n),s(e[2],t[2],n)],g=(e,t,n)=>{let r=e[0]-t[0],i=e[1]-t[1],a=e[2]-t[2],o=Math.hypot(r/n[0],i/n[1],a/n[2]),s=Math.hypot(r/n[0]/n[0],i/n[1]/n[1],a/n[2]/n[2])||1e-6;return o*(o-1)/s},_=(e,t,n)=>{let r=Math.max(n-Math.abs(e-t),0)/n;return Math.min(e,t)-r*r*n*.25},v=(e,t,n,r)=>{let i=i=>(1-r)*(1-r)*e[i]+2*r*(1-r)*t[i]+r*r*n[i];return[i(0),i(1),i(2)]},y=[[`มะลิ`,0,.13],[`ส้มโอ`,1,.4],[`หมึก`,2,.77],[`ทองหยิบ`,3,.2],[`แดงน้อย`,4,.52]].map(([e,t,n])=>({name:e,kind:t,seed:n,meals:0})),b=[.62,.6,.58,.56,.6],ee=e=>1-Math.exp(-e/70),x=e=>b[e]*(.86+.42*ee(y[e].meals)),S={bkk:[13.75,100.5],cnx:[18.79,98.98],kkc:[16.44,102.83],korat:[14.97,102.1],cbi:[13.36,100.98],rayong:[12.68,101.28],hkt:[7.88,98.39],sgz:[7.2,100.6]},e=[{id:`garden`,color:`#86a55c`},{id:`sakura`,color:`#e58fa9`},{id:`piano`,color:`#d8ad5c`},{id:`lofi`,color:`#cf6f47`},{id:`box`,color:`#86b1cf`},{id:`moon`,color:`#7d82bd`},{id:`ranat`,color:`#b98a3a`}],te={garden:`garden`,sakura:`sakura`,autumn:`piano`,winter:`box`},ne=e=>e.track===`auto`?te[e.theme]:e.track,re={lang:`th`,time:`day`,weather:`clear`,theme:`garden`,mistAmt:.8,rainAmt:1,bolt:!0,wind:1,leaves:1,lotus:!0,lamps:!0,bloom:1,carpet:.6,moss:.7,duck:.35,toro:!0,shishi:!0,glowShroom:!1,turtle:!0,bird:!0,cat:!0,coat:`orange`,face:`sharp`,eyec:`auto`,fry:!0,view:`pond`,live:!1,city:`bkk`,wagasa:!0,gusts:!0,bookT:!1,fishN:5,fishSp:1,fishSz:1,flies:2,butts:3,fireflies:30,frog:!0,track:`auto`,volM:.8,volN:.8,sound:!1,bright:1,quality:`auto`,gScale:1,gMsaa:`4`,gLeaves:1,gSoft:!0,gSway:`smooth`,gFur:12,fps:`auto`,adapt:!0,stats:!1};Object.keys(S),[...e.map(e=>e.id)];var w={...re},T=()=>w.theme===`sakura`||w.theme===`autumn`,ie=()=>w.lotus&&w.theme!==`winter`,ae=2048,E=1152,D=1700,oe=Math.sin(.715),se=Math.cos(.715);function ce(e,t){let n=(e-ae/2)/D,r=-(t-E/2)/D,i=r*se-oe,a=-r*oe-se,o=-3/i;return[n*o,a*o]}function t(e,t,n){let[r,i]=ce(e,t),a=(3-n)/3;return[r*a,n,i*a]}function le(e,t,n){let r=(e-ae/2)/D,i=-(t-E/2)/D,a=i*se-oe,o=-i*oe-se,s=Math.hypot(r,a,o);return[r/s*n,3+a/s*n,o/s*n]}function ue(e,t,n){let r=t-3,i=r*se-n*oe,a=-r*oe-n*se;return[ae/2+D*e/a,E/2-D*i/a,a]}var de=-3.1,fe=-5.1,pe=6.2,me=3.9999999999999996,k=(e,t=70)=>{let n=ue(e[0],e[1],e[2]);return n[0]>-t&&n[0]<2048+t&&n[1]>-t&&n[1]<1152+t},A={time:0,wet:0,raining:!1,misty:!1,mist:0,flash:0,nextBolt:10,pulses:[],reducedMotion:!1},he=[];function j(e,t,n,r){he.length<200&&he.push([e-de,t-fe,n,r])}var ge=[[-230,1330],[-230,850],[40,778],[120,715],[158,640],[150,560],[112,505],[40,462],[-230,440],[-230,392],[80,384],[320,380],[600,372],[850,368],[1e3,380],[1150,412],[1300,458],[1450,512],[1600,580],[1730,640],[1880,690],[2030,730],[2110,830],[2030,900],[1990,960],[1935,1050],[1945,1160],[1990,1330]].map(e=>ce(e[0],e[1])),_e=[];ge.forEach((e,t)=>{let n=ge.length,r=ge[(t+n-1)%n],i=ge[(t+1)%n],a=ge[(t+2)%n];for(let t=0;t<5;t++){let n=t/5,o=t=>.5*(2*e[t]+(i[t]-r[t])*n+(2*r[t]-5*e[t]+4*i[t]-a[t])*n*n+(3*e[t]-r[t]-3*i[t]+a[t])*n*n*n);_e.push([o(0),o(1)])}});var et=-6.5,tt=-9.5,nt=13,rt=8.7,it=208,at=140,ot=new Float32Array(29120);for(let e=0;e<at;e++)for(let t=0;t<it;t++){let n=et+(t+.5)/it*nt,r=tt+(e+.5)/at*rt,i=1e9,a=!1;for(let e=0,t=_e.length-1;e<_e.length;t=e++){let[s,c]=_e[t],[l,u]=_e[e],d=l-s,f=u-c,p=o(((n-s)*d+(r-c)*f)/(d*d+f*f||1),0,1);i=Math.min(i,(n-s-d*p)**2+(r-c-f*p)**2),c>r!=u>r&&n<d*(r-c)/f+s&&(a=!a)}ot[e*it+t]=Math.sqrt(i)*(a?1:-1)}function M(e,t){let n=o((e-et)/nt*it-.5,0,206.99),r=o((t-tt)/rt*at-.5,0,138.99),i=n|0,a=r|0,c=n-i,l=r-a,u=a*it+i;return s(s(ot[u],ot[u+1],c),s(ot[u+it],ot[u+it+1],c),l)}var st=(e,t)=>{let n=ue(e,0,t);return n[0]>90&&n[0]<1880&&n[1]>420&&n[1]<1090&&!(n[0]>1180&&n[1]>655&&n[1]<930)};function N(){for(let e=0;e<200;e++){let e=a(de,3.1),t=a(fe,-1.1);if(M(e,t)>.28&&Math.hypot(e-P[0],t-P[1])>.45&&st(e,t))return[e,t]}return[-.3,-2.8]}var ct=[[1395,592,.17,1],[1500,628,.13,0],[1330,625,.115,0],[1800,1035,.17,0],[1735,985,.12,0],[1690,1075,.135,2],[560,470,.13,0],[660,440,.15,1],[455,500,.11,0]],lt=.17,ut=[t(1203,688,lt),t(1952,668,lt),t(2105,818,lt),t(1232,836,lt)],dt=(e,t)=>h(h(ut[0],ut[1],e),h(ut[3],ut[2],e),t),ft=(e,t)=>[0,1,2,3].every(n=>{let r=ut[n],i=ut[(n+1)%4];return(i[0]-r[0])*(t-r[2])-(i[2]-r[2])*(e-r[0])>=0}),pt=ce(742,398),mt=ce(1012,408),P=ce(1118,935),F=(e,t)=>w.turtle?Math.min(M(e,t),Math.hypot(e-P[0],t-P[1])-.2):M(e,t),ht=[[545,800],[835,505],[905,1e3]].map(e=>ce(e[0],e[1])),gt=[[.052,.13],[.66,.12]].map(e=>dt(e[0],e[1])),_t=new Float32Array(ct.length*4),en=e=>{let[t,n,r]=ct[e],i=ce(t,n),a=A.time*.35+e*2.1;return[i[0]+Math.sin(a)*.012,.012,i[1]+Math.cos(a*.8)*.009,r]},tn=[{density:2,pixels:26e5,msaa:4,leaves:1,petals:1,soft:!0,sway:`smooth`,fur:12},{density:1.75,pixels:13e5,msaa:4,leaves:.5,petals:.5,soft:!1,sway:`smooth`,fur:6},{density:1.4,pixels:72e4,msaa:2,leaves:.32,petals:.32,soft:!1,sway:`saver`,fur:4}],nn={...tn[0],pixels:52e5,fur:16},rn=83e5,an={auto:0,scale:1},on={...tn[0]},sn=(e,t)=>({density:t*e.gScale,supersample:!0,pixels:e.gMsaa===`8`?rn/2:rn,msaa:Number(e.gMsaa),leaves:e.gLeaves,petals:Math.max(.3,e.gLeaves),soft:e.gSoft,sway:e.gSway,fur:e.gFur});function cn(e){let{quality:t}=w;Object.assign(on,{supersample:!1},t===`custom`?sn(w,e):t===`eco`?tn[2]:t===`sharp`?nn:tn[an.auto])}var ln=new Map;function un(e,t){let n=ln.get(e);return n||ln.set(e,n=new Set),n.add(t),()=>void n.delete(t)}function I(e,...t){ln.get(e)?.forEach(e=>e(...t))}var L=[],R={fry:[],pellets:[],hover:null,hoverTime:0},dn=[[620,860],[1080,1010],[900,640],[330,1e3],[1250,570]];function fn(e){let t=[0,1,2,3,4,0,5,4,1,0,2,3,0,4,1,5,0,2][e%18],n=e<5,[r,o]=n?ce(dn[e][0],dn[e][1]):N(),s=a(0,i),c=n?x(e):a(.36,.56),l=c*w.fishSz;return{id:n?e:null,L0:c,x:r,z:o,a:s,L:l,kind:n?y[e].kind:t,seed:n?y[e].seed:Math.random(),y:-.12,ty:a(-.24,-.09),ph:a(0,6),sp:.1,cr:a(.11,.18),goal:N(),gt:a(6,14),bend:0,pec:a(0,6),glide:a(0,9),nib:0,slot:0,sx:Float32Array.from({length:22},(e,t)=>r-Math.cos(s)*l*t/21),sz:Float32Array.from({length:22},(e,t)=>o-Math.sin(s)*l*t/21)}}function pn(e,t){let n=e.goal[0],r=e.goal[1],i=e.cr*w.fishSp*(1+.35*Math.sin(A.time*.35+e.glide)),s=.75,c=e.ty,u=null;e.L+=((e.id==null?e.L0:x(e.id))*w.fishSz-e.L)*Math.min(1,t*.8),e.gt-=t;let d=e.x+Math.cos(e.a)*e.L*.02,f=e.z+Math.sin(e.a)*e.L*.02,p=9;for(let e of R.pellets){let t=Math.hypot(e.x-d,e.z-f);t<p&&(p=t,u=e)}if(u){n=u.x,r=u.z;{let t=e.id==null?.3:ee(y[e.id].meals);s=2.4+t*.6,i=o(p*1.1,.1,.52+.2*t)}c=p<.7?-.028:-.09,p<.05&&(R.pellets.splice(R.pellets.indexOf(u),1),j(u.x,u.z,.035,.01),e.nib=.35,e.goal=N(),e.gt=9,function(e){if(e.id==null)return;let t=y[e.id];t.meals++,I(`petsChanged`),t.meals===80&&w.fry&&(mn(),I(`grownUp`,t.name),hi(`fry`)),I(`fed`,e.id)}(e))}else if(e.id!=null&&R.hover&&R.hoverTime>.7&&y[e.id].meals>=30&&Math.hypot(R.hover[0]-e.x,R.hover[1]-e.z)<2.4){let t=e.id*1.257+A.time*.12;n=R.hover[0]+Math.cos(t)*.24,r=R.hover[1]+Math.sin(t)*.2,c=-.05,s=1.2,i=o(Math.hypot(n-e.x,r-e.z)*.7,.07,.32)}else(Math.hypot(n-e.x,r-e.z)<.25||e.gt<0)&&(e.goal=N(),e.gt=a(8,18),e.ty=a(-.26,-.07));if(e.mom!=null){let t=L.find(t=>t.id===e.mom);if(t){let a=t.L*.55+.1+.1*e.slot,l=(e.slot-1)*.13+Math.sin(A.time*.9+e.slot*2)*.05;n=t.x-Math.cos(t.a)*a-Math.sin(t.a)*l,r=t.z-Math.sin(t.a)*a+Math.cos(t.a)*l,i=o(Math.hypot(n-e.x,r-e.z)*1.5,.05,.6),s=3,c=t.y+.03}}let m=n-e.x,h=r-e.z,g=Math.hypot(m,h)||1;m/=g,h/=g;let _=e.x+Math.cos(e.a)*.32,v=e.z+Math.sin(e.a)*.32,b=Math.min(F(_,v),F(e.x,e.z)+.05);if(b<.3){let t=F(_+.08,v)-F(_-.08,v)+F(e.x+.08,e.z)-F(e.x-.08,e.z),n=F(_,v+.08)-F(_,v-.08)+F(e.x,e.z+.08)-F(e.x,e.z-.08),r=Math.hypot(t,n)||1,i=(.3-b)/.3*(u?1.2:2.6);m+=t/r*i,h+=n/r*i,s=Math.max(s,1.7)}for(let t of e.mom==null?L:[])if(t!==e)for(let n of[0,9]){let r=e.x-t.sx[n],i=e.z-t.sz[n],a=Math.hypot(r,i);if(a<.3){let n=(.3-a)/.3*(u?.8:1.5);m+=r/(a||1)*n,h+=i/(a||1)*n,Math.abs(t.y-e.y)<.09&&(c+=e.kind+e.seed>t.kind+t.seed?-.07:.03)}}let S=o(o(l(Math.atan2(h,m)-e.a),-1.6,1.6)*1.6,-s,s);e.bend+=(S-e.bend)*Math.min(1,t*3.2),e.a+=e.bend*t,e.sp+=(i-e.sp)*Math.min(1,t*(i>e.sp?2.2:.9)),e.y+=(o(c,-.32,-.025)-e.y)*Math.min(1,t*1.4),e.ph+=t*(2.2+e.sp*17)*(e.mom==null?1:1.8),e.pec+=t*(1.5+(1-o(e.sp*3,0,1))*2.2),e.nib=Math.max(0,e.nib-t),e.x+=Math.cos(e.a)*e.sp*t,e.z+=Math.sin(e.a)*e.sp*t;let C=e.L/21;e.sx[0]=e.x,e.sz[0]=e.z;let te=e.a+Math.PI;for(let t=1;t<22;t++){let n=Math.atan2(e.sz[t]-e.sz[t-1],e.sx[t]-e.sx[t-1]);n=te+o(l(n-te),-.085,.085),te=n,e.sx[t]=e.sx[t-1]+Math.cos(n)*C,e.sz[t]=e.sz[t-1]+Math.sin(n)*C}e.y>-.11&&Math.random()<t*(1.2+e.sp*9)&&j(e.sx[21],e.sz[21],.045,.0028*(1+e.sp*3))}function mn(){let e=on.leaves<1?2:3,t=on.leaves<1?6:15,n=[];if(w.fry){for(let r of L)if(r.id!=null&&y[r.id].meals>=80)for(let i=0;i<e&&n.length<t;i++)n.push([r,i])}R.fry=n.map(([e,t])=>{let n=R.fry.find(n=>n.mom===e.id&&n.slot===t);if(!n){n=fn(20+e.id*3+t);let r=[e.kind,e.kind,(e.kind+2)%6][t];Object.assign(n,{id:null,mom:e.id,slot:t,L0:.115+.018*t,L:.03,kind:r,seed:(e.seed*3+t*.31)%1,x:e.x-Math.cos(e.a)*.3,z:e.z-Math.sin(e.a)*.3,a:e.a});for(let e=0;e<22;e++)n.sx[e]=n.x-Math.cos(n.a)*.004*e,n.sz[e]=n.z-Math.sin(n.a)*.004*e}return n})}var hn=[3,1,6,8,4],gn={st:`sit`,pad:3,yaw:2.5,t:a(22,45),p:[0,0,0],k:0,pit:.25,from:[0,0,0],to:[0,0,0],land:`sit`,dur:.5,hop:.2};function _n(e=-1){if(gn.st===`air`)return;let t,n;if(e>=0){let r=en(e),o=a(0,i),s=[r[0]+Math.cos(o)*.34,-.03,r[2]+Math.sin(o)*.3];n=s,t=r,gn.pad=e,j(s[0],s[2],.05,.03),I(`plop`,s[0],.06)}else{n=[...gn.p];let e=null;for(let t=0;t<60;t++){let t=a(0,i),r=a(.38,.62),o=n[0]+Math.cos(t)*r,s=n[2]+Math.sin(t)*r;if(M(o,s)>.16&&!ft(o,s)&&ct.every((e,t)=>{let n=en(t);return Math.hypot(n[0]-o,n[2]-s)>n[3]+.05})){e=[o,-.02,s];break}}t=e||=[n[0]-.4,-.02,n[2]],j(n[0],n[2],.09,.02)}Object.assign(gn,{st:`air`,k:0,from:n,to:t,land:e>=0?`sit`:`gone`,yaw:Math.atan2(t[2]-n[2],t[0]-n[0]),dur:e>=0?.42:.55,hop:e>=0?.13:.24})}var er={dawn:{L:[.8,.66,-.55],sun:[1.12,.84,.62],amb:[.8,.83,.95],sky:[.86,.7,.68],mist:[1.03,.96,.93],lamp:.2,night:0},day:{L:[-.42,1,-.38],sun:[1,1,1],amb:[1,1,1],sky:[.6,.7,.86],mist:[1,1,1],lamp:0,night:0},dusk:{L:[-.95,.66,-.55],sun:[1.5,.74,.3],amb:[.66,.54,.62],sky:[1.05,.5,.3],mist:[1.02,.78,.68],lamp:.75,night:.12},night:{L:[.5,1,-.45],sun:[.15,.22,.38],amb:[.115,.165,.3],sky:[.04,.07,.15],mist:[.26,.34,.5],lamp:1,night:1}},tr=()=>{let e=new Date,t=e.getHours()+e.getMinutes()/60;return t>=5&&t<8?`dawn`:t>=8&&t<16.5?`day`:t>=16.5&&t<18.75?`dusk`:`night`},nr=e=>({sakura:{sun:[1,1,1],amb:[1.07,.99,1.03],sky:[1.1,.93,1],mist:[1.05,.97,1]},autumn:{sun:[1.12,.97,.78],amb:[1.05,.98,.9],sky:[1.05,.95,.86],mist:[1.04,.97,.9]},winter:{sun:[.95*e,+e,1.08*e],amb:[1.42,1.5,1.62],sky:[1.1,1.08,1.02],mist:[1,1.03,1.08]}}),z={phase:`day`,litPhase:`day`,sunFade:1,clockCheck:0},B={...structuredClone(er.day),lampK:0},rr=Array.from({length:80},()=>({x:a(-2.5,2.4),y:a(.1,.95),z:a(-5.1,-2.1),a:a(0,i),b:a(0,i),s:a(.12,.3),f:a(.7,1.5)})),ir=[...ct.map((e,t)=>()=>{let n=en(t),r=e[3];return r?[n[0]+n[3]*.35,r===1?.165:.135,n[2]-n[3]*.2]:[n[0]+n[3]*.55,.03,n[2]-n[3]*.3]}),...[[.03,.94],[.13,.95],[.54,.94],[.4,.05],[.62,.95]].map(e=>()=>{let t=dt(e[0],e[1]);return[t[0],t[1]+.012,t[2]]})],ar=e=>e<ct.length&&(!ie()||e===gn.pad&&gn.st!==`gone`&&!ct[e][3]);function or(e){let t=ir.map((e,t)=>t).filter(t=>!ar(t)&&!sr.some(n=>n!==e&&n.pid===t));e.pid=t[Math.random()*t.length|0]??ct.length,e.at=ir[e.pid]}var sr=[],cr=[],lr=e=>{let t={at:()=>[0,0,0],p:[a(-1.5,1),1.2+e*.2,-3.2],v:[0,0,0],st:`fly`,t:a(2,5),yaw:a(0,i),hov:null,ht:0,ph:e*2,seed:0,pid:-1};return or(t),t},ur=e=>({p:[a(-2,2),a(.6,1.1)+e*.1,a(-4.6,-3)],v:[0,0,0],goal:null,t:0,yaw:a(0,i),ph:a(0,i),seed:e%3?1:0,rest:0,fl:-1});function dr(e,t,n){for(let r of e){if(r===t)continue;let e=t.p.map((e,t)=>e-r.p[t]),i=Math.hypot(...e);if(i<.34){let r=(.34-i)/.34*n*9;i<.001&&(e[0]=1);for(let n=0;n<3;n++)t.v[n]+=e[n]/(i||1)*r}}}var fr=(e,t,n,r,i)=>{let a=t.map((t,n)=>t-e.p[n]),o=Math.hypot(...a)||1,s=Math.min(n,o*3.2);for(let t=0;t<3;t++)e.v[t]+=(a[t]/o*s-e.v[t])*Math.min(1,i*r),e.p[t]+=e.v[t]*i;return o},pr=(e,t,n)=>{Math.hypot(e.v[0],e.v[2])>.05&&(e.yaw+=l(Math.atan2(e.v[2],e.v[0])-e.yaw)*Math.min(1,t*n))},V={rect:[0,0,1,1],panX:.44,panY:.62,w:1,h:1},mr={pond:{p:[0,3,0],a:.715},low:{p:[-.42,.4,-1.42],a:.135},under:{p:[-.4,-.255,-1.98],a:-.05}},H={p:[...mr.pond.p],a:mr.pond.a,mode:`pond`,target:`pond`,moved:!0,fade:0},hr=(e,t)=>{let n=(e-ae/2)/D,r=-(t-E/2)/D,i=Math.sin(H.a),a=Math.cos(H.a);return[n,r*a-i,-r*i-a]};function gr(e,t,n=0){let r=hr(e,t),i=(n-H.p[1])/r[1];if(!(i>0&&i<14)){if(H.p[1]<0&&r[1]<0)i=(-.5-H.p[1])/r[1];else return null}return[H.p[0]+r[0]*i,H.p[2]+r[2]*i]}function _r(e,t,n){let r=e-H.p[0],i=t-H.p[1],a=n-H.p[2],o=Math.sin(H.a),s=Math.cos(H.a),c=i*s-a*o,l=-i*o-a*s;return l<.05?[-9e3,-9e3,l]:[ae/2+D*r/l,E/2-D*c/l,l]}function ei(){H.moved=!0;let e=V.w/V.h,t=ae/E,n=1,r=1;e>t?r=t/e:n=e/t;let i=.004;n*=1-2*i,r*=1-2*i,V.rect=[i+(1-2*i-n)*V.panX,i+(1-2*i-r)*V.panY,n,r]}function ti(e){H.mode=e,H.p=[...mr[e].p],H.a=mr[e].a,H.moved=!0}function ni(e,t=!1){if(H.target===e&&!t)return;let n=e===`under`||H.mode===`under`;H.target=e,e===`under`&&hi(`dive`),t?ti(e):n?(H.fade=.38,I(`veil`,!0)):(H.mode=e,H.moved=!0)}var ri=(e,t)=>[(V.rect[0]+e/V.w*V.rect[2])*ae,(V.rect[1]+t/V.h*V.rect[3])*E];function ii(e,t,n){let r=_r(e,t,n);return[(r[0]/ae-V.rect[0])/V.rect[2]*V.w,(r[1]/E-V.rect[1])/V.rect[3]*V.h]}function ai(e,t,n=!1){let{rect:r}=V,i=r[0]*ae,a=(r[0]+r[2])*ae,o=r[1]*E,s=(r[1]+r[3])*E,c=!0,l=!0,u=!0,d=!0;for(let r=0;r<8;r++){let f=r&2?t[1]:e[1],p=_r(r&1?t[0]:e[0],n?-f:f,r&4?t[2]:e[2]);if(p[2]<.05)return!0;c&&=p[0]<i,l&&=p[0]>a,u&&=p[1]<o,d&&=p[1]>s}return!(c||l||u||d)}var oi=(e,t)=>t>-4.05?3:s(.8,1.05,d(e*1.3,3))-.22*f(.6,1.6,e)*f(-5.6,-4.8,t),si=(e,t)=>{let n=-M(e,t);return f(oi(e,t)-.12,oi(e,t)+.05,n)*f(-.15,.35,e+.25*Math.sin(t*2))*f(-6.75,-6.6,t)};function ci(e,t){let n=-M(e,t);if(n<0)return 0;let r=oi(e,t),i=0;if(n<r){let e=n/Math.min(r,.95);i=.36*Math.min(1,Math.sqrt(Math.min(1,e*2.6)))*(r>2?1:Math.sqrt(o((r-n)/.28,0,1)))}return e>-.2&&t<-6.65&&t>-7.3&&(i=.28*Math.sqrt(Math.max(0,1-((t+6.97)/.34)**2))),i*(.72+.56*d(e*2.6+7,t*2.6))}var li=(e,t)=>{let n=-M(e,t);return n<0?Math.max(-.6,n*1.2):Math.min(.09,n*.7)+.02*d(e*3,t*3)},U={raft:.35,raftTimer:a(240,300),clearing:0,x:0,z:0,gust:0,gustTimer:a(8,14),gustLeft:0,leaves:[],nextLeaf:.6,petals:0},ui=[p(204,36,22),p(226,74,26),p(238,140,40),p(170,24,24),p(206,176,60)],di=[[206,176,58],[178,186,70],[190,128,48],[150,92,44],[214,150,52],[146,160,62]].map(e=>p(e[0],e[1],e[2]));function fi(){if(w.theme===`winter`)return null;let e=w.theme===`autumn`,t=T(),n,r,o;if(t?U.petals>=(e?80:420)*on.petals:U.leaves.length-U.petals>=48)return null;t&&U.petals++,Math.random()<(t?.55:.4)&&ha.length?[n,r,o]=ha[Math.random()*ha.length|0]:(n=a(-2.3,2.2),o=a(-4.6,-2.1),r=a(2.7,3.2)),t&&(n+=a(-.15,.15),o+=a(-.15,.15));let s=w.theme===`sakura`,c=e?ui[Math.random()*5|0]:s?h(p(252,212,224),p(240,150,180),Math.random()):di[Math.random()*di.length|0],l={pet:t,mp:e,x:n,y:r,z:o,yaw:a(0,i),spin:a(-1.1,1.1),ph:a(0,i),fr:a(2.1,3.4),am:s?a(.3,.7):a(.5,1),sz:s?a(.022,.032):e?a(.042,.062):a(.075,.135),w:s?.95:e?.36:a(.62,.86),vf:s?a(.24,.42):a(.34,.56),c:m(c,a(.75,1.1)),st:0,life:a(22,40),flat:0,roll:a(0,i),tum:Math.random()<(s?.6:.25)?a(2,4):0,dx:0,dz:0};return U.leaves.push(l),l}var pi={},mi=()=>{let e=new Date;return`${e.getFullYear()}-${String(e.getMonth()+1).padStart(2,`0`)}-${String(e.getDate()).padStart(2,`0`)}`};function hi(e){let t=pi[e];t?t.n++:pi[e]={d:mi(),n:1},I(`found`,e,!t)}var gi={};function _i(e,t,n,r){let i=t?(gi[e]??0)+n:0;gi[e]=i,i>=r&&i-n<r&&hi(e)}var ea=2.22,ta=.136,na=dt(.41,.7),ra={a:0,hy:0,hp:.2,hr:0,rl:0,tw:0,bl:0,hap:0,nb:3,dip:0,kb:0,ka:0,up:0,ds:0,t:a(50,90),sw:0,rt:6,k:0},ia=()=>w.cat&&!A.raining&&(w.theme!==`winter`||w.weather!==`rain`),aa=()=>{let[e,t,n]=C(ea,0);return O(na,e,t,n,ta*1.86,-.17,-.136*.74)},W,oa=new Set,sa=!1,ca=()=>sa,la=class extends Error{};function ua(){if(!(W.getExtension(`EXT_color_buffer_float`)??W.getExtension(`EXT_color_buffer_half_float`))&&!W.isContextLost())throw new la(`Float render targets are not available`)}function da(e){return oa.add(e),sa&&(e.create(),e.finish?.()),e}function fa(e){oa.delete(e)&&sa&&e.destroy()}async function pa(e){ua();for(let e of oa)e.create();let t=W.getExtension(`KHR_parallel_shader_compile`);if(t){let n=()=>ma.some(e=>!W.getProgramParameter(e.p,t.COMPLETION_STATUS_KHR));for(;!e?.aborted&&!W.isContextLost()&&n();)await new Promise(e=>setTimeout(e,16))}if(!e?.aborted&&!W.isContextLost()){for(let e of oa)e.finish?.();return sa=!0,!0}for(let e of oa)e.destroy();return!1}var ma=[];function n(e,t){let n=[],r={p:null,u:{},create(){let i=r.p=W.createProgram();n=[[W.VERTEX_SHADER,e],[W.FRAGMENT_SHADER,t]].map(([e,t])=>{let n=W.createShader(e);return W.shaderSource(n,`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
`+t),W.compileShader(n),W.attachShader(i,n),n}),W.linkProgram(i)},finish(){if(!n.length)return;let e=r.p,t=!W.getProgramParameter(e,W.LINK_STATUS)&&!W.isContextLost(),i=t?[...n.map(e=>W.getShaderInfoLog(e)),W.getProgramInfoLog(e)].filter(Boolean).join(`
`):``;for(let e of n)W.deleteShader(e);if(n=[],t)throw Error(`Shader failed to build: ${i}`);r.u={};let a=W.getProgramParameter(e,W.ACTIVE_UNIFORMS)??0;for(let t=0;t<a;t++){let n=W.getActiveUniform(e,t).name;r.u[n.replace(`[0]`,``)]=W.getUniformLocation(e,n)}},destroy(){for(let e of n)W.deleteShader(e);n=[],W.deleteProgram(r.p)}};return ma.push(r),da(r)}function ga(e,t,n,r,i,a){let o=W.createTexture();return W.bindTexture(W.TEXTURE_2D,o),W.texImage2D(W.TEXTURE_2D,0,n,e,t,0,r,i,a),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_MIN_FILTER,W.LINEAR),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_MAG_FILTER,W.LINEAR),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_WRAP_S,W.CLAMP_TO_EDGE),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_WRAP_T,W.CLAMP_TO_EDGE),o}function _a(e){let t=W.createFramebuffer();return W.bindFramebuffer(W.FRAMEBUFFER,t),W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,e,0),t}function eo(e,t,n){let r=Math.min(n,W.getParameter(W.MAX_SAMPLES)??n),i=W.createFramebuffer();W.bindFramebuffer(W.FRAMEBUFFER,i);let a=[[W.RGBA8,W.COLOR_ATTACHMENT0],[W.DEPTH_COMPONENT24,W.DEPTH_ATTACHMENT]].map(([n,i])=>{let a=W.createRenderbuffer();return W.bindRenderbuffer(W.RENDERBUFFER,a),W.renderbufferStorageMultisample(W.RENDERBUFFER,r,n,e,t),W.framebufferRenderbuffer(W.FRAMEBUFFER,i,W.RENDERBUFFER,a),a});return{f:i,free(){W.deleteFramebuffer(i);for(let e of a)W.deleteRenderbuffer(e)}}}function to(e,t,n){let r=ga(e,t,W.RGBA8,W.RGBA,W.UNSIGNED_BYTE,null),i=_a(r),a=n===void 0?null:eo(e,t,n);return{t:r,r:i,f:a?.f??i,w:e,h:t,free(){W.deleteTexture(r),W.deleteFramebuffer(i),a?.free()}}}function no(e){W.bindFramebuffer(W.FRAMEBUFFER,e.f),W.viewport(0,0,e.w,e.h),W.clearColor(0,0,0,0),W.clear(W.COLOR_BUFFER_BIT|W.DEPTH_BUFFER_BIT)}function ro(e){e.f!==e.r&&(W.bindFramebuffer(W.READ_FRAMEBUFFER,e.f),W.bindFramebuffer(W.DRAW_FRAMEBUFFER,e.r),W.blitFramebuffer(0,0,e.w,e.h,0,0,e.w,e.h,W.COLOR_BUFFER_BIT,W.NEAREST))}function io(e,t,n,r){W.activeTexture(W.TEXTURE0+r),W.bindTexture(W.TEXTURE_2D,n),W.uniform1i(e.u[t],r)}var ao=da({vao:null,create(){this.vao=W.createVertexArray()},destroy(){W.deleteVertexArray(this.vao)}}),r=`
#ifndef CAMU_
#define CAMU_
uniform vec3 uCP;
uniform vec4 uCV;
#endif
`,so=r+`
#define F uCV.z
#define HC uCP.y
#define SP uCV.x
#define CP uCV.y
const vec4 GR = vec4(${de}, ${fe}, ${pe.toFixed(3)}, ${me.toFixed(3)});
uniform vec4 uRect;
vec2 mainUV(vec2 P) {
  vec3 d = vec3(P.x, -${3 .toFixed(1)}, P.y);
  float yc = d.y*${se.toFixed(6)}-d.z*${oe.toFixed(6)}, zc = max(-d.y*${oe.toFixed(6)}-d.z*${se.toFixed(6)}, .2);
  return vec2(1024.+${D}.*d.x/zc, 576.-${D}.*yc/zc)/vec2(2048., 1152.);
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
`,co=`
uniform sampler2D uH;
uniform float uWaveMix;
float wave(vec2 p) {
  vec2 h = texture(uH, p).xy;
  return mix(h.y, h.x, uWaveMix);
}
`,lo=`
float h1(vec2 p) {
  p = fract(p*vec2(123.34, 456.21));
  p += dot(p, p+45.32);
  return fract(p.x*p.y);
}
vec2 h2(vec2 p) {
  float n = h1(p);
  return vec2(n, h1(p+n+7.1));
}
float vn(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(h1(i), h1(i+vec2(1, 0)), f.x), mix(h1(i+vec2(0, 1)), h1(i+vec2(1, 1)), f.x), f.y);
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
`,fo=r+`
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
`,po=`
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
`,mo=`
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
`,ho=`
out vec2 v;
void main() {
  v = vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position = vec4(v*2.-1., 0, 1);
}
`,go=fo+`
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
`,_o=n(`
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
`+so+lo+go+`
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
`+lo+go+uo+`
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
`);function es(e,t,n){let r={...e,idx:t,cnt:t?.length??0,vao:null,vb:null,ib:null,create(){r.vao=W.createVertexArray(),r.vb=W.createBuffer(),r.ib=W.createBuffer(),W.bindVertexArray(r.vao),W.bindBuffer(W.ARRAY_BUFFER,r.vb),W.bufferData(W.ARRAY_BUFFER,r.d,W[n]);let e=0;[3,3,4,4].forEach((t,n)=>{W.enableVertexAttribArray(n),W.vertexAttribPointer(n,t,W.FLOAT,!1,56,e),e+=t*4}),W.bindBuffer(W.ELEMENT_ARRAY_BUFFER,r.ib),r.idx&&W.bufferData(W.ELEMENT_ARRAY_BUFFER,r.idx,W.STATIC_DRAW),W.bindVertexArray(null)},destroy(){W.deleteVertexArray(r.vao),W.deleteBuffer(r.vb),W.deleteBuffer(r.ib)}};return da(r)}var ts=e=>es({d:new Float32Array(e*14),n:0},null,`DYNAMIC_DRAW`);function ns(e,t){let n={d:new Float32Array(e*14),n:0},r=[];return t(n,r),es({d:n.d.slice(0,n.n*14),n:n.n},new Uint32Array(r),`STATIC_DRAW`)}function rs(e,t){e.idx=new Uint32Array(t),e.cnt=t.length,ca()&&(W.bindVertexArray(e.vao),W.bufferData(W.ELEMENT_ARRAY_BUFFER,e.idx,W.STATIC_DRAW),W.bindVertexArray(null))}var G=function(e,t,n,r,i,a,o,s,c,l,u,d,f,p=0,m=0){let h=e.d,g=e.n++*14;h[g++]=t,h[g++]=n,h[g++]=r,h[g++]=i,h[g++]=a,h[g++]=o,h[g++]=s,h[g++]=c,h[g++]=l,h[g++]=u,h[g++]=d,h[g++]=f,h[g++]=p,h[g]=m};function is(e){W.bindBuffer(W.ARRAY_BUFFER,e.vb),W.bufferSubData(W.ARRAY_BUFFER,0,e.d,0,e.n*14)}function K(e){W.bindVertexArray(e.vao),W.drawElements(W.TRIANGLES,e.cnt,W.UNSIGNED_INT,0)}var as=16,os=1500,ss=e=>{for(let t=0;t<4;t++)W.vertexAttribPointer(t+1,4,W.FLOAT,!1,64,e*as*4+t*16)};function cs(e,t,n,r=[]){let i=[],a=[];for(let n=0;n<=e;n++)for(let r=0;r<=t;r++)i.push(n/e,r/t*2-1);for(let n=0;n<e;n++)for(let e=0;e<t;e++){let r=n*(t+1)+e,i=r+t+1;a.push(r,i,r+1,r+1,i,i+1)}let{bins:o,ordered:s}=function(e){let t=Math.max(1,Math.round(e.length/os)),n=e.map(e=>({leaf:e,x:ue(e[0],e[1],e[2])[0]})),r=n.map(e=>e.x).sort((e,t)=>e-t),i=Array.from({length:t},()=>[]);for(let{leaf:e,x:a}of n){let n=0;for(;n<t-1&&a>=r[Math.floor((n+1)*r.length/t)];)n++;i[n].push(e)}let a=0;return{bins:i.map(e=>{let t=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let r of e)for(let e=0;e<3;e++)t[e]=Math.min(t[e],r[e]-r[3]*1.5),n[e]=Math.max(n[e],r[e]+r[3]*1.5);let r={start:a,n:e.length,min:t,max:n};return a+=e.length,r}),ordered:i.flat()}}(r),c=[],l={vao:null,inst:null,cnt:a.length,n:r.length,d:new Float32Array(Math.max(1,n)*as),bins:o,create(){l.vao=W.createVertexArray(),c=[W.createBuffer(),W.createBuffer(),W.createBuffer()],l.inst=c[2],W.bindVertexArray(l.vao),W.bindBuffer(W.ARRAY_BUFFER,c[0]),W.bufferData(W.ARRAY_BUFFER,new Float32Array(i),W.STATIC_DRAW),W.enableVertexAttribArray(0),W.vertexAttribPointer(0,2,W.FLOAT,!1,0,0),W.bindBuffer(W.ELEMENT_ARRAY_BUFFER,c[1]),W.bufferData(W.ELEMENT_ARRAY_BUFFER,new Uint16Array(a),W.STATIC_DRAW),W.bindBuffer(W.ARRAY_BUFFER,l.inst),W.bufferData(W.ARRAY_BUFFER,l.d,W.DYNAMIC_DRAW);for(let e=1;e<=4;e++)W.enableVertexAttribArray(e),W.vertexAttribDivisor(e,1);ss(0),W.bindVertexArray(null)},destroy(){W.deleteVertexArray(l.vao);for(let e of c)W.deleteBuffer(e);c=[]}};return s.forEach((e,t)=>l.d.set(e,t*as)),da(l)}function ls(e,t){e.n=e.bins[0].n=Math.min(t.length,e.d.length/as);for(let n=0;n<e.n;n++)e.d.set(t[n],n*as);e.n&&(W.bindBuffer(W.ARRAY_BUFFER,e.inst),W.bufferSubData(W.ARRAY_BUFFER,0,e.d,0,e.n*as))}var us=(e,t)=>e.n*t|0,ds=e=>e<.99?e**-.44:1;function fs(e,t,n=1,r=1){let i=us(t,n);i<1||(W.uniform1f(_o.u.uGrow,r),W.bindVertexArray(e.vao),e.bins.length>1&&(W.bindBuffer(W.ARRAY_BUFFER,e.inst),ss(t.start)),W.drawElementsInstanced(W.TRIANGLES,e.cnt,W.UNSIGNED_SHORT,0,i))}var ps=e=>e.bins.forEach(t=>fs(e,t)),ms={},hs=(e,t)=>ms[e]!==t&&(ms[e]=t,!0),gs=e=>{delete ms[e]},_s=n(`
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec4 aU;
layout(location = 3) in vec4 aI;
out vec3 vP, vN;
out vec4 vU;
flat out vec4 vI;
uniform int uShadow;
uniform float uShell;
`+so+co+`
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
`+lo+fo+mo+uo+`
float goboC(vec3 p) {
  vec2 q = p.xz-uL.xz/uL.y*p.y;
  float n = fbm(q*1.25+vec2(4.+uT*.012, 1.7));
  float b = .13*smoothstep(.5, .9, q.x)*smoothstep(-3.2, -2.9, q.y)*smoothstep(-1.9, -2.2, q.y)+.04*smoothstep(.4, 1.4, q.x)*smoothstep(-4.8, -5.2, q.y);
  return smoothstep(.41, .54, n+b)*uSun;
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
    /* Turtle */
    float n = fbm(vU.xy*vec2(9., 14.)+2.);
    if (vU.z<.5) {
      vec2 q = vec2(vU.x*6., vU.y*9.);
      q.y += .5*mod(floor(q.x), 2.);
      vec2 f = abs(fract(q)-.5);
      float ln = smoothstep(.36, .47, max(f.x, f.y));
      c = mix(vec3(.105, .090, .030), vec3(.20, .165, .055), n);
      c = mix(c, vec3(.045, .036, .014), ln*.85);
      c = mix(c, vec3(.26, .22, .07), smoothstep(.22, .05, length(f))*.4);
      c = mix(c, vec3(.06, .10, .02), smoothstep(.55, .7, fbm(vP.xz*40.))*.5);
      c *= .55+.45*smoothstep(-.1, .4, vU.w);
    } else if(vU.z<1.5)c = vec3(.006);
    else {
      c = mix(vec3(.060, .070, .028), vec3(.11, .12, .045), n);
      c = mix(c, vec3(.42, .36, .07), smoothstep(.55, .85, sin(vU.y*37.7+n))*.75);
    }
    spec = .35;
    g = 26.;
    if (vP.y<-.004) {
      c *= exp(vP.y*vec3(3.2, 2.2, 3.6));
      al = exp(vP.y*2.6);
    }
  } else if(vI.x>8.5) {
    /* Kingfisher */
    float n = fbm(vU.xy*vec2(14., 20.));
    vec3 bl = mix(vec3(.006, .13, .34), vec3(.02, .36, .52), smoothstep(.3, .7, n));
    vec3 og = vec3(.62, .19, .03);
    if (vU.z<.5) {
      c = mix(og, bl, smoothstep(-.12, .10, vU.w));
      c = mix(c, vec3(.03, .55, .68), smoothstep(.72, .9, vU.w)*.8);
    } else if(vU.z<1.5)c = vec3(.004);
    else if(vU.z<2.5) {
      c = mix(bl, vec3(.008, .05, .14), smoothstep(.45, 1., vU.x));
      c += .10*step(.72, h1(floor(vU.xy*vec2(9., 16.))));
    } else if(vU.z<3.5) {
      c = mix(vec3(.80, .76, .68), bl, smoothstep(-.42, -.28, vU.w));
      c = mix(c, og, smoothstep(.22, .1, abs(vU.w-.02))*step(vU.x, .55));
    } else if(vU.z<4.5)c = vec3(.018, .014, .012);
    else c = vec3(.62, .68, .72);
    spec = .6;
    g = 30.;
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
`),ec={on:!1,t:0,a:0,r:.2,phase:`ready`,minutes:3},tc=()=>[H.mode===`low`?-.42:-.3,H.mode===`low`?-3.05:-2.72,ec.r,ec.a];function nc(e=!1){ec.on&&(ec.on=!1,I(`breath`),e&&(I(`chime`,0),hi(`calm`),I(`calmDone`)))}var rc=n(ho,`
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
  vec2 w = v*vec2(${pe.toFixed(2)}, ${me.toFixed(2)});
  for (int i = 0; i<uN; i++) {
    float d = length(w-uD[i].xy)/uD[i].z;
    n += uD[i].w*(1.-d*d)*exp(-d*d*1.2);
  }
  vec2 e = min(v, 1.-v);
  n *= smoothstep(0., .03, min(e.x, e.y))*.12+.88;
  o = vec4(n, c.x, 0, 1);
}
`),ic=()=>{let e=new Uint8Array(62e3);for(let t=0;t<100;t++)for(let n=0;n<155;n++)e[(t*155+n)*4]=o((M(de+(n+.5)/155*pe,fe+(t+.5)/100*me)*.5+.5)*255,0,255);return{w:155,h:100,d:e}},q=da({tex:[],fbo:[],shore:null,cur:0,mix:1,create(){this.tex=[0,1].map(()=>ga(640,412,W.RGBA16F,W.RGBA,W.HALF_FLOAT,null)),this.fbo=this.tex.map(_a);let e=ic();this.shore=ga(e.w,e.h,W.RGBA8,W.RGBA,W.UNSIGNED_BYTE,e.d),function(){for(let e of q.fbo)W.bindFramebuffer(W.FRAMEBUFFER,e),W.clearColor(0,0,0,1),W.clear(W.COLOR_BUFFER_BIT)}()},destroy(){for(let e of[...this.tex,this.shore])W.deleteTexture(e);for(let e of this.fbo)W.deleteFramebuffer(e);this.tex=[],this.fbo=[]}}),ac=new Float32Array(96);function oc(){W.useProgram(rc.p),W.bindVertexArray(ao.vao),W.disable(W.BLEND),W.disable(W.DEPTH_TEST),W.viewport(0,0,640,412);let e=Math.min(24,he.length);for(let t=0;t<e;t++)ac.set(he[t],t*4);he.splice(0,e),W.bindFramebuffer(W.FRAMEBUFFER,q.fbo[1-q.cur]),io(rc,`uH`,q.tex[q.cur],0),W.uniform4fv(rc.u.uD,ac),W.uniform1i(rc.u.uN,e),W.uniform1f(rc.u.uWet,A.wet),W.drawArrays(W.TRIANGLES,0,3),q.cur=1-q.cur}var sc={time:0,gust:0};function cc(e=A.time,t=U.gust){sc.time=e,sc.gust=t}var lc=new Float32Array(32),uc={orange:0,black:1,calico:2,grey:3,white:4,siam:5,tux:6,spot:7},dc={sharp:0,sleepy:1,round:2},fc={auto:0,gold:1,green:2,blue:3,copper:4};function pc(e){W.useProgram(e.p),e.u.uCP&&W.uniform3f(e.u.uCP,H.p[0],H.p[1],H.p[2]),e.u.uCV&&W.uniform4f(e.u.uCV,Math.sin(H.a),Math.cos(H.a),D,0);let t=H.mode===`under`;if(e.u.uFace&&W.uniform2f(e.u.uFace,dc[w.face],fc[w.eyec]),e.u.uCat){let t=.95*ra.kb*ta;W.uniform4f(e.u.uCat,na[0]+Math.cos(ea)*t,ea,na[2]+Math.sin(ea)*t,ra.a*(1-.25*ra.kb))}e.u.uWaveMix&&W.uniform1f(e.u.uWaveMix,q.mix),e.u.uPad&&W.uniform4fv(e.u.uPad,function(){for(let e=0;e<ct.length;e++){let[t,,n]=en(e),r=e*2.4+Math.sin((A.time*.35+e*2.1)*.6)*.07;_t.set([t,n,Math.cos(r),Math.sin(r)],e*4)}return _t}()),e.u.uUnder&&W.uniform1f(e.u.uUnder,+!!t),e.u.uBr&&W.uniform4fv(e.u.uBr,tc()),W.uniform4fv(e.u.uRect,V.rect),e.u.uT&&W.uniform1f(e.u.uT,sc.time),e.u.uWet&&W.uniform1f(e.u.uWet,A.wet),e.u.uMist&&W.uniform1f(e.u.uMist,t?0:A.mist),e.u.uSun&&W.uniform1f(e.u.uSun,1-.42*A.mist),e.u.uFlash&&W.uniform1f(e.u.uFlash,A.flash);let n=(t,n)=>e.u[t]&&W.uniform3f(e.u[t],n[0],n[1],n[2]);n(`uL`,B.L),n(`uSunC`,B.sun.map(e=>e*z.sunFade)),n(`uAmbC`,B.amb),n(`uSkyC`,B.sky),n(`uMistC`,B.mist),e.u.uLamp&&W.uniform4fv(e.u.uLamp,lc);let r=(t,n)=>e.u[t]&&W.uniform1f(e.u[t],n);r(`uLampK`,B.lampK),r(`uNight`,B.night),r(`uWind`,w.wind*(1+sc.gust*1.3)),r(`uRain`,w.rainAmt),r(`uExp`,w.bright),r(`uLow`,+!on.soft),r(`uMoss`,w.moss),r(`uDuck`,w.theme===`winter`?0:w.duck),r(`uRaft`,T()?w.carpet*U.raft:0),e.u.uDrift&&W.uniform2f(e.u.uDrift,U.x,U.z);let i=w.theme===`sakura`;r(`uSakT`,+!!i),r(`uSak`,T()?w.carpet:0),r(`uFall`,+(w.theme===`autumn`)),r(`uSnow`,+(w.theme===`winter`)),n(`uPetA`,i?[.9,.5,.6]:[.62,.055,.02]),n(`uPetB`,i?[.97,.82,.85]:[.88,.36,.05])}var J={idx:[],need:!0,solid:0},mc=(e,t)=>{let n=[Y.d,Y.n,J.idx,J.need];Y.d=e.m.d,Y.n=0,J.idx=e.i||[],J.need=!e.i,t(),e.m.n=Y.n;let r=!e.i;e.i=J.idx,[Y.d,Y.n,J.idx,J.need]=n,is(e.m),r&&rs(e.m,e.i)};function hc(e,t,n,r){let a=[],o=[];for(let s=0;s<=e;s++)for(let l=0;l<=t;l++){let u=s/e*Math.PI,d=l/t*i,f=[Math.cos(u),Math.sin(u)*Math.cos(d),Math.sin(u)*Math.sin(d)],p=e=>[n[0]+f[0]*e,n[1]+f[1]*e,n[2]+f[2]*e],m=2.2;for(;m>.05&&r(p(m))>0;)m-=.03;let h=m;m+=.03;for(let e=0;e<12;e++){let e=(h+m)/2;r(p(e))>0?m=e:h=e}let g=p(h),_=c([0,1,2].map(e=>{let t=[...g],n=[...g];return t[e]+=.004,n[e]-=.004,r(t)-r(n)}));a.push(...g),o.push(..._)}return{P:new Float32Array(a),N:new Float32Array(o),nu:e,nv:t,n:a.length/3}}function gc(e,t,n,r,i,a,o,s,c,l,u){let d=Y.d,f=Y.n,p=f*14;for(let f=0;f<e.n;f++){let m=f*3,h=e.P[m],g=e.P[m+1],_=e.P[m+2],v=e.N[m],y=e.N[m+1],b=e.N[m+2],ee=g*o;for(let e=0;e<3;e++)d[p+e]=t[e]+(n[e]*h+r[e]*ee+i[e]*_)*a,d[p+3+e]=n[e]*v+r[e]*y+i[e]*b;d[p+6]=h,d[p+7]=g,d[p+8]=_,d[p+9]=s,d[p+10]=10,d[p+11]=c,d[p+12]=l,d[p+13]=u,p+=14}if(Y.n+=e.n,J.need)for(let t=0;t<e.nu;t++)for(let n=0;n<e.nv;n++){let r=f+t*(e.nv+1)+n,i=r+e.nv+1;J.idx.push(r,i,r+1,r+1,i,i+1)}}var Y=ts(9e3);function _c(e,t,n){let r=Y.n;for(let r=0;r<=e;r++)for(let i=0;i<=t;i++)n(r/e,i/t);for(let n=0;n<e;n++)for(let e=0;e<t;e++){let i=r+n*(t+1)+e,a=i+t+1;J.need&&J.idx.push(i,a,i+1,i+1,a,a+1)}}var el={},tl=(e,t)=>el[e*100+t]||(el[e*100+t]=(()=>{let n=[];for(let r=0;r<=e;r++)for(let a=0;a<=t;a++){let o=r/e*Math.PI,s=a/t*i;n.push(Math.cos(o),Math.sin(o)*Math.cos(s),Math.sin(o)*Math.sin(s),r/e,a/t)}return new Float32Array(n)})());function X(e,t,n,r,i,a,o,s,c,l,u=8,d=12){let f=tl(u,d),p=Y.d,m=Y.n,h=(u+1)*(d+1),g=m*14,_=t[0],v=t[1],y=t[2],b=n[0],ee=n[1],x=n[2],S=r[0],C=r[1],te=r[2];for(let t=0;t<h;t++){let n=t*5,r=f[n],u=f[n+1],d=f[n+2],m=r*i,h=u*a,ne=d*o,re=r/i,w=u/a,T=d/o,ie=_*re+b*w+S*T,ae=v*re+ee*w+C*T,E=y*re+x*w+te*T,D=1/(Math.sqrt(ie*ie+ae*ae+E*E)||1);p[g]=e[0]+_*m+b*h+S*ne,p[g+1]=e[1]+v*m+ee*h+C*ne,p[g+2]=e[2]+y*m+x*h+te*ne,p[g+3]=ie*D,p[g+4]=ae*D,p[g+5]=E*D,p[g+6]=l===1?f[n+4]:f[n+3],p[g+7]=l===1?f[n+3]:f[n+4],p[g+8]=l,p[g+9]=u,p[g+10]=s,p[g+11]=c,p[g+12]=0,p[g+13]=0,g+=14}if(Y.n+=h,J.need)for(let e=0;e<u;e++)for(let t=0;t<d;t++){let n=m+e*(d+1)+t,r=n+d+1;J.idx.push(n,r,n+1,n+1,r,r+1)}}var nl=8,rl=Array.from({length:9},(e,t)=>Math.cos(t/nl*i)),il=Array.from({length:9},(e,t)=>Math.sin(t/nl*i));function al(e,t){let n=e.length-1,r=Y.n,i=(t,r)=>{let i=o(t,0,.9999)*n,a=i|0,s=i-a,c=e[Math.max(0,a-1)][r],l=e[a][r],u=e[a+1][r],d=e[Math.min(n,a+2)][r];return .5*(2*l+(u-c)*s+(2*c-5*l+4*u-d)*s*s+(3*l-c-3*u+d)*s*s*s)};for(let e=0;e<=16;e++){let r=e/16,a=Math.min(1,r+.03),c=Math.max(0,r-.03),l=i(r,0),u=i(r,1),d=i(r,2),f=i(a,0)-i(c,0),p=i(a,1)-i(c,1),m=i(a,2)-i(c,2),h=Math.hypot(f,p,m)||1;f/=h,p/=h,m/=h;let g=Math.hypot(m,f)||1,_=-m/g,v=f/g,y=p*v,b=m*_-f*v,ee=-p*_,x=o(r,0,.9999)*n,S=x|0,C=s(t[S],t[S+1],x-S)*(r>.985?.05:1);for(let e=0;e<=nl;e++){let t=rl[e],n=il[e],i=_*t+y*n,a=b*n,o=v*t+ee*n;G(Y,l+i*C,u+a*C,d+o*C,i,a,o,r,e/nl,2,0,4,0)}}if(J.need)for(let e=0;e<16;e++)for(let t=0;t<nl;t++){let n=r+e*9+t,i=n+nl+1;J.idx.push(n,i,n+1,n+1,i,i+1)}}var ol=e=>{let t;return()=>t??=e()};function sl(e=!1){if(W.uniform1f(_s.u.uShell,0),ra.a>.99){if(K(cl.m),e){let e=on.fur;W.enable(W.BLEND),W.blendFuncSeparate(W.SRC_ALPHA,W.ONE_MINUS_SRC_ALPHA,W.ONE,W.ONE_MINUS_SRC_ALPHA),W.depthMask(!1);for(let t=1;t<=e;t++)W.uniform1f(_s.u.uShell,t/e),K(cl.m);W.depthMask(!0),W.disable(W.BLEND),W.uniform1f(_s.u.uShell,0)}}else W.enable(W.BLEND),W.blendFuncSeparate(W.SRC_ALPHA,W.ONE_MINUS_SRC_ALPHA,W.ONE,W.ONE_MINUS_SRC_ALPHA),K(cl.m),W.disable(W.BLEND)}var cl={m:ts(8e3),i:null},ll=ol(()=>hc(46,36,[-.2,.48,0],e=>{let t=_(g(e,[-.72,.5,0],[.66,.52,.52]),g(e,[.3,.54,0],[.6,.5,.42]),.4);t=_(t,g(e,[.66,.78,0],[.32,.36,.3]),.25);for(let n of[1,-1])t=_(t,g(e,[-.7,.36,n*.36],[.5,.37,.25]),.14),t=_(t,g(e,[.48,.42,n*.27],[.3,.38,.19]),.14);return Math.max(t,.02-e[1])})),ul=ol(()=>hc(46,44,[0,-.02,0],e=>{let t=g(e,[-.04,.04,0],[.56,.47,.52]);t=_(t,g(e,[.36,-.02,0],[.26,.17,.13]),.2);for(let n of[1,-1])t=_(t,g(e,[.12,-.14,n*.27],[.32,.25,.27]),.18),t=_(t,g(e,[.52,-.15,n*.078],[.135,.095,.11]),.07);return _(t,g(e,[.46,-.255,0],[.12,.07,.1]),.07)})),dl=()=>void[ll(),ul()],fl=(e,t,n,r,i,a,o,s,c)=>e.push([...t,n,...r,i,...a,o,...s,c]);function pl(e,t,n,r,a,o,s,c=0,l=0){for(let u=0;u<a;u++){let f=s+u/a*i,p=s+(u+1)/a*i,m=(f+p)/2,h=e.n;for(let t=0;t<r.length;t++){let[i,s]=r[t],h=r[Math.max(0,t-1)],g=r[Math.min(r.length-1,t+1)],_=g[1]-h[1],v=g[0]-h[0],y=Math.hypot(_,v)||1;for(let h of[f,p]){let p=a>8?h:m,g=1+(l?l*(d(Math.cos(h)*2+n[0]*9+5,Math.sin(h)*2+s*9+5)-.5):0);G(e,n[0]+Math.cos(h)*i*g,n[1]+s,n[2]+Math.sin(h)*i*g,Math.cos(p)*_/y,-v/y,Math.sin(p)*_/y,t/(r.length-1),(h===f?u:u+1)/a,o,c,0,0)}}for(let e=0;e<r.length-1;e++){let n=h+e*2;t.push(n,n+2,n+1,n+1,n+2,n+3)}}}function ml(e,t){let n=[],r=[];for(let t of e)r.length&&(t[0]!==r[0][0]||t[1]!==r[0][1])&&(n.push(r),r=[]),r.push(t);r.length&&n.push(r);for(let e=n.length-1;e>0;e--){let r=t(0,e+1)|0;[n[e],n[r]]=[n[r],n[e]]}return n.flat()}var hl=null,gl=()=>hl??={toro:_l(),mushrooms:eu(),rock:tu()},_l=()=>ns(5e3,(e,t)=>{let[n,r]=pt;pl(e,t,[n,-.03,r],[[.235,0],[.23,.05],[.17,.085],[0,.095]],18,2,0,.2,.35);for(let a=0;a<3;a++){let o=a/3*i+.5;pl(e,t,[n+Math.cos(o)*.085,.055,r+Math.sin(o)*.085],[[.032,0],[.026,.05],[.03,.105]],8,2,o,.5)}pl(e,t,[n,.155,r],[[.03,0],[.125,.006],[.132,.03],[.088,.042],[.07,.046]],6,2,.26,.5),pl(e,t,[n,.199,r],[[.074,0],[.074,.15]],6,2,.26,.5);for(let a=0;a<6;a++){let o=.26+(a+.5)/6*i,s=Math.cos(o),c=Math.sin(o),l=.33299999999999996,u=e.n;[[-1,.215],[1,.215],[1,l],[-1,l]].forEach(([t,i],a)=>G(e,n+s*.0665-c*.027*t,i,r+c*.0665+s*.027*t,s,0,c,[.1,.9,.9,.1][a]*.5+.02,[.1,.1,.9,.9][a]*.3+.03,5,.5,0,0)),t.push(u,u+1,u+2,u,u+2,u+3)}pl(e,t,[n,.345,r],[[.06,0],[.15,-.01],[.156,.008],[.104,.044],[.056,.072],[.026,.084]],6,2,.26,.6),pl(e,t,[n,.42700000000000005,r],[[.026,0],[.034,.018],[.026,.04],[0,.058]],10,2,0,.6)}),eu=()=>ns(9e3,(e,t)=>{[[640,384,5],[1165,436,6],[118,692,6],[1705,652,5],[1915,1068,4],[860,374,4],[52,772,4]].forEach(([n,r,i],a)=>{let[s,c]=ce(n,r);for(let n=0;n<i;n++){let r=n*2.4+a,i=.018+.03*Math.sqrt(n),l=s+Math.cos(r)*i*1.5,d=c+Math.sin(r)*i,f=.05+.045*u(n,a+4),p=.02+.018*u(a,n+9),m=Math.max(0,li(l,d))+.012,h=u(n+3,a);pl(e,t,[l,m,d],[[.0065,0],[.005,f*.5],[.0045,f]],7,2.7,0,h);let g=e.n;pl(e,t,[l+.004*Math.cos(r),m+f-.004,d],[[.004,.002],[p*.92,0],[p,.006],[p*.86,.016],[p*.5,.026],[0,.03]],12,2.7,0,h);for(let t=g;t<e.n;t++)e.d[t*14+6]=1,e.d[t*14+7]=o((e.d[t*14+1]-m-f+.004)/.03,0,1)}})}),tu=()=>ns(900,(e,t)=>{pl(e,t,[P[0],-.22,P[1]],[[.24,0],[.225,.15],[.19,.245],[.115,.285],[0,.293]],20,2,0,.23,.42)});function nu(e){let t=((e=0,n=1)=>(t.state=t.state*16807%0x7fffffff,e+t.state/0x7fffffff*(n-e)));return t.state=e,t}var ru=null,iu=()=>ru??=function(){let e=nu(11),t=nu(77),n=[],r=[],a=[],l=[],u=[],g=[];ha.length=oo.length=0;let _=ns(6e4,(g,_)=>{function v(e,t,n){let r=g.n;for(let r=0;r<=e;r++)for(let i=0;i<=t;i++)n(r/e,i/t);for(let n=0;n<e;n++)for(let e=0;e<t;e++){let i=r+n*(t+1)+e,a=i+t+1;_.push(i,a,i+1,i+1,a,a+1)}}function y(e,t,n,r,i,a,o,s){let c=g.n;[e,t,n,r].forEach((e,t)=>G(g,...e,...i,s[t][0],s[t][1],a,o,0,0)),_.push(c,c+1,c+2,c,c+2,c+3)}let b=(e,t)=>li(e,t)+ci(e,t)*.8;v(170,120,(e,t)=>{let n=s(-5.2,5.2,e),r=s(-8.9,-1.2,t),i=b(n,r),a=b(n-.05,r)-b(n+.05,r),o=b(n,r-.05)-b(n,r+.05),c=Math.hypot(a,.1,o);G(g,n,i,r,a/c,.1/c,o/c,si(n,r),ci(n,r)>.02?.5:.85,0,0,0,0)}),y([-9,-.1,-8.8],[9,-.1,-8.8],[9,4,-8.8],[-9,4,-8.8],[0,0,1],4,0,[[0,0],[1,0],[1,1],[0,1]]);for(let t=0;t<11;t++){let n=t/11+.004,r=(t+1)/11-.004,i=e(),a=e(-.004,.004),o=(e,t,n)=>{let r=dt(e,t);return[r[0],r[1]+a+n,r[2]]},s=e(-.006,.012),c=o(n,-s,0),l=o(r,-s,0),u=o(r,1+s,0),d=o(n,1+s,0),f=e=>[e[0],e[1]-.028,e[2]],p=[[n*1.6,0],[r*1.6,0],[r*1.6,.55],[n*1.6,.55]];y(c,l,u,d,[e(-.02,.02),1,0],1,i,p),y(d,u,f(u),f(d),[0,.1,1],1,i,p),y(c,d,f(d),f(c),[-1,.1,0],1,i,p),y(l,u,f(u),f(l),[1,.1,0],1,i,p)}{let e=(e,t,n)=>{let r=dt(e,t);return[r[0],n,r[2]]},t=[[0,0],[1.6,0],[1.6,.1],[0,.1]];y(e(.008,.975,lt-.03),e(1,.975,lt-.03),e(1,.975,.004),e(.008,.975,.004),[0,.1,1],1,.35,t),y(e(.008,.02,lt-.03),e(.008,.975,lt-.03),e(.008,.975,.004),e(.008,.02,.004),[-1,.1,0],1,.2,t),y(e(0,.02,lt-.035),e(1,.02,lt-.035),e(1,.975,lt-.035),e(0,.975,lt-.035),[0,-1,0],1,.1,t)}let ee=(t,n,r,a,o,s)=>{let c=e(0,50),l=(e,i)=>{let l=Math.sin(e)*Math.cos(i),u=Math.cos(e),f=Math.sin(e)*Math.sin(i),p=.8+.34*d(l*1.6+c,u*1.6+f*1.3+c)+.09*d(l*4+c,f*4+u*3);return[t+l*a*p,n+u*o*p,r+f*s*p]};v(14,20,(e,a)=>{let o=e*Math.PI*.8+.001,s=a*i,u=l(o,s),d=l(o+.06,s),f=l(o,s+.06),p=[d[0]-u[0],d[1]-u[1],d[2]-u[2]],m=[f[0]-u[0],f[1]-u[1],f[2]-u[2]],h=[m[1]*p[2]-m[2]*p[1],m[2]*p[0]-m[0]*p[2],m[0]*p[1]-m[1]*p[0]],_=Math.hypot(...h)||1;h[0]*(u[0]-t)+h[1]*(u[1]-n)+h[2]*(u[2]-r)<0&&(_=-_),e<.01&&(h=[0,1,0],_=1),G(g,...u,h[0]/_,h[1]/_,h[2]/_,e,a,2,c/50,0,0)})},x=[[1995,590,.27,.19,.2],[1990,668,.24,.19,.17],[2040,735,.19,.14,.14],[1905,652,.13,.09,.1],[1010,205,.24,.2,.18],[172,470,.1,.07,.08]];for(let[e,t,n,r,i]of x){let[a,o]=ce(e,t);ee(a,.1,o,n,r,i)}for(let t=0;t<46;t++)ee(e(.9,5.4),.06+e(0,.42),-7.75-e(0,.45),e(.13,.25),e(.09,.17),e(.12,.2));let S=(e,t)=>li(e,t)+ci(e,t),C=p(74,118,58),te=p(52,94,56),ne=p(132,150,62),re=p(168,176,84),w=(e,t)=>x.some(([n,r,i,,a])=>{let[o,s]=ce(n,r);return((e-o)/(i*.95))**2+((t-s)/(a*1.1))**2<1&&t>s-.05}),T=0;for(;n.length<26e3&&T++<42e4;){let t=e(-5,5),r=e(-7.4,-1.35),a=-M(t,r),s=ci(t,r);if(a>.3&&n.length>9e3&&e()<.55||a<-.07||s<.03&&a>.1||ft(t,r)&&a<.02||w(t,r)&&e()<.93||a<0&&e()<.45)continue;let c=e()**1.6,l=f(.16,-.05,a),u=a<.02?e(.012,.2):S(t,r)-c*(a<.22?.26:.1)+e(-.01,.035);if(l>0&&(u=Math.max(.012,u-l*e(0,.12))),!k([t,u,r]))continue;let p=S(t-.06,r)-S(t+.06,r),g=S(t,r-.06)-S(t,r+.06),_=[p*4+e(-.75,.75),1,g*4+e(-.75,.75)+.25],v=e(0,i),y=[Math.cos(v)+p*3,e(-.7,.25)-l*.5,Math.sin(v)+g*3+.15],b=+(t<-1.75&&r>-4.1),ee=r<-6.6?.8:0,x=h(te,C,o(d(t*1.7+30,r*1.7)*1.4-.2+e(-.25,.25),0,1));x=h(x,ne,o(b*e(.4,1)+ee*e(.3,1)+(e()<.1?.6:0),0,1)),e()<.035&&(x=re),x=m(x,e(.75,1.25)),fl(n,[t,u,r],e(.034,.066)*(b?.95:1),y,e(.52,.7),_,o(1-c*(a<.22?.5:.75)-l*.25,.22,1),x,0)}for(let t=0,r=0;t<46&&r<4e3;r++){let r=e(-4.5,4.5),a=e(-6,-1.5),o=-M(r,a);if(o<.03||o>.85||ci(r,a)<.1||w(r,a)||ft(r,a))continue;let s=S(r,a)+.045;if(!k([r,s,a],0))continue;t++,oo.push([r,s,a]);let c=e(-.4,.4),l=e(.1,.7),u=h(p(196,104,206),p(222,150,232),e()),d=e(0,i),f=e(.024,.032);for(let e=0;e<5;e++){let t=d+e*i/5;fl(n,[r,s,a],f,[Math.cos(t),-Math.cos(t)*c-Math.sin(t)*l+.15,Math.sin(t)],.95,[c,1,l],1,m(u,1.1),2)}fl(n,[r,s+.004,a],.007,[1,0,0],1,[c,1,l],1,[.8,.7,.2],2)}for(let t=0;t<30;t++){let t=e(-4.6,.35),r=e(-7.7,-5.25),a=li(t,r)+.08,s=9+e()*4|0,c=e(0,i);for(let l=0;l<s;l++){let u=c+l/s*i+e(-.2,.2),d=e(.55,.95),f=e(.75,1.25),g=h(p(48,92,42),p(92,134,62),e()*.8),_=e=>{let n=d*e*(.55+.35*e);return[t+Math.cos(u)*n,a+d*f*(e*1.05-e*e*.78),r+Math.sin(u)*n]};for(let t=2;t<24;t++){let r=t/24,i=_(r),a=_(r+.02),s=[a[0]-i[0],a[1]-i[1],a[2]-i[2]],c=Math.hypot(...s),l=.15*Math.sin(Math.PI*Math.min(1,r*.9+.12))**.8*(1.05-r*.55);if(k(i))for(let t of[1,-1])fl(n,i,l,[-Math.sin(u)*t+s[0]/c*.45,-.12+s[1]/c*.3,Math.cos(u)*t+s[2]/c*.45],.21,[-s[0]/c*s[1]/c,1,-s[2]/c*s[1]/c],o(.35+r*.7,0,1),m(g,e(.85,1.15)),2.9)}}}let ie=(t,n,r,o)=>{let s=Math.max(0,li(t,n))+ci(t,n)*.55;for(let c=0;c<r;c++){let r=e(0,i),c=e(0,.035),l=h(p(70,112,40),p(158,172,78),e()*e());fl(a,[t+Math.cos(r)*c,s,n+Math.sin(r)*c],o*e(.6,1.15),[Math.cos(r)*e(.15,.62),1,Math.sin(r)*e(.15,.62)],e(.03,.045),[Math.cos(r),.35,Math.sin(r)],e(.55,1),l,3)}};for(let t=0,n=0;t<62&&n<5e3;n++){let n=e(-4,4),r=e(-6.9,-1.5),i=-M(n,r),a=si(n,r),o=i>-.02&&i<.07&&!ft(n,r);(o||a>.15&&a<.7)&&k([n,.1,r])&&(n<-1.6&&e()<.5&&o||(t++,o&&r<-3.9&&e()<.65)||ie(n,r,o?22:14,o?r<-3.6?e(.12,.2):e(.2,.34):e(.1,.2)))}for(let[e,t]of[[1925,1120],[1960,1010],[150,690],[1815,655],[30,800]])ie(...ce(e,t),34,.34);[[[-40,240],[120,205],[260,245],[390,300],[500,350],[585,395]],[[-40,130],[130,100],[290,70],[430,75],[560,100]],[[40,-40],[190,20],[340,30],[480,60]],[[-40,215],[40,240],[120,300],[185,335]],[[200,215],[290,170],[400,175],[520,190]],[[-40,30],[60,40],[150,60]],[[1760,-40],[1640,70],[1530,150],[1430,240],[1370,320],[1310,400]],[[1470,200],[1470,300],[1500,390],[1535,490]],[[1600,95],[1660,190],[1700,290],[1690,350]],[[1190,-40],[1225,40],[1240,130]],[[1500,-40],[1420,40],[1340,100],[1300,190],[1280,290]],[[1530,150],[1580,240],[1610,330]],[[1100,-40],[1115,30]],[[880,-40],[950,10],[1030,30]],[[700,-40],[735,30]]].forEach((n,a)=>{let d=2.15+e(0,.55),f=n.map(([e,t],n)=>le(e,t,d+Math.sin(n*1.3+a)*.09)),_=f.length-1,y=e=>{let t=o(e,0,.9999)*_,n=t|0,r=t-n;return f[n].map((e,t)=>s(e,f[n+1][t],r))},b=n.length>4?.0085:.0055;v(_*5,6,(e,t)=>{let n=y(e),r=y(Math.min(1,e+.02)),a=y(Math.max(0,e-.02)),o=[r[0]-a[0],r[1]-a[1],r[2]-a[2]],s=Math.hypot(...o),c=[-o[1]/s,o[0]/s,0],l=[0,-o[2]/s,o[1]/s],u=t*i,d=b*(1-.75*e),f=c.map((e,t)=>e*Math.cos(u)+l[t]*Math.sin(u));G(g,...n.map((e,t)=>e+f[t]*d),...f,e,t,3,0,0,0)});let ee=n.reduce((e,t,n,r)=>n?e+Math.hypot(t[0]-r[n-1][0],t[1]-r[n-1][1]):0,0)/9.5|0;for(let e=0;e<ee;e++){let n=y((e+t())/ee),r=[n[0]+t(-.05,.05),n[1]-t(-.02,.065),n[2]+t(-.05,.05)],a=3+t(0,3)|0;u.push([r,n]);for(let e=0;e<a;e++){let e=[r[0]+t(-.032,.032),r[1]+t(-.032,.032),r[2]+t(-.03,.03)],n=c([t(-.9,.9),t(-.45,.9),t(.15,1.1)]),a=c([n[1],-n[0],.001+t(-.2,.2)]),o=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],s=t(0,i),u=t(.021,.028),d=m(h(p(255,240,243),p(250,186,207),t()**1.5),t(.88,1.06)),f=t(.8,1);for(let t=0;t<5;t++){let r=s+t*i/5,c=Math.cos(r),p=Math.sin(r);fl(l,e,u,a.map((e,t)=>e*c+o[t]*p+n[t]*.3),.84,n,f,d,2)}fl(l,e.map((e,t)=>e+n[t]*.004),.0058,a,1,n,1,p(206,92,110),2)}t()<.22&&fl(l,r,t(.045,.07),[t(-1,1),-t(.2,1),t(-.4,.6)],.42,[t(-.5,.5),.4,1],.9,h(p(128,86,58),p(126,140,62),t()),0)}let x=a===13,S=[...n].reduce((e,t,n,r)=>n?e+Math.hypot(t[0]-r[n-1][0],t[1]-r[n-1][1]):0,0),C=Math.max(3,S/(x?26:33)|0);for(let t=0;t<C;t++){let n=y((t+.6)/C),i=t%2?1:-1,o=e(),s=[i*e(.15,.95),-e(.35,1.1),e(-.45,.45)],c=[e(-.75,.75),e(.1,1),e(.25,1.1)],l=h(p(150,172,46),p(196,206,84),o);o<.22&&(l=p(118,146,92)),e()<.13&&(l=p(196,150,44)),(x||e()<.07)&&(l=h(p(150,98,44),p(182,128,66),e()));let u=e(.125,.185)*(x?1.15:1)*(a<6?.88:1.02);fl(r,[n[0],n[1]-.004,n[2]],u,s,e(.72,.9),c,e(.75,1),m(l,e(.8,1.1)),1),ha.push([n[0]+s[0]*u*.5,n[1]-u*.6,n[2]])}})}),v=[];for(let e of n){let t=Math.hypot(e[0]-pt[0],e[2]-pt[1]+.02)<.215&&e[1]<.42||Math.abs(e[0]-pt[0])<.2&&e[2]>pt[1]-.06,n=Math.abs(e[0]-mt[0]+.02)<.1&&e[2]>mt[1]-.26||Math.abs(e[0]-mt[0]+.24)<.14&&e[2]>mt[1]-.07;(e[15]!==2&&e[2]>-5&&(t||n)?g:v).push(e)}n.length=0;for(let e of v)n.push(e);for(let t=n.length-1;t>0;t--){let r=e()*(t+1)|0;[n[t],n[r]]=[n[r],n[t]]}return{mesh:_,shrubs:cs(4,2,n.length,n),decorShrubs:cs(4,2,g.length,g),grass:cs(6,2,a.length,a),twigs:{broadLeaves:r,blossoms:l,clusters:u,rngState:t.state}}}(),au=e=>({g:{d:new Float32Array(e*14),n:0},idx:[]});function ou(e){let t=nu(e.rngState),n=au(14e3),r=au(4e3),a=au(3e3),l=[...e.blossoms],u=[],f=[],g=(e,t,n,r,a,l,u=5,d=9,f=0)=>{let p=n.length-1,m=e.n,h=p*u,g=e=>{let t=o(e,0,.9999)*p,r=t|0,i=t-r,a=e=>n[o(e,0,p)];return[0,1,2].map(e=>{let t=a(r-1)[e],n=a(r)[e],o=a(r+1)[e],s=a(r+2)[e];return .5*(2*n+(o-t)*i+(2*t-5*n+4*o-s)*i*i+(3*n-t-3*o+s)*i*i*i)})};for(let t=0;t<=h;t++){let n=t/h,o=g(n),u=g(Math.max(0,n-.01)),p=c(g(Math.min(1,n+.01)).map((e,t)=>e-u[t])),m=c(Math.abs(p[1])>.9?[1,0,0]:[-p[2],0,p[0]]),_=[p[1]*m[2]-p[2]*m[1],p[2]*m[0]-p[0]*m[2],p[0]*m[1]-p[1]*m[0]],v=s(r,a,n);for(let t=0;t<=d;t++){let a=t/d*i,s=m.map((e,t)=>e*Math.cos(a)+_[t]*Math.sin(a)),c=v*(1+(r>.04?.16*Math.sin(a*3+n*7)+.1*Math.sin(a*5-n*13):0));G(e,...o.map((e,t)=>e+s[t]*c),...s,n,t/d,l,f,0,0)}}for(let e=0;e<h;e++)for(let n=0;n<d;n++){let r=m+e*(d+1)+n,i=r+d+1;t.push(r,i,r+1,r+1,i,i+1)}return g},_=(e,n,r,a,o=5)=>{let s=c([t(-.9,.9),t(-.3,1),t(.1,1.1)]),u=c([s[1],-s[0],.001+t(-.2,.2)]),d=[s[1]*u[2]-s[2]*u[1],s[2]*u[0]-s[0]*u[2],s[0]*u[1]-s[1]*u[0]],f=t(0,i);for(let t=0;t<o;t++){let c=f+t*i/o,p=Math.cos(c),m=Math.sin(c);fl(l,e,n,u.map((e,t)=>e*p+d[t]*m+s[t]*.3),o<5?1.15:.84,s,a,r,2)}},v=[p(255,240,243),p(251,196,214),p(244,150,182)],y=(e,n)=>m(h(v[e],v[n],t()),t(.9,1.06));for(let[e,t,r,a]of[[1120,232,-.22,1],[1905,372,.14,1.1],[250,205,.2,.95]]){let[o,s]=ce(e,t);g(n.g,n.idx,[[o,-.05,s],[o+r*.25,.35,s+.02],[o+r*.55,.8,s-.03],[o+r*1.3,1.25,s+.04],[o+r*1.9,1.9,s]],.125*a,.075*a,3,7,12,1);for(let e=0;e<4;e++){let t=e/4*i+.6;g(n.g,n.idx,[[o,.1,s],[o+Math.cos(t)*.13,.055,s+Math.sin(t)*.11],[o+Math.cos(t)*.27,0,s+Math.sin(t)*.23]],.06*a,.015,3,4,7,1)}}for(let e of[[[.05,1.05,-5.2],[-.7,1.02,-4.95],[-1.5,.93,-4.8],[-2.3,.72,-4.7]],[[.1,1.15,-5.3],[-.5,.92,-5.6],[-1.3,.78,-5.8],[-2.1,.62,-5.9]],[[.1,1.1,-5.2],[.8,1.05,-5],[1.5,.92,-4.95],[2.1,.74,-4.95]],[[2.9,1.05,-4.7],[2.4,.98,-4.5],[1.9,.9,-4.3],[1.5,.8,-4.2]],[[.2,1,-5.4],[1,.8,-5.9],[1.9,.66,-6.2],[2.8,.5,-6.3]],[[-3.2,1.1,-5.2],[-2.7,.95,-5],[-2,.86,-4.9],[-1.4,.8,-5.1]]]){let r=g(n.g,n.idx,e,.028,.006,3,5,6);for(let e=0;e<34;e++){let n=(e+t())/34,i=r(n),a=s(.1,.19,Math.sin(n*3.1)),o=9+t(0,5)|0;f.push([i,a]);for(let e=0;e<o;e++){let e=[i[0]+t(-1,1)*a*1.15,i[1]+t(-.95,.55)*a,i[2]+t(-1,1)*a*.8];k(e,40)&&_(e,t(.034,.046),y(0,+(t()<.6)),t(.62,1),3)}}}for(let[e,n,i]of[[40,300,2.6],[165,215,3.1],[300,330,2.8],[415,190,3.3],[530,255,2.7],[640,150,3.4],[770,115,3],[930,170,3.5],[1035,120,2.9],[1165,210,3.3],[1265,300,2.7],[1385,215,3.2],[1500,345,2.6],[1610,240,3.2],[1730,330,2.8],[1850,230,3.3],[1965,300,2.7]]){let a=[0,.35,.7,1].map(r=>le(e+Math.sin(e)*26*r*r+t(-7,7),-60+(n+60)*r,i-.05*r)),o=g(r.g,r.idx,a,.0055,.0016,3,5,5),s=n/8|0;for(let e=0;e<s;e++){let n=.12+(e+t())/s*.9,r=o(Math.min(1,n)),i=n>.92?3:t()<.6?2:1;for(let e=0;e<i;e++)_([r[0]+t(-.022,.022),r[1]+t(-.02,.02),r[2]+t(-.022,.022)],t(.019,.026),y(1,2),t(.85,1))}}let b=(e,t)=>li(e,t)+ci(e,t);for(let e=0,n=0;e<3600&&n<6e4;n++){let n=t(-4.8,4.8),r=t(-7.2,-1.4);if(-M(n,r)<.02||ci(n,r)<.06||ft(n,r)||d(n*2+9,r*2)+t(-.25,.25)<.42)continue;let a=b(n,r)+t(.012,.045);if(!k([n,a,r],20))continue;e++;let o=t(0,i);fl(u,[n,a,r],t(.024,.034),[Math.cos(o),t(-.35,.35),Math.sin(o)],.9,[t(-.5,.5),1,t(-.3,.6)],1,m(h(v[1],v[2],t()*.7),.95),2)}for(let e=0,n=0;e<150&&n<9e3;n++){let n=t(-4.6,4.6),r=t(-6.1,-1.5),a=-M(n,r);if(a<.03||a>.8||ci(n,r)<.1||ft(n,r)||d(n*1.4+3,r*1.4+5)<.45)continue;let o=b(n,r)+.045;if(!k([n,o,r],0))continue;e++;let s=m(h(p(238,92,146),p(250,150,186),t()),1.05),c=t(-.4,.4),l=t(.1,.7),f=t(0,i),g=t(.026,.036);for(let e=0;e<5;e++){let t=f+e*i/5;fl(u,[n,o,r],g,[Math.cos(t),-Math.cos(t)*c-Math.sin(t)*l+.15,Math.sin(t)],.95,[c,1,l],1,s,2)}}{let e=dt(.835,.42),t=c([-.16,1,.1]),n=c([t[1],-t[0],0]),r=[t[1]*n[2]-t[2]*n[1],t[2]*n[0]-t[0]*n[2],t[0]*n[1]-t[1]*n[0]],o=(i,a,o)=>[0,1,2].map(s=>e[s]+t[s]*a+(n[s]*Math.cos(o)+r[s]*Math.sin(o))*i),s=a.g.n;for(let e=0;e<=10;e++)for(let s=0;s<=56;s++){let c=e/10,l=s/56*i,u=1-.018*c*(1-Math.cos(s*Math.PI))/2,d=o(.33*c*u,.66-.135*c**1.35,l),f=[0,1,2].map(e=>t[e]+(n[e]*Math.cos(l)+r[e]*Math.sin(l))*(.25+.35*c));G(a.g,...d,...f,c,s/56,3.3,0,0,0)}for(let e=0;e<10;e++)for(let t=0;t<56;t++){let n=s+e*57+t,r=n+56+1;a.idx.push(n,r,n+1,n+1,r,r+1)}g(a.g,a.idx,[o(0,0,0),o(0,.33,0),o(0,.7050000000000001,0)],.0095,.0095,3,4,8)}return{trunks:n,streamers:r,wagasa:a,blossoms:ml(l,t),petals:u,farBoughs:f,rngState:t.state}}var su=e=>ns(0,(t,n)=>{t.d=e.g.d,t.n=e.g.n,n.push(...e.idx)}),cu=(e,t,n,r,i,a,o,s=7)=>{n=c(n);let l=[n[1]*r[2]-n[2]*r[1],n[2]*r[0]-n[0]*r[2],n[0]*r[1]-n[1]*r[0]];l=c(l);let u=[n[1]*l[2]-n[2]*l[1],n[2]*l[0]-n[0]*l[2],n[0]*l[1]-n[1]*l[0]].map(e=>-e),d=[[0,1,.36],[.6,.92,.34],[-.6,.92,.34],[1.24,.7,.33],[-1.24,.7,.33],[2,.42,.34],[-2,.42,.34]];for(let r=0;r<s;r++){let[s,c,f]=d[r],p=Math.cos(s),m=Math.sin(s);fl(e,t,i*c,n.map((e,t)=>e*p+l[t]*m),f,u,o,a,.3)}};function lu(e,t){let n=nu(t.rngState),{clusters:r}=e,{farBoughs:a}=t,o=[],s=[],l=[],u={g:{d:new Float32Array(364e3),n:0},idx:[]},f=(e,t,r,i,a,o)=>{for(let s=0;s<a;s++){let a=c([r[0]+n(-.9,.9),r[1]+n(-.25,.9),r[2]+n(-.9,.9)]);fl(e,t,i*n(.75,1.1),a,.05,[n(-.6,.6),1,n(.1,.9)],o,m(h(p(36,78,48),p(74,116,66),n()),n(.8,1.1)),2.7)}},g=e=>{let t=d(e[0]*2.2+20,e[1]*3+e[2]*2)+n(-.22,.22);return m(t<.3?ui[3]:t<.52?ui[0]:t<.72?ui[1]:t<.88?ui[2]:ui[4],n(.85,1.12))},_=(e,t,n,r)=>{let a=u.g.n;for(let a=0;a<=5;a++)for(let o=0;o<=7;o++){let s=a/5*Math.PI*.62,c=o/7*i,l=Math.sin(s)*Math.cos(c),f=Math.cos(s),p=Math.sin(s)*Math.sin(c),m=1+.22*(d(l*2+e[0]*30,p*2+e[2]*30)-.5);G(u.g,e[0]+l*t*m,e[1]+(f-.35)*n*m,e[2]+p*r*m,l/t*n,f,p/r*n,0,0,2.9,0,0,0)}for(let e=0;e<5;e++)for(let t=0;t<7;t++){let n=a+e*8+t,r=n+7+1;u.idx.push(n,r,n+1,n+1,r,r+1)}};r.forEach(([e,t],r)=>{let i=n()<.55?2:1;for(let t=0;t<i;t++){let t=[e[0]+n(-.05,.05),e[1]+n(-.05,.04),e[2]+n(-.05,.05)];cu(o,t,[n(-.8,.8),-n(.2,1),n(-.4,.5)],c([n(-.7,.7),n(-.1,.9),n(.3,1.1)]),n(.052,.078),g(t),n(.75,1),7)}if(r%5<4){let e=[n(-.7,.7),n(-.1,.7),n(-.1,.8)],i=[t[0]+n(-.03,.03),t[1]+n(-.03,.03),t[2]+n(-.03,.03)];f(s,i,e,n(.085,.125),24,n(.75,1)),r%11==0&&_([i[0]+e[0]*.03,i[1]+.034,i[2]+e[2]*.03],n(.022,.036),n(.02,.03),n(.02,.032))}}),a.forEach(([e,t],r)=>{for(let r=0;r<6;r++){let r=[e[0]+n(-1,1)*t*1.15,e[1]+n(-.95,.55)*t,e[2]+n(-1,1)*t*.8];k(r,40)&&cu(o,r,[n(-.8,.8),-n(.1,1),n(-.4,.5)],c([n(-.7,.7),n(.1,1),n(.3,1.1)]),n(.062,.09),g(r),n(.6,1),5)}for(let i=0;i<4;i++){let a=[e[0]+n(-1,1)*t,e[1]+n(-.6,.4)*t,e[2]+n(-1,1)*t*.7];k(a,40)&&(f(s,a,[n(-.7,.7),n(.1,.7),n(-.3,.6)],n(.12,.17),18,n(.7,1)),i<1&&r%2&&_([a[0],a[1]+.05,a[2]],n(.035,.06),n(.028,.04),n(.03,.05)))}});let v=(e,t)=>li(e,t)+ci(e,t);for(let e=0,t=0;e<430&&t<2e4;t++){let t=n(-4.8,4.8),r=n(-7.2,-1.4);if(-M(t,r)<.02||ci(t,r)<.06||ft(t,r)||d(t*2+9,r*2)+n(-.25,.25)<.45)continue;let a=v(t,r)+n(.02,.05);if(!k([t,a,r],20))continue;e++;let o=n(0,i);cu(l,[t,a,r],[Math.cos(o),n(-.3,.3),Math.sin(o)],c([n(-.5,.5),1,n(-.2,.6)]),n(.04,.058),g([t,a,r]),1,5)}return{maples:ml(o,n),mapleLitter:l,pine:ml(s,n),snow:u}}var uu={garden:function(){let{broadLeaves:e}=iu().twigs,t=cs(12,8,e.length,e);return{meshes:()=>[],broadLeaves:t,dispose:()=>fa(t)}},sakura:function(){let e=ou(iu().twigs),t=su(e.trunks),n=su(e.wagasa),r=su(e.streamers),i=cs(3,2,e.blossoms.length,e.blossoms),a=cs(2,2,e.petals.length,e.petals);return{meshes:()=>w.wagasa?[t,n,r]:[t,r],canopy:i,litter:a,dispose:()=>[t,n,r,i,a].forEach(fa)}},autumn:function(){let{twigs:e}=iu(),t=ou(e),n=lu(e,t),r=su(t.trunks),i=su(t.wagasa),a=cs(3,2,n.maples.length,n.maples),o=cs(2,2,n.mapleLitter.length,n.mapleLitter);return{meshes:()=>w.wagasa?[r,i]:[r],canopy:a,litter:o,dispose:()=>[r,i,a,o].forEach(fa)}},winter:function(){let{twigs:e}=iu(),t=ou(e),n=lu(e,t),r=su(t.trunks),i=su(t.wagasa),a=su(n.snow),o=cs(3,1,n.pine.length,n.pine);return{meshes:()=>w.wagasa?[r,i,a]:[r,a],canopy:o,dispose:()=>[r,i,a,o].forEach(fa)}}},du=new Map;function fu(){let e=w.theme,t=du.get(e);if(t&&[...du.keys()].at(-1)===e)return t;for(t??=uu[e](),du.delete(e),du.set(e,t);du.size>2;){let[e,t]=du.entries().next().value;t.dispose(),du.delete(e)}return t}var pu={st:`bask`,t:a(60,130),e:1,te:1,p:[P[0],.078,P[1]],yaw:.6,pit:.05,ph:0,k:0,goal:null,look:0,h:0,splashed:!1,from:[0,0,0]};function mu(){let e=pu;if(e.st!==`bask`&&e.st!==`hide`)return;e.te=1;let t=e.yaw;for(let e=0;e<30;e++){let e=a(0,i);if(M(P[0]+Math.cos(e)*.5,P[1]+Math.sin(e)*.5)>.3){t=e;break}}Object.assign(e,{st:`slide`,k:0,yaw:t})}var hu=()=>pu.p[1]<-.02,gu=n(ho,`
in vec2 v;
out vec4 o;
uniform sampler2D uOld, uNew;
uniform highp sampler2D uOldDepth, uNewDepth;
uniform float uMix;
void main() {
  o = mix(texture(uOld, v), texture(uNew, v), uMix);
  gl_FragDepth = uMix<.5?texture(uOldDepth, v).r:texture(uNewDepth, v).r;
}
`),_u=(e,t,n)=>{let r=W.createTexture(),i=n?W.NEAREST:W.LINEAR;return W.bindTexture(W.TEXTURE_2D,r),n?W.texStorage2D(W.TEXTURE_2D,1,W.DEPTH_COMPONENT24,e,t):W.texStorage2D(W.TEXTURE_2D,1,W.RGBA8,e,t),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_MIN_FILTER,i),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_MAG_FILTER,i),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_WRAP_S,W.CLAMP_TO_EDGE),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_WRAP_T,W.CLAMP_TO_EDGE),r};function ed(e,t,n,r){let i=eo(t,n,r),a=()=>{let e=_u(t,n,!1),r=_u(t,n,!0),i=W.createFramebuffer();return W.bindFramebuffer(W.FRAMEBUFFER,i),W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,e,0),W.framebufferTexture2D(W.FRAMEBUFFER,W.DEPTH_ATTACHMENT,W.TEXTURE_2D,r,0),{fbo:i,color:e,depth:r}},o=[a(),a()];return{pass:e,w:t,h:n,work:i.f,versions:o,newest:0,age:1,span:1,free(){i.free();for(let e of o)W.deleteFramebuffer(e.fbo),W.deleteTexture(e.color),W.deleteTexture(e.depth)}}}var td={smooth:[3,1],saver:[5,2]},nd=0,rd=[],id=0,ad=0;function od(){nd=0,rd=[]}function sd(e,t){W.bindFramebuffer(W.FRAMEBUFFER,e.work),W.viewport(0,0,e.w,e.h),W.depthMask(!0),t&&(W.clearColor(0,0,0,0),W.clear(W.COLOR_BUFFER_BIT|W.DEPTH_BUFFER_BIT))}function cd(e,t){e.newest=+!e.newest,e.age=0,e.span=t,W.bindFramebuffer(W.READ_FRAMEBUFFER,e.work),W.bindFramebuffer(W.DRAW_FRAMEBUFFER,e.versions[e.newest].fbo),W.blitFramebuffer(0,0,e.w,e.h,0,0,e.w,e.h,W.COLOR_BUFFER_BIT|W.DEPTH_BUFFER_BIT,W.NEAREST)}var ld=n(`
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec4 aU;
layout(location = 3) in vec4 aI;
uniform int uMode;
out vec3 vP, vN;
out vec4 vU;
`+so+`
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
`+lo+go+mo+uo+po+`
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
`),ud={t:3,ph:0,a:.36,v:0},dd=ts(1400);function fd(e,t,n,r,a,o,l=9,u=!0){let d=dd,f=d.n,p=t.length-1;for(let e=0;e<=p;e++){let u=t[Math.max(0,e-1)],f=t[Math.min(p,e+1)],m=c([f[0]-u[0],f[1]-u[1]+1e-5,f[2]-u[2]]),h=c(Math.abs(m[1])>.95?[1,0,0]:[-m[2],0,m[0]]),g=[m[1]*h[2]-m[2]*h[1],m[2]*h[0]-m[0]*h[2],m[0]*h[1]-m[1]*h[0]],_=s(n,r,e/p);for(let n=0;n<=l;n++){let r=n/l*i,s=h.map((e,t)=>e*Math.cos(r)+g[t]*Math.sin(r));G(d,...t[e].map((e,t)=>e+s[t]*_),...s,e/p,n/l,a,o,0,0)}}if(e)for(let t=0;t<p;t++)for(let n=0;n<l;n++){let r=f+t*(l+1)+n,i=r+l+1;e.push(r,i,r+1,r+1,i,i+1)}if(u)for(let n of[0,p]){let r=t[n],i=t[n?p-1:1],o=c([r[0]-i[0],r[1]-i[1],r[2]-i[2]]),s=d.n;G(d,...r,...o,.5,a>3.5?0:2,a,1,0,0);for(let e=0;e<=l;e++){let t=(f+n*(l+1)+e)*14;G(d,d.d[t],d.d[t+1],d.d[t+2],...o,.5,a>3.5?0:2,a,1,0,0)}if(e)for(let t=0;t<l;t++)e.push(s,s+1+t,s+2+t)}}var pd=null;function md(){let e=dd,[t,n]=mt,r=pd?null:[];e.n=0;let i=Math.cos(ud.a),a=Math.sin(ud.a),o=e=>[t,.215+a*e,n+i*e];fd(r,[[t-.052,-.05,n],[t-.052,.12,n],[t-.052,.262,n]],.013,.012,3.1,2,8),fd(r,[[t+.052,-.05,n],[t+.052,.12,n],[t+.052,.262,n]],.013,.012,3.1,2,8),fd(r,[[t-.066,.215,n],[t+.066,.215,n]],.0065,.0065,3.1,1,6),fd(r,[o(-.2),o(-.07),o(.06),o(.21)],.03,.028,3.1,3,12);let c=[t+.004,.4,n+.15];fd(r,[[t-.4,.5,n-.1],[t-.2,.455,n+.025],c],.018,.016,3.1,3,9),fd(r,[[t-.3,-.03,n-.045],[t-.3,.25,n-.045],[t-.3,.53,n-.045]],.015,.014,3.1,3,8);let l=o(.185),u=ud.ph===0||ud.ph===3&&ud.a>.1?l[1]+.01:0,d=.0042+8e-4*Math.sin(A.time*23),f=c[0]-.001,p=c[2]+.012;fd(r,[[f,c[1]-.004,p-.008],[f,s(c[1],u,.35),p+.004],[f,s(c[1],u,.7),p+.01],[f,u,p+.012]],d,d*.8,3.7,1,6,!1);let m=ud.ph===2?Math.min(1,ud.t*2.4):+(ud.ph===1&&ud.a<-.25),h=o(.212);fd(r,[h,[t,h[1]*.72,h[2]+.022],[t,h[1]*.34,h[2]+.036],[t,-.01,h[2]+.042]],.017*m+1e-5,.01*m+1e-5,3.7,1,7,!1),is(e),r&&(pd=r,rs(e,r))}var hd=2048;function gd(e,t){let n=W.createTexture();return W.bindTexture(W.TEXTURE_2D,n),W.texImage2D(W.TEXTURE_2D,0,W.DEPTH_COMPONENT24,e,e,0,W.DEPTH_COMPONENT,W.UNSIGNED_INT,null),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_MIN_FILTER,t),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_MAG_FILTER,t),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_WRAP_S,W.CLAMP_TO_EDGE),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_WRAP_T,W.CLAMP_TO_EDGE),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_COMPARE_MODE,W.COMPARE_REF_TO_TEXTURE),W.texParameteri(W.TEXTURE_2D,W.TEXTURE_COMPARE_FUNC,W.LEQUAL),n}var _d=da({matrix:new Float32Array(16),tex:null,dummy:null,fbo:null,dirty:!0,create(){this.tex=gd(hd,W.LINEAR),this.dummy=gd(1,W.NEAREST),this.fbo=W.createFramebuffer(),W.bindFramebuffer(W.FRAMEBUFFER,this.fbo),W.framebufferTexture2D(W.FRAMEBUFFER,W.DEPTH_ATTACHMENT,W.TEXTURE_2D,this.tex,0),W.drawBuffers([W.NONE]),this.dirty=!0},destroy(){W.deleteTexture(this.tex),W.deleteTexture(this.dummy),W.deleteFramebuffer(this.fbo)}}),ef=cs(3,2,420),tf=cs(12,8,48),nf=[[0,1],[.6,.92],[-.6,.92],[1.26,.68],[-1.26,.68]];function rf(e){{let t=1-e.flat,n=Math.sin(e.ph)*.75*t,r=Math.cos(e.yaw),i=Math.sin(e.yaw),a=e.tum?e.roll:Math.cos(e.ph*.7)*.5,o=Math.cos(a*t),s=Math.sin(a*t),c=[r,n,i],l=[-n*r,1,-n*i],u=[-i,0,r],d=l.map((t,n)=>t*o+u[n]*s+(e.st===1&&n!==1?.03*Math.sin(A.time*1.6+e.ph+n):0)),f=e.sz*Math.min(1,e.life/2.5),p=e.st===1?.003*Math.sin(A.time*1.7+e.ph)+.004:0;return[e.x-r*f*.5,e.y+p+(e.st?f*.03:0),e.z-i*f*.5,f,...c,e.w,...d,1,...e.c,e.pet?2:4]}}var af=[{id:`cream`,paper:`#f6e3b8`,ink:`#3a2413`},{id:`pink`,paper:`#f6bccb`,ink:`#54162a`},{id:`red`,paper:`#d8462f`,ink:`#fff0d2`},{id:`sky`,paper:`#b9dbea`,ink:`#15364a`}],of=[],sf=n(`
layout(location = 0) in vec4 aP;
layout(location = 1) in vec4 aC;
out vec4 vC;
uniform int uMode;
uniform float uPx;
`+so+`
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
`),cf=ts(1e3),lf=[],uf=!0,df=da({d:new Float32Array(5600),n:0,vao:null,vb:null,create(){this.vao=W.createVertexArray(),this.vb=W.createBuffer(),W.bindVertexArray(this.vao),W.bindBuffer(W.ARRAY_BUFFER,this.vb),W.bufferData(W.ARRAY_BUFFER,this.d.byteLength,W.DYNAMIC_DRAW);for(let e of[0,1])W.enableVertexAttribArray(e),W.vertexAttribPointer(e,4,W.FLOAT,!1,32,e*16);W.bindVertexArray(null)},destroy(){W.deleteVertexArray(this.vao),W.deleteBuffer(this.vb)}}),ff=da({ctx:null,tex:null,create(){this.ctx??=function(){let e=document.createElement(`canvas`);e.width=768,e.height=512;let t=e.getContext(`2d`);return t.fillStyle=`#f3dfb4`,t.fillRect(0,0,768,512),t}(),this.tex=ga(1,1,W.RGBA8,W.RGBA,W.UNSIGNED_BYTE,null),pf()},destroy(){W.deleteTexture(this.tex)}});function pf(){W.activeTexture(W.TEXTURE0),W.bindTexture(W.TEXTURE_2D,ff.tex),W.pixelStorei(W.UNPACK_COLORSPACE_CONVERSION_WEBGL,W.NONE),W.texImage2D(W.TEXTURE_2D,0,W.RGBA8,W.RGBA,W.UNSIGNED_BYTE,ff.ctx.canvas)}function mf(e,t,n){let r=t%3*256,i=(t/3|0)*256,{paper:a,ink:o}=af[n],s=ff.ctx,c;s.fillStyle=a,s.fillRect(r,i,256,256),s.strokeStyle=o,s.globalAlpha=.55,s.lineWidth=9,s.strokeRect(r+6,i+6,244,244),s.globalAlpha=1,s.fillStyle=o,s.textAlign=`center`,s.textBaseline=`middle`;try{c=[...new Intl.Segmenter(`th`,{granularity:`word`}).segment(e)].map(e=>e.segment)}catch{c=e.split(/(\s+)/)}let l=[],u=62;for(;u>=26;u-=4){s.font=`600 ${u}px "Noto Sans Thai","Leelawadee UI",system-ui,sans-serif`,l=[``];for(let e of c)s.measureText(l[l.length-1]+e).width>214&&l[l.length-1]?l.push(e.trimStart()):l[l.length-1]+=e;if(l.length*u*1.3<196&&l.every(e=>s.measureText(e).width<218))break}l.forEach((e,t)=>s.fillText(e,r+128,i+140+(t-(l.length-1)/2)*u*1.3,222)),ca()&&pf()}function hf(e,t,n,r,i,a,o=-1){let s=cf,c=Math.cos(a),l=Math.sin(a),u=(r,i,a)=>[e+r*c-a*l,t+i,n+r*l+a*c],d=(e,t,n,r)=>{let i=s.n;e.forEach((e,i)=>G(s,...e,...t,...r[i],n===5&&o>=0?5.5:n,n===5&&o>=0?o:.3,0,0)),uf&&lf.push(i,i+1,i+2,i,i+2,i+3)},f=[[0,0],[1,0],[1,1],[0,1]],p=r/2;for(let[e,t]of[[1,0],[0,1],[-1,0],[0,-1]]){let n=o>=0?1.1:1.32,r=[e*c-t*l,0,e*l+t*c],a=(n,r)=>u(e*p-t*p*n,r,t*p+e*p*n);d([a(-1,.012),a(1,.012),a(1,i),a(-1,i)],r,5,f);let s=p*n,m=(n,r,i)=>u(e*i-t*i*n,r,t*i+e*i*n);d([m(-1,i,s),m(1,i,s),m(1,i*1.32,p*.18),m(-1,i*1.32,p*.18)],[r[0]*.6,.8,r[2]*.6],1,[[0,0],[.1,0],[.1,.1],[0,.1]]),d([m(-1,0,s*.95),m(1,0,s*.95),m(1,.014,s*.95),m(-1,.014,s*.95)],r,1,[[0,0],[.1,0],[.1,.02],[0,.02]])}d([u(-p*.18,i*1.32,-p*.18),u(p*.18,i*1.32,-p*.18),u(p*.18,i*1.32,p*.18),u(-p*.18,i*1.32,p*.18)],[0,1,0],1,[[0,0],[.1,0],[.1,.1],[0,.1]]),d([u(-p*1.3,.013,-p*1.3),u(p*1.3,.013,-p*1.3),u(p*1.3,.013,p*1.3),u(-p*1.3,.013,p*1.3)],[0,1,0],1,[[0,0],[.1,0],[.1,.1],[0,.1]])}function gf(){cf.n=0,(uf=hs(`lamp`,w.lamps+`|`+(B.lampK>.2567)+`|`+of.length))&&(lf=[]),lc.fill(0),df.n=0;let e=(e,t,n,r,i,a,o,s)=>{df.d.set([e,t,n,r,i,a,o,s],df.n++*8)};if(w.lamps){let t=0,n=(n,r,i,a,o,s)=>{hf(n,r,i,a,o,s);let c=.9+.07*Math.sin(A.time*7.3+t*3)+.05*Math.sin(A.time*13.1+t);lc.set([n,r+o*.5,i,1.5*c],t*4),B.lampK>.02&&e(n,r+o*.5,i,a*7.5,+B.lampK*c,.5*B.lampK*c,.16*B.lampK*c,1),t++};gt.forEach((e,t)=>n(e[0],e[1]+.002,e[2],.125,.17,.25+t*.4));let r=o((B.lampK-.25)*3,0,1);B.lampK>.2567&&ht.forEach(([e,t],i)=>n(e+Math.sin(A.time*.11+i*2)*.1,.006+.003*Math.sin(A.time*1.3+i)-.16*(1-r),t+Math.cos(A.time*.09+i)*.07,.115,.125,i*1.1+A.time*.04))}if(of.forEach((t,n)=>{let r=t.k,i=.75+.25*r,a=.93+.05*Math.sin(A.time*6.3+n*2),o=Math.max(B.lampK,.15)*r;hf(t.x,.004+.003*Math.sin(A.time*1.2+n)-.22*(1-r),t.z,.165*i,.2*i,t.yaw,t.slot),n>=of.length-2&&lc.set([t.x,.11,t.z,1.5*a*r],(6+of.length-1-n)*4),e(t.x,.11,t.z,1.15,o*a,.52*o*a,.18*o*a,1)}),w.toro){let t=.92+.06*Math.sin(A.time*6.1+2);lc.set([pt[0],.273,pt[1]+.06,1.25*t],20),B.lampK>.02&&e(pt[0],.273,pt[1]+.07,.72,.9*B.lampK*t,.46*B.lampK*t,.15*B.lampK*t,1)}if(w.glowShroom&&B.night>.05)for(let[t,n]of[[640,384],[1165,436],[118,692],[1705,652]]){let r=ce(t,n);e(r[0],.07,r[1]+.02,.42,.02*B.night,.26*B.night,.2*B.night,1)}if(w.theme===`winter`){let t=Math.min(560,w.leaves*(w.weather===`rain`?w.rainAmt*330:120))*Math.max(.5,on.petals)|0,n=B.amb,r=w.wind*(w.weather===`rain`?.55:.16);for(let i=0;i<t;i++){let t=u(i,1),a=u(i,2),o=u(i,3),s=.26+.22*t,c=(a*2.9+A.time*s)%2.9;e(((o*6.4+A.time*r*(.7+.6*t)+Math.sin(A.time*.7+i)*.1)%6.4+6.4)%6.4-3.2,2.75-c,-5.6+4*u(i,4)+Math.sin(A.time*.5+i*2)*.08,.016+.016*a,.62*n[0]+.06,.66*n[1]+.06,.72*n[2]+.06,-1)}}let t=w.theme===`winter`?0:o(B.night*1.05,0,1)*(1-A.wet)+(z.phase===`dusk`?.35*(1-A.wet):0);if(t>.03)for(let n=0;n<w.fireflies;n++){let r=rr[n],i=A.time*r.s,a=Math.max(0,Math.sin(A.time*r.f+r.a))**2*Math.min(1,t);a<.02||e(r.x+Math.sin(i*2+r.a)*.35+Math.sin(i*5.1+r.b)*.08,Math.max(.05,r.y+Math.sin(i*3.1+r.b)*.16),r.z+Math.cos(i*1.7+r.b)*.3,.15,.62*a,.95*a,.2*a,0)}is(cf),uf&&rs(cf,lf),df.n&&(W.bindBuffer(W.ARRAY_BUFFER,df.vb),W.bufferSubData(W.ARRAY_BUFFER,0,df.d,0,df.n*8))}function _f(e,t){df.n&&(pc(sf),W.uniform1i(sf.u.uMode,e),W.uniform1f(sf.u.uPx,D/(ae*V.rect[2])*t),W.bindVertexArray(df.vao),W.enable(W.BLEND),W.blendFunc(W.ONE,W.ONE),W.depthMask(!1),W.drawArrays(W.POINTS,0,df.n),W.depthMask(!0),W.disable(W.BLEND))}function ep(){let e=gl(),t=[iu().mesh,...fu().meshes()];return w.turtle&&t.push(e.rock),w.toro&&t.push(e.toro),w.glowShroom&&t.push(e.mushrooms),t}function tp(e){let t=e===1?1:on.leaves*(e===2?.5:1),n=iu(),r=fu(),i=ds(t),a=Math.min(1,t*1.15),o=[{batch:n.shrubs,share:t,grow:i},{batch:n.grass,share:1,grow:1}];return w.toro||w.shishi||o.push({batch:n.decorShrubs,share:1,grow:1}),r.canopy&&o.push({batch:r.canopy,share:a*w.bloom,grow:ds(a)}),r.litter&&e!==1&&w.carpet>.01&&o.push({batch:r.litter,share:w.carpet*t,grow:1}),r.broadLeaves&&o.push({batch:r.broadLeaves,share:1,grow:1}),o}var np=null;function rp(e,t){ap(ld,e,t),W.activeTexture(W.TEXTURE6),W.bindTexture(W.TEXTURE_2D,ff.tex),W.uniform1i(ld.u.uInk,6)}function ip(e,t){np!==_o&&ap(_o,e,t)}function ap(e,t,n){np=e,W.disable(W.BLEND),W.enable(W.DEPTH_TEST),W.depthMask(!0),W.disable(W.CULL_FACE),pc(e),W.uniform1i(e.u.uMode,t),W.uniformMatrix4fv(e.u.uSMm,!1,_d.matrix),W.activeTexture(W.TEXTURE7),W.bindTexture(W.TEXTURE_2D,n),W.uniform1i(e.u.uSM,7)}function op(){np=null,W.activeTexture(W.TEXTURE7),W.bindTexture(W.TEXTURE_2D,null)}var sp=n(ho,`
in vec2 v;
out vec4 o;
uniform sampler2D uScene, uRefl, uSdf, uFish, uShade;
uniform float uT, uWet, uFlash, uExp, uRain, uNight;
uniform vec3 uSkyC;
uniform float uDuck, uRaft;
uniform vec4 uBr;
uniform vec2 uDrift;
uniform float uLow;
`+so+co+lo+fo+uo+po+`
vec2 vnG(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.-2.*f), du = 6.*f*(1.-f);
  float a = h1(i), b = h1(i+vec2(1, 0)), c = h1(i+vec2(0, 1)), d = h1(i+vec2(1, 1));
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
`),cp=n(`
layout(location = 0) in vec3 aP;
layout(location = 1) in vec3 aN;
layout(location = 2) in vec4 aU;
layout(location = 3) in vec4 aI;
out vec3 vP, vN;
out vec4 vU;
flat out vec4 vI;
uniform int uShadow;
`+so+`
void main() {
  vP = aP;
  vN = aN;
  vU = aU;
  vI = aI;
  vec3 p = aP;
  if (uShadow == 1) {
    p.xz += vec2(.10, .05)*(1.+(p.y+.6));
    p.y = -.5;
  }
  gl_Position = proj(p);
}
`,`
in vec3 vP, vN;
in vec4 vU;
flat in vec4 vI;
out vec4 o;
uniform int uShadow;
uniform float uT, uWet;
`+lo+fo+mo+`
/* vU: u along the body (0 head, 1 tail base), v around it (0 back, +-1 belly), part, fin rays; vI: pattern, seed */
vec3 lin(vec3 c) {
  return c*c;
}
void main() {
  if (uShadow == 1) {
    o = vec4(1);
    return;
  }
  float u = vU.x, w = vU.y, part = vU.z, kind = vI.x, sd = vI.y;
  vec3 N = normalize(vN);
  vec3 V = normalize(uCP-vP);
  if (part>.5&&dot(N, V)<0.)N = -N;
  vec3 white = lin(vec3(.97, .94, .88)), red = lin(vec3(.93, .25, .07)), org = lin(vec3(.98, .50, .09)), gold = lin(vec3(.96, .74, .27)), ink = lin(vec3(.10, .10, .12));
  vec2 q = vec2(u*3.6+sd*7., w*1.15+sd*3.);
  float warp = fbm(q*2.3+4.);
  float pat = fbm(q*vec2(.95, .75)+warp*.5);
  vec3 base = white;
  float ed = .012+fwidth(pat);
  float back = 1.-smoothstep(.45, .95, abs(w)+(warp-.5)*.35);
  if (kind<.5) {
    base = mix(white, red, smoothstep(.47-ed, .47+ed, pat+.06*back)*back);
  } else if(kind<1.5) {
    base = mix(org, lin(vec3(1., .66, .25)), smoothstep(.3, 1., abs(w)));
    base *= .86+.3*warp;
  } else if(kind<2.5) {
    base = mix(white, red, smoothstep(.45-ed, .45+ed, pat+.04*back)*back);
    float s = fbm(q*1.9+21.);
    base = mix(base, ink, smoothstep(.62-ed, .62+ed, s)*back);
  } else if(kind<3.5) {
    base = mix(gold, lin(vec3(1., .9, .62)), smoothstep(.2, .9, abs(w)));
    base *= .85+.3*warp;
  } else if(kind<4.5) {
    base = mix(red, white, smoothstep(.56-ed, .56+ed, pat)*.95);
    base = mix(base, white, smoothstep(.55, .95, abs(w)));
  } else {
    base = white*vec3(1., .97, .9);
    base = mix(base, red, (1.-smoothstep(.05, .075, length(vec2(u-.12, w*.11))))) ;
  }
  float a = 1., spec = .45, gloss = 46.;
  if (part<.5) {
    float body = smoothstep(.2, .25, u)*(1.-smoothstep(.95, 1., u));
    vec2 n2 = vec2(u*34.+w*8., u*34.-w*8.);
    vec2 f = abs(fract(n2)-.5);
    float net = smoothstep(.34, .49, max(f.x, f.y));
    float fade = 1.-smoothstep(.2, .55, max(fwidth(n2.x), fwidth(n2.y)));
    base *= 1.-.20*net*body*fade;
    base *= 1.+.07*(1.-net)*body*fade;
    float gill = smoothstep(.012, .0, abs(u-.215+.035*w*w))*smoothstep(.25, .5, abs(w));
    base *= 1.-.35*gill;
    base = mix(base, base*vec3(1., .93, .86), 1.-smoothstep(.0, .2, u));
    float nos = length(vec2((u-.035)*1., (abs(w)-.30)*.07));
    base *= 1.-.6*(1.-smoothstep(.004, .008, nos));
    vec2 e = vec2(u-.082, (abs(w)-.60)*.105);
    float ey = length(e);
    base = mix(base, lin(vec3(.75, .62, .35)), 1.-smoothstep(.0125, .0155, ey));
    float pu = 1.-smoothstep(.0085, .0105, ey);
    base = mix(base, vec3(.004), pu);
    base *= 1.-.25*smoothstep(.35, .0, abs(w))*0.;
    base *= mix(1., .62, smoothstep(.55, 1., abs(w)));
  } else {
    float ray = vU.w, len = vU.x;
    vec3 fc = kind<.5||kind>1.5&&kind<2.5||kind>4.5?white:base;
    if (kind>.5&&kind<1.5)fc = org;
    if (kind>2.5&&kind<3.5)fc = gold;
    if (kind>3.5&&kind<4.5)fc = mix(red, white, .55);
    float r = .5+.5*cos(ray*TAU*1.);
    float ln = smoothstep(.55, 1., r);
    base = fc*(.72+.4*ln);
    a = mix(.88, .42, smoothstep(.1, 1., len))*(.72+.28*ln);
    spec = .15;
    if (kind>1.5&&kind<2.5)base = mix(base, ink, .6*ln*smoothstep(.2, .7, len));
  }
  vec3 L = uL;
  float nl = dot(N, L), dif = mix(clamp(nl*.72+.28, 0., 1.), clamp(N.y*.4+.6, 0., 1.), uWet*.8);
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
  vec3 c = base*(amb+dif*dap*mix(vec3(1.05, .98, .82)*uSunC, vec3(.62, .66, .68)*uAmbC, uWet)+cs*.42*max(N.y, 0.)*(1.-uWet)*(1.-under)*uSunC+lamps(vP, N)*.9);
  float sp = pow(max(dot(N, normalize(L+V)), 0.), gloss)*spec;
  c += sp*dap*mix(vec3(1., .96, .85)*uSunC, vec3(.5)*uAmbC, uWet);
  float fr = pow(1.-max(dot(N, V), 0.), 3.);
  c = mix(c, c*vec3(.45, .55, .42), fr*.7);
  if (uUnder>.5) {
    c = c*1.15+base*cs*.55*max(N.y, 0.)*uSunC;
    c = fogU(c, vP);
    c = sqrt(clamp(c, 0., 1.));
    a = part<.5?1.:min(1., a*1.2);
    o = vec4(c*a, a);
    return;
  }
  float d = max(-vP.y, 0.);
  c *= exp(-d*vec3(1.5, 1.05, 1.7));
  a *= exp(-d*1.55);
  c = sqrt(clamp(c, 0., 1.));
  o = vec4(c*a, a);
}
`.replace(/TAU/g,`6.2831853`)),lp=n(ho,`
in vec2 v;
out vec4 o;
uniform sampler2D uFish, uSdf;
uniform float uT, uWet, uExp, uNight, uFall, uSnow, uSakT, uMoss;
uniform vec3 uSkyC;
`+so+co+lo+fo+mo+`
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
`),Z={},up=[],dp=e=>(up.push(e),e),fp=()=>{for(let e of up)e.free();up=[]};da({create(){},destroy:fp});function pp(){let e=W.canvas;V.w=e.clientWidth||1,V.h=e.clientHeight||1;let t=Math.min(on.density,on.supersample?4:devicePixelRatio||1),n=Math.sqrt(on.pixels/(V.w*V.h)),r=Math.min(t,n)*an.scale;e.width=Math.max(2,V.w*r|0),e.height=Math.max(2,V.h*r|0),function(e,t,n){fp();let r=[Math.max(2,e/2|0),Math.max(2,t/2|0)];Z.fish=dp(to(e,t,n)),Z.top=dp(to(e,t,n)),Z.refl=dp(to(...r,n)),Z.shade=dp(to(Math.max(2,e/10|0),Math.max(2,t/10|0))),Z.garden=dp(ed(0,e,t,n)),Z.mirror=dp(ed(2,...r,n)),od()}(e.width,e.height,on.msaa),ei()}var mp={st:`off`,t:a(50,100),p:[0,9,0],v:[1,0,0],yaw:0,pit:0,k:0,carry:!1,ph:0,force:!1,look:void 0,a:[0,0,0],b:[0,0,0],c:[0,0,0],d:1},hp=()=>w.shishi?[mt[0]-.3,.585,mt[1]-.045]:(e=>[e[0],e[1]+.045,e[2]])(dt(.03,.5)),gp=()=>mp.st!==`off`&&mp.st!==`under`;function _p(){Y.n=0;let e=e=>e.filter(e=>e.p[1]<3.1).length;J.need=hs(`crit`,(gn.st===`gone`)+`|`+e(sr)+`|`+e(cr)+`|`+(gp()?mp.carry?2:1:0)),J.need&&(J.idx=[]),function(){let e=gn;if(e.st===`gone`)return;let t=.052,[n,r,i]=C(e.yaw,e.pit),a=e.st===`air`?Math.sin(Math.min(1,e.k)*Math.PI):0,o=1+.035*Math.sin(A.time*5.2)*(1-a),c=O(e.p,n,[0,1,0],i,0,t*.62,0);X(c,n,r,i,t*1.05,t*.55*o,t*.72*o,4,0,0,12,16),X(O(c,n,r,i,t*.72,t*.1,0),n,r,i,t*.62,t*.42,t*.6,4,0,0,10,14);for(let e of[1,-1]){X(O(c,n,r,i,t*.82,t*.44,e*t*.36),i.map(t=>t*e),n,r,t*.17,t*.19,t*.18,4,0,1,8,14);let o=(e,t)=>e.map((e,n)=>s(e,t[n],a)),l=(a,s,l)=>al(a.map((a,l)=>{let u=o(a,s[l]);return O(c,n,r,i,t*u[0],t*u[1],e*t*u[2])}),l.map(e=>e*t));l([[-.5,-.05,.38],[.06,.06,.98],[-.72,-.34,.92],[-.1,-.46,1.28]],[[-.6,0,.32],[-1.3,-.06,.62],[-2,-.12,.36],[-2.65,-.22,.52]],[.3,.23,.12,.1]),l([[.42,-.16,.46],[.42,-.2,.92],[.78,-.4,.92],[1,-.47,1.06]],[[.4,-.2,.42],[.12,-.34,.7],[-.2,-.42,.62],[-.45,-.46,.62]],[.19,.13,.09,.08])}}(),function(){let e=e=>e.p[1]<3.1;for(let t of sr)if(e(t)){let[e,n,r]=C(t.yaw,t.st===`sit`?.12:o(-t.v[1]*.2-.05,-.3,.3)),i=O(t.p,e,n,r,0,.012,0);X(O(i,e,n,r,.012,0,0),e,n,r,.017,.01,.0088,6,0,1,6,8),X(O(i,e,n,r,.032,.001,0),e,n,r,.0075,.0075,.0105,6,0,1,6,8),X(O(i,e,n,r,-.038,.001,0),e,n,r,.042,.0046,.0046,6,0,0,10,7)}for(let t of cr)if(e(t)){let[e,n,r]=C(t.yaw,.2);X(O(t.p,e,n,r,0,.004,0),e,n,r,.02,.0034,.0034,6,1,0,6,6)}for(let t of cr)if(e(t)){let[e,n,r]=C(t.yaw,.2),i=t.rest>0?.95+.42*Math.sin(t.ph):.3+1*Math.sin(t.ph);for(let a of[1,-1]){let o=Math.cos(i),c=Math.sin(i),l=[0,1,2].map(e=>r[e]*a*o+n[e]*c),u=[0,1,2].map(e=>n[e]*o-r[e]*a*c);_c(5,16,(r,i)=>{let a=s(1.22,-1.25,i),o=.054*(i<.52?.8+.36*Math.sin((.52-i)*3.6+.25):.66+.24*Math.sin((i-.52)*6.2))*(1-.16*Math.exp(-(((i-.52)/.05)**2)))*r;G(Y,...[0,1,2].map(r=>t.p[r]+n[r]*.005+e[r]*Math.sin(a)*o+l[r]*Math.cos(a)*o),...u,r,i,0,0,5,t.seed)})}}(function(){if(!gp())return;let e=mp,t=.066,[n,r,i]=C(e.yaw,e.pit),a=e.p,o=e.st===`sit`,s=o?C(e.yaw,.05):[n,r,i],c=O(a,n,r,i,t*(o?.72:.85),t*(o?.42:.12),0);X(a,n,r,i,t*1.05,t*.56,t*.54,9,0,0,10,14),X(c,s[0],s[1],s[2],t*.5,t*.44,t*.42,9,0,3,9,14),X(O(c,s[0],s[1],s[2],t*.95,-.066*.05,0),s[0],s[1],s[2],t*.68,t*.085,t*.075,9,0,4,8,8);for(let e of[1,-1])X(O(c,s[0],s[1],s[2],t*.22,t*.1,e*t*.36),s[0],s[1],s[2],t*.09,t*.09,t*.07,9,0,1,5,6);X(O(a,n,r,i,-.0759,t*.04,0),n,r,i,t*.42,t*.08,t*.22,9,0,2,6,8),e.carry&&X(O(c,s[0],s[1],s[2],t*1.35,-.00528,0),s[2],s[1],s[0],t*.55,t*.16,t*.09,9,0,5,7,8);let l=o?-1.15:Math.sin(e.ph)*.95+.15;for(let e of[1,-1]){let s=Math.cos(l),c=Math.sin(l),u=[0,1,2].map(t=>i[t]*e*s+r[t]*c),d=[0,1,2].map(t=>r[t]*s-i[t]*e*c),f=t*(o?1.05:2.3);_c(7,4,(s,c)=>{let l=t*(1.05-.55*s*s),p=o?-s*t*.9:-s*s*t*.55;G(Y,...[0,1,2].map(o=>a[o]+r[o]*t*.22+i[o]*e*t*.3+u[o]*f*s+n[o]*(t*.35-l*c+p)),...d,s,c,2,0,9,0)})}})(),J.need&&(J.solid=J.idx.length);for(let t of sr)if(e(t)){let[e,n,r]=C(t.yaw,t.st===`sit`?.12:-.05),i=t.st===`sit`,a=O(t.p,e,n,r,.012,.021,0);for(let o of[1,-1])for(let s of[0,1]){let c=i?-.1:Math.sin(A.time*61+s*2.2+t.ph)*.5+.12,l=Math.cos(c),u=Math.sin(c),d=[0,1,2].map(e=>r[e]*o*l+n[e]*u),f=s?-.22:.2;_c(8,3,(t,r)=>{let o=.072*t,c=.0205*(s?1.25:1)*Math.sin(Math.PI*Math.min(1,t*.86+.1))**.6*(r-.35);G(Y,...[0,1,2].map(t=>a[t]+e[t]*(o*f-c-s*.01)+d[t]*o),...n,t,r,i?1:.62,0,7,0)})}}}(),is(Y),J.need&&rs(Y,J.idx)}var em=(e,t)=>{for(let n=1;n<t.length;n++)if(e<=t[n][0]){let r=t[n-1],i=t[n],a=(e-r[0])/(i[0]-r[0]);return a=a*a*(3-2*a),s(r[1],i[1],a)}return t[t.length-1][1]},tm=e=>e<.09?.062*Math.sqrt(1-((.09-e)/.09)**2)*.98+.001:em(e,[[.09,.0618],[.22,.083],[.36,.09],[.55,.077],[.78,.04],[.92,.021],[1,.017]]),nm=e=>e<.09?.058*Math.sqrt(1-((.09-e)/.09)**2)*.98+.001:em(e,[[.09,.0575],[.24,.088],[.4,.104],[.58,.088],[.8,.05],[.93,.036],[1,.04]]),rm=ts(22140),im=ts(15120);{let e=[];for(let t=0;t<36;t++)for(let n=0;n<40;n++)for(let r=0;r<14;r++){let i=t*41*15+n*15+r,a=i+14+1;e.push(i,a,i+1,i+1,a,a+1)}rs(rm,e)}var am=[],om=!0;function sm(e,t,n){let r=im.n;for(let r=0;r<=e;r++)for(let i=0;i<=t;i++)n(r/e,i/t);if(om)for(let n=0;n<e;n++)for(let e=0;e<t;e++){let i=r+n*(t+1)+e,a=i+t+1;am.push(i,a,i+1,i+1,a,a+1)}}var cm=[],lm=[],um=[],dm=[],fm=[],pm=[],mm=[],hm=nm(.4);for(let e=0;e<=40;e++){let t=e/40,n=t<.25?t*t*1.6+t*.2:s(.15,1,(t-.25)/.75),r=Math.max(0,n-.012),i=Math.min(1,n+.012);cm.push(n),lm.push(tm(n)),um.push(nm(n)),dm.push((tm(i)-tm(r))/(i-r)),fm.push((nm(i)-nm(r))/(i-r))}for(let e=0;e<=14;e++){let t=(e/14*2-1)*Math.PI;pm.push(Math.sin(t)),mm.push(Math.cos(t))}function gm(){rm.n=im.n=0,(om=hs(`fin`,L.length+R.fry.length))&&(am.length=0);let e=[...L,...R.fry].sort((e,t)=>e.y-t.y);for(let t of e){let e=t.L,n=.03+.055*o(t.sp*2.2,0,1),r=e=>{let n=o(e,0,1)*21,r=Math.min(20,n|0),i=n-r;return[s(t.sx[r],t.sx[r+1],i),s(t.sz[r],t.sz[r+1],i)]},i=r=>Math.sin(t.ph-r*4.6)*e*n*(.1+.05*Math.cos(r*3)+1.05*r*r),a=t=>{let n=r(t),a=r(Math.max(0,t-.04)),o=r(Math.min(1,t+.04)),s=a[0]-o[0],c=a[1]-o[1],l=Math.hypot(s,c)||1,u=s/l,d=c/l,f=i(t),p=(i(t+.03)-i(t-.03))/(.06*e),m=u+d*p,h=d-u*p,g=Math.hypot(m,h);return m/=g,h/=g,{x:n[0]-d*f,z:n[1]+u*f,fx:m,fz:h,rx:-h,rz:m}},c=o((t.y>-.06)*.1+t.nib*.2,0,.16),l=n=>t.y-c*e*n*.8,u=rm.d,d=hm*e,f=rm.n*14;for(let n=0;n<=40;n++){let r=cm[n],i=a(r),o=lm[n]*e,s=um[n]*e,c=dm[n],p=fm[n],m=l(r)-d;for(let e=0;e<=14;e++){let n=pm[e],a=mm[e],l=i.rx*n/o,d=i.rz*n/o,h=a/s,g=1/Math.sqrt(l*l+h*h+d*d),_=Math.abs(n)*c+Math.abs(a)*p;u[f]=i.x+i.rx*n*o,u[f+1]=m+a*s*(a>0?.95:.8),u[f+2]=i.z+i.rz*n*o,u[f+3]=l*g+i.fx*_,u[f+4]=h*g,u[f+5]=d*g+i.fz*_,u[f+6]=r,u[f+7]=e/14*2-1,u[f+8]=0,u[f+9]=0,u[f+10]=t.kind,u[f+11]=t.seed,u[f+12]=0,u[f+13]=0,f+=14}}rm.n+=615;let p=t=>l(t)-nm(.4)*e;for(let[n,r,i,c,l]of[[.25,.185,.135,.95,-.035],[.56,.1,.07,.75,-.055]])for(let u of[1,-1]){let d=a(n),f=Math.sin(t.pec+(u>0?0:.5)+n*4)*.22,m=c+f*.8-o(t.sp-.2,0,.4)*1.1+o(-u*t.bend*.25,-.2,.3),h=d.x+d.rx*u*tm(n)*e*.85,g=d.z+d.rz*u*tm(n)*e*.85,_=p(n)+l*e;sm(6,7,(n,a)=>{let o=m+(a-.5)*s(.35,1.05,n),c=n*r*e*(1-.32*Math.abs(a-.35)**1.6*1.9)+(a-.5)*0,l=-Math.cos(o),p=Math.sin(o),v=(a-.5)*i*e*.28,y=h+d.fx*(l*c+v*-1)+d.rx*u*p*c,b=g+d.fz*(l*c+v*-1)+d.rz*u*p*c;G(im,y,_+Math.sin(n*2.2+f*5)*.012*e-n*.02*e+f*n*r*e*.5,b,d.rx*u*.25,1,d.rz*u*.25,n,0,1,a*9,t.kind,t.seed)})}sm(12,3,(n,r)=>{let i=s(.36,.7,n),o=a(i),c=.062*Math.sin(Math.min(1,n*3.2+.12)*1.57)*(1-.62*n)*e*r,l=Math.sin(t.ph*.5-n*2)*.25*c;G(im,o.x-o.fx*c*.55+o.rx*l,p(i)+nm(i)*e*.92+c,o.z-o.fz*c*.55+o.rz*l,o.rx,.5,o.rz,r*.8+.05,0,1,n*14,t.kind,t.seed)});{let n=a(1),r=Math.sin(t.ph-5.3)*.55*(.4+o(t.sp*2,0,.8)),i=p(1);sm(8,12,(a,o)=>{let s=o*2-1,c=.58+.42*Math.abs(s)**1.3,l=a*.225*e*c,u=s*.62,d=r*a*(.7+.3*Math.abs(s)),f=l*Math.cos(u),p=(s*.036*(1-a)+Math.sin(u)*a*c*.225*1.02)*e,m=p*.55,h=Math.cos(d),g=Math.sin(d),_=-n.fx*h+n.rx*g,v=-n.fz*h+n.rz*g;G(im,n.x+n.fx*.012*e+_*f+n.rx*m,i+p*.78,n.z+n.fz*.012*e+v*f+n.rz*m,n.rx*h+n.fx*g,.75,n.rz*h+n.fz*g,a,0,1,o*13,t.kind,t.seed)})}}W.bindVertexArray(null),is(rm),is(im),om&&rs(im,am)}var _m=ns(9e3,(e,t)=>{ct.forEach(([,,n,r],a)=>{let o=e.n;for(let t=0;t<=7;t++)for(let r=0;r<=48;r++){let o=t/7,s=.13+r/48*(i-.26),c=1+.025*Math.sin(s*5+a)+.018*Math.sin(s*11+a*3),l=n*o*c,u=.004+o**5*.014*(1+.6*Math.sin(s*3+a))+Math.sin(s*11)*.0016*o,d=Math.cos(s),f=Math.sin(s),p=-.35*o**4;G(e,d*l,u,f*l,d*p,1,f*p,o,s,0,0,0,a*.37+.1,a+1,1)}for(let e=0;e<7;e++)for(let n=0;n<48;n++){let r=o+e*49+n,i=r+48+1;t.push(r,i,r+1,r+1,i,i+1)}if(r){let o=r===1?1:.8,s=n*.35,c=-n*.2;[[9,.105,.22],[8,.098,.55],[7,.085,.88],[5,.064,1.15]].forEach(([n,r,l],u)=>{for(let d=0;d<n;d++){let f=d/n*i+u*.37+a,p=e.n,m=r*o;for(let t=0;t<=7;t++)for(let n=0;n<=5;n++){let r=t/7,i=n/5*2-1,u=.3*m*Math.sin(Math.min(1,r*1.02)**.75*Math.PI)**.8*i,d=l+r*.35-(1-r)*.25,p=Math.cos(d)*r*m+.008,h=Math.sin(d)*r*m+.018+i*i*.012*o,g=Math.cos(f),_=Math.sin(f);G(e,s+g*p-_*u,h,c+_*p+g*u,-g*Math.sin(d)- -_*i*.45,Math.cos(d),-_*Math.sin(d)-g*i*.45,r,i,0,0,1,0,a+1)}for(let e=0;e<7;e++)for(let n=0;n<5;n++){let r=p+e*6+n,i=r+5+1;t.push(r,i,r+1,r+1,i,i+1)}}});let l=e.n;for(let t=0;t<=4;t++)for(let n=0;n<=10;n++){let r=t/4*1.5,l=n/10*i;G(e,s+Math.cos(l)*Math.cos(r)*.02*o,.035+Math.sin(r)*.022*o,c+Math.sin(l)*Math.cos(r)*.02*o,Math.cos(l)*Math.cos(r),Math.sin(r),Math.sin(l)*Math.cos(r),n/10,t/4,0,0,2,0,a+1)}for(let e=0;e<4;e++)for(let n=0;n<10;n++){let r=l+e*11+n,i=r+11;t.push(r,i,r+1,r+1,i,i+1)}}})}),eh=ts(1280),th=0;function nh(){let e=eh,t=Math.min(40,R.pellets.length);if(e.n=0,!t&&!th)return;let n=[];for(let r of R.pellets.slice(0,t)){let t=e.n,a=.0095*Math.min(1,r.t*2);for(let t=0;t<=3;t++)for(let n=0;n<=7;n++){let o=t/3*1.5,s=n/7*i;G(e,r.x+Math.cos(s)*Math.cos(o)*a,Math.sin(o)*a*.8+r.h,r.z+Math.sin(s)*Math.cos(o)*a,Math.cos(s)*Math.cos(o),Math.sin(o),Math.sin(s)*Math.cos(o),0,0,0,0,3,0)}for(let e=0;e<3;e++)for(let r=0;r<7;r++){let i=t+e*8+r,a=i+8;n.push(i,a,i+1,i+1,a,a+1)}}t&&is(e),t!==th&&rs(e,n),th=t}var rh=ts(2600),ih={m:rh,i:null};function ah(){let e=pu,t=.072,[n,r,i]=C(e.yaw,e.pit);mc(ih,()=>{let a=e.e,o=e.p,l=e.st===`swim`?1:e.st===`bask`||e.st===`hide`?0:.6,u=e.ph;X(O(o,n,r,i,0,.012,0),n,r,i,t,t*.56,t*.8,8,0,0,12,20),X(O(o,n,r,i,0,.006,0),n,r,i,t*1.06,t*.15,t*.88,8,0,2,8,16);let d=s(.7,1.42,a),f=e.look*(1-l),p=c(n.map((e,t)=>e*Math.cos(f)+i[t]*Math.sin(f))),m=[p[1]*r[2]-p[2]*r[1],p[2]*r[0]-p[0]*r[2],p[0]*r[1]-p[1]*r[0]].map(e=>-e),h=O(O(o,n,r,i,t*.62,.01,0),p,r,m,t*(d-.62),s(0,.02,a)*(1-l*.7),0);X(O(o,n,r,i,t*s(.6,1,a),.01+.008*a,0),p,r,m,t*s(.2,.44,a),t*.17,t*.18,8,0,2),X(h,p,r,m,t*.3,t*.22,t*.24,8,0,2,9,14);for(let e of[1,-1])X(O(h,p,r,m,t*.13,t*.1,e*t*.18),p,r,m,t*.055,t*.055,t*.045,8,0,1,5,6);for(let e of[1,-1])for(let d of[1,-1]){let f=Math.sin(u+(e*d>0?0:Math.PI))*.55*l,p=s(.55,e>0?.95:.88,a),m=e>0?.62:-.66,h=(e>0?.55:-.75)+f*e,g=c(i.map((e,t)=>e*d*Math.cos(h)+n[t]*Math.sin(h))),_=[r[1]*g[2]-r[2]*g[1],r[2]*g[0]-r[0]*g[2],r[0]*g[1]-r[1]*g[0]];X(O(o,n,r,i,t*m,-.004,d*t*p*.9),g,r,_,t*s(.16,e>0?.4:.33,a),t*.09,t*(e>0?.19:.17),8,0,2,7,10)}X(O(o,n,r,i,-.072*s(.8,1.14,a),0,0),n,r,i,t*.18,t*.05,t*.05,8,0,2,5,6)})}var oh=(e,t)=>Object.entries(t).forEach(([t,n],r)=>io(e,t,n,r)),sh=e=>{pc(_s),W.uniform1i(_s.u.uShadow,e),io(_s,`uH`,q.tex[q.cur],0)},ch=()=>{W.bindVertexArray(rm.vao),W.drawElements(W.TRIANGLES,(L.length+R.fry.length)*40*14*6,W.UNSIGNED_INT,0)},lh=()=>w.turtle&&w.theme!==`winter`,uh=()=>{ie()&&K(_m),eh.cnt&&K(eh)},dh={slices:function(e){let t=[{weight:ep().reduce((e,t)=>e+t.cnt/3,0),draw(){rp(e,_d.tex),ep().forEach(K)}}];for(let{batch:n,share:r,grow:i}of tp(e))for(let a of n.bins)us(a,r)&&ai(a.min,a.max,e===2)&&t.push({weight:us(a,r)*n.cnt/3,draw(){ip(e,_d.tex),fs(n,a,r,i)}});return t},done:op};function fh(e=!0){cc();let t=_d.dirty;if(t&&(_d.dirty=!1,w.shishi&&md(),_d.matrix=function(e){let t=c([e[1],-e[0],0]),n=[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],r=[0,.7,-4.4],i=e=>-(e[0]*r[0]+e[1]*r[1]+e[2]*r[2]);return new Float32Array([t[0]/4.6,n[0]/4.6,-e[0]/6,0,t[1]/4.6,n[1]/4.6,-e[1]/6,0,t[2]/4.6,n[2]/4.6,-e[2]/6,0,i(t)/4.6,i(n)/4.6,-i(e)/6,1])}(B.L),W.bindFramebuffer(W.FRAMEBUFFER,_d.fbo),W.viewport(0,0,hd,hd),W.enable(W.DEPTH_TEST),W.depthMask(!0),W.clear(W.DEPTH_BUFFER_BIT),function(){rp(1,_d.dummy),ep().forEach(K),w.shishi&&dd.cnt&&K(dd),ip(1,_d.dummy);for(let{batch:e,share:t,grow:n}of tp(1))for(let r of e.bins)fs(e,r,t,n);op()}(),W.bindFramebuffer(W.FRAMEBUFFER,null)),H.mode===`under`){{gf(),gm(),nh(),w.turtle&&w.theme!==`winter`&&ah(),W.disable(W.CULL_FACE);let e=(L.length+R.fry.length)*40*14*6;no(Z.fish),W.enable(W.DEPTH_TEST),W.depthMask(!0),W.disable(W.BLEND),w.turtle&&(rp(0,_d.tex),K(gl().rock),op()),pc(cp),W.uniform1i(cp.u.uShadow,0),W.bindVertexArray(rm.vao),W.drawElements(W.TRIANGLES,e,W.UNSIGNED_INT,0),pc(_s),W.uniform1i(_s.u.uShadow,0),io(_s,`uH`,q.tex[q.cur],0),uh(),w.turtle&&w.theme!==`winter`&&hu()&&K(rh),pc(cp),W.enable(W.BLEND),W.blendFunc(W.ONE,W.ONE_MINUS_SRC_ALPHA),W.depthMask(!1),K(im),W.depthMask(!0),W.disable(W.BLEND),ro(Z.fish),W.bindFramebuffer(W.FRAMEBUFFER,null),W.viewport(0,0,W.drawingBufferWidth,W.drawingBufferHeight),W.disable(W.DEPTH_TEST),pc(lp),oh(lp,{uFish:Z.fish.t,uH:q.tex[q.cur],uSdf:q.shore}),W.bindVertexArray(ao.vao),W.drawArrays(W.TRIANGLES,0,3),df.n=0;let t=.35+.65*Math.max(B.sun[1]*z.sunFade,.12),n=(e,n,r,i,a)=>df.d.set([e,n,r,i,.55*a*t,.8*a*t,.66*a*t,-1],df.n++*8);for(let e=0;e<70;e++){let t=u(e,1),r=u(e,2);n(H.p[0]-1.3+2.6*u(e,3)+Math.sin(A.time*.12+e)*.15,-.52+.48*((r+A.time*.008*(t-.3)+9)%1),-2.25-2.2*t+Math.cos(A.time*.1+e)*.1,.005+.006*r,.3)}for(let e=0;e<16;e++){let t=(A.time*.16+u(e,7))%1;n([-1.25,.35,-.1][e%3]+Math.sin(A.time*2+e)*.015,-.54+.54*t,[-3.1,-3.5,-2.75][e%3],.012+.01*u(e,8),.75*Math.min(1,(1-t)*6))}W.bindBuffer(W.ARRAY_BUFFER,df.vb),W.bufferSubData(W.ARRAY_BUFFER,0,df.d,0,df.n*8),_f(0,W.drawingBufferWidth)}return}let n=e||t||H.moved||A.flash>.02;H.moved=!1,gm(),nh(),ls(tf,U.leaves.filter(e=>!e.pet).map(rf)),ls(ef,U.leaves.filter(e=>e.pet).flatMap(e=>e.mp?function(e){let t=rf(e),n=[t[4],t[5],t[6]],r=c([t[8],t[9],t[10]]),i=[r[1]*n[2]-r[2]*n[1],r[2]*n[0]-r[0]*n[2],r[0]*n[1]-r[1]*n[0]],a=t[3],o=[e.x-n[0]*a*.3,t[1],e.z-n[2]*a*.3];return nf.map(([t,s])=>{let c=Math.cos(t),l=Math.sin(t);return[...o,a*s,n[0]*c+i[0]*l,n[1]*c+i[1]*l,n[2]*c+i[2]*l,.36,...r,1,...e.c,.3]})}(e):[rf(e)])),_p(),gf(),lh()&&ah(),ra.a>.01&&function(){let e=ra;mc(cl,()=>{let t=ta,n=e.kb,r=f(0,.72,n),a=.62*f(.42,1,n),l=uc[w.coat],u=1+.022*Math.sin(A.time*2.1),d=e.a,[p,m,h]=C(ea,0),[g,_]=C(ea,-a),v=(...[e,n,r])=>O(na,p,m,h,e*t,n*t,r*t),y=Math.cos(a),b=Math.sin(a),ee=1.12*r,x=-.03*b+.05*Math.sin(r*Math.PI),S=v(ee,x,0),te=(...[e,n,r])=>O(S,g,_,h,e*t,n*t,r*t),ne=(e,t,n)=>[ee+e*y+t*b,x-e*b+t*y,n],re=e.hap>0?0:e.bl>0?Math.abs(e.bl-.1)/.1:1;gc(ll(),S,g,_,h,t,u,0,l,d,1);let T=C(ea+e.hy,e.hp),ie=Math.cos(e.hr),ae=Math.sin(e.hr),E=T[0],D=T[1].map((e,t)=>e*ie+T[2][t]*ae),oe=T[2].map((e,t)=>e*ie-T[1][t]*ae),se=te(s(.9,1.06,f(.35,1,n)),s(1.2,.98,f(.35,1,n))+.022*Math.sin(A.time*2.1),.16*n),ce=(e,n,r)=>O(se,E,D,oe,e*t*.74,n*t*.74,r*t*.74);gc(ul(),se,E,D,oe,t*.74,1,1,l,d,re);for(let n of[1,-1]){let r=e.tw>0?Math.sin(e.tw*24+n)*.3*Math.min(1,e.tw*2.5):0,a=c([0,1,2].map(e=>D[e]+oe[e]*n*(.3+r)-E[e]*(.02+r*.5))),o=c([0,1,2].map(e=>oe[e]-a[e]*(oe[0]*a[0]+oe[1]*a[1]+oe[2]*a[2])+E[e]*-.22*n)),s=[a[1]*o[2]-a[2]*o[1],a[2]*o[0]-a[0]*o[2],a[0]*o[1]-a[1]*o[0]].map(e=>-e),u=ce(-.05,.3,n*.3),f=s[0]*E[0]+s[1]*E[1]+s[2]*E[2]<0?-1:1;_c(9,18,(e,r)=>{let p=r*i,m=Math.cos(p),h=Math.sin(p),g=.225*Math.max(0,1-e**1.35)**.8+.004,_=h>0?.016:.075*(1-e*.7),v=c([0,1,2].map(t=>o[t]*m*.6+s[t]*f*h*(h>0?.8:1.4)+a[t]*e*.5));G(Y,...[0,1,2].map(n=>u[n]+(a[n]*e*.5+o[n]*m*g+s[n]*f*h*_*(g/.225))*t),...v,e,m,n>0?h+11:+h,2,10,l,d,1)})}let le=(e,t,n)=>{for(let r=e;r<Y.n;r++){let e=r*14;n!=null&&(Y.d[e+6]=n),Y.d[e+8]=0,Y.d[e+9]=t,Y.d[e+10]=10,Y.d[e+11]=l,Y.d[e+12]=d,Y.d[e+13]=1}},ue=(e,n,r)=>{let i=Y.n;al(e,n.map(e=>e*t)),le(i,r)},de=(e,n,r,i,a=3)=>{let o=Y.n;X(e,g,_,h,n*t,r*t,i*t,10,l,0,8,12),le(o,a,1)},fe=s(.515,.625,n),pe=(e,t,n)=>{let r=t.map((t,n)=>t-e[n]),i=Math.hypot(...r),a=r.map(e=>e/i),o=Math.min(i,fe*1.995),s=Math.sqrt(Math.max(0,fe*fe-o*o/4)),l=n[0]*a[0]+n[1]*a[1]+n[2]*a[2],u=c(n.map((e,t)=>e-a[t]*l));return e.map((e,t)=>e+r[t]*.5+u[t]*s)},me=(e,t,n,r)=>{let i=pe(e,t,n);r&&(i[1]=Math.max(i[1],.12)),ue([v(...e),v(...i),v(...i.map((e,n)=>s(e,t[n],.72))),v(...t)],[.17,.128,.1,.092],3)},k=ne(.42,.32,.25),he=[1.34,.075,.23];me(k,he,[-.3,s(-.2,.35,n),s(.4,1,n)],!0),de(v(...he),.135,.08,.108);let j=ne(s(.42,.46,e.ka),s(.32,.2,e.ka),-.25),ge=e.ka,_e=1-ge,et=[1.34,.075,-.2],tt=[2.25,.25,-.8],nt=[1.86,-1.17+e.up,-.74],rt=[0,1,2].map(e=>_e*_e*et[e]+2*ge*_e*tt[e]+ge*ge*nt[e]);me(j,rt,[s(-.3,-.5,ge),s(-.2,.3,n),-.8],ge<.05),de(v(...rt),s(.135,.105,ge),s(.08,.125,ge),.105);for(let e of[1,-1]){let t=f(0,1,o(r*1.35-(e>0?0:.35),0,1)),i=[s(-.42,.74,t),.075+.14*Math.sin(t*Math.PI),e*.34],a=ne(-.72,.34,e*.3),c=[s(a[0]+.34,Math.max(a[0],i[0])+.3,n),s(.2,.42,n),e*s(.36,.42,n)];ue([v(...a),v(...c),v(s(i[0],a[0],.35)-.1*n,i[1]+.14*n+.02,i[2]),v(...i)],[.26,.19,.105,.09],3),de(v(i[0]+.07,i[1]-.005,i[2]),.15,.075,.098)}let it=Math.sin(e.sw),at=Math.sin(e.sw-.9),ot=Math.sin(e.sw-1.7),M=f(.1,.9,n),st=(e,t)=>{let n=te(...e),r=te(...t);return n.map((e,t)=>s(e,r[t],M))};ue([te(-1.28,.26,-.06*(1-M)),st([-1.62,.12,-.42],[-1.66,.52,-.05]),st([-1.36,.1,-.92+.04*it],[-1.92,1,.08*it]),st([-.78+.08*at,.105+.07*Math.max(0,at),-1.1],[-2.02,1.48,.26*at]),st([-.24+.18*ot,.13+.26*Math.max(0,ot),-1.02-.05*ot],[-1.82,1.86,.5*ot])],[.135,.12,.112,.104,.062],4);for(let e of[1,-1])for(let n=0;n<3;n++){let r=-.135-.035*n,i=ce(.52,r,e*.17),a=ce(.48-.07*n,r+.07-.085*n,e*.98);_c(5,1,(e,r)=>{G(Y,...[0,1,2].map(o=>s(i[o],a[o],e)+D[o]*t*(-.06*Math.sin(e*Math.PI)*(n-1)+(r-.5)*.02*(1-e*.7))),...E,e,r,0,5,10,l,d,1)})}})}(),w.shishi&&md(),W.disable(W.CULL_FACE),function(e,t,n){if(n||on.sway===`full`){for(let n of e){sd(n,!0);for(let e of t.slices(n.pass))e.draw();t.done(),cd(n,1),n.age=n.span}od();return}let r=td[on.sway],i=r[0]+r[1];nd===0&&(id=A.time,ad=U.gust,rd=e.map((e,n)=>({layer:e,frames:function(e,t){let n=e.reduce((e,t)=>e+t.weight,0),r=Array.from({length:t},()=>[]),i=0;for(let a of e)r[Math.min(t-1,Math.floor((i+a.weight/2)/(n||1)*t))].push(a),i+=a.weight;return r}(t.slices(e.pass),r[n])})));for(let t of e)t.age++;let a=nd;for(let{layer:e,frames:n}of rd){if(a>=0&&a<n.length){cc(id,ad),sd(e,a===0);for(let e of n[a])e.draw();t.done(),a===n.length-1&&cd(e,i),cc()}a-=n.length}nd=(nd+1)%i}([Z.garden,Z.mirror],dh,n),no(Z.shade),W.disable(W.DEPTH_TEST),W.disable(W.BLEND),pc(cp),W.uniform1i(cp.u.uShadow,1),ch(),K(im),sh(1),uh(),K(Y),lh()&&K(rh),pc(_o),W.uniform1f(_o.u.uGrow,1),W.uniform1i(_o.u.uMode,3),W.uniformMatrix4fv(_o.u.uSMm,!1,_d.matrix),W.activeTexture(W.TEXTURE7),W.bindTexture(W.TEXTURE_2D,_d.tex),W.uniform1i(_o.u.uSM,7),ps(tf),ps(ef),ph(Z.refl,Z.mirror),no(Z.fish),W.enable(W.DEPTH_TEST),W.depthMask(!0),pc(cp),W.uniform1i(cp.u.uShadow,0),ch(),W.enable(W.BLEND),W.blendFunc(W.ONE,W.ONE_MINUS_SRC_ALPHA),W.depthMask(!1),K(im),W.depthMask(!0),W.disable(W.BLEND),lh()&&hu()&&(sh(0),W.enable(W.BLEND),W.blendFuncSeparate(W.SRC_ALPHA,W.ONE_MINUS_SRC_ALPHA,W.ONE,W.ONE_MINUS_SRC_ALPHA),K(rh),W.disable(W.BLEND)),ro(Z.fish),ph(Z.top,Z.garden),W.bindFramebuffer(W.FRAMEBUFFER,null),W.viewport(0,0,W.drawingBufferWidth,W.drawingBufferHeight),W.disable(W.DEPTH_TEST),pc(sp),oh(sp,{uScene:Z.top.t,uRefl:Z.refl.t,uSdf:q.shore,uH:q.tex[q.cur],uFish:Z.fish.t,uShade:Z.shade.t}),W.bindVertexArray(ao.vao),W.drawArrays(W.TRIANGLES,0,3)}function ph(e,t){let{pass:n}=t;no(e),function(e){let t=e.versions[e.newest],n=e.versions[+!e.newest];W.useProgram(gu.p),io(gu,`uOld`,n.color,0),io(gu,`uNew`,t.color,1),io(gu,`uOldDepth`,n.depth,2),io(gu,`uNewDepth`,t.depth,3),W.uniform1f(gu.u.uMix,Math.min(1,e.age/e.span)),W.disable(W.BLEND),W.enable(W.DEPTH_TEST),W.depthMask(!0),W.depthFunc(W.ALWAYS),W.bindVertexArray(ao.vao),W.drawArrays(W.TRIANGLES,0,3),W.depthFunc(W.LESS);for(let e=0;e<4;e++)W.activeTexture(W.TEXTURE0+e),W.bindTexture(W.TEXTURE_2D,null)}(t),function(e){rp(e,_d.tex),w.shishi&&dd.cnt&&K(dd),cf.cnt&&K(cf),ip(e,_d.tex),ps(tf),ps(ef),op()}(n),sh(n),uh(),function(){if(!Y.cnt)return;W.bindVertexArray(Y.vao),W.drawElements(W.TRIANGLES,J.solid,W.UNSIGNED_INT,0);let e=Y.cnt-J.solid;e>0&&(W.enable(W.BLEND),W.blendFuncSeparate(W.SRC_ALPHA,W.ONE_MINUS_SRC_ALPHA,W.ONE,W.ONE_MINUS_SRC_ALPHA),W.depthMask(!1),W.drawElements(W.TRIANGLES,e,W.UNSIGNED_INT,J.solid*4),W.depthMask(!0),W.disable(W.BLEND))}(),lh()&&!hu()&&K(rh),ra.a>.01&&sl(n===0&&on.fur>0),_f(n,e.w),ro(e)}var mh=e=>o(e/2.4,-1,1),hh=`koi-niwa-perf-2`,gh=()=>({app:`koi-niwa`,version:1,savedAt:new Date().toISOString(),settings:{...w},pets:y.map(e=>({...e})),book:{...pi}}),_h=0;function eg(){clearTimeout(_h),_h=window.setTimeout(tg,400)}function tg(){clearTimeout(_h),_h=0;try{localStorage.setItem(`koi-niwa`,JSON.stringify(gh()))}catch{}}function ng(){_h&&tg()}function rg(e){try{localStorage.setItem(hh,String(e))}catch{}}var Q=function(e){let t=e,n=new Set;return{get:()=>t,set(e){if(!Object.keys(e).every(n=>Object.is(e[n],t[n]))){t={...t,...e};for(let e of n)e()}},subscribe(e){return n.add(e),()=>void n.delete(e)}}}({status:`loading`,settings:{...w},pets:y.map(e=>({...e})),book:{...pi},bookDot:!1,tab:null,hidden:!1,playing:!1,dark:!1,live:{state:`loading`},breath:null,veil:!1,toast:null,stats:null}),ig=null,ag=[`theme`,`bloom`,`wagasa`,`toro`,`shishi`,`turtle`,`glowShroom`],og=[`quality`,`gScale`,`gMsaa`,`gLeaves`,`gSoft`,`gSway`,`gFur`,`adapt`],sg=()=>Q.set({dark:z.phase===`night`||z.phase===`dusk`});function cg(){let e=ig;ig={...w},A.raining=w.weather===`rain`&&w.theme!==`winter`,A.misty=w.weather===`mist`,z.phase=w.time===`auto`?tr():w.time,sg(),function(e){for(;L.length>e;)L.pop();for(;L.length<e;)L.push(fn(L.length))}(w.fishN),e&&ag.some(t=>e[t]!==w[t])&&(_d.dirty=!0),e&&e.theme!==w.theme&&function(){T()&&(U.gustTimer=2.5,U.raft=.35,U.raftTimer=a(240,300));for(let e of U.leaves)e.life=Math.min(e.life,a(.5,4));if(!(w.leaves<=.01))for(let e=0;e<(w.theme===`sakura`?90:w.theme===`autumn`?34:8);e++){let t=fi();if(!t)break;if(e%2){let[e,n]=N();Object.assign(t,{x:e,z:n,y:.006,st:1,flat:1})}else t.y=a(.4,2.6)}}(),e&&og.some(t=>e[t]!==w[t])&&(an.scale=1,cn(devicePixelRatio),pp()),mn(),e?e.view!==w.view&&ni(w.view):ni(w.view,!0)}var lg=()=>{ig=null},ug={audio:null,refreshWeather:null};function dg(){R.hover=null,R.hoverTime=0}var fg=new Set([51,56,61,66,71,80,85]),pg=new Set([55,57,65,67,75,82,86,99]);function mg({code:e,wind:t}){let n=o(Math.round((.4+t/22)*10)/10,.2,2);return e===45||e===48?{weather:`mist`,wind:n}:e<51?{weather:`clear`,wind:n}:{weather:`rain`,rainAmt:fg.has(e)?.5:pg.has(e)?1.5:1,wind:n}}var hg=`koi-niwa-weather`;async function gg(e,t){let[n,r]=S[e],i=new URLSearchParams({latitude:String(n),longitude:String(r),current:`weather_code,wind_speed_10m`,timezone:`auto`}),a=new AbortController,o=()=>a.abort();t.addEventListener(`abort`,o);let s=setTimeout(o,1e4);try{let t=await fetch(`https://api.open-meteo.com/v1/forecast?${i}`,{signal:a.signal});if(!t.ok)throw Error(`Open-Meteo answered ${t.status}`);let{current:n}=await t.json(),r=Number(n?.weather_code??NaN),o=Number(n?.wind_speed_10m??NaN);if(!Number.isFinite(r)||!Number.isFinite(o))throw Error(`Open-Meteo sent an unexpected answer`);return{city:e,code:r,wind:o,at:Date.now()}}finally{clearTimeout(s),t.removeEventListener(`abort`,o)}}async function _g(e,t){let n=function(e){try{let t=JSON.parse(localStorage.getItem(hg)??`null`),n=t?Date.now()-t.at:NaN;return t?.city===e&&Number.isFinite(t.code)&&Number.isFinite(t.wind)&&n>=0&&n<216e5?t:null}catch{return null}}(e),r;if(n&&Date.now()-n.at<9e5)return n;try{r=await gg(e,t)}catch(e){if(n&&!t.aborted)return n;throw e}try{localStorage.setItem(hg,JSON.stringify(r))}catch{}return r}function e_(e){A.time+=e,function(e){H.fade>0&&(H.fade-=e,H.fade<=0&&(ti(H.target),I(`veil`,!1)));let t=mr[H.mode];if(H.mode===`under`){H.p=[t.p[0]+Math.sin(A.time*.11)*.16,t.p[1]+Math.sin(A.time*.23)*.022,t.p[2]+Math.sin(A.time*.07)*.08],H.a=t.a+Math.sin(A.time*.17)*.02;return}let n=0,r=1-Math.exp(-e*2.3);for(let e=0;e<3;e++){let i=t.p[e]-H.p[e];H.p[e]+=i*r,n+=Math.abs(i)}let i=t.a-H.a;H.a+=i*r,n+Math.abs(i)>8e-4&&(H.moved=!0)}(e),function(e){let t=ec;if(t.a+=((t.on&&t.t>-.6?1:0)-t.a)*Math.min(1,e*1.8),!t.on||(t.t+=e,t.t<0))return;if(t.t>=180){nc(!0);return}let n=t.t%12,r=e=>e*e*(3-2*e);t.r=.17+.56*(n<4?r(n/4):n<6?1:1-r((n-6)/6));let i=n<4?`in`:n<6?`hold`:`out`,a=Math.ceil((180-t.t)/60);(i!==t.phase||a!==t.minutes)&&(t.phase=i,t.minutes=a,I(`breath`))}(e),A.wet+=o(+!!A.raining-A.wet,-e*.7,e*.7);for(let t of L)pn(t,e);for(let t of R.fry)pn(t,e);(function(e){{let t=T()&&w.gusts&&w.wind>.05&&w.leaves>.01;if(U.gustTimer-=e,t&&U.gustTimer<0&&(U.gustLeft=a(4.5,7),U.gustTimer=a(20,38)),U.gustLeft=Math.max(0,U.gustLeft-e,T()&&U.clearing>8?.5:0),U.gust+=((t&&U.gustLeft>0?1:0)-U.gust)*Math.min(1,e*1.3),U.gust>.05){let t=e*(w.theme===`autumn`?9:34)*U.gust*w.leaves;for(t=(t|0)+ +(Math.random()<t%1);t--;){let e=fi();e&&(e.x=a(-3.4,1.6),e.y=a(.9,3),e.z=a(-5,-2.1),e.life=a(9,20))}}}U.nextLeaf-=e,U.nextLeaf<0&&(w.leaves>.01&&(fi(),Math.random()<.18&&fi()),U.nextLeaf=(w.theme===`sakura`?a(.06,.24):w.theme===`autumn`?a(.3,1.1):a(.7,3)*(A.raining?.65:1))/Math.max(.1,w.leaves));for(let t of U.leaves)if(t.st===0){t.ph+=t.fr*e,t.yaw+=t.spin*e,t.roll+=t.tum*e;let n=Math.sin(t.ph),r=(.1+.1*Math.sin(A.time*.5)+U.gust*(.75+.25*Math.sin(t.ph)))*w.wind;t.x+=(Math.cos(t.yaw)*Math.cos(t.ph)*t.am+r)*e,t.z+=(Math.sin(t.yaw)*Math.cos(t.ph)*t.am*.8+.04)*e,t.y-=t.vf*(.55+.75*n*n+(A.raining?.5:0))*e;let i=M(t.x,t.z),a=ft(t.x,t.z),o=a?lt+.006:i>0?.006:li(t.x,t.z)+ci(t.x,t.z)+.02;t.y<=o&&(t.y=o,t.st=i>0&&!a?1:2,t.st===1?(t.pet?Math.random()<.35&&j(t.x,t.z,.022,.004):(j(t.x,t.z,.05,.009),I(`plop`,t.x,.018)),t.dx=Math.cos(t.yaw)*.05,t.dz=Math.sin(t.yaw)*.04):t.life*=.6)}else if(t.flat=Math.min(1,t.flat+e*3),t.life-=e,t.st===1){t.dx+=(.012*Math.sin(A.time*.13+t.ph)-t.dx)*e*.5,t.dz+=(.01*Math.cos(A.time*.11+t.ph)-t.dz)*e*.5;for(let n of L){let r=t.x-n.x,i=t.z-n.z,a=Math.hypot(r,i);a<.16&&n.y>-.13&&(t.dx+=r/(a||1)*e*.25,t.dz+=i/(a||1)*e*.25,t.spin+=e*.5)}M(t.x,t.z)<.12&&(t.dx*=.9,t.dz*=.9,t.dx+=(M(t.x+.06,t.z)-M(t.x-.06,t.z))*e*.3,t.dz+=(M(t.x,t.z+.06)-M(t.x,t.z-.06))*e*.3),t.x+=t.dx*e,t.z+=t.dz*e,t.yaw+=t.spin*.06*e}U.leaves=U.leaves.filter(e=>e.life>0||(e.pet&&U.petals--,!1))})(e),function(e){if(!T())return;U.raftTimer-=e,U.raftTimer<0&&T()&&U.clearing<=0&&(U.clearing=13,U.raftTimer=a(240,300));let t=U.clearing>0;U.clearing=Math.max(0,U.clearing-e);let n=t?Math.min(1,(13-U.clearing)/2.5):0;if(U.x+=e*(.0075+n*.2),U.z+=e*(-.003+n*.03),U.raft=t?Math.max(.04,U.raft-e*.085):Math.min(1,U.raft+e/235),t)for(let t of U.leaves)t.pet&&t.st===1&&(t.dx+=(.24-t.dx)*e*.8,t.life=Math.min(t.life,U.clearing+a(0,2)))}(e),function(e){for(let t of of){t.life-=e,t.show=Math.max(0,t.show-e),t.k=o(t.k+(t.life>8?e*.7:-e*.13),0,1),t.vx+=(Math.sin(A.time*.06+t.slot*2)*.012-t.vx)*e*.2;let n=-.017,r=F(t.x,t.z);if(r<.34){let i=F(t.x+.08,t.z)-F(t.x-.08,t.z),a=F(t.x,t.z+.08)-F(t.x,t.z-.08);t.vx+=i*e*.35,n+=a*.12*(.34-r)/.34*2}for(let r of[...of,...w.lamps?ht.map(e=>({x:e[0],z:e[1]})):[]])if(r!==t){let i=t.x-r.x,a=t.z-r.z,o=Math.hypot(i,a);o<.36&&(t.vx+=(i||.01)/(o||1)*e*.05,n+=a/(o||1)*.014)}t.x+=t.vx*e,t.z+=n*e,t.yaw+=t.spin*e}for(let e=of.length;e--;)of[e].life<=0&&of.splice(e,1)}(e),function(e){let t=pu;if(!w.turtle||w.theme===`winter`)t.st=`bask`,t.p=[P[0],.078,P[1]];else if(t.e+=(t.te-t.e)*Math.min(1,e*(t.te<t.e?14:1.6)),t.look+=(Math.sin(A.time*.23)*.5+Math.sin(A.time*.61)*.2-t.look)*e,t.ph+=e*(t.st===`swim`?4.2:t.st===`bask`?0:7),t.st===`bask`)t.t-=e,t.p=[P[0],.078,P[1]],t.pit=.05,t.t<0&&mu();else if(t.st===`hide`)t.h-=e,t.h<0&&(t.st=`bask`,t.te=1);else if(t.st===`slide`){t.k+=e/1.5;let n=t.k,r=n<.55?n/.55*.17:.17+(n-.55)/.45*.24;t.p=[P[0]+Math.cos(t.yaw)*r,n<.55?.078-.03*n/.55:s(.048,-.1,((n-.55)/.45)**1.4),P[1]+Math.sin(t.yaw)*r],t.pit=n<.55?-.15:-.75,n>=.72&&!t.splashed&&(t.splashed=!0,j(t.p[0],t.p[2],.09,-.06),I(`plop`,t.p[0],.22),hi(`turtle`)),n>=1&&(t.splashed=!1,t.st=`swim`,t.t=a(28,55),t.goal=null)}else if(t.st===`swim`){t.t-=e;let n=t.t<0,r=n?[P[0]+.27,P[1]+.1]:t.goal;(!r||!n&&Math.hypot(r[0]-t.p[0],r[1]-t.p[2])<.15)&&(r=t.goal=N());let i=r[0]-t.p[0],a=r[1]-t.p[2],s=Math.hypot(i,a)||1;if(i/=s,a/=s,!n||s>.35){let e=t.p[0]+Math.cos(t.yaw)*.18,n=t.p[2]+Math.sin(t.yaw)*.18,r=F(e,n);if(r<.2){let t=F(e+.08,n)-F(e-.08,n),o=F(e,n+.08)-F(e,n-.08),s=Math.hypot(t,o)||1;i+=t/s*(.2-r)*9,a+=o/s*(.2-r)*9}}t.yaw+=o(l(Math.atan2(a,i)-t.yaw)*1.5,-1.1,1.1)*e;let c=.11+.03*Math.sin(t.ph);t.p[0]+=Math.cos(t.yaw)*c*e,t.p[2]+=Math.sin(t.yaw)*c*e,t.p[1]+=(-.1+.03*Math.sin(A.time*.4)-t.p[1])*e,t.pit*=1-e,n&&s<.16&&(t.st=`climb`,t.k=0,t.from=[...t.p])}else{t.k+=e/2.6;let n=Math.min(1,t.k),r=n*n*(3-2*n);t.yaw+=l(Math.atan2(P[1]-t.from[2],P[0]-t.from[0])-t.yaw)*e*3*(n<.7),t.p=[s(t.from[0],P[0],r),s(t.from[1],.078,Math.min(1,n*1.5)),s(t.from[2],P[1],r)],t.pit=.45*Math.sin(Math.min(1,n*1.3)*Math.PI),t.k>=1&&(t.st=`bask`,t.t=a(70,150),t.te=1)}}(e),function(e){let t=ra;if(t.a=o(t.a+(ia()?e*.9:-e*.9),0,1),t.a<=0)return;t.tw=Math.max(0,t.tw-e),t.bl=Math.max(0,t.bl-e),t.hap=Math.max(0,t.hap-e),t.nb-=e,t.rt-=e,t.nb<0&&(t.bl=.2,t.nb=a(2.5,6),Math.random()<.3&&(t.tw=Math.max(t.tw,.4))),t.rt<0&&(t.rl=Math.random()<.45?a(.14,.26)*(Math.random()<.5?1:-1):0,t.rt=a(3,8));let n=9,r=null;for(let e of L){let t=Math.hypot(e.x-na[0],e.z-na[2]-.5);t<n&&!ft(e.x,e.z)&&(n=t,r=e)}let i=-.12,c=.24;r&&n<2.1&&t.hap<=0&&(i=o(l(Math.atan2(r.z-na[2],r.x-na[0])-ea),-.75,.62),c=o(.22-.2*(1.3-n),-.02,.22)),t.kb>.05&&(i=s(i,-.3,t.kb),c=s(c,-.24,t.kb)),t.hap>0&&(c=.34);let u=Math.min(1,e*2.6);if(t.hy+=(i-t.hy)*u,t.hp+=(c-t.hp)*u,t.hr+=(t.rl-t.hr)*u,t.sw+=e*(1.2+(n<.7?1.5:0)),t.t-=e,t.ds===0)t.t<0&&t.a>.9&&(t.ds=1,t.k=0);else{t.k+=e*.86;let n=t.k;if(t.kb=f(0,1.4,n)*(1-f(3.6,5.2,n)),t.ka=f(1.05,1.8,n)*(1-f(3.15,3.8,n)),t.up=n>1.8&&n<3.1?Math.sin((n-1.8)/.65*Math.PI)**2*.34:0,t.dip=t.kb,n>1.75&&t.ds===1||n>2.42&&t.ds===2){let e=aa();if(j(e[0],e[2],.05,-.035),I(`plop`,e[0],.12),t.ds===1)hi(`paw`);else for(let t of L)Math.hypot(t.x-e[0],t.z-e[2])<.55&&(t.sp+=.25,t.gt=0);t.ds++}n>5.2&&(t.ds=0,t.kb=t.ka=t.up=t.dip=0,t.t=a(70,150))}}(e),function(e){let t=mp;if(!w.bird){t.st=`off`,t.t=a(60,120);return}t.ph+=e*(t.st===`sit`?0:52);let n=[...t.p];if(t.st===`off`){t.t-=e,t.t<0&&((A.raining||A.wet>.3||B.night>.4)&&!t.force?t.t=30:(t.force=!1,Object.assign(t,{st:`in`,k:0,a:[2.5,1.75,-5.4],c:[1.2,.75,-4.3],b:hp(),d:1.5,carry:!1}),t.p=[...t.a],I(`chirp`,1.2)));return}if(t.st===`sit`){if(t.t-=e,t.p=hp(),t.pit=.55+.05*Math.sin(A.time*3),t.yaw+=l((t.look??1.4)-t.yaw)*e*5,Math.random()<e*.7&&(t.look=1.5+a(-.9,.9)),t.t<0){let e=[-.2,-3.2];for(let n=0;n<60;n++){let n=N(),r=Math.hypot(n[0]-t.p[0],n[1]-t.p[2]);if(r>.5&&r<1.5&&of.every(e=>Math.hypot(e.x-n[0],e.z-n[1])>.3)){e=n;break}}let n=[...t.p];Object.assign(t,{st:`dive`,k:0,a:n,b:[e[0],-.03,e[1]],c:[s(n[0],e[0],.45),n[1]+.28,s(n[2],e[1],.45)],d:.62}),I(`chirp`,t.p[0])}return}t.k+=e/t.d;let r=Math.min(1,t.k);if(t.st===`under`){if(r>=1){let e=[t.b[0],0,t.b[2]];t.carry=Math.random()<.8,Object.assign(t,{st:`away`,k:0,a:e,c:[e[0]-.3,.75,e[2]-.1],b:[-2.9,1.7,-5],d:1.7}),j(e[0],e[2],.06,.03),I(`plop`,e[0],.14)}return}t.p=v(t.a,t.c,t.b,t.st===`in`?1-(1-r)**1.8:t.st===`dive`?r**1.35:r**1.25);let i=t.p.map((e,t)=>e-n[t]),c=Math.hypot(...i);if(c>1e-5&&(t.yaw=Math.atan2(i[2],i[0]),t.pit=Math.asin(o(i[1]/c,-1,1))),r>=1){if(t.st===`in`)t.st=`sit`,t.t=a(4,8);else if(t.st===`dive`){t.st=`under`,t.k=0,t.d=.5,t.p=[t.p[0],9,t.p[2]];let e=t.b[0],n=t.b[2];j(e,n,.08,-.085);for(let t=0;t<12;t++)j(e+a(-.16,.16),n+a(-.16,.16),.02,-.02);I(`plop`,e,.32),hi(`bird`);for(let t of L)Math.hypot(t.x-e,t.z-n)<.9&&(t.sp+=.4,t.gt=0)}else t.st=`off`,t.t=a(190,380)}}(e),function(e){if(H.mode===`under`)return;let t=B.night>.8&&!A.raining&&A.wet<.1;_i(`firefly`,t&&w.fireflies>0&&w.theme!==`winter`,e,5),_i(`moon`,t,e,5),_i(`fly`,sr.some(e=>e.st===`sit`),e,2),_i(`butt`,cr.some(e=>e.rest>0),e,2),_i(`bolt`,A.flash>.1,e,.01),_i(`petal`,U.gust>.6&&w.theme===`sakura`,e,1),_i(`maple`,U.gust>.6&&w.theme===`autumn`,e,1),_i(`snow`,w.theme===`winter`&&w.leaves>.05,e,3)}(e),function(e){if(!w.shishi)return;let t=ud;t.t-=e,t.ph===0?(t.a+=(.36-.12*o(1-t.t/7,0,1)-t.a)*Math.min(1,e*6),t.t<0&&(t.ph=1,t.v=0)):t.ph===1?(t.v-=e*9,t.a+=t.v*e,t.a<-.52&&(t.a=-.52,t.ph=2,t.t=1.15,I(`plop`,mt[0],.1))):t.ph===2?(Math.random()<e*22&&j(mt[0]+a(-.03,.03),mt[1]+.255+a(-.03,.05),a(.022,.04),-a(.012,.03)),t.t<0&&(t.ph=3,t.v=.4)):(t.v+=e*13,t.a+=t.v*e,t.a>.36&&(t.a=.36,t.v>1?(t.v*=-.22,I(`knock`,mt[0])):(t.ph=0,t.t=a(6.5,9.5)))),t.ph>=1&&t.ph<=2&&Math.random()<e*5&&j(mt[0],mt[1]+.16,.02,-.01)}(e),function(e){let t=gn;if(!w.frog||!ie())t.st=`gone`,t.t=2;else if(t.t-=e,t.st===`sit`){let e=en(t.pad);t.p=[e[0]-.02,e[1],e[2]+.03],t.pit=.3,t.t<0&&_n()}else if(t.st===`air`){t.k+=e/t.dur;let n=Math.min(1,t.k);if(t.p=[0,1,2].map(e=>s(t.from[e],t.to[e],n)),t.p[1]+=Math.sin(n*Math.PI)*t.hop,t.pit=Math.cos(n*Math.PI)*.85,t.k>=1){if(t.st=t.land,t.st===`gone`){hi(`frog`),j(t.to[0],t.to[2],.075,-.075);for(let e=0;e<9;e++)j(t.to[0]+a(-.14,.14),t.to[2]+a(-.14,.14),.02,-.018);I(`plop`,t.to[0],.3),t.t=a(14,32);for(let e of L)Math.hypot(e.x-t.to[0],e.z-t.to[2])<.8&&(e.sp+=.35,e.gt=0)}else j(t.to[0],t.to[2],.1,-.02),t.t=a(25,70),t.yaw=a(1.2,2.6)}}else t.t<0&&_n(hn[Math.random()*hn.length|0])}(e),function(e){let t=A.raining||A.wet>.3||B.night>.45||w.theme===`winter`;for(;sr.length>w.flies;)sr.pop();for(;sr.length<w.flies;)sr.push(lr(sr.length));for(;cr.length>w.butts;)cr.pop();for(;cr.length<w.butts;)cr.push(ur(cr.length));for(let t of sr)t.st!==`sit`&&dr(sr,t,e);for(let t of cr)t.rest>0||dr(cr,t,e);for(let n of sr)if(n.t-=e,t)n.st=`fly`,fr(n,[n.p[0]+.6,3.6,n.p[2]-.2],1.3,2,e),n.p[1]>3.3&&(n.p[1]=3.3,n.v=[0,0,0]),n.t=a(1,5),pr(n,e,5);else if(n.st===`sit`){let e=n.at();n.p=e,n.v=[0,0,0],(n.t<0||ar(n.pid)||L.some(t=>t.y>-.05&&Math.hypot(t.x-e[0],t.z-e[2])<.09))&&(n.st=`fly`,or(n),n.t=a(3,8),n.hov=null)}else if(n.t>0)n.ht-=e,(!n.hov||n.ht<0)&&(n.hov=[a(-1.9,1.7),a(.22,.75),a(-4,-2.3)],n.ht=a(.7,1.9)),fr(n,n.hov,1.7,5,e)<.3&&(n.p[1]+=Math.sin(A.time*6+n.ph)*6e-4),pr(n,e,9);else{if(ar(n.pid)){or(n),n.t=a(1,3);continue}let t=n.at(),r=fr(n,[t[0],t[1]+(Math.hypot(t[0]-n.p[0],t[2]-n.p[2])>.12?.1:0),t[2]],1.2,5,e);pr(n,e,7),r<.02&&(n.st=`sit`,n.t=a(6,18),t[1]<.05&&j(t[0],t[2],.02,.003))}for(let n of cr){if(n.t-=e,t){fr(n,[n.p[0]-.5,3.6,n.p[2]-.4],.9,1.6,e),n.p[1]>3.3&&(n.p[1]=3.3,n.v=[0,0,0]),n.rest=0,n.goal=null,n.ph+=e*16,pr(n,e,4);continue}if(n.rest>0){n.rest-=e,n.ph+=e*2.1,n.rest<=0&&(n.goal=null);continue}(!n.goal||n.t<0)&&(n.fl=Math.random()<.5&&oo.length?Math.random()*oo.length|0:-1,n.fl>=0&&cr.some(e=>e!==n&&e.fl>=0&&Math.hypot(...oo[e.fl].map((e,t)=>e-oo[n.fl][t]))<.25)&&(n.fl=-1),n.land=n.fl>=0,n.goal=n.land?oo[n.fl]:[a(-2.1,2),a(.3,1),a(-4.9,-2.5)],n.t=a(6,12)),n.ph+=e*(15+4*Math.sin(A.time*1.3+n.seed));let r=Math.hypot(...n.goal.map((e,t)=>e-n.p[t])),i=Math.min(1,r*1.5)*.3,o=fr(n,[n.goal[0]+Math.sin(A.time*2.3+n.ph*.05)*i,n.goal[1]+Math.sin(A.time*3.7+n.seed*2)*i*.8+Math.min(.12,r*.3),n.goal[2]+Math.cos(A.time*1.9)*i],.55,2.6,e);n.p[1]+=Math.max(0,Math.cos(n.ph))*e*.1*Math.min(1,r*3),pr(n,e,4),o<.045&&n.land?(n.rest=a(4,10),n.p=[n.goal[0],n.goal[1]+.012,n.goal[2]]):o<.12&&!n.land&&(n.goal=null)}}(e),function(e){if(function(e){z.clockCheck-=e,z.clockCheck<0&&(z.clockCheck=20,w.time===`auto`&&(z.phase=tr()));let t=er[z.phase],n=1-Math.exp(-e*1.5);z.litPhase===z.phase?z.sunFade=Math.min(1,z.sunFade+e*.9):(z.sunFade=Math.max(0,z.sunFade-e*1.6),z.sunFade<=0&&(z.litPhase=z.phase,B.L=c(t.L),I(`sunMoved`)));let r=nr(w.theme===`winter`&&w.weather===`rain`?.22:1)[w.theme];for(let e of[`sun`,`amb`,`sky`,`mist`])for(let i=0;i<3;i++)B[e][i]+=(t[e][i]*(r?r[e][i]:1)-B[e][i])*n;B.night+=(t.night-B.night)*n,B.lampK+=((w.lamps?Math.max(t.lamp,A.wet*.25):0)-B.lampK)*n}(e),A.mist+=o((A.misty?w.mistAmt:0)-A.mist,-e*.4,e*.4),A.raining&&A.wet>.8&&w.bolt){if(A.nextBolt-=e,A.nextBolt<0){A.nextBolt=a(16,42);let e=a(.45,.9);A.reducedMotion||(A.pulses=Math.random()<.5?[{d:0,a:e}]:[{d:0,a:e*.55},{d:.42,a:e}]),I(`thunder`,e,a(1.3,4.2))}}else A.nextBolt=Math.max(A.nextBolt,a(5,9));let t=0;for(let n of A.pulses)n.d-=e,n.d<=0&&(t=Math.max(t,n.a*Math.exp(n.d*5.5)*Math.min(1,-n.d*18+.2)));A.flash=t,A.pulses=A.pulses.filter(e=>e.d>-1.2)}(e),R.hover&&(R.hoverTime+=e);for(let t of R.pellets)t.t-=e,t.h>0&&(t.v-=e*3,t.h+=t.v*e,t.h<=0&&(t.h=0,j(t.x,t.z,.03,.012)));if(R.pellets=R.pellets.filter(e=>e.t>0),A.wet>.25){let t=e*170*A.wet*w.rainAmt;for(t=(t|0)+ +(Math.random()<t%1);t--;)j(a(de+.1,3),a(fe+.1,-1.1-.1),a(.015,.024),-a(.016,.036))}else if(Math.random()<e*.35){let[e,t]=N();j(e,t,.03,.006)}}var t_=null,n_=[],r_=!1,i_=null;da({create(){t_=W.getExtension(`EXT_disjoint_timer_query_webgl2`)},destroy(){for(let e of n_)W.deleteQuery(e);n_=[],r_=!1,i_=null}});function a_(){if(!t_||r_||n_.length>=4)return;let e=W.createQuery();W.beginQuery(t_.TIME_ELAPSED_EXT,e),n_.push(e),r_=!0}var o_=1/60,s_={waitMs:8e3,windowMs:18e4,maxLosses:4},c_=()=>new Promise(e=>{setTimeout(e,0)}),l_=document.querySelector(`canvas`),u_=document.querySelector(`pre`),d_=[],f_=e=>{d_.push(e),u_.textContent=d_.join(`
`)},p_=e=>{let t=[...e].sort((e,t)=>e-t),n=e=>t[Math.min(t.length-1,Math.floor(t.length*e))]??0;return{avg:e.reduce((e,t)=>e+t,0)/(e.length||1),p50:n(.5),p95:n(.95),p99:n(.99)}},m_=e=>e.toFixed(2).padStart(6);localStorage.clear();var h_=[],g_=[],__=0,e1=0,t1=0,n1=!1,r1=new MessageChannel,i1=[],a1=0,o1=!1,s1=()=>{o1||r1.port2.postMessage(0),o1=!0};r1.port1.onmessage=()=>{o1=!1;let e=performance.now();if(i1.length&&(l1||e>=a1)){let t=i1;i1=[],a1=Math.max(a1+1e3/60,e);for(let n of t)n.fn(e)}i1.length&&s1()};var c1=window.requestAnimationFrame.bind(window),l1=!1;window.requestAnimationFrame=e=>(e=>!document.hidden&&!l1?c1(e):(i1.push({fn:e}),s1(),i1.length))(t=>{let n=performance.now();e(t),l1&&$.readPixels(0,0,1,1,$.RGBA,$.UNSIGNED_BYTE,u1),n1&&(h_.push(performance.now()-n),t1&&g_.push(t-t1),t1=t)});var $,u1=new Uint8Array(4);(function(e,t){let n=new AbortController,{signal:r}=n,s=[],l=e=>{r.aborted||(console.error(e),Q.set({status:e instanceof la?`unsupported`:`error`}))};return async function(){Q.set({status:`loading`}),function(e){let t=e.getContext(`webgl2`,{antialias:!1,alpha:!1,powerPreference:`high-performance`});if(!t)throw new la(`WebGL2 is not available`);W=t,ua()}(e),an.auto=Math.max(+!!(matchMedia(`(pointer: coarse)`).matches&&Math.min(screen.width,screen.height)<1e3),function(){try{let e=Number(localStorage.getItem(hh));return e===1||e===2?e:0}catch{return 0}}()),an.scale=1,cn(devicePixelRatio),z.phase=z.litPhase=w.time===`auto`?tr():w.time,z.sunFade=1,Object.assign(B,structuredClone(er[z.phase]),{lampK:0}),B.L=c(B.L),A.nextBolt=a(7,14);for(let e of[iu,gl,fu,dl]){if(await c_(),r.aborted)return;e()}let n=await pa(r);if(r.aborted)return;if(!n)throw Error(`The graphics context was lost while starting`);pp(),lg(),cg(),function(){if(w.leaves<=.01)return;let e=w.theme;for(let t=0;t<(e===`sakura`?70:e===`autumn`?26:7);t++){let e=fi();if(!e)break;let[t,n]=N();Object.assign(e,{x:t,z:n,y:.006,st:1,flat:1,life:a(8,36)})}for(let t=0;t<(e===`sakura`?24:e===`autumn`?12:4);t++){let e=fi();e&&(e.y=a(.5,2.4))}}(),fh(!0);let u=t(e),d=function(e,t){let n=function(){let e=[],t=0,n=0,r=1/60,i=0;return{tick(i,a){return i>.002&&i<.1&&(e[t++%24]=i,t%8==0&&(r=[...e].sort((e,t)=>e-t)[Math.floor(e.length/3)])),++n<function(e,t){return t===`max`?1:t===`30`?Math.max(1,Math.round(e/30)):Math.max(1,Math.floor((e+15)/60))}(1/r,a)?!1:(n=0,!0)},steady(e){let t=Math.round(e/r)*r;if(t<=0||Math.abs(e-t)>r*.3)return e;i+=e-t;let n=i*.05;return i-=n,t+n},reset(){e=[],t=n=i=0},get hz(){return 1/r}}}(),r=0,i=0,a=0,s=0,c=0,l=0,u=!1,d={frames:0,time:0,cpu:0},f=e=>{r=requestAnimationFrame(f);let o=(e-i)/1e3;if(i=e,!n.tick(o,w.fps))return;let s=Math.max(0,(e-a)/1e3);a=e;try{p(s)}catch(e){m(),t(e)}};function p(t){let r=performance.now(),i=o(n.steady(t),0,.05);for(u&&(u=!1,pp()),w.stats&&a_(),e_(i),s=Math.min(s+i,.05);s>=o_;s-=o_)oc();q.mix=s/o_,fh(!1),w.stats&&function(e,t,r){d.frames++,d.time+=e,d.cpu+=performance.now()-t,d.time<.5||(Q.set({stats:{fps:Math.round(d.frames/d.time),hz:Math.round(n.hz),cpu:d.cpu/d.frames,gpu:r,width:W.drawingBufferWidth,height:W.drawingBufferHeight,msaa:on.msaa,lowered:an.scale<1,card:function(){let e=W.getExtension(`WEBGL_debug_renderer_info`),t=String(W.getParameter(e?e.UNMASKED_RENDERER_WEBGL:W.RENDERER)??``);return(/^ANGLE \([^,]*, (.*?)(?: \(0x[0-9A-F]+\))?(?: (?:Direct3D|OpenGL|Metal|Vulkan)[^,]*)?(?:,.*)?\)$/i.exec(t)?.[1]??t).replace(/^ANGLE Metal Renderer: /,``).trim()}()}}),d={frames:0,time:0,cpu:0})}(t,r,function(){if(!t_||!r_)return i_;for(W.endQuery(t_.TIME_ELAPSED_EXT),r_=!1;n_.length&&W.getQueryParameter(n_[0],W.QUERY_RESULT_AVAILABLE);){let e=n_.shift();W.getParameter(t_.GPU_DISJOINT_EXT)||(i_=Number(W.getQueryParameter(e,W.QUERY_RESULT))/1e6),W.deleteQuery(e)}return i_}()),e(),++l>30&&t<.2&&w.adapt&&function(e){(c=Math.max(0,c+(e>(w.fps===`30`?.042:.0235)?1:-.5)))<=32||(c=l=0,w.quality===`auto`&&an.auto<tn.length-1?(rg(++an.auto),cn(devicePixelRatio),pp()):an.scale>.5&&(an.scale=Math.max(.5,an.scale*.85),pp()))}(t)}function m(){cancelAnimationFrame(r),r=0}return{start(){r||=(c=l=s=0,n.reset(),a=i=performance.now(),requestAnimationFrame(f))},stop:m,fit(){u=!0},get running(){return r!==0}}}(u.frame,l);s.push(d.stop,u.dispose,function(){let e=0,t=0,n=n=>{clearTimeout(e),Q.set({toast:{...n,id:++t}}),e=window.setTimeout(()=>Q.set({toast:null}),3600)},r=[un(`sunMoved`,()=>{_d.dirty=!0,sg(),ug.audio?.sync()}),un(`wishInk`,mf),un(`wishesChanged`,()=>gs(`lamp`)),un(`petsChanged`,eg),un(`fed`,()=>Q.set({pets:y.map(e=>({...e}))})),un(`grownUp`,e=>n({kind:`grownUp`,name:e})),un(`found`,(e,t)=>{Q.set({book:{...pi},...t&&Q.get().tab!==`book`?{bookDot:!0}:{}}),t&&w.bookT&&n({kind:`found`,item:e}),eg()}),un(`breath`,()=>Q.set({breath:ec.on?{phase:ec.phase,minutes:ec.minutes}:null})),un(`calmDone`,()=>n({kind:`calmDone`})),un(`veil`,e=>Q.set({veil:e}))];return()=>{clearTimeout(e),Q.set({toast:null,veil:!1,breath:null}),r.forEach(e=>e())}}(),function(e,t,n){let r=[],i=0;return e.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),t.stop(),sa=!1,up=[],ng();let n=performance.now();r=[...r.filter(e=>n-e<s_.windowMs),n],r.length>=s_.maxLosses?Q.set({status:`lost`}):(Q.set({status:`recovering`}),clearTimeout(i),i=window.setTimeout(()=>Q.set({status:`lost`}),s_.waitMs))},{signal:n}),e.addEventListener(`webglcontextrestored`,async()=>{if(clearTimeout(i),!(r.length>=s_.maxLosses)){r.length>=2&&an.auto<tn.length-1&&(rg(++an.auto),cn(devicePixelRatio));try{if(!await pa(n)||n.aborted)return;pp(),fh(!0),Q.set({status:`ready`}),t.start()}catch(e){if(n.aborted)return;console.error(e),Q.set({status:`lost`})}}},{signal:n}),()=>clearTimeout(i)}(e,d,r)),function(t){let n=function(e){let t=null,n=null,r=null,i=!1,s=!1,c=!1,l=0,u=0,d=()=>{if(t)return t;let e=window.AudioContext??window.webkitAudioContext;return!e||c?null:(t=new e,r=t.createGain(),r.gain.value=0,r.connect(t.destination),n=function(e,t){let n=e.sampleRate,r=e=>440*2**((e-69)/12),i=e=>e[Math.random()*e.length|0],s=(t,n)=>{let r=e.createGain();return r.gain.value=t,r.connect(n),r},c=e.createDynamicsCompressor();c.threshold.value=-16,c.ratio.value=3,c.attack.value=.02,c.release.value=.4,c.connect(t);let l=s(1,c),u=s(1,c),d=s(.95,l),f=1,p=1,m=!1,h=e.currentTime+1,g=e.createBuffer(2,n*4|0,n);for(let e=0;e<2;e++){let t=g.getChannelData(e),r=0;for(let e=0;e<t.length;e++){let i=e/n,a=.55*Math.exp(-i*.9)+.06;r+=(Math.random()*2-1-r)*a,t[e]=r*Math.exp(-i*1.55)*Math.min(1,i*60)}}let _=e.createConvolver();_.buffer=g,_.connect(s(.55,c));let v=s(1,_),y=s(1,v),b=e.createDelay(2),ee=s(.32,b),x=e.createBiquadFilter();b.delayTime.value=.75,x.type=`lowpass`,x.frequency.value=1900,b.connect(x),x.connect(ee),x.connect(s(.26,l)),x.connect(s(.22,v));let S=s(1,b),C={};function te(t,i,a,o=0){let c=function(t){if(C[t])return C[t];let i=r(t),a=Math.max(8,Math.round(n/i-.5)),o=n*4.5|0,s=e.createBuffer(1,o,n),c=s.getChannelData(0),l=0,u=new Float32Array(a);for(let e=0;e<a;e++)l+=(Math.random()*2-1-l)*.42,u[e]=l;let d=a*.18|0,f=0;for(let e=0;e<a;e++)c[e]=u[e]-u[(e-d+a)%a],f+=c[e]/a;for(let e=0;e<a;e++)c[e]-=f;let p=.001**(1/(i*4.6));for(let e=a;e<o;e++)c[e]=p*.5*(c[e-a]+c[e-a-1<0?0:e-a-1]);let m=0;for(let e=0;e<o;e++)m=Math.max(m,Math.abs(c[e]));for(let e=0;e<o;e++)c[e]*=Math.min(1,(o-e)/(n*.5))/m;return C[t]={b:s,r:i/(n/(a+.5))}}(i),l=e.createBufferSource(),u=e.createBiquadFilter(),f=e.createGain(),p=e.createStereoPanner();l.buffer=c.b,l.playbackRate.value=c.r,u.type=`lowpass`,u.frequency.value=1100+a*5200,f.gain.setValueAtTime(0,t),f.gain.linearRampToValueAtTime(a*.5,t+.004),p.pan.value=o,l.connect(u),u.connect(f),f.connect(p),p.connect(d),p.connect(s(.5,y)),p.connect(s(.45,S)),l.start(t),l.stop(t+4.5)}function ne(t,n,i,a){let o=e.createGain(),c=e.createBiquadFilter();c.type=`lowpass`,c.Q.value=.3,c.frequency.setValueAtTime(380,t),c.frequency.linearRampToValueAtTime(900,t+i*.5),c.frequency.linearRampToValueAtTime(360,t+i),o.gain.setValueAtTime(0,t),o.gain.linearRampToValueAtTime(a,t+i*.38),o.gain.setValueAtTime(a,t+i*.6),o.gain.linearRampToValueAtTime(0,t+i+2.5),c.connect(o),o.connect(s(.55,d)),o.connect(s(.8,y));for(let[a,o]of[[-5,`triangle`],[5,`triangle`],[0,`sine`]]){let s=e.createOscillator();s.type=o,s.frequency.value=r(n),s.detune.value=a,s.connect(c),s.start(t),s.stop(t+i+2.6)}}let re=e.createBuffer(2,n*7|0,n);for(let e=0;e<2;e++){let t=re.getChannelData(e),r=0,i=0,a=0;for(let e=0;e<t.length;e++){let n=Math.random()*2-1;r=.99765*r+n*.099,i=.963*i+n*.2965,a=.57*a+n*1.0527,t[e]=(r+i+a+n*.1848)*.16}let o=n*.5|0;for(let e=0;e<o;e++){let n=e/o;t[e]=t[e]*Math.sqrt(n)+t[t.length-o+e]*Math.sqrt(1-n)}}let w=(t=1)=>{let n=e.createBufferSource();return n.buffer=re,n.loop=!0,n.loopEnd=6.5,n.playbackRate.value=t,n};function T(t,n,i,a){let o=e.createOscillator(),c=e.createOscillator(),l=e.createGain(),u=e.createOscillator(),f=e.createGain(),p=r(n);o.type=`sine`,c.type=`triangle`;for(let e of[o,c])e.frequency.setValueAtTime(p*.972,t),e.frequency.exponentialRampToValueAtTime(p,t+.16);u.frequency.value=4.7,f.gain.setValueAtTime(0,t),f.gain.linearRampToValueAtTime(p*.0075,t+Math.min(1.2,i*.7)),u.connect(f),f.connect(o.frequency),f.connect(c.frequency),l.gain.setValueAtTime(0,t),l.gain.linearRampToValueAtTime(a,t+.22),l.gain.linearRampToValueAtTime(a*.72,t+i*.7),l.gain.linearRampToValueAtTime(0,t+i+.35),o.connect(l),c.connect(s(.22,l));let m=w(),h=e.createBiquadFilter();h.type=`bandpass`,h.frequency.value=p*2,h.Q.value=2.2,m.connect(h),h.connect(s(.35,l)),l.connect(s(.55,d)),l.connect(s(.95,y));for(let e of[o,c,u,m])e.start(t),e.stop(t+i+.4)}let ie=(t,n,r,i,a)=>{let o=w(a),c=e.createBiquadFilter(),l=s(i,u);return c.type=t,c.frequency.value=n,c.Q.value=r,o.connect(c),c.connect(l),o.start(),l};ie(`bandpass`,520,.7,.045,.9),ie(`bandpass`,1500,.8,.018,1.13);let ae=[ie(`highpass`,2600,.4,0,1.3),ie(`bandpass`,900,.5,0,.8)];function E(t,n,r,i=a(520,1250)){let o=e.createOscillator(),c=e.createGain(),l=e.createStereoPanner();o.frequency.setValueAtTime(i,t),o.frequency.exponentialRampToValueAtTime(i*a(1.5,2.1),t+.07),c.gain.setValueAtTime(0,t),c.gain.linearRampToValueAtTime(n,t+.004),c.gain.exponentialRampToValueAtTime(4e-4,t+a(.09,.16)),l.pan.value=r,o.connect(c),c.connect(l),l.connect(u),l.connect(s(.7*f,_)),o.start(t),o.stop(t+.2)}let D=[[38,57,61,64,66],[35,54,57,62,66],[43,55,59,62,66],[40,55,59,62,64],[45,57,59,64,66]],oe=[[35,54,57,62,66],[43,55,59,62,66],[40,55,59,62,64],[42,54,57,61,64]],se=[62,64,66,69,71,74,76,78,81,83],ce=[[38,57,62,67,69],[43,55,58,62,67],[39,55,58,62,67],[46,50,58,62,67]],O=[62,63,67,69,70,74,75,79,81,82],le=se,ue=!1,de=0,fe=e.currentTime+.15,pe=4,me=fe+1,k=!1,A=0;function he(e,t){let n=k?.4:.52;if(te(e,t[0]+12,.34,-.15),te(e+1.125,t[1],.2,.2),Math.random()<.6&&te(e+3,t[2],.2,-.25),A>0){if(A--,Math.random()<.75){let t=i(ue?[74,75,79,81]:[74,76,78,81]);T(e+.75,t-(k?12:0),.75*3.2,.075),T(e+.75*4.4,t-(k?12:0)+(ue?{74:-4,75:-1,79:-4,81:-2}[t]??0:i([-2,-5,-3])),.75*2.6,.06)}}else{for(let r=0;r<16;r++){let s=r%4==0?1.35:r%2==0?1:.38;if(Math.random()>n*s)continue;if(pe=o(pe+i([-2,-1,-1,1,1,2,0]),0,le.length-1),r===0||r===8){let e=t.slice(1).map(e=>e%12);for(let t=0;t<4&&!e.includes(le[pe]%12);t++)pe=o(pe+(t%2?-t-1:t+1),0,le.length-1)}let c=e+r*.75/2+a(-.012,.018),l=a(.3,.52)*(r%4==0?1.12:.86)*(k?.8:1);te(c,le[pe],l,a(-.4,.4)),Math.random()<.07&&pe>1&&te(c+.07,le[pe-2],l*.6,.1)}Math.random()<.28&&(A=1)}}let j=(e,t,n,r,i)=>{e.gain.setValueAtTime(0,t),e.gain.linearRampToValueAtTime(n,t+r),e.gain.exponentialRampToValueAtTime(Math.max(1e-4,n*.001),t+r+i)},ge=(t,n,r,i,a,o,c=.003,l=0)=>{let u=e.createStereoPanner();u.pan.value=a;let f=u;if(l){let t=e.createBiquadFilter();t.type=`lowpass`,t.frequency.value=l,t.connect(u),f=t}u.connect(d),u.connect(s(o,y));for(let[a,o,s]of r){let r=e.createOscillator(),l=e.createGain();r.frequency.value=n*a,j(l,t,i*o,c,s),r.connect(l),l.connect(f),r.start(t),r.stop(t+c+s+.05)}},_e=(t,n,i,a=0)=>{let o=r(n),s=5.2-(n-48)*.055;if(ge(t,o,[[1,.62,s],[2.001,.26,s*.62],[3.004,.12,s*.42],[4.01,.055,s*.3],[5.02,.025,s*.2]],i*.42,a,.55,.006,900+i*2600),i>.2){let n=w(1),r=e.createGain(),a=e.createBiquadFilter();a.type=`lowpass`,a.frequency.value=420,j(r,t,i*.05,.002,.05),n.connect(a),a.connect(r),r.connect(d),n.start(t),n.stop(t+.08)}},et=(t,n,i,a,o=0)=>{let c=r(n),l=e.createOscillator(),u=e.createOscillator(),f=e.createGain(),p=e.createGain(),m=e.createStereoPanner(),h=e.createBiquadFilter();h.type=`lowpass`,h.frequency.value=2300,l.frequency.value=c,u.frequency.value=c,f.gain.setValueAtTime(c*1.1*i*3,t),f.gain.exponentialRampToValueAtTime(c*.06,t+.9),u.connect(f),f.connect(l.frequency),p.gain.setValueAtTime(0,t),p.gain.linearRampToValueAtTime(i*.26,t+.008),p.gain.exponentialRampToValueAtTime(i*.09,t+a*.8),p.gain.linearRampToValueAtTime(0,t+a+.25),m.pan.value=o,l.connect(h),h.connect(p),p.connect(m),m.connect(d),m.connect(s(.28,y));for(let e of[l,u])e.start(t),e.stop(t+a+.3)},tt=(e,t,n,i=0)=>ge(e,r(t),[[1,.6,2.4],[3.01,.2,1],[6.27,.07,.35],[9.1,.03,.15]],n*.3,i,.6,.001),nt=(e,t,n,r=0)=>ge(e,t,[[1,.75,.55],[2.76,.1,.16],[3.93,.16,.09],[9.2,.05,.03]],n*.42,r,.3,.001),rt=(e,t,n)=>ge(e,2870,t?[[1,.5,1.5],[1.52,.3,1.1],[2.31,.18,.6]]:[[1,.5,.07],[1.52,.35,.05],[2.31,.2,.04]],n*.12,.25,.5,.001),it=(t,n,i,a)=>{let o=e.createOscillator(),s=e.createGain(),c=e.createBiquadFilter();o.type=`triangle`,o.frequency.value=r(n),c.type=`lowpass`,c.frequency.value=420,s.gain.setValueAtTime(0,t),s.gain.linearRampToValueAtTime(a,t+.02),s.gain.setValueAtTime(a*.8,t+i*.7),s.gain.linearRampToValueAtTime(0,t+i),o.connect(c),c.connect(s),s.connect(d),o.start(t),o.stop(t+i+.05)},at=(t,n)=>{let r=e.createOscillator(),i=e.createGain();r.frequency.setValueAtTime(115,t),r.frequency.exponentialRampToValueAtTime(44,t+.11),j(i,t,n,.003,.22),r.connect(i),i.connect(d),r.start(t),r.stop(t+.3)},ot=(t,n,r,i,o,c=0)=>{let l=w(1.2),u=e.createBiquadFilter(),f=e.createGain();u.type=n,u.frequency.value=r,u.Q.value=.8,j(f,t,i,.002,o),l.connect(u),u.connect(f),f.connect(d),c&&f.connect(s(c,y)),l.start(t,a(0,5)),l.stop(t+o+.05)},M=(e,t,n)=>{for(let r=e;r<e+t;r+=a(.03,.35))ot(r,`highpass`,a(1800,5e3),n*a(.3,1),.006)},st=e=>{ot(e,`lowpass`,300,.35,.12),M(e+.05,.9,.1)},N=0,ct=(e,t)=>e.reduce((e,n)=>Math.abs(n-t)<Math.abs(e-t)?n:e),lt={garden(e,t){ue=!1,le=se;let n=k?oe:D,r=n[t%n.length];return r.slice(1).forEach((t,n)=>ne(e,t,6,(k?.036:.032)*(n>2?.7:1))),ne(e,r[0],6,.075),t>0&&he(e,r),6},sakura(e,t){ue=!0,le=O;let n=ce[t%ce.length];return n.slice(1).forEach((t,n)=>ne(e,t,6,.032*(n>2?.7:1))),ne(e,n[0],6,.075),t>0&&he(e,n),6},piano(e,t){let n=[[38,54,57,61,66],[35,50,57,61,62],[43,50,59,62,66],[45,52,59,62,64],[38,54,57,61,69],[42,52,57,61,64],[43,50,59,62,69],[45,50,55,59,64]][t%8];if(_e(e,n[0],.42,-.2),_e(e+.015,n[0]+12,.22,-.2),[1,2,3,2,4,3,2].forEach((t,r)=>{(r<3||Math.random()<.72)&&_e(e+.84*(r+1)*.5*2*.5+a(-.01,.015)+.42,n[t],a(.13,.22),-.1)}),t%8>0){let t=[66,69,71,73,74,76,78,81,83],r=2+(Math.random()*3|0),o=.84*(Math.random()<.5?1:2),s=N||74;for(let c=0;c<r&&o<5.88;c++)s=ct(c===0?n.slice(1).map(e=>e+12).filter(e=>e>65):t,s+i([-4,-2,-2,2,3,5])),_e(e+o+a(0,.02),s,a(.26,.42),.15),o+=.84*i([.5,1,1,1.5,2]);N=s}return ne(e,n[2],6.72,.012),6.72},lofi(e,t){let n=60/74,r=.17*n,o=[[50,53,57,60,64],[43,53,57,59,64],[48,52,55,59,62],[45,52,55,58,61]][t%4];if(M(e,n*4,.022),et(e,o[1],.5,n*2.2,-.15),o.slice(2).forEach((t,r)=>et(e+.012*r,t,.42,n*2.2,.1*r)),Math.random()<.7&&o.slice(2).forEach((t,i)=>et(e+n*2.5+r+.01*i,t,.3,n*1.1,.1*i)),it(e,o[0]-12,n*1.6,.3),it(e+n*2.5+r,o[0]-12+(Math.random()<.5?7:0),n*1.1,.24),t>0){at(e,.55),Math.random()<.6&&at(e+n*1.5+r,.28),at(e+n*2.5+r,.42);for(let t of[1,3])ot(e+n*t+.012,`bandpass`,1500,.16,.13,.25),ot(e+n*t+.012,`highpass`,3800,.05,.1);for(let t=0;t<8;t++)ot(e+n*t*.5+(t%2?r:0),`highpass`,7600,t%2?.02:.034,.035)}if(t%8>1){let t=[67,69,72,74,76,79,81],o=N||74;for(let s=0;s<8;s++)Math.random()<(s%2?.26:.34)&&(o=ct(t,o+i([-5,-3,-2,2,3,4])),et(e+n*s*.5+(s%2?r:0)+.01,o,a(.26,.4),n*.9,.25));N=o}return n*4},box(e,t){let n=[[55,59,62],[52,55,59],[48,52,55],[50,54,57],[55,59,62],[47,50,54],[48,52,57],[50,54,60]][(t/2|0)%8];if(tt(e,n[0]+12,.42,-.3),tt(e+.46,n[1]+12,.24,-.1),tt(e+.92,n[2]+12,.24,-.1),t>1){let t=[74,76,79,81,83,86,88,91],r=N||83;[[0,1,2],[0,2],[0,1.5,2],[0,.5,1,2]][Math.random()*4|0].forEach((o,s)=>{r=ct(s?t:n.map(e=>e+24).concat(n.map(e=>e+36)).filter(e=>e>73&&e<92),r+i([-5,-3,-2,2,3,5])),tt(e+.46*o+a(0,.012),r,a(.42,.62),.2)}),N=r}return .46*3*(t%16==15?1.35:1)},moon(e,t){let n=[[33,52,57,59,64],[29,53,57,60,64],[36,52,55,60,62],[31,50,55,59,62]][t%4];if(ne(e,n[0]+12,11,.085),n.slice(1).forEach((t,n)=>ne(e+n*.4,t,11,.03)),t>0){let t=[69,72,74,76,79,81,84],r=N||76,o=a(.6,1.6);for(;o<8.6;){let n=i([1.1,1.6,2.2,3]);r=ct(t,r+i([-5,-3,-2,2,3,5])),T(e+o,r,n,a(.05,.085)),o+=n+i([.15,.3,1.2])}N=r,Math.random()<.6&&te(e+a(1,5),n[2]+12,.16,-.4),Math.random()<.4&&te(e+a(5,9),n[3]+12,.14,.4)}return 11},ranat(e,t){let n=e=>262*2**(e/7),r=[0,1,2,4,5],s=e=>{let t=Math.floor(e/5);return r[e-t*5]+t*7},c=N||7,l=[0,0,4,1][(t/2|0)%4];for(let r=0;r<8;r++)if(r===7||Math.random()<.86){c=o(c+i([-2,-1,-1,1,1,2]),4,13),r===7&&(c=ct([5,7,9,10,12],c));let l=n(s(c)),u=a(.34,.5)*(r%4==3?1.2:1);if(nt(e+.4*r,l,u,.15),nt(e+.4*r+.004,l/2,u*.8,-.15),r===7&&t%2)for(let t=1;t<9;t++)nt(e+.4*r+t*.062,t%2?l/2:l,u*(.55-.045*t),t%2?-.15:.15);else Math.random()<.16&&nt(e+.4*r+.2,n(s(c+i([-1,1]))),u*.6,.15)}return N=c,rt(e+.4*3,!0,.5),rt(e+.4*7,!1,.6),nt(e,n(l-7),.3,-.3),nt(e+1.6,n(l-7),.22,-.3),ne(e,48+[0,0,7,2][(t/2|0)%4],3.2,.02),3.2}},ut={garden:1,sakura:1,piano:1.7,lofi:.46,box:1.5,moon:1,ranat:1.7},dt=`garden`,ft=!1;function pt(t){if(t===dt&&ft)return;let n=e.currentTime,r=[d,y,S];ft&&r.forEach(e=>{e.gain.cancelScheduledValues(n),e.gain.setValueAtTime(e.gain.value,n),e.gain.linearRampToValueAtTime(0,n+.45)}),setTimeout(()=>r.forEach(e=>e.disconnect()),ft?1500:0);let i=ut[t];d=s(.95*i,l),y=s(i,v),S=s(1,b),dt=t,de=0,A=0,N=0,fe=n+(ft?1.35:.9),st(n+(ft?.55:.1)),ft=!0}return{comp:c,change:pt,chime(t){let n=e.currentTime+.01;[[1,.5,2.6],[2.76,.22,1.4],[5.4,.08,.6]].forEach(([r,i,a])=>{let o=e.createOscillator(),c=e.createGain(),l=e.createStereoPanner();o.frequency.value=660*r,j(c,n,i*.16,.003,a),l.pan.value=t,o.connect(c),c.connect(l),l.connect(u),l.connect(s(.8*f,_)),o.start(n),o.stop(n+a+.05)})},purr(t){let n=e.currentTime+.02,r=w(.7),i=e.createBiquadFilter(),a=e.createGain(),o=e.createGain(),s=e.createOscillator(),c=e.createGain(),l=e.createStereoPanner();i.type=`lowpass`,i.frequency.value=230,s.frequency.value=25,c.gain.value=.5,o.gain.value=.5,s.connect(c),c.connect(o.gain),a.gain.setValueAtTime(0,n),a.gain.linearRampToValueAtTime(.5,n+.25),a.gain.setValueAtTime(.5,n+1.5),a.gain.linearRampToValueAtTime(0,n+2.1),l.pan.value=t,r.connect(i),i.connect(o),o.connect(a),a.connect(l),l.connect(u);for(let e of[r,s])e.start(n),e.stop(n+2.2)},chirp(t){let n=e.currentTime+.02;for(let r=0;r<3;r++){let i=n+r*.17,a=e.createOscillator(),o=e.createGain(),c=e.createStereoPanner();a.frequency.setValueAtTime(5200,i),a.frequency.exponentialRampToValueAtTime(6300,i+.03),a.frequency.exponentialRampToValueAtTime(4700,i+.1),j(o,i,.05,.008,.1),c.pan.value=t,a.connect(o),o.connect(c),c.connect(u),c.connect(s(.6*f,_)),a.start(i),a.stop(i+.14)}},schedule(t){for(;fe<t;)fe+=lt[dt](fe,de++);for(;h<t;){if(m&&!k){let t=a(3900,4700),n=a(-.8,.8),r=3+Math.random()*3|0,i=e.createOscillator(),o=e.createGain(),s=e.createStereoPanner(),c=a(.004,.011);i.frequency.value=t,s.pan.value=n,o.gain.setValueAtTime(0,h);for(let e=0;e<r;e++){let t=h+e*.062;o.gain.setValueAtTime(0,t),o.gain.linearRampToValueAtTime(c,t+.012),o.gain.linearRampToValueAtTime(0,t+.042)}i.connect(o),o.connect(s),s.connect(u),i.start(h),i.stop(h+r*.062+.05)}h+=a(.16,.7)}for(;me<t;)E(me,a(.012,.04),a(-.8,.8)),me+=k?a(.08,.4):a(.9,4.5)},vols(t,n,r,i,a=`garden`){pt(a),f=n,p=r,m=i;let o=e.currentTime;l.gain.setTargetAtTime(t,o,.08),u.gain.setTargetAtTime(n,o,.08),v.gain.setTargetAtTime(t,o,.08),this.rain(k)},skipTo(e){fe<e&&(fe=e+.1),h<e&&(h=e+.2),me<e&&(me=e+.2)},rain(t,n=e.currentTime){k=t,ae.forEach((e,r)=>{e.gain.cancelScheduledValues(n),e.gain.setTargetAtTime(t?[.1,.085][r]*Math.min(1.5,.35+.65*p):0,n,1.1)})},knock(t){let n=e.currentTime+.01,r=e.createStereoPanner();r.pan.value=t,r.connect(u),r.connect(s(.8*f,_));for(let[t,i,a]of[[610,.2,.11],[1130,.1,.06],[1980,.05,.03]]){let o=e.createOscillator(),s=e.createGain();o.frequency.setValueAtTime(t*1.05,n),o.frequency.exponentialRampToValueAtTime(t,n+.03),s.gain.setValueAtTime(0,n),s.gain.linearRampToValueAtTime(i,n+.002),s.gain.exponentialRampToValueAtTime(3e-4,n+a),o.connect(s),s.connect(r),o.start(n),o.stop(n+a+.02)}},thunder(t,n){let r=e.currentTime+n,i=w(.5),o=e.createBiquadFilter(),c=e.createGain(),l=e.createStereoPanner();o.type=`lowpass`,o.Q.value=.6,o.frequency.setValueAtTime(260,r),o.frequency.exponentialRampToValueAtTime(70,r+5),l.pan.value=a(-.5,.5),c.gain.setValueAtTime(0,r);let d=r;for(let e=0;e<7;e++)d+=a(.15,.7),c.gain.linearRampToValueAtTime(t*a(.25,.8)*Math.exp(-e*.34),d);c.gain.linearRampToValueAtTime(0,d+2.4),i.connect(o),o.connect(c),c.connect(l),l.connect(u),l.connect(s(.5*f,_)),i.start(r),i.stop(d+2.5)},plop(t,n){let r=e.currentTime;E(r+.01,n,t,a(300,460)),E(r+.06,n*.5,t,a(560,820))}}}(t,r),t)},f=()=>{i&&t&&n&&t.state===`running`&&(n.skipTo(t.currentTime),n.schedule(t.currentTime+2.2))},p=e=>{clearTimeout(u),u=window.setTimeout(()=>{i||t?.suspend()},e)},m=e=>void t?.resume().then(()=>{c||e?.()},()=>{}),h=()=>{if(!n)return;n.rain(A.raining);let e=e=>(e/.8)**1.6,t=z.phase===`night`&&w.theme!==`winter`;n.vols(e(w.volM),1.7*e(w.volN),w.rainAmt,t,ne(w))},g=[un(`plop`,(e,t)=>{i&&n?.plop(mh(e),t)}),un(`knock`,e=>{i&&n?.knock(mh(e))}),un(`chime`,e=>{i&&n?.chime(mh(e))}),un(`purr`,e=>{i&&n?.purr(mh(e))}),un(`chirp`,e=>{i&&n?.chirp(mh(e))}),un(`thunder`,(e,t)=>{i&&n?.thunder(e,t)})];return{get on(){return i},toggle(){let t=d();t&&r&&(i=!i,clearTimeout(u),clearInterval(l),r.gain.cancelScheduledValues(t.currentTime),i?(m(f),h(),r.gain.setTargetAtTime(1.45,t.currentTime,.5),l=window.setInterval(f,300)):(r.gain.setTargetAtTime(0,t.currentTime,.25),p(1500)),e(i))},sync:h,setHidden(e){s=e,t&&i&&(s?t.suspend():m(f))},prime(){d()&&!i&&m(()=>p(800))},bell(){let e=d();e&&m(()=>{(function(e){let t=e.currentTime+.05;for(let n=0;n<3;n++)for(let[r,i,a]of[[1,.2,5],[2.01,.1,3.6],[2.74,.07,2.6],[5.1,.03,1.2]]){let o=e.createOscillator(),s=e.createGain(),c=t+n*2.6;o.frequency.value=392*r,s.gain.setValueAtTime(0,c),s.gain.linearRampToValueAtTime(i*.8,c+.008),s.gain.exponentialRampToValueAtTime(2e-4,c+a),o.connect(s).connect(e.destination),o.start(c),o.stop(c+a)}})(e),p(11500)})},dispose(){c=!0,i=!1,clearInterval(l),clearTimeout(u),g.forEach(e=>e()),t?.close().catch(()=>{}),t=n=r=null}}}(e=>{w.sound=e,Q.set({playing:e,settings:{...w}}),eg()});if(ug.audio=n,ug.refreshWeather=function(e){let t=0,n=null,r=()=>{clearTimeout(t),n?.abort()};async function i(){if(r(),!w.live||e.aborted)return;let a=n=new AbortController,{city:o}=w;Q.get().live.state!==`ok`&&Q.set({live:{state:`loading`}});let s=9e5;try{let e=await _g(o,a.signal);if(a.signal.aborted)return;Object.assign(w,mg(e)),Q.set({settings:{...w},live:{state:`ok`,wind:Math.round(e.wind),at:e.at}}),cg(),ug.audio?.sync(),eg()}catch{if(a.signal.aborted)return;Q.set({live:{state:`failed`}}),s=6e4}t=window.setTimeout(i,s)}return e.addEventListener(`abort`,r,{once:!0}),i(),()=>void i()}(r),s.push(()=>n.dispose()),w.sound){let e=[`click`,`keydown`],t=()=>{for(let n of e)removeEventListener(n,t);n.on||n.toggle()};for(let n of e)addEventListener(n,t,{signal:r})}let i=matchMedia(`(prefers-reduced-motion: reduce)`),c=()=>{A.reducedMotion=i.matches};c(),i.addEventListener(`change`,c,{signal:r});let l=new ResizeObserver(()=>{t.fit()});l.observe(e),s.push(()=>l.disconnect()),document.addEventListener(`visibilitychange`,()=>{n.setHidden(document.hidden),document.hidden&&ng()},{signal:r}),addEventListener(`pagehide`,ng,{signal:r})}(d),function(e,t){let n=null;e.addEventListener(`pointerdown`,t=>{t.isPrimary&&(n={x:t.clientX,y:t.clientY,panX:V.panX,panY:V.panY,dragging:!1},e.setPointerCapture(t.pointerId))},{signal:t}),e.addEventListener(`pointermove`,e=>{if(e.pointerType===`mouse`&&function(e,t){let[n,r]=ri(e,t),i=gr(n,r);!i||M(i[0],i[1])<.1?dg():((!R.hover||Math.hypot(R.hover[0]-i[0],R.hover[1]-i[1])>.25)&&(R.hoverTime=0),R.hover=i)}(e.clientX,e.clientY),!n||!e.isPrimary)return;let t=e.clientX-n.x,r=e.clientY-n.y;Math.hypot(t,r)>9&&(n.dragging=!0),n.dragging&&function(e,t,n,r){let{rect:i,w:a,h:s}=V,c=1-i[2],l=1-i[3];c>.02&&(V.panX=o(e-n/a*i[2]/c,0,1)),l>.02&&(V.panY=o(t-r/s*i[3]/l,0,1)),ei()}(n.panX,n.panY,t,r)},{signal:t}),e.addEventListener(`pointerup`,e=>{e.isPrimary&&(n&&!n.dragging&&!ec.on&&function(e,t){let[n,r]=ri(e,t),o=gr(n,r),s=(n,r)=>{let i=ii(n[0],n[1],n[2]);return Math.hypot(i[0]-e,i[1]-t)<r};if(H.mode!==`under`){if(ra.a>.6&&s([na[0]-.05,na[1]+.1,na[2]+.05],54)){ra.tw=1.2,ra.hap=2.4,ra.rl=Math.random()<.5?.24:-.24,ra.rt=3,I(`purr`,na[0]),hi(`cat`),I(`hearts`,[na[0],na[1]+.26,na[2]]);return}let e=of.find(e=>s([e.x,.1,e.z],36));if(e){e.show=6;return}if(w.turtle&&w.theme!==`winter`&&(pu.st===`bask`||pu.st===`hide`)&&s(pu.p,38)){{let e=pu;e.st===`bask`?Math.random()<.3?mu():(e.st=`hide`,e.te=0,e.h=a(3.5,6.5)):e.st===`hide`&&mu()}return}if(gn.st===`sit`&&s(gn.p,30)){_n();return}let t=gr(n,r,lt);if(t&&ft(t[0],t[1]))return}if(!o)return;let[c,l]=o;if(!(M(c,l)<.05||Math.hypot(c-H.p[0],l-H.p[2])>7)){if(j(c,l,.055,-.05),I(`plop`,c,.16),ra.a>.9&&ra.ds===0){let e=aa();Math.hypot(e[0]-c,e[2]-l)<.75&&(ra.t=Math.min(ra.t,.7))}for(let e=0;e<6&&R.pellets.length<30;e++){let e=a(0,i),t=a(.02,.17);R.pellets.push({x:c+Math.cos(e)*t,z:l+Math.sin(e)*t,h:a(.05,.22),v:0,t:22})}}}(e.clientX,e.clientY),n=null)},{signal:t}),e.addEventListener(`pointercancel`,()=>{n=null},{signal:t}),e.addEventListener(`pointerleave`,dg,{signal:t})}(e,r),Q.set({status:`ready`}),d.start()}().catch(l),{dispose(){n.abort(),ec.on&&nc(),ng();for(let e of s.reverse())e();s.length=0,function(){if(sa)for(let e of oa)e.destroy();sa=!1}(),ug.audio=ug.refreshWeather=null}}})(l_,function(e){let t=document.createElement(`div`);t.className=`overlay`,t.setAttribute(`aria-hidden`,`true`),e.after(t);let n=e=>{let n=document.createElement(`div`);return n.className=e,t.append(n),n},r=y.map(()=>n(`tag`)),i=Array.from({length:6},()=>n(`tag wish`)),a=new Set,s=(e,t)=>{let n=window.setTimeout(()=>{a.delete(n),e()},t);a.add(n)},c=(e,t,n,r,i)=>{e.classList.toggle(`on`,t!==null),t!==null&&(e.textContent!==t&&(e.textContent=t),e.style.transform=`translate(${n|0}px, ${r|0}px) translate(-50%, ${i})`)},l=un(`hearts`,e=>{for(let t=0;t<3;t++)s(()=>{let[r,i]=ii(e[0],e[1],e[2]),a=n(`heart`);a.innerHTML=`<svg viewBox="0 0 24 24"><path d="M12 20.5C5 15.5 2.5 12 2.5 8.5A4.8 4.8 0 0 1 12 6.8a4.8 4.8 0 0 1 9.5 1.7c0 3.5-2.500 7-9.500 12Z"/></svg>`,a.style.left=`${r+(t-1)*15}px`,a.style.top=`${i-10}px`,s(()=>a.remove(),1700)},t*230)});return{frame(){i.forEach((e,t)=>{let n=of.find(e=>e.slot===t);if(!n||n.show<=0){c(e,null,0,0,``);return}let[r,i]=ii(n.x,.26,n.z);c(e,n.t,o(r,80,V.w-80),i,`-100%`)});let e=Q.get().tab===`fish`;r.forEach((t,n)=>{let r=e&&y[n].name?L.find(e=>e.id===n):void 0;if(!r){c(t,null,0,0,``);return}let[i,a]=ii(r.sx[5],H.mode===`under`?r.y+.05:0,r.sz[5]),o=i>10&&i<V.w-10&&a>10&&a<V.h-10&&!ft(r.sx[5],r.sz[5]);c(t,o?y[n].name:null,i,a,`-34px`)})},dispose(){l(),a.forEach(clearTimeout),t.remove()}}}),await new Promise(e=>{let t=Q.subscribe(()=>{Q.get().status===`ready`&&(t(),e())})}),$=l_.getContext(`webgl2`);var d1=$.getExtension(`WEBGL_debug_renderer_info`);f_(`GPU  ${d1?$.getParameter(d1.UNMASKED_RENDERER_WEBGL):$.getParameter($.RENDERER)}`),f_(`page ${innerWidth}x${innerHeight} dpr ${devicePixelRatio}  cores ${navigator.hardwareConcurrency}  visible ${document.visibilityState}`);var f1=$.getExtension(`EXT_disjoint_timer_query_webgl2`);f_(`GPU timer ${f1?`yes`:`no`}`);var p1=[],m1={},h1=e=>{if(!e)return`final picture`;for(let[t,n]of Object.entries(Z))if(`work`in n?n.work===e||n.versions.some(t=>t.fbo===e):n.f===e||n.r===e)return t;return q.fbo.includes(e)?`waves`:e===_d.fbo?`shadow map`:`other`},g1=$.bindFramebuffer.bind($),_1=!1,e0=()=>{_1&&$.endQuery(f1.TIME_ELAPSED_EXT),_1=!1};$.bindFramebuffer=(e,t)=>{if(f1&&n1&&!l1&&e!==$.READ_FRAMEBUFFER){e0();let e=$.createQuery();$.beginQuery(f1.TIME_ELAPSED_EXT,e),_1=!0,p1.push({q:e,name:h1(t)})}g1(e,t)};for(let e of[`drawElements`,`drawElementsInstanced`,`drawArrays`]){let t=$[e].bind($);$[e]=(...n)=>{__++,e1+=e===`drawArrays`?0:n[1]/3*(n[4]??1),t(...n)}}var t0=()=>{for(;p1.length&&$.getQueryParameter(p1[0].q,$.QUERY_RESULT_AVAILABLE);){let{q:e,name:t}=p1.shift();m1[t]=(m1[t]??0)+$.getQueryParameter(e,$.QUERY_RESULT)/1e6,$.deleteQuery(e)}};async function n0(e,t){Object.assign(w,re,t,{adapt:!1,fps:`max`}),cg(),await new Promise(e=>setTimeout(e,1e3)),l1=!0,await new Promise(e=>setTimeout(e,500)),g_=[],t1=0,n1=!0,await new Promise(e=>setTimeout(e,3e3)),n1=l1=!1,e0(),t0();let n=p_(g_);f_(`${e.padEnd(18)} ${m_(n.avg)} ms a frame, p99${m_(n.p99)}  (${(1e3/n.avg).toFixed(0)} fps)`)}async function r0(e,t,n=6){Object.assign(w,re,t),cg(),await new Promise(e=>setTimeout(e,1500)),h_=[],g_=[],__=e1=t1=0;for(let e of Object.keys(m1))delete m1[e];n1=!0;let r=setInterval(t0,5),i=performance.now();await new Promise(e=>setTimeout(e,n*1e3)),n1=!1,e0();let a=(performance.now()-i)/1e3;await new Promise(e=>setTimeout(e,400)),t0(),clearInterval(r);let o=g_.length+1,s=p_(g_),c=p_(h_),l=Object.entries(m1).map(([e,t])=>[e,t/o]).sort((e,t)=>t[1]-e[1]);f_(``),f_(`${e}  canvas ${l_.width}x${l_.height}`),f_(`  fps ${(o/a).toFixed(1)}  gap p50${m_(s.p50)} p95${m_(s.p95)} p99${m_(s.p99)}  late ${g_.filter(e=>e>s.p50*1.5).length}/${o}`),f_(`  cpu avg${m_(c.avg)} p95${m_(c.p95)}   draws ${(__/o).toFixed(0)}  triangles ${(e1/o/1e3).toFixed(0)}k`),f_(`  gpu total${m_(l.reduce((e,[,t])=>e+t,0))}   ${l.map(([e,t])=>`${e} ${t.toFixed(2)}`).join(`  `)}`)}await r0(`auto day`,{}),await r0(`sharp day`,{quality:`sharp`}),await r0(`sharp sakura`,{quality:`sharp`,theme:`sakura`}),await r0(`sharp night rain`,{quality:`sharp`,time:`night`,weather:`rain`}),await r0(`eco day`,{quality:`eco`}),await r0(`underwater`,{quality:`sharp`,view:`under`}),f_(`
Flat out`),await n0(`auto day`,{}),await n0(`sharp day`,{quality:`sharp`}),await n0(`sharp sakura`,{quality:`sharp`,theme:`sakura`}),await n0(`sharp, full sway`,{quality:`custom`,gSway:`full`}),await n0(`underwater`,{quality:`sharp`,view:`under`}),f_(`
done`),window.result=d_.join(`
`);