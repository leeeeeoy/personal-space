import { railBow, railRise } from './opticalMotion'

export const vertices = `
precision highp float;
attribute vec3 aPosition,aNormal;
attribute vec2 aUV;
attribute float aLayer;
uniform vec2 uAspect,uPointer;
uniform vec4 uRail;
uniform float phase,uShift,uDock,pressure,uIntro;
varying vec3 vPosition,vNormal;
varying vec2 vUV;
varying float vLayer;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
  float layer=aLayer-1.;
  vec3 p=aPosition,n=aNormal;
  p.xy=turn(layer*phase*.36)*p.xy;
  n.xy=turn(layer*phase*.36)*n.xy;
  p+=vec3(layer*.50,layer*.50,-layer*.36)*phase;
  p.z+=phase*.38*sin(aUV.x*6.283+layer*.40);
  p.xz=turn(.24+uShift*.37)*p.xz; n.xz=turn(.24+uShift*.37)*n.xz;
  p.yz=turn(-.25+phase*.24)*p.yz; n.yz=turn(-.25+phase*.24)*n.yz;
  float falloff=exp(-1.90*dot(p.xy-uPointer,p.xy-uPointer));
  p.xy+=(p.xy-uPointer)*pressure*falloff*.12; p.z+=falloff*pressure*.24;
  n.xy+=(uPointer-p.xy)*pressure*falloff*.31;
  p.xy*=mix(.97,1.,uIntro)*(1.+p.z*.075);
  p.x-=uShift*.27; p.y+=.10+uShift*.11;
  vPosition=p; vNormal=normalize(n); vUV=aUV; vLayer=aLayer;
  float t=aUV.x;
  vec2 rail=vec2(uRail.x+uRail.y*t,uRail.z+${railRise}*t-${railBow}*sin(3.14159265*t)+uRail.w*layer);
  vec2 target=vec2(2.*rail.x-1.,1.-2.*rail.y);
  target.y+=mix(.005,.0008,uDock)*sin(aUV.y*6.283);
  vec2 clip=mix(p.xy*uAspect,target,uDock);
  gl_Position=vec4(clip,mix(-.36*p.z,layer*.04,uDock),1.);
}`

export const optical = `
precision highp float;
varying vec3 vPosition,vNormal;
varying vec2 vUV;
varying float vLayer;
uniform vec2 uPointer;
uniform float phase,uShift,pressure,night;
float band(float q,float at,float size,float soft){
  return 1.-smoothstep(size*(1.-soft),size,abs(q-at));
}
void main(){
  vec3 n=normalize(vNormal),v=normalize(vec3(-vPosition.xy*.20,3.6));
  if(dot(n,v)<0.) n=-n;
  vec3 r=reflect(-v,n);
  vec3 key=normalize(vec3(-.63+uPointer.x*pressure*.17+uShift*.28,.63+uPointer.y*pressure*.15,.61));
  float diffuse=max(0.,dot(n,key));
  float fresnel=pow(1.-dot(n,v),2.15);
  float q=r.y*.86+r.x*.41;
  float fill=.5+.5*dot(n,normalize(vec3(.6,.05,.75)));
  float area=band(q,.46-uShift*.18,.38,.72)*smoothstep(-.76,.20,r.x);
  float silver=band(q,.39-uShift*.18,.126,.26)*smoothstep(-.71,.48,r.x);
  float edge=band(q,-.20,.076,.43)*smoothstep(-.68,.27,r.z);
  float rim=band(r.x-.43*r.y,-.50,.145,.63);
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.93,78.25)))*43758.55)-.5;
  float polish=(.57*sin(vUV.x*931.+vUV.y*31.)+.43*sin(vUV.x*1787.));
  float cut=pow(abs(sin(vUV.y*6.283)),14.)*.082;
  vec3 blue=vec3(.61,.76,.89), silverTint=vec3(.88,.94,1.);
  vec3 dark=vec3(.035,.053,.070)*(1.+.63*fill)+.051*diffuse;
  dark+=blue*(area*.41+edge*.47+rim*.24+fresnel*.39)+silverTint*(silver*.61+cut);
  vec3 pale=vec3(.52,.57,.62)*(.67+.42*diffuse+.11*fill)
    +silverTint*(area*.29+silver*.27+fresnel*.12+cut)-vec3(.28,.26,.21)*edge*.46;
  pale+=polish*.007;
  vec3 col=mix(dark,pale,1.-night)+grain*.023;
  col+=fresnel*.058*phase;
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`
