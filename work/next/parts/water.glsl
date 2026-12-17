uniform sampler2D reflection;
uniform vec2 size;
// World-space depth cues at the waterline. x = banks and piles, y = hulls.
// Only low, broken reflections travel outward; moored craft have no speed wake.
uniform sampler2D waterlineMap;
uniform vec4 waterlineUV;
uniform float waterlineRange;
vec2 waterDistances(vec2 p){
 vec2 uv=(p-waterlineUV.xy)*waterlineUV.zw;
 float border=max(abs(uv.x-.5),abs(uv.y-.5));
 return waterlineRange*mix(texture2D(waterlineMap,uv).rg,vec2(1.),smoothstep(.491,.499,border));
}


// 以像素足迹滤去远景细浪，避免长卷缩小时高光在相邻像素间跳动。
float riverRibbon(float slope,float fw){
 float u=abs(fract(slope*.159154943+.5)-.5)*6.2831853;
 float a=max(.21,fw*.5);
 return (1.-smoothstep(max(.0,.55-a),.55+a,u))*.64/max(.64,.55+.37*a);
}
// The oar intersections are emitted by the boat rig in world coordinates.
uniform vec4 dippers[4];
vec2 scullCrests(vec2 p,float t,float footprint,float wind){
 vec2 wake=vec2(0.);
 if(abs(p.x-3.)>14.||abs(p.y+1.)>16.)return wake;
 for(int i=0;i<4;i++){
  vec4 source=dippers[i];
  vec2 d=p-source.xy;
  if(dot(d,d)>7.3)continue;
  float u=dot(d,source.zw),v=dot(d,vec2(source.w,-source.z));
  float r=length(vec2((u-.11)*.831,v));
  float jitter=wind*.07*smoothstep(.21,.7,r);
  float k=fract((r+jitter)*1.46-t*.57+.163*float(i));
  float antialias=min(.17,footprint*1.91);
  float line=1.-smoothstep(.019,.084+antialias,abs(k-.5));
  float hint=(1.-smoothstep(.08,.42,abs(k-.5)))*.41;
  float fade=(1.-smoothstep(.26,1.84,r))*(1.-smoothstep(.077,.19,footprint));
  float strength=fade*(.73+.27*cos(u*2.+v*5.+wind+float(i)));
  float foam=(1.-smoothstep(.023,.24,length(vec2(1.18*u,v))))*(.44+.15*cos(t*5.+v*57.));
  wake+=vec2(line*strength*.54+foam,(hint+sin(k*6.2831853)*.33)*strength+.65*foam);
 }
 return wake;
}

