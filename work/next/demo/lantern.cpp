// 《归汴》 off-line rasterizer. Run from work/next, invoked by produce.sh.
#include <bits/stdc++.h>
using namespace std;
using B=uint8_t;
template<class T>T mix(T a,T b,float f){return a+(b-a)*f;}
inline float sat(float v){return max(0.f,min(1.f,v));}
inline float ramp(float a,float b,float x){float t=sat((x-a)/(b-a));return t*t*(3-2*t);}
inline float sq(float a){return a*a;}
struct V{
 float x=0,y=0,z=0;
 V operator+(V q)const{return {x+q.x,y+q.y,z+q.z};}
 V operator-(V q)const{return {x-q.x,y-q.y,z-q.z};}
 V operator*(float f)const{return {x*f,y*f,z*f};}
 V operator*(V q)const{return {x*q.x,y*q.y,z*q.z};}
 V cross(V q)const{return {y*q.z-z*q.y,z*q.x-x*q.z,x*q.y-y*q.x};}
 float dot(V q)const{return x*q.x+y*q.y+z*q.z;}
 float len()const{return sqrtf(dot(*this));}
 V unit()const{return *this*(1.f/max(len(),.0000001f));}
};
struct T{
 V p[3]; B r,g,b,id;short uv[6];float group;
 V color()const{return V{float(r),float(g),float(b)}*(1.f/255);}
};
static_assert(sizeof(T)==56);
struct G{T t;V normal,uvU,uvV;float radius;};
vector<G> all;vector<T> ship;
struct Bucket{
 V center;float radius;int start,end;
};
vector<Bucket> buckets;int fixedCount;
struct Motion{V target;float dist,yaw,angle,time,focus,aperture,n;};
Motion k;
struct Player{V base;float pull;};
Player cast[4096];
V offsets[4096];int ncast;
V shipBow,shipDirection;

