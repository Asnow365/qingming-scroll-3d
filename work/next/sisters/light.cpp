// 汴月双锋 · character pass. No dependencies beyond C++17.
// All transforms use metres, colour inputs use unpremultiplied sRGB,
// and the camera's depth buffer stores reciprocal forward distance.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <vector>

namespace bianlight {
using std::min;
using std::max;
using std::abs;
using std::sqrt;
using std::sin;
using std::cos;
using u8 = unsigned char;

inline float clamp(float t){return min(1.f,max(0.f,t));}
inline float sq(float a){return a*a;}
inline float fourth(float a){return sq(sq(a));}
inline float eighth(float a){return sq(fourth(a));}
inline float power16(float a){return sq(eighth(a));}
inline float power32(float a){return sq(power16(a));}
inline float ease(float a,float b,float x){
    float k=clamp((x-a)/(b-a)); return k*k*(3-2*k);
}
struct V {
    float x=0,y=0,z=0;
    V operator+(V b) const {return {x+b.x,y+b.y,z+b.z};}
    V operator-(V b) const {return {x-b.x,y-b.y,z-b.z};}
    V operator*(float f) const {return {x*f,y*f,z*f};}
    V operator*(V b) const {return {x*b.x,y*b.y,z*b.z};}
    float dot(V b) const {return x*b.x+y*b.y+z*b.z;}
    V cross(V v) const {return {y*v.z-z*v.y,z*v.x-x*v.z,x*v.y-y*v.x};}
    V unit() const {return *this*(1.f/sqrt(dot(*this)+1.e-19f));}
};
constexpr V white={1,1,1};
template<class T> inline T mix(T a,T b,float t){return a+(b-a)*t;}
struct UV{float u,v;};
struct Vertex{V p,n,rgb;float mat;};
static_assert(sizeof(Vertex)==10*sizeof(float),"figure expects tightly packed vertex records");
struct Pixel{
    float z=0;
    int triangle=0;
    uint16_t ub=0,uc=0;
    void set(float depth,float b,float c,int id){
        z=depth;triangle=id;
        ub=uint16_t(65535*clamp(b)+.5f);
        uc=uint16_t(65535*clamp(c)+.5f);
    }
};
struct LightSpace {V screen,shadow;};
static std::vector<V> landmarks[2];
inline V bilinear(const u8* tex,float u,float v){
    // glTF UVs refer to texel boundaries, not texel centers.
    float x=std::clamp(u*4096.f-.5f,0.f,4095.f);
    float y=std::clamp(v*4096.f-.5f,0.f,4095.f);
    int i=min((int)x,4094),j=min((int)y,4094);
    auto at=[&](int stride){
        auto s=tex+(i+j*4096+stride)*3;
        return V{float(s[0]),float(s[1]),float(s[2])};
    };
    return mix(mix(at(0),at(1),x-i),mix(at(4096),at(4097),x-i),y-j);
}
inline V linear(V c){
    V s=c*(1.f/255);
    return s*(s*(s*.305306f+white*.682171f)+white*.012523f);
}
inline u8 film(float x){
    // Smooth shoulder reserves sparkle even on the white robe.
    x=max(0.f,x);
    if(x>.72f) x=1-.0784f/(x-.44f);
    float a=sqrt(x),b=sqrt(a),c=sqrt(b);
    return u8(clamp(.585122f*a+.783140f*b-.368262f*c)*255+.5f);
}
struct Rect {
    int x0,y0,x1,y1;
    Rect(int w,int h):x0(w),y0(h),x1(-1),y1(-1){}
    void include(V p,int w,int h) {
        x0=min(x0,(int)std::clamp(p.x-2,0.f,float(w)));
        y0=min(y0,(int)std::clamp(p.y-2,0.f,float(h)));
        x1=max(x1,(int)std::clamp(p.x+2,-1.f,float(w-1)));
        y1=max(y1,(int)std::clamp(p.y+2,-1.f,float(h-1)));
    }
    int width()const{return x1+1-x0;}
    int height()const{return y1+1-y0;}
};

// The same edge functions serve the light and camera. The camera stores
// perspective-correct barycentrics, so invisible fragments are never shaded.
template<bool Shadow,bool Clipped=false> inline void triangle(V a,V b,V c,int w,int h,int id,
                                          float *z,Pixel *buffer,const V *basis=nullptr){
    float xmin=min(a.x,min(b.x,c.x)),xmax=max(a.x,max(b.x,c.x));
    float ymin=min(a.y,min(b.y,c.y)),ymax=max(a.y,max(b.y,c.y));
    if(xmin>w-1||ymin>h-1||xmax<0||ymax<0)return;
    int x0=int(std::ceil(max(0.f,xmin))),x1=int(min(float(w-1),xmax));
    int y0=int(std::ceil(max(0.f,ymin))),y1=int(min(float(h-1),ymax));
    if(x0>x1||y0>y1)return;
    V e=b-a,f=c-a;
    float det=e.x*f.y-e.y*f.x;
    if(abs(det)<1e-10f)return;
    float k=1/det,bx=f.y*k,by=-f.x*k,cx=-e.y*k,cy=e.x*k;
    for(int y=y0;y<=y1;y++){
        float u=(x0-a.x)*bx+(y-a.y)*by,v=(x0-a.x)*cx+(y-a.y)*cy;
        int j=y*w+x0;
        for(int x=x0;x<=x1;x++,j++,u+=bx,v+=cx){
            if(min(u,v)<-1.e-5f||u+v>1.00001f)continue;
            float d=a.z+u*e.z+v*f.z;
            if constexpr(Shadow){z[j]=max(z[j],d);}
            else if(d>buffer[j].z){
                float s=u*b.z/d,t=v*c.z/d;
                if constexpr(Clipped){
                    V uv=basis[0]*(1-s-t)+basis[1]*s+basis[2]*t;
                    buffer[j].set(d,uv.x,uv.y,id);
                }else buffer[j].set(d,s,t,id);
            }
        }
    }
}

struct ShadowMap {
    // Stabilise the penumbra by keeping the projection tied to the character,
    // rather than fitting it to the evolving silhouette each frame.
    static constexpr int N=448;
    static constexpr float density=166.f;
    V sx,sy,L;
    std::vector<float> z;
    explicit ShadowMap(V light):L(light),z(N*N,-100.f){
        sx=V{L.z,0,-L.x}.unit()*density;
        sy=sx.cross(L);
    }
    V project(V p) const {
        p.y-=.95f;
        return {N*.5f+sx.dot(p),N*.5f+sy.dot(p),L.dot(p)};
    }
    inline float pcf(float x,float y,float d,float scale) const{
        int ix=int(x),iy=int(y);
        const float* t=z.data()+ix+iy*N;
        float a=clamp(.5f+(t[0]-d)*scale),b=clamp(.5f+(t[1]-d)*scale);
        float c=clamp(.5f+(t[N]-d)*scale),e=clamp(.5f+(t[N+1]-d)*scale);
        return mix(mix(a,b,x-ix),mix(c,e,x-ix),y-iy);
    }
    inline float occlusion(V q,float nl) const{
        float x=q.x,y=q.y;
        if(x<4||y<4||x>N-6||y>N-6||nl<-.55f)return 0;
        float d=q.z+.009f+.013f*(1-clamp(nl));
        float a=pcf(x,y,d,68)*.34f;
        float b=pcf(x-1.74f,y-.64f,d,31)+pcf(x+.64f,y-1.74f,d,31)
               +pcf(x+1.74f,y+.64f,d,31)+pcf(x-.64f,y+1.74f,d,31);
        return (a+.165f*b)*ease(-.55f,.10f,nl);
    }
    inline float cast(V p)const{
        V q=project(p);float x=q.x,y=q.y,d=q.z+.018f;
        if(x<10||x>N-12||y<10||y>N-12)return 0;
        float sum=pcf(x,y,d,28)*3;
        constexpr float taps[][2]={{-1.1f,-2.6f},{2.6f,-1.1f},{1.1f,2.6f},{-2.6f,1.1f},
            {4.6f,2.1f},{-2.1f,4.6f},{-4.6f,-2.1f},{2.1f,-4.6f},
            {.66f,-7.6f},{-7.6f,-.66f},{-.66f,7.6f},{7.6f,.66f}};
        for(int k=0;k<12;k++)
            sum+=pcf(x+taps[k][0],y+taps[k][1],d,23)*(k<4?2.f:k<8?1.f:.57f);
        return sum/(3+8+4+4*.57f);
    }
};
struct Camera {
    int W,H;
    float fx,mx,my;
    V F,R,U,eye;
    Camera(int w,int h,const float *c):W(w),H(h){
        float a=c[4],b=c[5];
        F={-sin(a)*cos(b),-sin(b),-cos(a)*cos(b)};
        R={cos(a),0,-sin(a)};
        U=R.cross(F);
        eye=V{c[0],c[1],c[2]}-F*c[3];
        fx=h*max(.05f,c[13]);mx=(w-1)*.5f;my=(h-1)*.5f;
    }
    V project(V p)const{
        V r=p-eye;float d=r.dot(F);
        if(d<.018f)return {0,0,-1};
        float iz=1/d;
        return {mx+r.dot(R)*fx*iz,my-r.dot(U)*fx*iz,iz};
    }
};
// A sword can cross the eye plane. Clip in 3D and carry the original
// triangle basis through clipping so texture interpolation stays continuous.
static void clip(const Camera& cam,const Rect& box,const Vertex* verts,
                 const unsigned* f,int id,Pixel* buffer){
    constexpr float near=.0181f;
    V q[4],basis[4];
    int count=0;
    auto point=[&](V p,V b){
        V r=cam.project(p);
        r.x=2*(r.x-box.x0)+.5f;r.y=2*(r.y-box.y0)+.5f;
        q[count]=r;basis[count++]=b;
    };
    V coords[3]={{0,0,0},{1,0,0},{0,1,0}};
    for(int k=0;k<3;k++){
        int j=(k+1)%3;
        V a=verts[f[k]].p,b=verts[f[j]].p;
        float z=(a-cam.eye).dot(cam.F),w=(b-cam.eye).dot(cam.F);
        if(z>=near)point(a,coords[k]);
        if((z>=near)!=(w>=near)){
            float t=(near-z)/(w-z);
            point(mix(a,b,t),mix(coords[k],coords[j],t));
        }
    }
    for(int i=1;i+1<count;i++){
        V bc[3]={basis[0],basis[i],basis[i+1]};
        triangle<false,true>(q[0],q[i],q[i+1],2*box.width(),2*box.height(),id,nullptr,buffer,bc);
    }
}

struct Blade {
    V lo,hi,axis,across,along;
    V first[4],last[4];
    int count=0;
    float span=0,invLen=0;
    bool present=false;
    void include(V p){
        if(count<4)first[count]=p;
        last[count%4]=p;
        count++;
        if(!present){lo=hi=p;present=true;return;}
        if((p-hi).dot(p-hi)>span)lo=p;
        else if((p-lo).dot(p-lo)>span)hi=p;
        span=(lo-hi).dot(lo-hi);
    }
    void finish(){
        // The jian has a diamond section. Derive a material frame from the
        // actual cross-sections so the central ridge follows a rolling wrist.
        if(count>=8&&count%4==0){
            lo=hi={};
            for(int i=0;i<4;i++){lo=lo+first[i]*.25f;hi=hi+last[i]*.25f;}
            across=(first[0]-first[2]).unit();
            along=(hi-lo).unit();
            span=(lo-hi).dot(lo-hi);
        }
        axis=hi-lo;invLen=1/(1e-5f+span);
    }
    float glow(V p)const{
        V r=p-lo;
        r=r-axis*clamp(r.dot(axis)*invLen);
        return sq(1/(1+17*r.dot(r)));
    }
};
struct RigLight {
    float night,dusk,flash;
    int role;
    V L,fill,rim,keyRGB,skyRGB,earthRGB,fillRGB,rimRGB,swordRGB,haze;
    Blade blade;
    RigLight(const float* c,const Camera& camera,int r):role(r){
        float t=c[6],a=c[11],e=c[12];
        night=ease(.51f,1,c[10]);
        dusk=ease(.08f,.53f,c[10])*ease(.96f,.54f,c[10]);
        V moon={-sin(a)*cos(e),max(.38f,sin(e)),-cos(a)*cos(e)};
        V day={-.653f,1-.37f*dusk,.43f};
        L=mix(day,moon,night).unit();
        V right=camera.R,F=camera.F;
        // Softbox over camera-right and an edge kicker opposite the key.
        float side=clamp(.5f-L.dot(right)*1.4f)*2-1;
        fill=(right*(.75f*side)-F*.83f+V{0,.44f,0}).unit();
        rim=(F*.6f+right*side+V{0,.52f,0}).unit();
        keyRGB=mix(mix(V{1.02f,.86f,.71f},V{1.45f,.66f,.29f},dusk),
                   V{.45f,.76f,1.14f},night);
        skyRGB=mix(V{.47f,.56f,.68f},V{.136f,.286f,.49f},night);
        earthRGB=mix(V{.32f,.24f,.19f},V{.096f,.091f,.127f},night);
        fillRGB=mix(mix(V{.23f,.237f,.24f},V{.23f,.195f,.23f},dusk),
                    V{.30f,.194f,.116f},night);
        rimRGB=mix(mix(V{.62f,.80f,1.04f},V{1.1f,.41f,.16f},dusk),
                   V{.29f,.72f,1.19f},night);
        swordRGB=r?V{.21f,1.07f,.91f}:V{1.f,.73f,.33f};
        haze=mix(mix(V{.94f,.86f,.71f},V{.87f,.49f,.29f},dusk),V{.063f,.129f,.215f},night);
        flash=0;
        for(float sec:{5.6f,9.5f,14.65f,18.75f,21.32f,24.8f,28.2f}){
            float u=t-sec;
            flash=max(flash,1/(1+sq(u*(u<0?21.f:9.f))));
        }
    }
};

void contact(const Camera& camera,const ShadowMap& map,const RigLight& lamp,
             const float *depth,u8 *rgb){
    // Use the real receiver depth. A perfectly flat decal would float
    // above an arched bridge and spill onto passers-by in the foreground.
    if(!depth)return;
    Rect box(camera.W,camera.H);
    for(float x:{-1.f,1.f})for(float z:{-1.f,1.f})for(float y:{-.42f,.42f})
        for(float height:{0.f,2.1f}){
            V p=V{x,height+y,z}-map.L*(height/map.L.y);
            V q=camera.project(p);
            if(q.z<0){
                box.x0=box.y0=0;box.x1=camera.W-1;box.y1=camera.H-1;
            }else box.include(q,camera.W,camera.H);
        }
    if(box.width()<=0||box.height()<=0)return;
    V dx=camera.R*(1/camera.fx),dy=camera.U*(1/camera.fx);
    for(int y=box.y0;y<=box.y1;y++){
        V start=camera.F+dy*(camera.my-y);
        for(int x=box.x0;x<=box.x1;x++){
            int i=y*camera.W+x;
            float d=depth[i];if(d<.001f)continue;
            V p=camera.eye+(start+dx*(x-camera.mx))*(1/d);
            float r2=p.x*p.x+p.z*p.z;
            if(abs(p.y)>.5f||r2>15.f||camera.eye.y<p.y)continue;
            float receiver=ease(.43f,.064f,abs(p.y));
            if(receiver<.002f)continue;
            float body=map.cast(p);
            float foot=1/(1+22*r2);
            float light=receiver*(body*(.231f-.082f*lamp.night)+.37f*foot);
            auto dst=rgb+i*3;
            dst[0]=u8(dst[0]*(1-light)+.5f);
            dst[1]=u8(dst[1]*(1-.93f*light)+.5f);
            dst[2]=u8(dst[2]*(1-.84f*light)+.5f);
        }
    }
}

inline V catchlight(V lit,V rest,V view,const RigLight& lamp,float pixelRadius){
    // Rest-space landmarks track the skinned eyelids, including a blink.
    float cx=rest.x<0?(lamp.role?-.0243f:-.0251f):.0203f;
    float cy=lamp.role?.8457f:.87615f;
    float dx=rest.x-cx,dy=rest.y-cy;
    if(abs(dx)>.014f||abs(dy)>.008f)return lit;
    float z=ease(lamp.role?.056f:.069f,lamp.role?.061f:.075f,rest.z);
    float r=dx*dx+dy*dy;
    float iris=ease(.000040f,.000011f,r)*z;
    V irisHue=lamp.role?V{.126f,.186f,.060f}:V{.161f,.089f,.051f};
    // Concentrate limbal colour on the lower half of the cornea.
    lit=lit+irisHue*(iris*.64f*ease(.0006f,-.0047f,dy));
    float sx=dx+.00155f-.00065f*view.x;
    float sy=dy-.0017f-.00055f*view.y;
    float blur=sq(pixelRadius)*.46f;
    float coreR=sq(.00083f);
    float core=coreR/(coreR+blur);
    float dot=ease(coreR*2.3f+blur,0.f,sq(sx)+sq(sy))*core;
    float seed=ease(.00000074f+blur,0.f,sq(dx-.0024f)+sq(dy+.001f))*core;
    return lit+V{.96f,.988f,1}*(iris*(dot*1.16f+.27f*seed));
}

inline V shade(V albedo,V p,V n,V eye,V rest,int mat,const RigLight &lamp,
               const ShadowMap& map,float pixelRadius){
    V view=(eye-p).unit();
    float nv=n.dot(view);
    if(nv<0){n=n*(-1);nv=-nv;}
    V light=lamp.L;
    float nl=n.dot(light);
    float nf=clamp(n.dot(lamp.fill));
    float nk=clamp(n.dot(lamp.rim));
    float hemi=clamp(.61f+.39f*n.y);
    float shadow=map.occlusion(map.project(p),nl);
    float front=1-clamp(nv);
    float fresnel=sq(front);
    float head=ease(.775f,.815f,rest.y);
    float face=head*ease(.018f,.058f,rest.z);
    float skin=mat==1?1.f:mat?0.f:face*ease(26.f,114.f,albedo.x)
                                       *ease(0.f,14.f,albedo.x-albedo.z);
    float hair=mat?0.f:head*ease(96.f,37.f,albedo.x);
    V base=linear(albedo);
    if(mat==0&&lamp.role)base=base*(1+.238f*skin);
    if(mat==1)base=base*(lamp.role?V{.84f,1.f,1.117f}:V{.87f,1.04f,1.19f});
    float softness=.24f+.32f*skin;
    float diffuse=clamp((nl+softness)/(1+softness));
    float terminator=ease(-.57f,.24f,nl)*ease(.62f,-.18f,nl);
    V key=lamp.keyRGB*(diffuse*(1-shadow*(.87f-.22f*skin)));
    V bounce=mix(lamp.earthRGB,lamp.skyRGB,hemi)*(1-.15f*shadow);
    V fill=lamp.fillRGB*(.21f+.79f*nf);
    float halfSun=clamp(n.dot((light+view).unit()));
    float halfFill=clamp(n.dot((lamp.fill+view).unit()));
    float halfKick=clamp(n.dot((lamp.rim+view).unit()));
    V edge=lamp.rimRGB*(fresnel*nk)+lamp.keyRGB*(fresnel*clamp(nl)*(1-shadow));
    V color;
    if(mat==2||mat==3){
        V r=n*(2*nv)-view;
        float sky=ease(-.17f,.36f,r.y);
        float line=ease(.109f,0.f,abs(r.y-.04f));
        V env=mix(lamp.earthRGB*.53f,lamp.skyRGB*1.58f,sky);
        float glint=power32(halfSun)*(1-.76f*shadow);
        V glossy=lamp.keyRGB*(glint+3*fourth(glint))
                +lamp.fillRGB*(1.81f*power32(halfFill))
                +lamp.rimRGB*(2.13f*power32(halfKick));
        color=base*(env+key*.27f+white*(.16f+.88f*line)+glossy);
        color=color+edge*.62f;
        if(mat==3){
            V delta=p-lamp.blade.lo;
            float u=delta.dot(lamp.blade.along),v=delta.dot(lamp.blade.across);
            // Width law of the four-facet forging, in metres.
            float w=.023f-.001f*clamp((u-.012f)/.064f)-.007f*clamp((u-.076f)/.679f)
                     -.003f*clamp((u-.755f)/.043f)-.01188f*clamp((u-.798f)/.076f);
            float aa=min(.003f,pixelRadius);
            float ridge=ease(.00083f+aa,.00013f,abs(v));
            float bevel=ease(.77f*w-aa,.93f*w+aa,abs(v));
            float fuller=ease(.00049f+aa,0,abs(abs(v)-.264f*w))*ease(.70f,.47f,u);
            float facet=ease(-.00037f-aa,.00037f+aa,v);
            float sweep=ease(.13f,0.f,abs(.4f*r.x+.28f*r.y+.24f*u));
            float charge=lamp.flash*(.27f+.39f*bevel);
            color=color*(.23f+.24f*facet+.38f*bevel-.076f*fuller);
            color=color+lamp.swordRGB*(.041f+.13f*facet+.16f*fresnel+charge)
                       +white*(.059f+.56f*ridge+.54f*bevel+.36f*sweep+.24f*line);
            // Inlaid diamond and spearpoint at the ricasso.
            if(u>.046f&&u<.211f){
                float arrow=abs(v)-.0107f*(1-abs(u-.100f)*19.3f);
                float diamond=abs(v)-.0059f*(1-abs(u-.100f)*22.7f);
                float leaf=abs(v)-.004f*(1-abs(u-.176f)*28.8f);
                float inlay=ease(.0012f+aa,.00023f,min(abs(arrow),min(abs(diamond),abs(leaf))));
                V gold=V{1.12f,.61f,.153f}*(.61f+.22f*facet+.48f*sweep);
                color=mix(color,gold,inlay*ease(.0023f,.0005f,pixelRadius));
            }
        }
    }else{
        // Warm subsurface wrap at the terminator; preserve the original
        // lip, eyebrow and cheek pigments instead of repainting the face.
        V sss=V{.195f,.054f,.031f}*(skin*(.45f+.55f*terminator));
        color=base*(key+bounce+fill+sss);
        color=color+base*V{.086f,.082f,.091f}*(lamp.night*skin);
        color=color+lamp.keyRGB*(power32(halfSun)*(.023f+.019f*skin)*(1-.85f*shadow));
        color=color+lamp.fillRGB*(.058f*power32(halfFill));
        color=color+edge*(.31f+.35f*hair+.09f*skin);
        if(face>.12f && skin>.04f){
            float h=lamp.role?.845f:.876f;
            float cheek=sq((abs(rest.x)-.026f)*65)+sq((rest.y-h+.016f)*98);
            float tint=ease(1.5f,0,cheek)*skin;
            color=color+V{.042f,.006f,.004f}*tint;
        }
        if(mat==0){
            float silk=(1-skin)*(1-hair);
            color=color+lamp.rimRGB*(.086f*power16(halfKick)*silk);
            color=color+base*(.17f*fresnel*silk);
            if(hair>.001f){
                // A broad cool ribbon on the hair rather than point glitter.
                float sheen=power16(halfKick)+.44f*eighth(halfFill);
                color=color+V{.108f,.175f,.23f}*(hair*sheen);
            }
            if(face>.05f)color=catchlight(color,rest,view,lamp,pixelRadius);
        }
        if(lamp.blade.present){
            float pulse=(.056f+.086f*lamp.night+.42f*lamp.flash)*lamp.blade.glow(p);
            color=color+(base+white*.15f)*lamp.swordRGB*pulse;
        }
    }
    return color;
}
void draw(int W,int H,u8* rgb,const float* cam,int count,const Vertex* v,const UV* uv,
          int triangles,const unsigned* inds,const u8* tex,int shadow,float* depth,int role){
    if(!count||!triangles||W<1||H<1)return;
    Camera camera(W,H,cam);
    RigLight lights(cam,camera,role);
    ShadowMap map(lights.L);
    Rect box(W,H);bool clipped=false;
    std::vector<LightSpace> proj(count);
    for(int i=0;i<count;i++){
        V p=v[i].p;
        V a=camera.project(p);
        if(a.z>0)box.include(a,W,H);else clipped=true;
        proj[i]={a,map.project(p)};
        if(v[i].mat==3)lights.blade.include(p);
    }
    if(clipped&&box.x1>=0){
        box.x0=box.y0=0;box.x1=W-1;box.y1=H-1;
    }
    int width=box.width(),height=box.height();
    if(width<=0||height<=0)return;
    lights.blade.finish();
    // Four coverage/depth samples, one lighting evaluation for each
    // distinct surface. Hair, fingers and edges benefit from subpixel coverage.
    std::vector<Pixel> buffer(4*width*height);
    auto active=buffer.data();
    for(auto& q:proj){q.screen.x=2*(q.screen.x-box.x0)+.5f;q.screen.y=2*(q.screen.y-box.y0)+.5f;}
    for(int i=0;i<triangles;i++){
        auto f=inds+i*3;
        const auto &a=proj[f[0]],&b=proj[f[1]],&c=proj[f[2]];
        triangle<true>(a.shadow,b.shadow,c.shadow,map.N,map.N,i,map.z.data(),nullptr);
        if(a.screen.z<0||b.screen.z<0||c.screen.z<0){
            if(a.screen.z>0||b.screen.z>0||c.screen.z>0)clip(camera,box,v,f,i,active);
            continue;
        }
        triangle<false>(a.screen,b.screen,c.screen,2*width,2*height,i,nullptr,active);
    }
    if(shadow) contact(camera,map,lights,depth,rgb);
    const auto& ref=landmarks[role];
    const unsigned total=(unsigned)ref.size();
    auto illuminate=[&](const Pixel& sample,float b,float c){
        auto f=inds+3*sample.triangle;
        const unsigned i=f[0],j=f[1],k=f[2];
        float a=1-b-c;
        V p=v[i].p*a+v[j].p*b+v[k].p*c;
        V n=(v[i].n*a+v[j].n*b+v[k].n*c).unit();
        int mat=int(v[i].mat+.5f);
        V col,rest;
        if(mat==0){
            col=bilinear(tex,uv[i].u*a+uv[j].u*b+uv[k].u*c,
                              uv[i].v*a+uv[j].v*b+uv[k].v*c);
            if(i<total&&j<total&&k<total)rest=ref[i]*a+ref[j]*b+ref[k]*c;
        }else col=v[i].rgb*a+v[j].rgb*b+v[k].rgb*c;
        float distance=1/sample.z;
        V out=shade(col,p,n,camera.eye,rest,mat,lights,map,distance*.55f/camera.fx);
        if(shadow)out=out*(.77f+.23f*ease(-.005f,.24f,p.y));
        float fog=.12f*ease(2,22,distance)+.24f*ease(11,73,distance);
        out=mix(out,lights.haze,fog);
        return out;
    };
    const int stride=width*2;
    for(int y=0;y<height;y++) for(int x=0;x<width;x++){
        int index=(y+box.y0)*W+x+box.x0;
        auto group=active+2*(y*stride+x);
        float back=depth?depth[index]:0.f;
        float nearest=max(max(group[0].z,group[1].z),max(group[stride].z,group[stride+1].z));
        if(nearest<=back)continue;
        auto dst=rgb+3*index;
        V out;
        if(group[0].triangle==group[1].triangle && group[0].triangle==group[stride].triangle &&
           group[0].triangle==group[stride+1].triangle &&
           min(min(group[0].z,group[1].z),min(group[stride].z,group[stride+1].z))>back){
            float u=(group[0].ub+group[1].ub+group[stride].ub+group[stride+1].ub)*(1.f/(4*65535));
            float v=(group[0].uc+group[1].uc+group[stride].uc+group[stride+1].uc)*(1.f/(4*65535));
            out=illuminate(group[0],u,v);
        }else{
            // At an occlusion, resolve layers independently in linear light.
            int layers=0,coverage=0;
            struct Layer{Pixel p;int n,nb,sumU,sumV;};
            Layer records[4];
            for(int n:{0,stride+1,1,stride}){
                Pixel q=group[n];
                if(q.z<=back)continue;
                coverage++;
                int l=0;
                for(;l<layers;l++)if(abs(records[l].p.z-q.z)<.004f*q.z)break;
                if(l==layers){
                    records[layers++]={q,1,1,q.ub,q.uc};
                }else{
                    auto& r=records[l];
                    r.n++;
                    if(r.p.triangle==q.triangle){r.nb++;r.sumU+=q.ub;r.sumV+=q.uc;}
                }
            }
            for(int l=0;l<layers;l++){
                auto& r=records[l];float k=1.f/(65535*r.nb);
                out=out+illuminate(r.p,r.sumU*k,r.sumV*k)*(.25f*r.n);
            }
            if(coverage<4)out=out+linear({float(dst[0]),float(dst[1]),float(dst[2])})*(1-coverage*.25f);
        }
        if(depth)depth[index]=nearest;
        dst[0]=film(out.x);dst[1]=film(out.y);dst[2]=film(out.z);
    }
}
} // namespace bianlight

extern "C" void bindFace(int role,int count,const float* rest){
    auto& ref=bianlight::landmarks[role==1];
    ref.clear();
    if(!rest||count<=0)return;
    ref.reserve(count);
    for(int i=0;i<count;i++)ref.push_back({rest[3*i],rest[3*i+1],rest[3*i+2]});
}
extern "C" void figure(int W,int H,unsigned char* rgb,float* cam,int count,
                       float* input,float* uv,int triangles,unsigned* inds,
                       unsigned char* tex,int shadow,float* depth,int role){
    using namespace bianlight;
    draw(W,H,rgb,cam,count,reinterpret_cast<const Vertex*>(input),
         reinterpret_cast<const UV*>(uv),triangles,inds,tex,shadow,depth,role==1);
}