void main(){
 vec2 p=wp.xz;
 vec3 v=normalize(cameraPosition-mix(wp,eye,pano));
 vec2 glancing=normalize(v.xz+vec2(0.0001));
 float aft=dot(glancing,-normalize(sunD.xz));
 float glintAngle=.61+.48*smoothstep(-.5,.93,aft);
 float span=max(length(dFdx(p)),length(dFdy(p)));
 float closeView=1.-smoothstep(.038,.17,span);
 float midView=1.-smoothstep(.102,.33,span);
 // 两列不同速度与方向的波，在大尺度流动上叠加较细的风纹。
 float t=clock;
 vec2 q=vec2(dot(p,vec2(-.082,.996)),dot(p,vec2(.996,.082)));
 vec2 q2=vec2(dot(p,vec2(.826,-.564)),dot(p,vec2(.564,.826)));
 float swell=noise(q*vec2(.155,.31)-vec2(.035,.073)*t)-.5;
 float roll=noise(q*vec2(.61,1.32)+swell*.36-vec2(.08,.35)*t)-.5;
 float criss=noise(q2*vec2(.82,2.4)-vec2(.11,-.28)*t)-.5;
 float wave=noise(q*vec2(1.42,4.6)+roll*.57-vec2(.26,.67)*t)-.5;
 float fleck=(noise(q*vec2(2.93,8.8)+criss*.47-vec2(.42,.79)*t)-.5)*midView;
 float breaker=noise(q*vec2(4.56,3.11)+roll*.55+vec2(-.13,.47)*t)-.5;
 float details=(noise(q2*vec2(6.06,10.25)-vec2(.37,.78)*t)-.5)*closeView;
 float a=21.3*q.y+roll*6.32+criss*4.7+wave*2.4+breaker*1.96+sin(q.x*3.54+t*.6)*1.42-3.1*t;
 float b=27.2*dot(p,vec2(.707,-.707))-wave*3.72+roll*4.67+criss*3.6+sin(q.x*4.5-.43*t)*1.35+4.36*t;
 float fa=fwidth(a),fb=fwidth(b);
 float s1=1.-smoothstep(1.9,5.8,fa),s2=1.-smoothstep(1.33,5.12,fb);
 float broken=breaker*midView;
 float ripple=cos(a)*s1*(.69+fleck)+cos(b)*s2*(.54+broken);
 vec2 jitter=vec2(.47*criss+.28*wave+.24*roll,.62*wave+.38*roll+.19*ripple+.26*fleck*s2+.19*details*s2);
 vec2 distances=waterDistances(p);
 // The dark foot of the reflected hull is interrupted by a thin line of light.
 // Short capillary ripples attenuate as they leave the sheltered edge.
 float wet=min(distances.x,distances.y);
 float hull=1.-smoothstep(.0,.34,distances.y-distances.x+.17);
 float around=1.-smoothstep(.11,1.44,wet);
 float grounding=(1.-smoothstep(.03,.6,wet))*mix(.58,1.,hull);
 float lap=wet+.089*wave+.062*criss+.048*roll;
 float phase=lap*17.8-2.68*t+2.1*swell+.55*sin(q.x*2.2-.6*t);
 float width=clamp(span*18.,.24,5.);
 float lines=riverRibbon(phase,width)*(1.-smoothstep(1.2,4.,width));
 float cover=around*mix(.47,1.,hull);
 float gaps=smoothstep(-.23,.34,.53*breaker+.43*roll+.7*fleck+.69*wave+.33*details);
 float fold=cos(phase-.99)*cover*(1.-smoothstep(.046,.17,span));
 jitter=mix(jitter,.68*jitter+vec2(.09,.18)*fold,around);
 vec2 wake=scullCrests(p,t,span,.46*criss+.31*wave+.26*roll);
 jitter+=vec2(.212,.617)*wake.y;
 vec2 uv=gl_FragCoord.xy/size;uv.x=1.-uv.x;
 float vz=max(.0,1.-v.y);
 vec2 uvv=uv+jitter*vec2(.022*size.y/size.x,.037)*(.72+.39*vz);
 vec3 ref=texture2D(reflection,clamp(uvv,.001,.999)).rgb;
 // 阴影抑制直射闪光，沿水面附近的遮挡物保留很窄的漫反射带。
 // 深度来自原正交光照相机，远近裁面差为 410 − 5 米。
 float vis=sunLight(vec3(2.*jitter.x,1.,3.*jitter.y));
 vec3 sc=(lightM*vec4(wp,1.)).xyz*.5+.5;
 float h=(sc.z-texture2D(depth,sc.xy).x)*405.;
 float edge=smoothstep(.03,.13,h)*(1.-smoothstep(.23,1.24,h))*(1.-vis);
 float fresnel=.256+.47*vz*vz*vz;
 vec3 waterColor=mix(vec3(.194,.33,.315),vec3(.298,.519,.469),vis);
 waterColor+=vec3(.10,.085,.037)*swell+vec3(.038,.051,.041)*(roll+wave*.63+criss*.45);
 vec3 color=mix(waterColor,ref,fresnel+.038*roll+.018*ripple);
 color+=vec3(.018,.023,.022)*ripple*(.4+.6*vis);
 // 向光的浪脊交替接收日照，反向遮罩将亮带打散为短促的碎光。
 float pools=.51*swell+.73*roll+.32*criss+.53*wave+fleck*s2*.43;
 float band=1.-smoothstep(.40,1.44,abs(dot(v.xz+sunD.xz,vec2(.53,.84))));
 float gateA=.62*details+.81*broken+.52*fleck;
 float gateB=-.85*details+.52*wave-.78*broken;
 float bloom=smoothstep(.166,.495,gateA)*smoothstep(-.14,.39,pools);
 float bright=smoothstep(.2,.46,gateA+.25*wave)*s2;

 float mask=mix(.31,smoothstep(-.02,.39,gateA),s2);
 float mask2=smoothstep(.12,.59,gateB);
 float streak=riverRibbon(a-.82,fa)*s1;
 float spark=riverRibbon(b+.37,fb)*s2;
 float sunBreak=smoothstep(-.02,.29,pools);
 float gleam=glintAngle*vis*sunBreak*(mask*1.09*streak+mask2*1.08*spark+.047);
 gleam+=vis*glintAngle*bloom*(.23+bright*.69)*s2;
 float glint=glintAngle*vis*smoothstep(.29,.62,pools)*(.15+.23*streak+.17*spark);
 color=mix(color,vec3(1.041,1.,.864),clamp((.68+.32*band)*(gleam+glint),0.,1.));
 color+=vec3(.062,.053,.03)*sunBreak*vis;
 color=mix(color,vec3(.914,.89,.698),edge*(.03+.22*spark+.17*streak+.28*bright));
 // Warm shallows over ochre gravel. Keep the general river glints offshore.
 float shoal=(1.-smoothstep(.16,1.57,distances.x))*(1.-hull);
 color=mix(color,vec3(.51,.52,.295)+.09*criss,shoal*(.085+.17*vis));
 color*=1.-vec3(.29,.209,.155)*grounding;
 color+=vec3(.063,.081,.064)*fold*(.56+.45*vis);
 float rim=1.-smoothstep(.033,.115+.29*min(.16,span),abs(lap-.116));
 float lace=cover*lines*(.068+.74*gaps)*(.52+.48*vis);
 lace+=rim*mix(.18,.58,hull)*(.27+.73*gaps)*midView;
 color=mix(color,vec3(.982,.936,.766),min(.84,lace));
 color+=vec3(.072,.102,.094)*wake.y;
 color=mix(color,vec3(.928,.897,.726),wake.x*(.54+.33*vis));
 gl_FragColor=vec4(finish(color),1.);
}
