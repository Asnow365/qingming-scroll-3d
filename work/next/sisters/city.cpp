// Day / sunset / moonlight edition of the Guibian offline rasterizer.
// Call startCity once with the scene and actor caches in demo/cache.
// Lens and weather are continuous; no event is keyed to an edit point.
// Frame, world, and shadow coordinates are Y up. Screen Y increases downward.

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
struct Motion{
 V target;
 float dist,yaw,angle,time,focus,aperture;
 float night,moonYaw,moonAngle,focal,clearance;
}k;
struct Air{
 float day,sunset,night,lights,sunRadius;
 V luminary,horizon,zenith,fog,edge,moonGlow,fill,key,rim;
}weather;
constexpr float pi=3.141592654f;
inline float hash2(int x,int y);
inline float noise(float u,float v);
inline float fract(float t);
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
// A low-frequency field for bounced lamp light. The visible lanterns use
// their own mesh and the paper screens retain the original wooden lattice.
constexpr int NX=768,NY=36,NZ=240;
vector<float> irradiance;
vector<V> lamps;
int cell(V p){return int(floorf(p.x/7))+100*int(floorf(p.z/7));}
V grid(V p){return p*1.5f+V{384,6,120};}
void addRadiance(V center,float energy){
 V c=grid(center);
 int r=energy>.65f?13:7;
 for(int j=max(0,int(c.y)-r);j<=min(NY-1,int(c.y)+r);j++)
 for(int l=max(0,int(c.z)-r);l<=min(NZ-1,int(c.z)+r);l++)
 for(int i=max(0,int(c.x)-r);i<=min(NX-1,int(c.x)+r);i++){
  float d=sq(j-c.y)+sq(l-c.z)+sq(i-c.x);
  float light=energy*sq(sat(1-d/(r*r)))/(1+.293f*d);
  irradiance[(j*NZ+l)*NX+i]+=light;
 }
}
inline float ambient(V p){
 V u=grid(p);int i=int(u.x),j=int(u.y),l=int(u.z);
 if(i<0||j<0||l<0||i>=NX-1||j>=NY-1||l>=NZ-1)return 0;
 float x=u.x-i,z=u.z-l;
 auto sample=[x,z](float* t){return mix(mix(t[0],t[1],x),mix(t[NX],t[NX+1],x),z);};
 float *a=irradiance.data()+(j*NZ+l)*NX+i;
 return mix(sample(a),sample(a+NX*NZ),u.y-j);
}
void festival(map<int,vector<T>>& groups){
 auto tri=[&](V a,V b,V c,int col,int id=0){
  groups[cell(a)].push_back({{a,b,c},B(col>>16),B(col>>8),B(col),B(id),{},0.f});
 };
 auto bar=[&](V a,V b,float r,int col){
  V d=(b-a).unit(),e=d.cross({.53f,1,.27f}).unit()*r,f=d.cross(e);
  V last;
  for(int i=0;i<=6;i++){
   V v=e*cosf(i*pi/3)+f*sinf(i*pi/3);
   if(i){tri(a+last,b+last,a+v,col);tri(b+last,b+v,a+v,col);}
   last=v;
  }
 };
 auto silk=[&](V center,float s){
  lamps.push_back(center);
  float profile[]={.47,.68,.87,.98,1,.98,.87,.68,.47};
  V last[16];
  for(int j=0;j<9;j++){
   V row[16];
   for(int i=0;i<16;i++){
    float a=i*pi/8,r=profile[j]*.238f*s;
    row[i]=center+V{r*cosf(a),(j-4)*s*.071f,r*sinf(a)};
   }
   if(j)for(int i=0;i<16;i++){
    int b=(i+1)%16;int col=(i&1)?0xd83b24:0xe34920;
    tri(row[i],last[i],last[b],col,12);
    tri(last[b],row[b],row[i],col,12);
   }
   copy(row,row+16,last);
  }
  for(float u:{-1.f,1.f}){
   V a=center+V{0,u*.274f*s,0};
   bar(a,a+V{0,.063f*u*s,0},.137f*s,0x75372a);
   bar(a,a+V{0,.013f*u*s,0},.142f*s,0xf9bd56);
  }
  bar(center-V{0,.318f*s,0},center-V{0,.541f*s,0},.025f*s,0xb4211c);
  bar(center-V{0,.34f*s,0},center-V{0,.377f*s,0},.034f*s,0xdca449);
 };
 auto arch=[](float x,float z,float y){
  return V{.9492354f*x-.3145666f*z,6.07f-5.95f*sq(z/19.f)+y,.3145666f*x+.9492354f*z};
 };
 for(int s:{-1,1}){
  // A row of carved posts along the two shoulders of the high street,
  // with independent supports placed between the stalls and carts.
  const float east[]={-228.25f,-212.45f,-204.60f,-191.58f,-172.94f,-164.95f,-155.52f};
  const float west[]={-215.72f,-210.57f,-200.81f,-195.90f,-176.40f,-165.61f,-155.67f};
  for(int n=0;n<7;n++){
   V p={s>0?east[n]:west[n],0,6.42f*s};
   auto step=[p,s](float y,float toward=0.f){return p+V{0,y,-s*toward};};
   float h=3.48f+.42f*hash2(n,6+s);
   bar(step(.02f),step(h+.14f),.075f,0x7d3926);
   bar(step(-.02f),step(.16f),.224f,0x776952);
   bar(step(.16f),step(.369f),.161f,0xa58c71);
   bar(step(.37f),step(.51f),.094f,0x4c3024);
   bar(step(h-.22f),step(h-.17f),.084f,0xc98941);
   bar(step(h-.53f),step(h,.53f),.045f,0x632f1e);
   bar(step(h,-.27f),step(h,1.18f),.061f,0x763726);
   bar(step(h,.96f),step(h-.502f,.96f),.014f,0x6a3325);
   silk(step(h-.824f,.96f),1.043f);
  }
  // Brackets on existing railing posts. The basket of light follows the arch.
  for(int j=-7;j<=7;j+=2){
   float z=j*2.375f;
   bar(arch(s*4.33f,z,.95f),arch(s*4.33f,z,2.196f),.049f,0x703821);
   bar(arch(s*4.25f,z,2.11f),arch(s*4.98f,z,2.11f),.039f,0x90442a);
   bar(arch(s*4.33f,z,1.81f),arch(s*4.61f,z,2.11f),.03f,0x964428);
   bar(arch(s*4.84f,z,2.1f),arch(s*4.84f,z,1.86f),.011f,0x68271f);
   silk(arch(s*4.84f,z,1.556f),1.063f);
   bar(arch(s*4.35f,z,-.26f),arch(s*4.96f,z,-.26f),.042f,0x80422e);
   bar(arch(s*4.86f,z,-.26f),arch(s*4.86f,z,-.57f),.014f,0x583622);
   silk(arch(s*4.86f,z,-.804f),.81f);
  }
  // Two suspended lights at each entrance to the tower, four in the passage.
  for(float j:{-1.f,1.f}){
   V p={-141+7.61f*s,6.13f,3.25f*j};
   bar(p+V{-s*.96f,1.22f,0},p+V{s*.14f,1.22f,0},.081f,0x864832);
   bar(p+V{0,1.24f,0},p+V{0,.517f,0},.016f,0x863314);
   silk(p,1.65f);
   p={-141+3.12f*s,5.65f,3.01f*j};
   bar(p+V{0,1.32f,0},p+V{0,.34f,0},.016f,0x863314);
   silk(p,1.31f);
   // Pulley bars fixed to the terrace beams and to the gallery eaves.
   for(float z:{8.26f,12.39f}){
    p={-141+7.31f*s,8.02f,z*j};
    bar(p+V{-s*1.01f,1.29f,0},p+V{s*.17f,1.29f,0},.058f,0x86331e);
    bar(p+V{0,1.28f,0},p+V{0,.395f,0},.018f,0x863314);
    silk(p,1.21f);
   }
   p={-141+5.28f*s,14.59f,6.72f*j};
   bar(p+V{-s*1.21f,1.25f,0},p+V{s*.17f,1.25f,0},.058f,0x86331e);
   bar(p+V{0,1.27f,0},p+V{0,.414f,0},.019f,0x863314);
   silk(p,1.27f);
  }
 }
}
void setUp(){
 FILE* actor=fopen("demo/cache/actors.bin","rb");assert(actor);
 ncast=int(fread(cast+3,sizeof(Player),4093,actor))+3;fclose(actor);
 FILE* f=fopen("demo/cache/land.bin","rb");assert(f);
 map<int,vector<T>> groups;T t;
 festival(groups);
 V sum{};int count=0;
 while(fread(&t,sizeof(t),1,f)){
  if(t.group==1){ship.push_back(t);continue;}
  int hue=(t.r<<16)+(t.g<<8)+t.b;
  if(!t.group && hue==0xcb3921){
   t.id=12;
   for(auto p:t.p)sum=sum+p;
   if(++count==64){lamps.push_back(sum*(1.f/192));count=0;sum={};}
  }
  if(!t.group && hue==0xe45426)t.id=13;
  if(!t.group&&(hue==0x533928||hue==0x684b32||hue==0xc79b60||hue==0x48352b)){
   t.id=11;
   if(fabsf(t.p[0].y-t.p[1].y)<.004f){
    V p=(t.p[0]+t.p[2])*.5f;
    addRadiance(p,.26f);
   }
  }
  groups[cell(t.p[0])].push_back(t);
 }
 fclose(f);
 for(V p:lamps)addRadiance(p,1.064f);
 all.reserve(2480000);
 fixedShadow.create(13312,4480,25.6f,{});
 for(auto& row:groups){
  V l{800,800,800},h{-800,-800,-800};int start=all.size();
  for(auto& q:row.second){
   for(V p:q.p){l={min(l.x,p.x),min(l.y,p.y),min(l.z,p.z)};h={max(h.x,p.x),max(h.y,p.y),max(h.z,p.z)};}
   add(q);if(q.id!=2)fixedShadow.add(q);
  }
  buckets.push_back({(l+h)*.5f,(h-l).len()*.5f,start,int(all.size())});
  vector<T>().swap(row.second);
 }
 fixedCount=all.size();fprintf(stderr,"%d static, %d vessel\n",fixedCount,int(ship.size()));
}
void animate(const vector<T>& crowd){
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
  fx=buffer.h*k.focal;midX=(buffer.w-1)*.5f;midY=(buffer.h-1)*.5f;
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
  if(k.clearance>0&&!reflected){
   // Remove a whole passer-by, including their hat and baggage. The near
   // cut for the set leaves decks and shore lines under the actors intact.
   if(role>=3){
    V d=cast[role].base+V{0,.93,0}-eye;
    if(d.dot(forward)<k.clearance+.58f&&fabsf(d.dot(right))<.82f+.85f*d.dot(forward)*sx)return;
    V dt=cast[role].base-k.target;
    if(fabsf(dt.y)<2.1f&&dt.x*dt.x+dt.z*dt.z<2.81f)return;
   }else if(t.id!=1&&t.id!=2){
    const float high=max({t.p[0].y,t.p[1].y,t.p[2].y});
    bool pavement=high<.16f||(k.target.y>1.72f&&fabsf(g.normal.y)>.66f&&high<k.target.y-.50f);
    if(!pavement&&high>k.target.y-.868f)near=max(near,k.clearance);
   }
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
// Coordinates are world-space. Stars retain their position when the camera
// pans. Continuous atmosphere, clouds, lunar disc and light scattering.
void atmosphere(){
 auto& a=weather;
 a.day=1-ramp(.06f,.51f,k.night);
 a.night=ramp(.47f,.94f,k.night);
 a.sunset=1-a.day-a.night;
 a.lights=ramp(.18f,.79f,k.night);
 auto palette=[&](V d,V s,V n){return d*a.day+s*a.sunset+n*a.night;};
 float x=k.moonYaw,y=k.moonAngle;
 a.luminary={-sinf(x)*cosf(y),sinf(y),-cosf(x)*cosf(y)};
 a.sunRadius=.039f+.016f*a.night;
 a.horizon=palette({1,.93,.814},{1.065,.616,.355},{.161,.302,.415});
 a.zenith=palette({.315,.573,.739},{.245,.208,.458},{.006,.036,.122});
 a.fog=palette({.968,.882,.746},{.872,.513,.342},{.106,.205,.346});
 a.edge=palette({.741,.864,.898},{.541,.403,.514},{.039,.12,.236});
 a.moonGlow=palette({.98,.854,.64},{1.29,.593,.16},{.345,.642,.817});
 a.fill=palette({.504,.562,.663},{.531,.427,.522},{.113,.193,.294});
 a.key=palette({.647,.525,.352},{.795,.429,.138},{.136,.251,.393});
 a.rim=palette({.97,.818,.58},{.986,.613,.214},{.332,.699,.961});
}
inline float cloud(float u,float v){
 float f=.54f*noise(u,v);float x=u*.872f+v*.49f,y=v*.872f-u*.49f;
 f+=.271f*noise(2.06f*x,2.06f*y)+.127f*noise(4.37f*u,4.37f*v)+.062f*noise(x*8.2f,y*8.2f);
 return f;
}
inline float stars(float x,float y,float scale,float size){
 float u=x*scale,v=y*scale;
 int a=floorf(u),b=floorf(v);
 float magnitude=hash2(a,b);
 if(magnitude<.921f)return 0;
 float dx=fract(u)-.09f-.82f*hash2(591+a,b-61),dy=fract(v)-.1f-.8f*hash2(b+818,a-77);
 float d2=dx*dx+dy*dy,tail=(magnitude-.921f)*12.65f;
 float width=min(.225f,max(.017f,size*scale*.76f)+.039f*tail*tail);
 float r=d2/(width*width);
 return (.086f+.697f*tail*tail*tail)*(sat(1-r)+.144f*sq(sat(1-.07f*r)));
}
inline V sky(V ray,float pixel){
 const auto &a=weather;
 V s=ray.unit(),v=a.luminary;
 float h=s.y;
 float x=s.x,z=s.z;

 float heading=atan2f(x,z);
 // Far ink-wash range, three overlapping silhouettes with aerial haze.
 V bg=mix(a.horizon,a.edge,ramp(-.046f,.294f,h));
 bg=mix(bg,a.zenith,ramp(.031f,.67f,h));
 V q=s-v;float d2=q.dot(q),dn=sqrtf(d2);
 float halo=.019f/(.021f+d2),glow=.004f/(.005f+d2);
 float m=sat(h*9+.36f);
 bg=bg+a.moonGlow*((.32f*halo+.23f*glow)*m);
 if(a.night>0&&h>.019f){
  float sparkle=stars(heading,asinf(clamp(h,-1.f,1.f)),61.5f,pixel)+.53f*stars(heading,h,108.6f,pixel);
  bg=bg+V{.75f,.903f,1}*(sparkle*a.night*ramp(.026f,.17f,h)*ramp(.053f,.132f,dn));
 }
 if(dn<.11f){
  V disc=V{1.94,1.74,1.37}*(1-a.night)+V{.977,1.02,1.046}*a.night;
  float r=dn/a.sunRadius;
  if(a.night>0){
   float xMoon=(q.z*sinf(k.moonYaw)-q.x*cosf(k.moonYaw))/a.sunRadius;
   float yMoon=q.y/a.sunRadius;
   float n=cloud(xMoon*3.2f+4.3f,yMoon*2.8f+1.1f);
   float p=cloud(xMoon*10.7f-1.21f,yMoon*10.7f+12.6f);
   float sea=.5f+.5f*cosf(5*xMoon-2.1f+1.36f*sinf(yMoon*4));
   float maria=ramp(.384f,.717f,n*.573f+p*.227f+sea*.2f);
   maria+=.11f*(p-.5f);
   disc=disc-V{.377f,.331f,.265f}*(a.night*(maria+.19f*(1-p)+.28f*r*r*r));
  }
  bg=mix(bg,disc,ramp(a.sunRadius+pixel,a.sunRadius-pixel,dn));
 }
 if(h>-.003f){
  float t=k.time*.012f;
  float b=1/(h+.174f);
  float a0=cloud(x*2.23f*b-t,z*1.67f*b+t*.34f);
  float a1=cloud(x*4.18f*b+t*.71f+a0,z*4.18f*b+a0);
  float mass=ramp(.425f,.699f,a0*.624f+a1*.376f);
  float shadow=ramp(.412f,.718f,a1);
  V vapor=mix(V{1.146,.996,.844},V{.73,.743,.774},shadow)*a.day+
    mix(V{1.18,.673,.397},V{.314,.227,.398},shadow)*a.sunset+
    mix(V{.183,.321,.452},V{.037,.092,.179},shadow)*a.night;
  vapor=vapor+a.moonGlow*(.46f*halo-.191f*halo*shadow+.119f*glow);
  bg=mix(bg,vapor,mass*(.69f-.31f*a.night)*(.27f+.73f*ramp(.024f,.122f,dn))*ramp(-.01f,.075f,h));
 }
 if(h<.16f){
  for(int i=0;i<3;i++){
   float j=float(i),ridge=cloud(x*(6.41f+j*4.7f)+j*43,z*(6.41f+j*4.7f)+j*12);
   float hill=.096f-.029f*j+(ridge-.571f)*.155f;
   float cut=ramp(hill+pixel*1.16f,hill-pixel*1.16f,h);
   V granite=mix(a.fog,V{.34,.503,.56}*a.day+V{.42,.246,.364}*a.sunset+V{.028,.078,.158}*a.night,.33f+.164f*j);
   granite=granite+a.moonGlow*(halo*.137f);
   bg=mix(bg,granite,cut*(.69f+.15f*j)*ramp(-.023f,.061f,h));
  }
  bg=mix(bg,a.fog,ramp(.031f,-.034f,h));
 }
 return bg;
}
vector<V> lake,picture,post;
inline V surface(const Camera& m,int i,int x,int y,V ray){
 auto& f=m.buffer;
 const auto &a=weather;
 if(!f.z[i])return sky(ray,1/m.fx);
 const auto& g=all[f.ix[i]];const T& t=g.t;float d=1/f.z[i];
 V p=m.eye+ray*d;V n=g.normal;
 if(m.reflected&&p.y< -1.341f)return a.fog*.63f;
 if(n.dot(ray)>0)n=n*(-1);
 V q=p+n*.034f;
 float shadow=min(fixedShadow.sample(q,m.reflected),dyn.sample(q,m.reflected));
 V color;
 if(t.id==2){
  float phase=k.time*.47f,u=p.x*.964f+p.z*.264f,v=p.z*.964f-p.x*.264f;
  float r=noise(u*1.25f-phase,v*5.32f-phase*.47f)-.5f,w=noise(u*.653f+phase*.49f,v*3.42f+phase)-.5f;
  float l=noise(u*.254f,v*.58f+phase*.2f)-.5f;
  float micro=(noise(u*3.7f+phase*.82f,v*17.1f-phase*2.7f)-.5f)*ramp(85.f,16.f,d);
  // The swords shear the reflection, then the two wave fronts spread out
  // independently. The water material clips the effect against hulls and piers.
  // Same centreline and 15 m/s travel as riverFlight in aura.cpp.
  float crest=0,cut=0,sheen=0,fan=0;
  if(k.time>28.8f && k.time<30.f && p.x>13 && p.x<29){
   float front=5+15*(k.time-28.2f),lag=front-p.x;
   float across=p.z-(.00385f*p.x+.064f)*p.x;
   float envelope=ramp(13,17,p.x)*ramp(28,24,p.x)*ramp(-.7f,.62f,lag)*
                  ramp(14,4,lag)*ramp(30,29.69f,k.time);
   float gain=sqrtf(max(0.f,lag)),side=across<0?-1.f:1.f;
   float dist=fabsf(across)-(.14f+.34f*lag+.39f*gain+.23f*r+.37f*l);
   float ripple=sinf(12*dist+2.7f*w+.87f*lag);
   crest=envelope*(ramp(.43f,.029f,fabsf(dist))+
            .48f*ramp(.27f,.04f,fabsf(dist+.74f+.17f*w)))*sat(.75f+.74f*w+1.7f*micro);
   cut=envelope*ramp(.12f,-.68f,dist);
   fan=envelope*ramp(2.27f,.1f,fabsf(dist));
   sheen=ramp(1.8f,.13f,fabsf(across))*ramp(4.8f,.5f,fabsf(lag))*
         ramp(28.82f,29.04f,k.time)*ramp(29.78f,29.46f,k.time);
   r+=side*(.42f*fan*ripple+.17f*cut);
   w+=fan*(.32f*ripple+.15f*micro);
  }
  float X=clamp((x+f.h*(.023f*r+.0075f*micro))*reflection.w/f.w,0.f,reflection.w-1.001f);
  float Y=clamp((y+f.h*(.039f*w+.031f*r+.019f*l+.015f*micro))*reflection.h/f.h,0.f,reflection.h-1.001f);
  int j=int(Y)*reflection.w+int(X);float du=fract(X),dv=fract(Y);
  V reflect=mix(mix(lake[j],lake[j+1],du),mix(lake[j+reflection.w],lake[j+reflection.w+1],du),dv);
  V dir=ray.unit();
  float fresnel=sq(sat(1+dir.y));
  V deep=mix(V{.092,.235,.227},V{.22,.496,.449},shadow)*a.day+
         mix(V{.109,.12,.212},V{.278,.253,.321},shadow)*a.sunset+
         mix(V{.009,.053,.094},V{.032,.173,.25},shadow)*a.night;
  color=mix(deep,reflect,.25f+.475f*fresnel+.06f*w+.085f*a.night);
  float rim=sat(.5f*(r+w)+micro);
  V reflected={dir.x+r*.14f+w*.037f,-dir.y+w*.42f+r*.166f+micro*.19f,dir.z+w*.12f};
  V delta=reflected.unit()-a.luminary;
  float square=delta.dot(delta);
  float glint=(.42f*ramp(.027f,.0005f,square)+1.64f*sq(ramp(.0064f,.002f,square)))*(.42f+.58f*shadow);
  float sparkle=ramp(.372f,.54f,.591f*r+.55f*w+.358f*l+.134f*micro)*(.092f+.912f*shadow);
  V wake=p-shipBow;
  if(wake.dot(wake)<500.f){
   float along= -wake.dot(shipDirection),side=fabsf(wake.x*shipDirection.z-wake.z*shipDirection.x);
   float bow=fabsf(side-1.32f-.54f*sqrtf(max(0.f,along))-r*.41f);
   float foam=ramp(.68f,.046f,bow)*ramp(17,1,along)*ramp(-.62f,.61f,along);
   color=mix(color,V{.87,.886,.767}*(1-.476f*a.night),foam*sat(.48f+1.66f*w+.7f*r+.21f*micro));
  }
  color=color+a.moonGlow*(glint+(.662f-.177f*a.night)*sparkle+.04f*rim)+V{.064,.079,.068}*(r+w+l*.36f+micro*.42f);
  // Gold flecks around man-made shore lights and their reflected ripples.
  if(a.lights>0)color=color+V{.92,.487,.133}*(a.lights*sat((reflect.x-reflect.z)*1.17f)*(.098f+.873f*rim));
  if(fan+cut+sheen>0){
   color=color*(1-.62f*cut)+V{.24f,.68f,.83f}*(.13f*fan+sheen*(.38f+.37f*l+.36f*r));
   color=color+V{.68f,.92f,1.f}*(crest*(.85f+.89f*rim));
  }
 }else{
  V alb=t.color();float ny=.5f+.5f*n.y,diff=n.dot(sun),direct=shadow*ramp(-.086f,.12f,diff),variation=1.f;
  if(!m.reflected){
   float x=p.x+p.y,b=p.z+p.y;
   float coarse=noise(x*1.71f,b*1.71f);
   variation=.952f+.052f*coarse+.044f*noise(x*14.1f,b*12.47f);
   if(t.id==1){
    float soil=noise(p.x*.249f,p.z*.249f);
    alb=mix(alb,V{.444,.487,.256},.4f*ramp(.46f,.96f,soil));
    variation+=.11f*(soil-.5f);
   }else if(t.id==3){
    float l=g.uvU.dot(p-t.p[0])+t.uv[0]*(4.6f/128),h=g.uvV.dot(p-t.p[0])+t.uv[1]*(3.1f/128);
    variation+=(.256f*ramp(.23f,.0f,fabsf(fract(l)-.31f))-.243f*ramp(.22f,.0f,fabsf(fract(l)-.041f))-.148f*(fract(h)>.883f)+.072f*(hash2(floorf(l),floorf(h))-.5f))*(1-ramp(46,130,d));
   }else if(t.id==4)direct=max(.19f,direct);
   else if(alb.x>alb.z*1.39f&&d<26)variation+=.128f*(noise(x*1.94f,coarse+44.f*(fabsf(n.y)>.68f?p.z:p.y))-.5f)*ramp(26,11,d);
  }
  V fill=a.fill*(.955f+.397f*ny);
  V key=a.key*(.327f+.72f*max(0.f,diff));
  color=(alb*(fill+key*direct)*variation+V{.041,.032,.024}*((1-ny)*(1-.67f*a.night)))*(.83f+.17f*ramp(-.02f,.65f,fabsf(p.y)));
  if(a.lights>0){
   float bounce=ambient(p+n*.175f);bounce=bounce/(1+.487f*bounce);
   float shade=.202f*a.night*ny*(.18f+.82f*shadow);
   color=color+V{.133,.369,.612}*shade;
   // Patches of old stone and boards catch a broad, broken moon reflection.
   if(n.y>.57f&&!m.reflected&&p.y<.08f){
    float dampness=ramp(.32f,.94f,noise(p.x*.38f,p.z*.38f));
    V v=ray.unit();float silver=sat((V{-v.x,v.y,-v.z}*(-1)).dot(a.luminary));
    color=color+a.rim*(.24f*dampness*sq(sq(sq(silver)))*a.night*shadow);
   }
   color=color+(alb*V{1.34,.796,.37}+V{.055,.017,.006})*(a.lights*bounce*.84f);
   V dir=ray.unit();
   float rim=sq(sq(1-fabsf(n.dot(dir))))*sat(n.dot(a.luminary)+.18f);
   color=color+a.rim*(rim*shadow*.463f*a.lights);
   if(t.id==11){
    float flicker=.79f+.14f*noise(p.x*.24f,p.z*.31f)+.093f*sinf(k.time*1.58f+p.x*.49f+p.z*.23f);
    float pattern=1.f-.27f*sq(sinf(p.y*1.285f));
    color=color+V{1.17,.638,.213}*(flicker*a.lights*pattern);
   }else if(t.id==12||t.id==13){
    float rib=t.id==13?.57f:1-.127f*sq(cosf(p.y*46.4f));
    float intensity=(.938f+.062f*sinf(k.time*3.4f+p.x*.47f+p.z*.35f))*(.462f+.538f*fabsf(n.dot(dir)));
    color=V{.236,.067,.023}*(1-a.lights)+color*(1-.83f*a.lights)+V{2.55,.989,.23}*(a.lights*rib*intensity);
   }
  }
 }
 float cover=ramp(k.dist*.53f,k.dist*1.52f+27,d);
 float haze=ramp(0.f,72.f,d)*ramp(10.f,-2.f,p.y);
 float vapor=.022f+.281f*cover+.176f*haze+.45f*ramp(k.dist*.98f,k.dist+74.f,d)+.302f*ramp(k.dist+68.f,k.dist+96.f,d);
 vapor=max(vapor,max(ramp(47,75,fabsf(p.z)),ramp(226,246,fabsf(p.x))));
 V tint=a.fog;
 if(!m.reflected&&vapor>.08f){
  float wind=noise(p.x*.054f+k.time*.048f,p.z*.093f+.113f*p.y);
  vapor+=(wind-.48f)*.177f*haze;
  if(vapor>.89f)tint=mix(tint,sky(ray,1/m.fx),ramp(.89f,1.f,vapor));
 }
 return mix(color,tint,sat(vapor));
}
// Two scales of bloom, applied before the film shoulder. Downsample after
// thresholding to preserve the sub-pixel lanterns of distant river craft.
struct Bloom{
 int w,h,step;
 vector<V> data,temp;
 void blur(bool horizontal,int radius){
  auto pass=[&](int base,int stride,int length){
   V sum{};
   float weight=1.f/(2*radius+1);
   for(int i=-radius;i<=radius;i++)sum=sum+data[base+clamp(i,0,length-1)*stride];
   for(int i=0;i<length;i++){
    temp[base+i*stride]=sum*weight;
    sum=sum+data[base+min(i+radius+1,length-1)*stride]-data[base+max(i-radius,0)*stride];
   }
  };
  if(horizontal)for(int j=0;j<h;j++)pass(j*w,1,w);
  else for(int i=0;i<w;i++)pass(i,w,h);
  data.swap(temp);
 }
 void prepare(int W,int H){
  step=max(2,H/153);
  w=max(2,(W+step-1)/step);h=max(2,(H+step-1)/step);
  data.assign(w*h,{});temp.resize(w*h);
  float scale=1.f/(step*step),b=.874f-.416f*weather.lights;
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){
   V c=picture[y*W+x];
   float bright=c.dot({.386f,.507f,.107f});if(!frame.z[y*W+x])bright*=.57f;
   if(bright>b){
    V &r=data[(y/step)*w+x/step];
    r=r+c*(scale*(bright-b));
   }
  }
  blur(true,1);blur(false,1);
 }
 inline V sample(int x,int y)const{
  float u=(x+.5f)/step-.5f,v=(y+.5f)/step-.5f;
  int i=clamp(int(u),0,w-2),j=clamp(int(v),0,h-2);u=sat(u-i);v=sat(v-j);
  auto t=data.data()+j*w+i;
  return mix(mix(t[0],t[1],u),mix(t[w],t[w+1],u),v);
 }
}soft,wide;
void renderFrame(vector<B>& rgb){
 Camera m(frame,false),r(reflection,true);
 m.render();int W=frame.w,H=frame.h;
 bool water=false;
 for(int i=0;i<W*H;i+=7)if(frame.z[i]&&all[frame.ix[i]].t.id==2){water=true;break;}
 if(water){
  r.render();
  for(int y=0,i=0;y<reflection.h;y++)for(int x=0;x<reflection.w;x++,i++)
   lake[i]=surface(r,i,x,y,r.ray(x,y));
 }
 for(int y=0,i=0;y<H;y++)for(int x=0;x<W;x++,i++)picture[i]=surface(m,i,x,y,m.ray(x,y));
 soft.prepare(W,H);wide=soft;
 wide.blur(true,4);wide.blur(false,4);wide.blur(true,3);wide.blur(false,3);
 // A small edge-aware reconstruction filter reduces crawling along the
 // distant timber lattice without averaging across clean silhouettes.
 auto luma=[](V c){return c.dot({.301f,.579f,.120f});};
 int offsets[]={-1,1,W,-W,-W*3+3,W*3-3,-W*5-4,W*5+4,-W*2-8,W*2+8,W*10-8,-W*10+8};
 for(int y=0,i=0;y<H;y++)for(int x=0;x<W;x++,i++){
  V a=picture[i];float inv=frame.z[i];
  if(x>0&&y>0&&x<W-1&&y<H-1){
   V l=picture[i-1],r=picture[i+1],u=picture[i-W],d=picture[i+W];
   float c=luma(a),gx=fabsf(luma(l)-c)+fabsf(luma(r)-c),gy=fabsf(luma(u)-c)+fabsf(luma(d)-c);
   float strength=ramp(.058f,.282f,gx+gy);
   if(strength>0){
    float s=gx/(gx+gy);
    V xPair=(l+r)*.5f,yPair=(u+d)*.5f;
    float f=.063f+.364f*(1-fabsf(2*s-1));
    a=mix(a,mix(xPair,yPair,.11f+.78f*s),f*strength);
   }
  }
  if(inv&&x>=10&&y>=10&&x<W-10&&y<H-10){
   float z=1/inv,ao=0,edge=0;
   for(int j=0;j<12;j++){
    float iz=frame.z[i+offsets[j]],dz=z-1/(iz+.00001f);
    if(j<4)edge+=ramp(.002,.034f,-dz*inv);
    float slope=(j<4?.0016f:.009f)*z;
    if(dz>0&&dz<1.46f)ao+=sat(dz/slope)*ramp(1.46f,.26f,dz);
   }
   float fade=ramp(10.f,19.f,min({y,H-y-1,x,W-x-1}));
   a=a*(1-(.022f*ao+.032f*min(2.f,edge))*fade);
  }
  post[i]=a;
 }
 int dx[]={-1,1,0,0,-2,2,-2,2,0,0,-3,3,1,-1,3,-3,-1,1,3,-3},
     dy[]={0,0,-1,1,-2,2,2,-2,-3,3,0,0,-2,2,1,-1,-3,3,-1,1};
 const auto& a=weather;
 float blurScale=k.aperture*(H/920.f)*(k.focal/1.785f);
 for(int y=0,i=0;y<H;y++)for(int x=0;x<W;x++,i++){
  V c=post[i];float D=frame.z[i];
  float blur=min(3.8f,fabsf(1-k.focus*D)*blurScale);
  if(blur>.21f&&x>=12&&y>=12&&x<W-12&&y<H-12){
   V acc{};float w=0;int n=blur>1.64f?20:blur>.9f?12:4;
   for(int j=0;j<n;j++){
    int u=i+int(roundf(dx[j]*blur))+W*int(roundf(dy[j]*blur));
    if(frame.z[u]<D+.08f||D>1/k.focus){acc=acc+post[u];w++;}
   }
   c=mix(c,(acc+c)*(1/(1+w)),min(1.f,blur));
  }
  float sx=float(x)/W-.5f,sy=float(y)/H-.5f;
  float lum=c.dot({.292f,.608f,.1f});
  float vignette=1-.344f*(sx*sx+.88f*sy*sy)-.169f*sq(2*sx*sy);
  float grain=(hash2(x+int(k.time*24),y)-.5f)*.011f;
  c=(c-V{lum,lum,lum})*(1.087f-.083f*a.night)+V{lum,lum,lum};
  c=(c-V{.348,.348,.348})*(1.088f-.057f*a.night)+V{.344,.352,.361};
  c=c+V{-.023f,.005f,.018f}*((1-a.night)*(1-ramp(.08f,.84f,lum)));
  c=c+soft.sample(x,y)*(.209f+.35f*a.lights)+wide.sample(x,y)*(.223f+.725f*a.lights);
  c=c*vignette+V{grain,grain,grain};
  auto toByte=[](float v)->B{if(v>.823f)v=.823f+.179f*(1.f-1.f/(1.f+6.25f*(v-.823f)));return B(255*sat(v)+.5f);};
  rgb[3*i]=toByte(c.x);rgb[3*i+1]=toByte(c.y);rgb[3*i+2]=toByte(c.z);
 }
}
static vector<B> output;
extern "C" void startCity(int w,int h){
 if(fixedCount==0){
  irradiance.assign(NX*NY*NZ,0);
  setUp();
 }
 frame.resizeTo(w,h);reflection.resizeTo(max(2,w/2),max(2,h/2));lake.resize(reflection.w*reflection.h);
 picture.resize(w*h);post.resize(w*h);output.resize(w*h*3);
}
// cam[0:3] aim point, [3] radius, [4:6] yaw, down-pitch in radians,
// [6] seconds, [7:9] focus-distance and defocus, [9] reserved,
// [10] daylight=0, sunset=.48, moonlight=1, [11:13] celestial yaw and
// elevation, [13] focal length / height, [14] optional foreground cut.
// Depth is reciprocal positive camera Z. RGB output is interleaved bytes.
extern "C" void cityFrame(float *cam,B* image,float* depth){
 k={{cam[0],cam[1],cam[2]},cam[3],cam[4],cam[5],cam[6],cam[7]>0?cam[7]:cam[3],cam[8],
    sat(cam[10]),cam[11],cam[12],cam[13]>.01f?cam[13]:1.785f,cam[14]};
 atmosphere();
 vector<T> crowd;animate(crowd);renderFrame(output);
 memcpy(image,output.data(),output.size());memcpy(depth,frame.z.data(),4*frame.w*frame.h);
}

// Integrate the city over each half of the shutter. The two character samples are
// rendered separately, so a passing roof edge never smears a face or a sword.
// For a pixel ray r and inverse depth D, project r + (eye0 - eye1)*D into the
// opposite camera. This also works for the infinitely distant sky (D = 0).
extern "C" void exposeCity(float* other,B* image){
 Camera here(frame,false);
 float a=other[4],b=other[5];
 V side{cosf(a),0,-sinf(a)};
 V look{-sinf(a)*cosf(b),-sinf(b),-cosf(a)*cosf(b)};
 V up=side.cross(look);
 V delta=here.eye-(V{other[0],other[1],other[2]}-look*other[3]);
 int w=frame.w,h=frame.h;
 float fx=h*other[13];
 for(int y=0,i=0;y<h;++y)for(int x=0;x<w;++x,++i){
  V r=here.ray(x,y)+delta*frame.z[i];
  float scale=fx/max(.1f,r.dot(look));
  float dx=x-here.midX-scale*r.dot(side),dy=y-here.midY+scale*r.dot(up);
  float distance=max(fabsf(dx),fabsf(dy));
  if(distance<1.35f)continue;
  int n=min(16,1+int(distance*.51f));
  float ds=.5f/max(float(n),distance/56.f);
  float sr=0,sg=0,sb=0;
  float sx=x+.5f,sy=y+.5f;
  for(int j=0;j<n;j++){
   float q=(j+.4f)*ds;
   int xx=clamp(int(sx+q*dx),0,w-1),yy=clamp(int(sy+q*dy),0,h-1);
   const B* c=output.data()+3*(yy*w+xx);
   sr+=c[0];sg+=c[1];sb+=c[2];
  }
  B* rgb=image+i*3;
  rgb[0]=B(sr/n+.5f);rgb[1]=B(sg/n+.5f);rgb[2]=B(sb/n+.5f);
 }
}
