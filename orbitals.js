/* Angular profiles of the real m=0 spherical harmonics.
   The radius is proportional to |P_l(cos(theta))|. Colours distinguish
   the two signs. Point density is artistic, not a probability density. */
function orbital(degree) {
  let state = 95137;
  const rand = () => ((state = (Math.imul(state,1664525) + 1013904223) >>> 0) / 4294967296);
  const noise = () => rand()+rand()+rand()+rand()-2;
  const tau = Math.PI * 2, cos = Math.cos, sin = Math.sin;
  const bands = degree===1 ? [0,Math.PI/2,Math.PI] : degree===2 ?
    [0,Math.acos(1/Math.sqrt(3)),Math.acos(-1/Math.sqrt(3)),Math.PI] :
    [0,Math.acos(Math.sqrt(.6)),Math.PI/2,Math.acos(-Math.sqrt(.6)),Math.PI];
  function profile(a) {
    const c=cos(a);
    return degree===1 ? c : degree===2 ? (3*c*c-1)/2 : (5*c*c*c-3*c)/2;
  }
  const data=[];
  function dot(t,a,r,w) {
    const f=profile(t), h=Math.abs(f)*r, b=sin(t)*h;
    const strength=w*Math.min(1,b*9+.06)*Math.min(1,Math.abs(f)*3.6);
    data.push(b*cos(a),b*sin(a),h*cos(t),strength*(f>0?1:-1));
  }
  for(let j=0;j<bands.length-1;j++){
    let lo=bands[j],dt=bands[j+1]-lo;
    let lines=degree===1?115:degree===2?90:74;
    for(let k=0;k<lines;k++){
      const f=(k+0.55)/lines, n=400, a0=rand()*tau, w=rand()*.52+.26;
      for(let i=0;i<n;i++){
        let a=i*tau/n+a0;
        dot(lo+dt*(f+.0009*noise()),a,1+.003*noise(),(rand()*.72+.28)*w);
      }
    }
    for(let i=0;i<26000;i++){
      let t=lo+rand()*dt;
      dot(t,rand()*tau,1+noise()*(rand()**2*.34+.02),rand()**3*1.55+.06);
    }
    // Fine curved meridians
    for(let k=0;k<54;k++){
      let a=tau*k/54;
      for(let n=0;n<270;n++){
        const u=n/270;
        dot(lo+dt*u,a+u*1.4,.997,rand()*.47);
      }
    }
  }
  return Float32Array.from(data);
}
function orbitalPlot(canvas) {
 const ctx=canvas.getContext('2d',{alpha:true});
 const size=canvas.width=canvas.height=1040;
 const img=ctx.createImageData(size,size), pixels=img.data;
 const heat=new Float32Array(size*size), tint=new Float32Array(heat.length);
 const magnification=414;
 let points=orbital(2);
 function paint(roll,tilt,spin) {
  const c=Math.cos(roll),s=Math.sin(roll),ct=Math.cos(tilt),st=Math.sin(tilt),cp=Math.cos(spin),sp=Math.sin(spin);
  heat.fill(0);tint.fill(0);pixels.fill(0);
  for(let i=0;i<points.length;i+=4){
    const x=points[i]*cp-points[i+1]*sp, y=points[i]*sp+points[i+1]*cp;
    const z=points[i+2]*ct-y*st, depth=y*ct+points[i+2]*st;
    const sc=magnification*(1+depth*.05);
    let a=size*.5+sc*(x*c+z*s), b=size*.5+sc*(x*s-z*c);
    if(a<2||a>=size-2||b<2||b>=size-2)continue;
    const xx=a|0, yy=b|0, k=xx+size*yy; a-=xx; b-=yy;
    const amp=points[i+3];
    const lum=Math.abs(amp)*(1+depth*.54)*1.37;
    let v=lum*(1-a)*(1-b), w=lum*a*(1-b), t=lum*(1-a)*b, u=lum*a*b;
    heat[k]+=v;heat[k+1]+=w;heat[k+size]+=t;heat[k+size+1]+=u;
    if(amp<0){tint[k]+=v;tint[k+1]+=w;tint[k+size]+=t;tint[k+size+1]+=u;}
  }
  for(let k=0;k<heat.length;k++) {
    const h=heat[k];if(h<.004)continue;
    const m=tint[k]/h, l=k*4, f=Math.min(1,h*.75);
    pixels[l]=50+90*m+f*97; pixels[l+1]=126-35*m+f*121;pixels[l+2]=255;
    pixels[l+3]=Math.min(255,h*480);
  }
  ctx.putImageData(img,0,0);
 }
 return {paint,set(degree){points=orbital(degree)}};
}
if(typeof document!=='undefined'){
 const canvas=document.querySelector('#cloud'), fig=canvas.closest('figure'),plot=orbitalPlot(canvas);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let roll=.81,tilt=.34,t=0,spin=.1,visible=true,play=!reduced.matches,drag=null,frame=0,last=0;
 const toggle=document.getElementById('play');
 function draw(){
   plot.paint(roll+.083*Math.sin(t*.75),tilt+.16*Math.sin(t),spin);
 }
 function step(now){
   if(!play||!visible||document.hidden||drag){frame=0;return;}
   if(now-last>55){const dt=Math.min(100,now-last)*.001;last=now;t+=dt*.34;spin+=dt*.13;draw()}
   frame=requestAnimationFrame(step);
 }
 function update(){
   toggle.setAttribute('aria-label',play?'Pause orbital motion':'Play orbital motion');
   toggle.title=toggle.getAttribute('aria-label');
   toggle.classList.toggle('paused',!play);
   if(!frame&&visible&&play&&!document.hidden&&!drag)frame=requestAnimationFrame(step);
 }
 document.querySelectorAll('[data-shell]').forEach(btn=>btn.onclick=()=>{
   document.querySelectorAll('[data-shell]').forEach(p=>p.setAttribute('aria-pressed',String(p===btn)));
   plot.set(+btn.dataset.shell);roll=.81;tilt=.34;t=0;spin=.1;
   document.querySelector('#caption').textContent=btn.dataset.caption;
   draw();
 });
 toggle.onclick=()=>{play=!play;update()};
 canvas.onpointerdown=e=>{if(e.button!==0)return;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,r:roll,q:tilt};};
 canvas.onpointermove=e=>{if(!drag)return;roll=drag.r+(e.clientX-drag.x)*.008;tilt=drag.q+(e.clientY-drag.y)*.008;draw()};
 canvas.onlostpointercapture=()=>{drag=null;update()};
 canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();roll+=({ArrowLeft:-.12,ArrowRight:.12})[e.key]||0;tilt+=({ArrowUp:.12,ArrowDown:-.12})[e.key]||0;draw()}};
 reduced.onchange=()=>{play=!reduced.matches;update()};
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(fig);
 document.addEventListener('visibilitychange',update);
 draw();update();
}