constexpr float sy=.653f,sz=-.43f;
const V sun=V{-sy,1,-sz}.unit(),paper{.983,.923,.8},blue{.545,.693,.709};
struct Surface{
 int w,h;vector<float> z;vector<int> ix;
 void resizeTo(int W,int H,bool shadow=false){
  w=W;h=H;z.resize(w*h);if(!shadow)ix.resize(w*h);
 }
 void reset(float d=0){fill(z.begin(),z.end(),d);}
 template<bool shadow> inline void tri(V a,V b,V c,int id){
  int x0=max(0,int(ceilf(min({a.x,b.x,c.x})))),x1=min(w-1,int(floorf(max({a.x,b.x,c.x}))));
  int y0=max(0,int(ceilf(min({a.y,b.y,c.y})))),y1=min(h-1,int(floorf(max({a.y,b.y,c.y}))));
  if(x0>x1||y0>y1)return;
  V l=b-a,m=c-a;float cross=l.x*m.y-l.y*m.x;
  if(fabsf(cross)<1e-8f)return;
  float f=1.f/cross,dx=m.y*f,dy=-m.x*f,ex=-l.y*f,ey=l.x*f;
  for(int y=y0;y<=y1;y++){
   float u=dx*(x0-a.x)+dy*(y-a.y),v=ex*(x0-a.x)+ey*(y-a.y);
   int i=y*w+x0;
   for(int x=x0;x<=x1;x++,i++,u+=dx,v+=ex){
    if(min(u,v)>=-1e-5f&&u+v<=1.00001f){
     float d=a.z+u*l.z+v*m.z;
     if(d>z[i]){z[i]=d;if constexpr(!shadow)ix[i]=id;}
    }
   }
  }
 }
}frame,reflection;
struct Shadow:Surface{
 float res,bx,bz;
 V project(V p)const{return {(p.x+p.y*sy)*res+bx,(p.z+p.y*sz)*res+bz,p.y};}
 void create(int w,int h,float resolution,V target){
  res=resolution;bx=w/2-target.x*res;bz=h/2-target.z*res;
  resizeTo(w,h,true);reset(-90);
 }
 void add(const T& t){tri<true>(project(t.p[0]),project(t.p[1]),project(t.p[2]),0);}
 inline float sample(V q,bool simple=false)const{
  V a=project(q);int x=floorf(a.x),y=floorf(a.y);
  if(x<1||x>=w-2||y<1||y>=h-2)return 1;
  auto t=z.data()+y*w+x;float d=a.z+.049f;
  if(simple)return d>*t;
  float u=a.x-x,v=a.y-y;
  return mix(mix(float(d>t[0]),float(d>t[1]),u),mix(float(d>t[w]),float(d>t[w+1]),u),v);
 }
}fixedShadow,dyn;
void add(T t){
 V a=t.p[1]-t.p[0],b=t.p[2]-t.p[0],n=a.cross(b);
 G g{t,n.unit(),{}, {},max(a.len(),b.len())};
 if(t.id==3){
  float s=1.f/(128.f*max(1e-12f,n.dot(n)));V u=b.cross(n)*s,v=n.cross(a)*s;
  g.uvU=(u*(t.uv[2]-t.uv[0])+v*(t.uv[4]-t.uv[0]))*4.6f;
  g.uvV=(u*(t.uv[3]-t.uv[1])+v*(t.uv[5]-t.uv[1]))*3.1f;
 }
 all.push_back(g);
}
void setUp(){
 FILE* actor=fopen("demo/cache/actors.bin","rb");assert(actor);
 ncast=int(fread(cast+3,sizeof(Player),4093,actor))+3;fclose(actor);
 FILE* f=fopen("demo/cache/land.bin","rb");assert(f);
 map<int,vector<T>> groups;T t;
 while(fread(&t,sizeof(t),1,f)){
  if(t.group==1){ship.push_back(t);continue;}
  groups[(int)floor(t.p[0].x/7)+100*(int)floor(t.p[0].z/7)].push_back(t);
 }
 fclose(f);all.reserve(2850000);
 fixedShadow.create(15600,5280,30,{});
 for(auto& row:groups){
  V l{800,800,800},h{-800,-800,-800};int start=all.size();
  for(auto& q:row.second){
   for(V p:q.p){l={min(l.x,p.x),min(l.y,p.y),min(l.z,p.z)};h={max(h.x,p.x),max(h.y,p.y),max(h.z,p.z)};}
   add(q);if(q.id!=2)fixedShadow.add(q);
  }
  buckets.push_back({(l+h)*.5f,(h-l).len()*.5f,start,int(all.size())});
 }
 fixedCount=all.size();fprintf(stderr,"%d static, %d vessel\n",fixedCount,int(ship.size()));
}
void animate(const vector<T>& crowd){
 // A slightly higher eyeline keeps the awning above the silhouette.
 if(k.time>=13.75f&&k.time<15.25f)k.angle+=.146f;
 all.resize(fixedCount);shipBow={600,600,600};
 for(int i=3;i<ncast;i++){
  float a=k.time*(1.74f+.1f*(i%9))+i*4.711f;
  auto& q=cast[i];
  float strain=(q.pull?.092f:.0f)*ramp(14,16,k.time)*ramp(22,21,k.time)*sinf(k.time*6.2f-.9f);
  offsets[i]={.018f*sinf(a)+strain,.006f*sinf(a+.643f),.016f*cosf(a)+strain*.36f};
 }
dyn.create(2064,2064,32,k.target);
 if(fabs(k.target.x)<86){
  // Hinge rotation preserves spar length. Running rigging follows the masthead.
  float a=6.072389f-atanf(.0077f*7.64f+.064f),s=sinf(a),c=cosf(a),L=18.66f/14;
  V axis{s,0,c},side{c,0,-s},center{7.64,-1.32,-2.216712f};
  V heel=center+(axis*3.51f+side*.49f+V{0,2.15,0})*L;
  float angle=.342f*(1-ramp(15.17f,20.32f,k.time)),sa=sinf(angle),ca=cosf(angle);
  float advance=clamp((k.time-17.f)*.65f,-1.65f,2.77f);
  float turn=-.075f-.839f*ramp(14.5f,23.4f,k.time),ct=cosf(turn),st=sinf(turn);
  float drift=-.32f*clamp(k.time-16.2f,-3.f,5.8f);
  shipDirection={ct*s+st*c,0,ct*c-st*s};
  shipBow=center+shipDirection*8.75f+V{drift-advance*.8f,0,advance*.36f};
  for(T t:ship){
   for(V& p:t.p){
    float q=1;
    if(t.id==7||t.id==8){
     V d=p-heel;float w=t.id==7?1:sat((p.y-.62f)/4.96f),length=d.dot(axis);
     p=p+axis*((length*(ca-1)+d.y*sa)*w)+V{0,(d.y*(ca-1)-length*sa)*w,0};
    }
    if(t.id==9)q=sat((7.022f-p.y)/5.7f);
    V rel=p-center;
    V move{ct*rel.x+st*rel.z+drift-advance*.8f,.04f*sinf(k.time*2.7f),ct*rel.z-st*rel.x+advance*.36f};
    p=mix(p,center+move+V{0,rel.y,0},q);
   }
   t.id=0;add(t);dyn.add(t);
  }
 }
 for(auto t:crowd){add(t);dyn.add(t);}
}
struct Camera{
 Surface& buffer;bool reflected;V eye,right,up,forward;
 float fx,midX,midY,sx,sy,rx,ry;
 Camera(Surface& s,bool rev):buffer(s),reflected(rev){
  float a=k.yaw,b=k.angle;
  right={cosf(a),0,-sinf(a)};forward={-sinf(a)*cosf(b),-sinf(b),-cosf(a)*cosf(b)};
  up=right.cross(forward);eye=k.target-forward*k.dist;
  if(rev){eye.y=-2.64f-eye.y;forward.y=-forward.y;up.y=-up.y;}
  fx=buffer.h*.5f/tanf(.273f);midX=(buffer.w-1)*.5f;midY=(buffer.h-1)*.5f;
  sx=(midX+1)/fx;sy=(midY+1)/fx;rx=sqrtf(1+sx*sx);ry=sqrtf(1+sy*sy);
 }
 V ray(int x,int y)const{return forward+right*((x-midX)/fx)+up*((midY-y)/fx);}
 V project(V p)const{float z=1/p.z;return {midX+p.x*z*fx,midY-p.y*z*fx,z};}
 bool culled(V p,float r)const{
  V d=p-eye;float z=d.dot(forward);
  return z+r<.12f||z-r>k.dist+102||fabsf(d.dot(right))>sx*z+rx*r||fabsf(d.dot(up))>sy*z+ry*r;
 }
 void draw(int i)const{
  auto& g=all[i];auto& t=g.t;
  if(reflected&&(t.id==2||t.p[0].y+g.radius< -1.32f))return;
  if(culled(t.p[0],g.radius))return;
  V p[12];float near=.15f;
  int role=(int)t.group;
  // Clear the camera lane for the two close-ups. Retain the rest of the extras.
  if(role>=3 && k.time>=13.75f && k.time<15.25f){
   V a=cast[role].base;
   if(a.x>.21f&&a.x<2.18f&&a.z>1.93f&&a.z<4.59f)return;
   if(a.x> -2.35f&&a.x< -.5f&&a.z>.41f&&a.z<2.46f)return;
  }
  if(role>=3&&k.time>=30.15f && k.time<33.25f){
   V a=cast[role].base;
   if(a.x> -208.67f&&a.x< -206.73f&&a.z> -4.1f&&a.z< -2.94f)return;
  }
  for(int j=0;j<3;j++){
   V q=t.p[j];
   if(role>=3)q=q+offsets[role]*ramp(.37,1.67,q.y-cast[role].base.y);
   if(t.id==4)q.x+=.029f*sinf(.43f*q.x+q.y+.6f*q.z+2.43f*k.time);
   V d=q-eye;p[j]={d.dot(right),d.dot(up),d.dot(forward)};
  }
  // Clip crossing triangles in view space before perspective division.
  if(p[0].z>near&&p[1].z>near&&p[2].z>near){
   buffer.tri<false>(project(p[0]),project(p[1]),project(p[2]),i);return;
  }
  V v[12];int n=3;
  auto cut=[&](V plane,float boundary){
   int m=0;
   for(int j=0;j<n;j++){
    V a=p[j],b=p[(j+1)%n];float u=a.dot(plane)-boundary,h=b.dot(plane)-boundary;
    if(u>0)v[m++]=a;
    if((u>0)!=(h>0))v[m++]=mix(a,b,u/(u-h));
   }
   copy(v,v+m,p);n=m;
  };
  cut({0,0,1},near);cut({1,0,sx},0);cut({-1,0,sx},0);cut({0,1,sy},0);cut({0,-1,sy},0);
  for(int j=0;j<n;j++)v[j]=project(p[j]);
  for(int j=1;j<n-1;j++)buffer.tri<false>(v[0],v[j],v[j+1],i);
 }
 void render()const{
  buffer.reset();
  for(auto b:buckets)if(!culled(b.center,b.radius))for(int i=b.start;i<b.end;i++)draw(i);
  for(int i=fixedCount;i<(int)all.size();i++)draw(i);
 }
};
inline float hash2(int x,int y){
 unsigned k=unsigned(x)*374761393u+unsigned(y)*668265263u;
 k=(k^(k>>13))*1274126177u;return float((k^(k>>16))&65535)*(1.f/65535);
}
inline float noise(float u,float v){
 int i=floorf(u),j=floorf(v);float x=u-i,y=v-j;x*=x*(3-2*x);y*=y*(3-2*y);
 return mix(mix(hash2(i,j),hash2(i+1,j),x),mix(hash2(i,j+1),hash2(i+1,j+1),x),y);
}
inline float fract(float t){return t-floorf(t);}
V sky(V ray){
 float a=sat(ray.y);return mix(paper,blue,ramp(-.035,.31,a)*.85f);
}
vector<V> lake,picture,post;
inline V surface(const Camera& m,int i,int x,int y,V ray){
 auto& f=m.buffer;
 if(!f.z[i])return sky(ray);
 const auto& g=all[f.ix[i]];const T& t=g.t;float d=1/f.z[i];
 V p=m.eye+ray*d;V n=g.normal;
 if(m.reflected&&p.y< -1.341f)return V{.466,.565,.473};
 if(n.dot(ray)>0)n=n*(-1);
 V q=p+n*.034f;
 float shadow=min(fixedShadow.sample(q,m.reflected),dyn.sample(q,m.reflected));
 V color;
 if(t.id==2){
  float t=k.time*.425f,a=p.x*.964f+p.z*.264f,b=p.z*.964f-p.x*.264f;
  float r=noise(a*1.25f-t,b*5.32f-t*.47f)-.5f,w=noise(a*.653f+t*.49f,b*3.42f+t)-.5f;
  float l=noise(a*.254f,b*.58f+t*.2f)-.5f;
  int X=clamp(int((x+f.h*.024f*r)*reflection.w/f.w),0,reflection.w-1);
  int Y=clamp(int((y+f.h*(.042f*w+.038f*r+.014f*l))*reflection.h/f.h),0,reflection.h-1);
  V reflect=lake[Y*reflection.w+X];
  color=mix(V{.144,.273,.241},V{.295,.523,.457},shadow)+V{.123,.101,.058}*l;
  color=mix(color,reflect,.282f+.25f*sat(1+ray.y)+w*.088f);
  float glint=ramp(.362f,.55f,.592f*r+.55f*w+.353f*l)*(.12f+.88f*shadow);
  V wake=p-shipBow;
  if(wake.dot(wake)<500.f){
   float along= -wake.dot(shipDirection),side=fabsf(wake.x*shipDirection.z-wake.z*shipDirection.x);
   float bow=fabsf(side-1.32f-.54f*sqrtf(max(0.f,along))-r*.41f);
   float foam=ramp(.68f,.046f,bow)*ramp(17,1,along)*ramp(-.62f,.61f,along);
   color=mix(color,V{.87,.883,.741},foam*sat(.48f+1.66f*w+.7f*r));
  }
  color=color+V{.91,.814,.611}*glint+V{.081,.094,.074}*(r+w);
 }else{
  V alb=t.color();float ny=.5f+.5f*n.y,diff=n.dot(sun),direct=shadow*ramp(-.086f,.12f,diff),variation=1.f;
  if(!m.reflected){
   float a=p.x+p.y,b=p.z+p.y;
   float coarse=noise(a*1.71f,b*1.71f);
   variation=.952f+.052f*coarse+.044f*noise(a*14.1f,b*12.47f);
   if(t.id==1){
    float soil=noise(p.x*.249f,p.z*.249f);
    alb=mix(alb,V{.444,.487,.256},.4f*ramp(.46f,.96f,soil));
    variation+=.11f*(soil-.5f);
   }else if(t.id==3){
    float l=g.uvU.dot(p-t.p[0])+t.uv[0]*(4.6f/128),h=g.uvV.dot(p-t.p[0])+t.uv[1]*(3.1f/128);
    variation+=(.256f*ramp(.23f,.0f,fabsf(fract(l)-.31f))-.243f*ramp(.22f,.0f,fabsf(fract(l)-.041f))-.148f*(fract(h)>.883f)+.072f*(hash2(floorf(l),floorf(h))-.5f))*(1-ramp(46,130,d));
   }else if(t.id==4)direct=max(.19f,direct);
   else if(alb.x>alb.z*1.39f&&d<26)variation+=.128f*(noise(a*1.94f,coarse+44.f*(fabsf(n.y)>.68f?p.z:p.y))-.5f)*ramp(26,11,d);
  }
  V fill=V{.506,.582,.664}+V{.219,.217,.186}*ny;
  if(t.group==2&&alb.x>.69f&&alb.y>.49f&&alb.z>.36f){
   fill=fill+V{.174,.129,.093}*(1-direct);
  }
  V key=V{.23,.174,.101}+V{.379,.315,.212}*max(0.f,diff);
  color=(alb*(fill+key*direct)*variation+V{.049,.039,.026}*(1-ny))*(.85f+.15f*ramp(-.02,.65,fabsf(p.y)));
  if(t.group==2&&t.id>=249){
   if(t.id==253)color=alb*(V{.966,.893,.845}+V{.097,.117,.124}*diff);
   if(t.id==252)color=alb*V{.977,.933,.914};
   if(t.id==251)color=alb*(.86f+.16f*ny)+V{.081,.062,.074}*powf(max(0.f,diff),9.f);
   if(t.id==250)color=alb*(.68f+.51f*direct)+V{.13,.099,.044}*powf(max(0.f,diff),11.f);
   if(t.id==249)color=alb*(.84f+.23f*diff);
   color=color*(.82f+.18f*shadow);
  }
 }
 float fog=.012f+.128f*ramp(k.dist*.5f,k.dist*1.88f,d)+.868f*ramp(k.dist*.89f,k.dist+78.f,d);
 fog=max(fog,max(ramp(51,81,fabsf(p.z)),ramp(229,246,fabsf(p.x))));
 return mix(color,paper,min(1.f,fog));
}
void renderFrame(vector<B>& rgb){
 Camera m(frame,false),r(reflection,true);
 m.render();int W=frame.w,H=frame.h;
 bool water=false;
 for(int i=0;i<W*H;i+=13)if(frame.z[i]&&all[frame.ix[i]].t.id==2){water=true;break;}
 if(water){
  r.render();
  for(int y=0,i=0;y<reflection.h;y++)for(int x=0;x<reflection.w;x++,i++)
   lake[i]=surface(r,i,x,y,r.ray(x,y));
 }
 for(int y=0,i=0;y<H;y++)for(int x=0;x<W;x++,i++)picture[i]=surface(m,i,x,y,m.ray(x,y));
 float dusk=ramp(21,29,k.time)*.82f+.21f*(1-ramp(0,11,k.time));
 int offsets[]={-1,1,W,-W,-W*3+3,W*3-3,-W*5-4,W*5+4,-W*2-8,W*2+8,W*10-8,-W*10+8};
 for(int y=0,i=0;y<H;y++)for(int x=0;x<W;x++,i++){
  V a=picture[i];float inv=frame.z[i];
  if(inv&&x>=10&&y>=10&&x<W-10&&y<H-10){
   float z=1/inv,ao=0,edge=0;
   for(int j=0;j<12;j++){
    float iz=frame.z[i+offsets[j]],dz=z-1/(iz+.00001f);
    if(j<4)edge+=ramp(.002,.034f,-dz*inv);
    float slope=(j<4?.0016f:.009f)*z;
    if(dz>0&&dz<1.46f)ao+=sat(dz/slope)*ramp(1.46f,.26f,dz);
   }
   a=a*(1-.023f*ao-.042f*min(2.f,edge));
  }
  post[i]=a;
 }
 int dx[]={-1,1,0,0,-2,2,-2,2,0,0,-3,3},dy[]={0,0,-1,1,-2,2,2,-2,-3,3,0,0};
 for(int y=0,i=0;y<H;y++)for(int x=0;x<W;x++,i++){
  V c=post[i];float D=frame.z[i];
  float blur=min(2.6f,fabsf(1-k.focus*D)*k.aperture*(H/920.f));
  if(blur>.21f&&x>=9&&x<W-9&&y>=9&&y<H-9){
   V acc{};float w=0;int n=blur>.9f?12:4;
   for(int j=0;j<n;j++){
    int a=i+int(roundf(dx[j]*blur))+W*int(roundf(dy[j]*blur));
    if(frame.z[a]<D+.08f||D>1/k.focus){acc=acc+post[a];w++;}
   }
   c=mix(c,(acc+c)*(1/(1+w)),min(1.f,blur));
  }
  float sx=float(x)/W-.5f,sy=float(y)/H-.5f;
  float lum=c.dot({.292f,.608f,.1f}),light=ramp(.08f,.84f,lum);
  float vignette=1-.322f*(sx*sx+.84f*sy*sy)-.183f*sq(2*sx*sy);
  float grain=(hash2(x+int(k.time*24),y)-.5f)*.018f;
  c=(c-V{lum,lum,lum})*1.08f+V{lum,lum,lum};
  c=(c-V{.425,.425,.425})*1.101f+V{.424,.426,.44};
  c=c+V{-.021,.005,.02}*(1-light)+V{.074,.027,-.029}*(light*dusk);
  c=c*vignette+V{grain,grain,grain};
  auto toByte=[](float v)->B{if(v>.86f)v=.86f+.144f*(1.f-1.f/(1.f+8*(v-.86f)));return B(255*sat(v)+.5f);};
  rgb[3*i]=toByte(c.x);rgb[3*i+1]=toByte(c.y);rgb[3*i+2]=toByte(c.z);
 }
}
int main(int argc,char** argv){
 int w=atoi(argv[1]),h=atoi(argv[2]),start=atoi(argv[3]),end=atoi(argv[4]);
 frame.resizeTo(w,h);reflection.resizeTo(w/3,h/3);lake.resize(reflection.w*reflection.h);
 picture.resize(w*h);post.resize(w*h);vector<B> out(w*h*3);
 setUp();FILE* f=getenv("DEMO_STREAM")?stdin:fopen("demo/cache/motion.bin","rb");assert(f);
 set<int> preview;
 for(int i=5;i<argc;i++)preview.insert(atoi(argv[i]));
 for(int j=0;j<end;j++){
  if(!fread(&k,sizeof(k),1,f))return 3;
  size_t n=int(k.n);

  vector<T> crowd(n);
  if(n&&fread(crowd.data(),sizeof(T),n,f)!=n)return 4;
  if(j<start||(!preview.empty()&&!preview.count(j)))continue;
  if(getenv("DEMO_CAST_ONLY")&&!n)continue;
  clock_t c=clock();
  animate(crowd);renderFrame(out);
  if(preview.empty()){
   if(fwrite(out.data(),1,out.size(),stdout)!=out.size())return 5;
  }else{
   string name="demo/cache/f"+to_string(j)+".ppm";FILE* o=fopen(name.c_str(),"wb");
   fprintf(o,"P6\n%d %d\n255\n",w,h);fwrite(out.data(),1,out.size(),o);fclose(o);
  }
  if(j%12==0||!preview.empty())fprintf(stderr,"frame %d %.3fs CPU\n",j,double(clock()-c)/CLOCKS_PER_SEC);
 }
}
