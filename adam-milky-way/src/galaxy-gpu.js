import {makeGalaxyDisk} from './galaxy-disk.js?v=99174';
import {flightPose,renderScale,renderInterval} from './galaxy-flight.js?v=99172';

// An artistic projection, not a photograph or a relativistic simulation.
// All animation (including the disk warp) is evaluated in one GPU draw.
const vertex=`#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;
const fragment=`#version 300 es
precision highp float;
uniform vec2 screenSize;
uniform vec2 center;
uniform vec4 camera; // pitch, perspective, radius, flight amount
uniform vec3 motion; // time, roll, lens scale
uniform vec4 planet; // center in view coordinates, radius, opacity
uniform sampler2D atlas;
out vec4 outputColor;
float hash(vec2 x){vec3 p=fract(vec3(x.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
mat2 rotate(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
float gauss(float x){return exp(-x*x);}
float stars(vec2 uv,float cells,float sharpness,float cutoff){
  vec2 p=uv*cells, id=floor(p), q=fract(p)-.5;
  float h=hash(id);
  vec2 offset=(vec2(hash(id+13.8),hash(id-8.7))-.5)*.58;
  float res=screenSize.y/cells;
  float intensity=smoothstep(cutoff,1.,h);
  float width=max(sharpness,.44/max(res,1.));
  float r=length(q-offset)/width;
  return intensity*(exp(-r*r)*.68+exp(-r*r*.15)*.10);
}
void main(){
  vec2 uv=gl_FragCoord.xy/screenSize;
  vec2 aspect=vec2(screenSize.x/screenSize.y,1.);
  vec2 view=(uv-center)*aspect;
  float time=motion.x, approach=camera.w;
  vec2 p=rotate(motion.y)*view;
  float lens=motion.z;
  vec2 b=p/lens;
  float r=length(b);
  float envelope=1.-smoothstep(1.1,4.3,r);
  vec2 warped=p+p*(.36*envelope/max(.67,r*r));
  vec2 disk=vec2(warped.x,-warped.y)/camera.z;
  float k=sin(camera.x)*camera.y;
  float depthRow=disk.y/max(.25,cos(camera.x)+k*disk.y);
  vec2 plane=vec2(disk.x*(1.-k*depthRow),depthRow);
  vec2 atlasUV=rotate(time*.017-.58)*plane*.5+.5;
  float inside=step(0.,atlasUV.x)*step(0.,atlasUV.y)*step(atlasUV.x,1.)*step(atlasUV.y,1.);
  vec4 diskLight=texture(atlas,clamp(atlasUV,0.,1.));
  float luminosity=dot(diskLight.rgb,vec3(.299,.587,.114));
  vec3 natural=mix(vec3(luminosity),diskLight.rgb,.46)*vec3(.99,.97,1.);
  float dust=diskLight.a*inside;
  float edge=1.-smoothstep(.24,.97,length((uv-.5)*vec2(.65,1.)));
  vec3 col=vec3(.008,.013,.024)*(edge*.55+.45);
  col+=vec3(.023,.029,.044)*gauss(length(p*vec2(.75,1.65))*3.95);
  col+=natural*pow(dust,1.24)*.82;
  float backgroundStars=stars(uv*aspect+vec2(time*.00012,0.),286.,.066,.94);
  col+=vec3(.70,.78,.87)*backgroundStars*(1.-dust*.78)*.72;
  float orbitStars=stars(rotate(time*.017-.58)*plane,268.,.044,.87);
  col+=vec3(.84,.81,.73)*orbitStars*pow(dust,1.62)*.58;
  vec2 nearUv=(uv-.5)*aspect/(1.+4.*approach)+vec2(time*.0012,-time*.0005);
  float nearStars=stars(nearUv,117.,.053,.90);
  col+=vec3(.64,.76,.88)*nearStars*(.28+.65*approach)*(1.-envelope);
  // An asymmetric photon rim with the near accretion flow crossing the shadow.
  float shadow=1.-smoothstep(.69,.76,r);
  col=mix(col,vec3(.002,.003,.005),shadow);
  float bright=.43+.57*(1.-smoothstep(-1.4,1.0,b.x));
  float ring=gauss((r-.80)/.032)*bright*(.57+.43*smoothstep(-.48,.68,b.y));
  float outer=gauss((r-.92)/.096)*bright*.22;
  float filaments=.70+.18*sin(r*56.-time*3.+2.*sin(atan(b.y,b.x)*6.))
                     +.1*sin(b.x*74.+b.y*51.-time*2.);
  float ribbon=gauss((b.y+.14-.025*b.x)/(.07+.023*abs(b.x)))
    *(1.-smoothstep(1.5,4.2,abs(b.x)))*smoothstep(.35,.83,r)*bright*filaments;
  col+=vec3(1.0,.85,.66)*(ring*.74+outer*.24+ribbon*.78);
  col+=vec3(.98,.97,.91)*pow(ring,4.)*.28;
  col+=vec3(.22,.13,.083)*gauss(r*.39)*.32*(1.-shadow);
  if(planet.w>.001){
    vec2 q=((uv-.5)*aspect-planet.xy)/planet.z;
    float distance=length(q);
    if(distance<1.16){
      vec3 n=vec3(q,sqrt(max(0.,1.-dot(q,q))));
      float lit=max(0.,dot(n,normalize(vec3(-.8,.48,.20))));
      float shear=sin(q.x*10.+time*.23)+.37*sin(q.x*31.-q.y*9.);
      float latitude=asin(clamp(n.y*.94+n.x*.341,-1.,1.));
      float clouds=.51+.19*sin(latitude*29.+shear*.53)+.06*sin(latitude*77.+shear*1.8);
      vec3 world=mix(vec3(.10,.15,.22),vec3(.52,.55,.53),clamp(clouds,0.,1.))*(.055+.92*pow(lit,.8));
      float rim=exp(-abs(distance-1.)*42.)*pow(lit,.45);
      float silhouette=1.-smoothstep(.994,1.004,distance);
      col=mix(col,world,planet.w*silhouette);
      col+=vec3(.21,.35,.53)*rim*planet.w*.44;
    }
  }
  // Remap high values gently; never flash or wash out the near-black sky.
  col=vec3(1.)-exp(-col*1.57);
  outputColor=vec4(col,1.);
}`;

function shader(gl,type,source) {
  const stage=gl.createShader(type);
  gl.shaderSource(stage,source);gl.compileShader(stage);
  if(!gl.getShaderParameter(stage,gl.COMPILE_STATUS)){const issue=gl.getShaderInfoLog(stage);gl.deleteShader(stage);throw new Error(issue);}
  return stage;
}
export function makeGalaxyProgram(gl){
  const program=gl.createProgram();
  const stages=[shader(gl,gl.VERTEX_SHADER,vertex),shader(gl,gl.FRAGMENT_SHADER,fragment)];
  for(const stage of stages)gl.attachShader(program,stage);
  gl.linkProgram(program);
  for(const stage of stages)gl.deleteShader(stage);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){const issue=gl.getProgramInfoLog(program);gl.deleteProgram(program);throw new Error(issue);}
  return program;
}

export function mountGpuGalaxy(canvas,{seed=70211,speed=1,onFrame,onFallback,allowSoftware=false,renderBudget=null}={}){
  const doc=canvas.ownerDocument,win=doc.defaultView;
  if(!canvas.isConnected||!canvas.insertAdjacentElement||!win.WebGL2RenderingContext)return null;
  const surface=doc.createElement('canvas');
  let gl;
  try{gl=surface.getContext('webgl2',{alpha:false,depth:false,stencil:false,antialias:false,powerPreference:renderBudget?.lowPower?'low-power':'high-performance',failIfMajorPerformanceCaveat:!allowSoftware});}
  catch{return null;}
  if(!gl)return null;
  const lose=gl.getExtension('WEBGL_lose_context');
  let program,tex;
  try{
    program=makeGalaxyProgram(gl);tex=gl.createTexture();
    const atlas=makeGalaxyDisk(doc,seed,(renderBudget?.lowPower||win.innerWidth<550)?448:896);
    if(!atlas)throw new Error('Missing galactic texture');
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(gl.getError()!==gl.NO_ERROR)throw new Error('Galactic texture upload failed');
  }catch{lose?.loseContext();return null;}
  const uniforms=Object.fromEntries(['screenSize','center','camera','motion','planet','atlas'].map(k=>[k,gl.getUniformLocation(program,k)]));
  gl.useProgram(program);gl.uniform1i(uniforms.atlas,0);
  Object.assign(surface.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});
  surface.setAttribute('aria-hidden','true');surface.dataset.galaxyRenderer='webgl2';
  canvas.insertAdjacentElement('afterend',surface);
  const rate=Number.isFinite(speed)?Math.max(0,Math.min(4,speed)):1;
  const media=win.matchMedia?.('(prefers-reduced-motion: reduce)');
  let clock=0,start=0,last=null,nextPaint=null,pending=0,paused=false,visible=true,dead=false,
    theater=false,measure=true,w=0,h=0,quality=1,slow=0,fast=0;
  const onScreen=()=>!dead&&visible&&!doc.hidden;
  const active=()=>!paused&&onScreen()&&!media?.matches&&rate>0;
  function paint(resizeOnly=false){
    if(dead||gl.isContextLost())return;
    if(measure||!win.ResizeObserver){
      const box=canvas.getBoundingClientRect();
      const width=Math.round(box.width),height=Math.round(box.height);
      if(width<2||height<2)return;
      const ppm=renderScale(width,height,win.devicePixelRatio,quality,renderBudget);
      const x=Math.round(width*ppm),y=Math.round(height*ppm);
      const changed=width!==w||height!==h||surface.width!==x||surface.height!==y;
      w=width;h=height;measure=false;
      if(resizeOnly&&!changed)return;
      if(surface.width!==x||surface.height!==y){surface.width=x;surface.height=y;}
      gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
      gl.uniform2f(uniforms.screenSize,gl.drawingBufferWidth,gl.drawingBufferHeight);
    }
    if(w<2||h<2)return;
    const movie=media?.matches?2.7:clock-start;
    const f=flightPose(movie);
    const portrait=w/h<.92, entry=canvas.id==='access-galaxy';
    const morph=theater?Math.min(1,movie/1.65):0;
    const target=entry?(portrait?.59:.69):.55;
    const y=entry&&portrait?.66:.51;
    const framing=Math.min(.65,(w/h)*.62);
    const centerX=target+(.52-target+f.x)*morph;
    const centerY=y+(.53-y-f.y)*morph;
    const pitch=1.10+(f.pitch-1.10)*morph;
    const turn=(portrait?-.61:-.39)+(f.lean+.39)*morph;
    const scale=framing*(1+(f.zoom-1)*morph);
    const approach=f.approach*morph;
    gl.uniform2f(uniforms.center,centerX,centerY);
    gl.uniform4f(uniforms.camera,pitch,.15+approach*.32,scale,approach);
    gl.uniform3f(uniforms.motion,clock,turn,(.009+approach*.026)*(entry&&!theater?.89:1));
    const segment=movie%27, depart=Math.min(1,segment/7.6);
    const planetAlpha=morph*(1-Math.min(1,Math.max(0,(segment-5.8)/1.8)));
    gl.uniform4f(uniforms.planet,(w/h)*(.50+depart*depart*.42),-.28-depart*.20,portrait?.27:.34,planetAlpha);
    gl.drawArrays(gl.TRIANGLES,0,3);onFrame?.(clock);
  }
  function stop(){if(pending)win.cancelAnimationFrame(pending);pending=0;last=null;nextPaint=null;slow=0;fast=0;}
  function tick(at){
    pending=0;if(!onScreen()){stop();return;}
    if(!active()){
      last=null;nextPaint=null;slow=0;fast=0;
      if(measure)paint(true);
      return;
    }
    if(last!==null){
      const delta=at-last;
      clock+=Math.max(0,Math.min(80,delta))*rate/1000;
      // RAF reflects user-visible pacing including asynchronous GPU work.
      slow=delta>26?slow+1:Math.max(0,slow-1);
      fast=delta<19?fast+1:0;
      if(slow>=14&&quality>.55){quality=Math.max(.55,quality*.86);measure=true;slow=0;}
      if(fast>=360&&quality<1){quality=Math.min(1,quality*1.10);measure=true;fast=0;}
    }
    last=at;
    const interval=renderInterval(renderBudget?.maxFps??250);
    nextPaint??=at;
    if(at+.15>=nextPaint){
      paint();
      nextPaint+=interval*Math.max(1,1+Math.floor((at-nextPaint)/interval));
    }
    if(active()&&!pending)pending=win.requestAnimationFrame(tick);
  }
  function sync(){
    if(!onScreen()||(!active()&&!measure)){stop();return;}
    if(!pending)pending=win.requestAnimationFrame(tick);
  }
  // Resize notifications are dirty signals, never separate synchronous draws.
  function resize(){measure=true;sync();}
  function motionChanged(){if(onScreen())paint();sync();}
  const ro=win.ResizeObserver?new win.ResizeObserver(resize):null;
  const io=win.IntersectionObserver?new win.IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}):null;
  function dispose(){
    if(dead)return;dead=true;stop();ro?.disconnect();io?.disconnect();
    doc.removeEventListener('visibilitychange',sync);win.removeEventListener('resize',resize);
    media?.removeEventListener?.('change',motionChanged);
    surface.removeEventListener('webglcontextlost',lost);surface.remove();
    gl.deleteTexture(tex);gl.deleteProgram(program);lose?.loseContext();
  }
  function lost(event){event.preventDefault();dispose();onFallback?.();}
  surface.addEventListener('webglcontextlost',lost);
  ro?.observe(canvas);io?.observe(canvas);doc.addEventListener('visibilitychange',sync);
  win.addEventListener('resize',resize);media?.addEventListener?.('change',motionChanged);
  paint();sync();
  return {pause(){paused=true;sync();},resume(){paused=false;sync();},render:paint,
    setCinematic(value){if(theater===Boolean(value))return;theater=Boolean(value);start=clock;paint();sync();},
    destroy:dispose};
}
