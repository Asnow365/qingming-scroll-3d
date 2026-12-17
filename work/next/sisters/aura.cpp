// 汴月双锋 · Render silk trails, sword sparks and blossom fall after the opaque pass.
// C++17, no persistent simulation state. Shutter samples and shots can be rendered
// independently and in arbitrary order. All spatial inputs are in scene metres.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <vector>

namespace {
using std::min;
using std::max;
using std::abs;
using std::clamp;
using byte=unsigned char;
constexpr float pi=3.14159265358979f;
inline float sq(float x){return x*x;}
inline float sat(float x){return clamp(x,0.f,1.f);}
inline float ease(float a,float b,float x){float u=sat((x-a)/(b-a));return (3-2*u)*u*u;}
inline float random01(uint32_t x){
    x ^= x >> 16; x*=0x7feb352du; x^=x>>15; x*=0x846ca68bu; x^=x>>16;
    return float(x>>8)*5.96046447754e-8f;
}
struct V {
    float x{},y{},z{};
    V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
    V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
    V operator*(float f)const{return {x*f,y*f,z*f};}
    V operator*(V a)const{return {x*a.x,y*a.y,z*a.z};}
    float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
    V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
    float len()const{return sqrtf(dot(*this));}
    V norm()const{return *this*(1.f/max(.000001f,len()));}
};
template<typename U> inline U mix(U a,U b,float t){return a+(b-a)*t;}
constexpr V white{1,1,1},up{0,1,0};
struct Palette {V dye,fire,core;};
constexpr Palette jade{{.015f,.66f,.61f},{.075f,.91f,1.f},{.79f,1.f,.97f}},
    ivory{{1,.65f,.26f},{1,.73f,.35f},{1,.98f,.86f}};
struct Sword {
    V grip,tip;
    float force;
    V at(float f)const{return mix(grip,tip,f);}
};
inline Sword sample(Sword a,Sword b,float x){
    return {mix(a.grip,b.grip,x),mix(a.tip,b.tip,x),mix(a.force,b.force,x)};
}
struct Screen {
    const int W,H;
    byte *rgb;
    const float *depth;
    float t,night,fx,px,focus,aperture;
    V f,r,u,eye;
    Screen(int w,int h,byte *p,const float *d,const float*cam): W(w),H(h),rgb(p),depth(d) {
        float a=cam[4],b=cam[5];
        f={-sinf(a)*cosf(b),-sinf(b),-cosf(a)*cosf(b)};
        r={cosf(a),0,-sinf(a)};u=r.cross(f);
        eye=V{cam[0],cam[1],cam[2]}-f*cam[3];
        t=cam[6];focus=cam[7];aperture=cam[8];night=sat(cam[10]);
        fx=cam[13]*H;px=H/816.f;
    }
    V proj(V p)const{
        V delta=p-eye;float z=delta.dot(f);
        if(!(z>.14f))return {};
        float iz=1.f/z;
        return {(W-1)*.5f+delta.dot(r)*(fx*iz),(H-1)*.5f-delta.dot(u)*(fx*iz),iz};
    }
    bool nearScreen(V p,float margin=0)const{
        return p.z>0&&p.x>=-margin&&p.x<W+margin&&p.y>=-margin&&p.y<H+margin;
    }
    float visibility(int i,float z,float tolerance=.035f)const{
        // Reciprocal depth, with a world-space bias to let the blade light its edge.
        if(!depth||depth[i]<=z)return 1;
        return sat(2.f-(depth[i]-z)/(depth[i]*z*tolerance));
    }
    static byte pack(float value){return byte(clamp(value+.5f,0.f,255.f));}
    inline void ink(int id,V dye,float opacity,V emission)const{
        byte *p=rgb+3*id;
        // Translucent coloured silk, then a soft shoulder for emitted light.
        V a=mix(V{float(p[0]),float(p[1]),float(p[2])},dye*255.f,sat(opacity));
        V c=a+(white*255-a*.941f)*emission;
        p[0]=pack(c.x);p[1]=pack(c.y);p[2]=pack(c.z);
    }
    // A tapered brush with a soft sub-pixel edge. Iterate scanline spans instead
    // of a bounding box, even when a near blade crosses the screen diagonally.
    void brush(V a,V b,float w0,float w1,V color,float k0,float k1,
               float softness=0.f,float stain=.0f,float tolerance=.038f,
               V clipA={},V clipB={})const{
        if(a.z<=0||b.z<=0||max(k0,k1)<.006f)return;
        V d=b-a;
        float maxw=max(w0,w1)+1.f;
        int y0=max(0,int(ceilf(min(a.y,b.y)-maxw)));
        int y1=min(H-1,int(floorf(max(a.y,b.y)+maxw)));
        if(y0>y1||min(a.x,b.x)>W+maxw||max(a.x,b.x)<-maxw)return;
        float norm2=sq(d.x)+sq(d.y),l=1.f/max(.0001f,norm2);
        bool join=clipB.x||clipB.y;
        float dy=1.f/(abs(d.y)>.0001f?d.y:.0001f);
        float span=maxw*sqrtf(norm2)*abs(dy);
        for(int y=y0;y<=y1;y++){
            float hy=y-a.y,xc=a.x+hy*dy*d.x;
            int x0=max(0,int(ceilf(max(min(a.x,b.x)-maxw,abs(d.y)>.1f?xc-span:-1e8f))));
            int x1=min(W-1,int(floorf(min(max(a.x,b.x)+maxw,abs(d.y)>.1f?xc+span:1e8f))));
            for(int x=x0,i=y*W+x0;x<=x1;x++,i++){
                float hx=x-a.x;
                if(join && ((hx*clipA.x+hy*clipA.y)<0 ||
                          ((x-b.x)*clipB.x+(y-b.y)*clipB.y)>=0))continue;
                float h=sat((hx*d.x+hy*d.y)*l);
                float dis=sq(hx-h*d.x)+sq(hy-h*d.y),rad=mix(w0,w1,h);
                if(dis>sq(rad+.6f))continue;
                float edge=sat(rad+.55f-sqrtf(dis));
                if(softness>0){
                    float q=dis/max(.1f,sq(rad));
                    edge*=sq(sat(1-q))/(1.f+softness*q);
                }
                float z=mix(a.z,b.z,h);
                float w=edge*mix(k0,k1,h)*visibility(i,z,tolerance);
                if(w>.002f)ink(i,color,w*stain,color*w);
            }
        }
    }
    // Light scatter on the lens. Occlusion is sampled at the source, so a thin
    // ray is allowed to cross a foreground silhouette, unlike a solid stroke.
    void radiance(V p,float rx,float ry,V c,float brightness)const{
        if(!nearScreen(p,max(rx,ry))||brightness<.01f)return;
        if(nearScreen(p))brightness*=visibility(int(p.y)*W+int(p.x),p.z,.065f);
        if(brightness<.003f)return;
        int y0=max(0,int(p.y-ry)),y1=min(H-1,int(p.y+ry+1));
        float kx=1.f/max(rx,.4f),ky=1.f/max(ry,.4f);
        for(int y=y0;y<=y1;y++){
            float a=sq((y-p.y)*ky),s=rx*sqrtf(max(0.f,1-a));
            int x0=max(0,int(p.x-s)),x1=min(W-1,int(p.x+s+1));
            for(int x=x0,i=y*W+x0;x<=x1;x++,i++){
                float q=a+sq((x-p.x)*kx);
                float w=brightness*sq(sat(1-q))/(1.f+16*q);
                if(w>.003f)ink(i,{},0,c*w);
            }
        }
    }
    void glint(V p,float radius,Palette color,float k,float flare=1)const{
        if(!nearScreen(p,radius)||k<.01f)return;
        float s=max(1.f,radius);
        radiance(p,s,s,color.fire,.4f*k);
        radiance(p,.26f*s,.26f*s,color.core,k);
        radiance(p,s*2.8f*flare,max(1.f,s*.031f),color.fire,k*.49f);
        radiance(p,max(1.f,s*.045f),s*.63f,color.core,.47f*k);
    }
    // Project a single swept blade cell. Its gradients are continuous with the
    // neighbouring cell. Radius lines follow the silk and taper across time.
    struct Point { V screen; float q,energy; };
    void sail(Point a,Point b,Point c,Palette color)const{
        if(min({a.screen.z,b.screen.z,c.screen.z})<=0)return;
        V o=a.screen,d=b.screen-o,e=c.screen-o;
        float det=d.x*e.y-e.x*d.y;
        if(abs(det)<.01f)return;
        int l=max(0,int(ceilf(min({o.x,b.screen.x,c.screen.x}))));
        int h=min(W-1,int(floorf(max({o.x,b.screen.x,c.screen.x}))));
        int lo=max(0,int(ceilf(min({o.y,b.screen.y,c.screen.y}))));
        int hi=min(H-1,int(floorf(max({o.y,b.screen.y,c.screen.y}))));
        float du=e.y/det,dv=-d.y/det;
        for(int y=lo;y<=hi;y++){
            float v=(l-o.x)*dv+(y-o.y)*d.x/det;
            float u=(l-o.x)*du-(y-o.y)*e.x/det;
            for(int x=l,i=y*W+l;x<=h;x++,i++,u+=du,v+=dv){
                if(u<0||v<0||u+v>=1)continue;
                float z=o.z+d.z*u+e.z*v,see=visibility(i,z);
                if(see<=0)continue;
                float q=sat(a.q+(b.q-a.q)*u+(c.q-a.q)*v);
                float k=(a.energy+(b.energy-a.energy)*u+(c.energy-a.energy)*v)*see;
                float ripple=sq(sat(1-abs(q-.831f)*24))+.56f*sq(sat(1-abs(q-.706f)*47));
                float w=k*q*(.14f+.28f*q+.5f*sq(sq(sq(q)))+.23f*ripple);
                ink(i,color.dye,w*(.59f-.28f*night),color.fire*(w*.55f));
            }
        }
    }
};

struct Sweep {
    const Screen &s;
    const Sword *trace;
    int n,which;
    Palette col;
    float time;
    Sword at(float x)const{
        int i=min(n-1,max(0,int(x)));
        return sample(trace[i],trace[min(n-1,i+1)],x-i);
    }
    void paint()const{
        const Sword &a=trace[0];
        if(a.force<0)return;
        float force=sat(a.force),pulse=sq(sinf(4.7f*time+.83f*which));
        // White redirects on the ridge. In the overhead pass the silk pulls
        // back to reveal the steel, and a single leaf takes the blow.
        float ridge=ease(17.74f,18.33f,time)*ease(19.44f,18.95f,time);
        float miss=ease(21.92f,22.39f,time)*ease(23.26f,22.8f,time);
        float hush=ease(25.51f,26.01f,time)*ease(28.20f,27.95f,time);
        float veil=1-ridge*(which?.72f:.44f)-miss*(which?.94f:.6f)-hush*.89f;
        float speed=n>1?(a.tip-trace[1].tip).len()*72.f:0;
        V root=s.proj(a.at(.055f)),end=s.proj(a.tip);
        float edge=sat(.17f+force*.46f+.18f*s.night+.13f*pulse);
        float glow=sat(.024f+.18f*s.night+force*.48f);
        glow*=1-.78f*hush-.63f*miss;
        float nearScale=s.fx*max(root.z,end.z);
        float thin=clamp(.0023f*nearScale,.46f,2.5f*s.px+1);
        // Keep the actual steel visible under a narrow, forward-facing gleam.
        auto blade=[&](){
            float w=clamp(.025f*nearScale,2.5f,22.f*s.px+2.5f);
            s.brush(root,end,w*.54f,w*1.27f,col.fire,.16f*glow,.46f*glow,5,.15f,.06f);
            s.brush(root,end,thin,thin*.62f,col.core,edge*.21f,edge*.87f);
            if(force>.13f){
                float k=sat(.5f+.45f*sinf(time*8.1f+which))*.63f+.31f;
                s.radiance(s.proj(a.at(k)),w*2.8f,w*2.8f,col.fire,.23f*glow);
                s.glint(end,w*2.3f,col,(.28f+.34f*pulse)*glow);
            }
        };
        if(n<2){blade();return;}
        // Hermite midpoints round off the fastest blades at the outer edge.
        // The two end caps extrapolate their tangent instead of pausing.
        const float span=2.f*min(n-1.f,(10.f+12.f*force+7.f*ease(2,8,speed))*(1-.47f*miss));
        Sword dense[60]{};
        int count=1;
        dense[0]=a;
        for(int i=0;i<min(n-1,29);i++){
            Sword l=trace[i],r=trace[i+1];
            if((l.tip-r.tip).len()>.8f)break;
            Sword m=sample(l,r,.5f);
            if(i>0&&(l.tip-trace[i-1].tip).len()<.8f){
                m.tip=m.tip+(l.tip*2-r.tip-trace[i-1].tip)*.0625f;
                m.grip=m.grip+(l.grip*2-r.grip-trace[i-1].grip)*.0625f;
            }
            if(i+2<n&&(r.tip-trace[i+2].tip).len()<.8f){
                m.tip=m.tip+(r.tip*2-l.tip-trace[i+2].tip)*.0625f;
                m.grip=m.grip+(r.grip*2-l.grip-trace[i+2].grip)*.0625f;
            }
            dense[count++]=m;
            dense[count++]=r;
        }
        if(count<2){blade();return;}
        // Measured tip motion modulates thickness. A stationary sword should
        // never leave a dense stack of luminous dots at its tip.
        V knots[60][5]{};
        float intensity[60]{};
        int cells=0;
        Screen::Point inner{},outer{};
        float energy=0;
        for(int k=0;k<=int(span)&&k<count;k++){
            const Sword &b=dense[k];
            float age=k/span;
            V velDir=dense[max(0,k-1)].tip-dense[min(count-1,k+1)].tip;
            float vel=velDir.len()*(k>0&&k<count-1?72:144);
            float power=(.05f+.95f*sat(b.force))*ease(.23f,2.35f,vel);
            float e=power*sq(1-age)*(.95f+.16f*s.night)*veil;
            V axis=(b.tip-b.grip).norm();
            V normal=axis.cross(velDir).norm();
            float phase=(time-k/144.f)*16.f+which*1.3f;
            V free=up*(age*age*.094f)+normal*(age*.035f*sinf(phase));
            Screen::Point in{s.proj(b.at(.21f+.52f*age)+free*.24f),0,e};
            Screen::Point out{s.proj(b.tip+free),1,e};
            if(k&&(energy>.006f||e>.006f)){
                s.sail(inner,outer,out,col);
                s.sail(inner,out,in,col);
            }
            V strand[5]={out.screen,
                s.proj(b.at(1.f+.046f*age+.026f*sinf(phase)*age)+free*1.4f),
                s.proj(b.at(.957f+.025f*sinf(phase*1.37f))+free*.73f),
                s.proj(b.at(.689f+.24f*age+.043f*sinf(phase*.72f))+free*.63f),
                s.proj(b.at(.493f+.30f*age-.082f*cosf(phase*.81f))+free*.53f)};
            for(int j=0;j<5;j++)knots[k][j]=strand[j];
            intensity[k]=e;
            cells=k;energy=e;inner=in;outer=out;
        }
        auto tangent=[](V a,V b){
            if(min(a.z,b.z)<=0)return V{};
            return V{b.x-a.x,b.y-a.y,0}.norm();
        };
        for(int j=0;j<5;j++){
            // Half-open bisector joins prevent bright beads when brush widths
            // exceed the distance travelled between two samples.
            V join{};
            for(int k=1;k<=cells;k++){
                V p=knots[k][j],q=knots[k-1][j];
                V v=tangent(q,p),limit=v+tangent(p,knots[k+1][j]);
                V before=join;join=limit;
                float start=intensity[k-1],end=intensity[k],age=k/span;
                if(max(start,end)<.007f||p.z<=0||q.z<=0)continue;
                float scale=clamp((p.z+q.z)*s.fx*.00172f,.68f,3.1f*s.px+1);
                float w0=(j==0?scale*1.27f:.28f+scale*.26f)*(1-.35f*age);
                float w1=w0*(1-.34f/span);
                float len=sqrtf(sq(p.x-q.x)+sq(p.y-q.y));
                if(j==0){
                    float broad=scale*(8.7f+4.7f*age);
                    float b=.48f*sat(len/broad*5.76f);
                    s.brush(q,p,broad,broad,col.fire,start*b,end*b,3,.38f,.047f,before,limit);
                }
                float k0=sat(len*2/max(w0,.33f))*((j==0)?1.04f:(j==1?.66f:(j==2?.57f:.35f)));
                s.brush(q,p,w0,w1,j>2?col.fire:col.core,k0*start,k0*end,0,.0f,.038f,before,limit);
            }
        }
        // Flecks are emitted at fixed times along the blade, then slip off the
        // moving sheet under gravity. Positions do not depend on the camera.
        const int tick=int(time*148);
        for(int j=0;j<min(62,int((n-1)*148.f/72));j++){
            int id=tick-j;
            uint32_t seed=uint32_t(id)*41u+which*353u;
            float age=time-id/148.f;
            if(age*72>n-1)continue;
            Sword b=at(age*72);
            float k=sat(b.force)*ease(.34f,2.4f,(b.tip-at(min(n-1.f,age*72+1)).tip).len()*72);
            if(k<.04f)continue;
            float vel=random01(seed),life=.132f+random01(seed+1)*.263f;
            float strength=k*ease(life,life*.13f,age)*ease(0,.014f,age)*veil;
            if(strength<.045f)continue;
            V start=b.at(.55f+.46f*sqrtf(random01(seed+2)));
            V drift=V{random01(seed+3)-.5f,random01(seed+4)-.29f,random01(seed+5)-.5f}*(.6f+vel*1.37f);
            drift=drift+(b.tip-b.grip)*.31f-up*(1.35f*age);
            V p=s.proj(start+drift*age);
            if(!s.nearScreen(p,5))continue;
            float size=clamp(.0025f*p.z*s.fx*(.64f+vel),.42f,2.2f*s.px+.34f);
            s.brush(s.proj(start+drift*(age-.015f)),p,size*.16f,size,col.core,.08f*strength,strength);
            if(vel>.58f)s.radiance(p,8*size,8*size,col.fire,.49f*strength);
        }
        blade();
    }
};

// Projection of the closest point on two blade segments, clamped to the steel.
V contact(Sword a,Sword b,float &gap){
    V x=a.tip-a.grip,y=b.tip-b.grip,w=a.grip-b.grip;
    float p=x.dot(x),q=y.dot(y),k=x.dot(y),h=x.dot(w),j=y.dot(w);
    float t=clamp((k*j-h*q)/max(p*q-k*k,1.e-6f),.1f,1.f);
    float v=clamp((j+k*t)/max(.0001f,q),.1f,1.f);
    t=clamp((v*k-h)/max(p,.0001f),.1f,1.f);
    gap=(a.at(t)-b.at(v)).len();
    return mix(a.at(t),b.at(v),.5f);
}

// Reconstruct the contact in world space from the trace's shutter history.
// Sparks are ballistic, with a shorter shutter for fragments near the lens.
void burst(const Screen&s,V origin,V axis,float dt,float power,int key,Palette color){
    if(power<=.01f||dt<0||dt>.41f)return;
    bool parry=key==1875, counter=key==2132, lift=key==2480;
    if(parry||counter||lift){
        dt*=parry?1.84f:(counter?1.45f:1.17f);
        power*=parry?.95f:(counter?1.05f:.87f);
    }
    float strength=power*ease(.41f,.24f,dt),flash=strength*sq(ease(.197f,0,dt));
    V p=s.proj(origin);
    float size=clamp(p.z*s.fx*.29f,19*s.px,133*s.px);
    s.radiance(p,size*2.7f,size*2.5f,color.fire,.48f*flash);
    s.glint(p,size*1.3f,color,flash*2.3f,1.45f);
    V base=axis.cross(up).norm();
    if(base.len()<.2f)base=V{1,0,0};
    V tangent=base.cross(axis).norm();
    int chips=parry?18:(lift?36:(counter?70:101));
    for(int i=0;i<chips;i++){
        uint32_t seed=i*19u+key*113u;
        float delay=sq(random01(seed+1))*.065f,lifetime=.071f+.32f*random01(seed+2);
        float t=dt-delay+.017f;
        if(t<=0||t>=lifetime)continue;
        float angle=random01(seed+3)*2*pi,spread=random01(seed+4)-.5f;
        V dir=(base*cosf(angle)+tangent*sinf(angle)+axis*spread*1.37f).norm();
        if(parry||lift)dir=(dir*.63f+up*.83f).norm();
        float speed=1.4f+7.9f*sq(random01(seed+5));
        auto pos=[&](float sec){return origin+dir*(speed*sec/(1+1.85f*sec))-up*(3.21f*sec*sec);};
        V end=s.proj(pos(t));
        if(!s.nearScreen(end,38*s.px))continue;
        V start=s.proj(pos(max(.0f,t-(.005f+.029f*sq(random01(seed+6))))));
        float opacity=strength*ease(lifetime,.021f,t);
        float rad=clamp(.0035f*s.fx*end.z*(.36f+random01(seed+7)),.48f,2.55f*s.px+.38f);
        V c=mix(color.fire,color.core,random01(seed+8));
        s.brush(start,end,rad,rad*4.f,c,0,opacity*.54f,4.f,.1f);
        s.brush(start,end,rad*.21f,rad,c,opacity*.11f,opacity*1.28f);
        if(i%7==1)s.radiance(end,rad*8,rad*7,c,.43f*opacity);
    }
    // Interrupted rings, tilted with the edge normal. Thin crescents fade
    // quickly to preserve the silhouettes at the point of contact.
    if(parry||lift||counter||key>=2820)return;
    for(int a=0;a<6;a++){
        float phase=a*1.0472f+.35f*sinf(float(a*17+key));
        V perturbed=(tangent+axis*(.17f*cosf(phase*4))).norm();
        V prev{};float opacity=0;
        for(int k=0;k<=16;k++){
            float u=k/16.f,angle=phase+.81f*u+dt*.73f;
            float r=(.04f+(.73f+.21f*sinf(phase*2)+u*.095f)*ease(-.021f,.34f,dt));
            V now=s.proj(origin+(base*cosf(angle)+perturbed*sinf(angle))*r);
            float gain=.51f*strength*ease(.24f,.071f,dt)*sinf(pi*u);
            if(k){
                float w=.46f+s.px*.72f;
                s.brush(prev,now,w*3,w*3,color.fire,opacity*.4f,gain*.4f,3.f);
                s.brush(prev,now,w,w,color.core,opacity,gain);
            }
            prev=now;opacity=gain;
        }
    }
}

// Tiny floating silk petals on an advected, jittered world-space grid. Iterate
// around the camera, fading distant cells before they leave the sampled volume.
void blossoms(const Screen &s){
    if(s.t>=34.3f)return;
    float t=s.t,globalFade=ease(0,.68f,t)*ease(34.26f,33.5f,t);
    V wind{.82f*t,-.46f*t,.33f*t};
    constexpr int reach=7;
    for(int layer=0;layer<2;layer++){
        float spacing=layer?3.62f:1.46f,extent=spacing*(reach-.8f);
        V o=(s.eye-wind)*(1/spacing);
        int X=int(floorf(o.x)),Y=int(floorf(o.y)),Z=int(floorf(o.z));
        for(int k=Z-reach;k<=Z+reach;k++)for(int j=Y-reach;j<=Y+reach;j++)
        for(int i=X-reach;i<=X+reach;i++){
            uint32_t hash=uint32_t(i)*139547213u+uint32_t(j)*215133331u+uint32_t(k)*443381u+layer*431u;
            V point=wind+V{i+random01(hash),j+random01(hash+1),k+random01(hash+2)}*spacing;
            V v=point-s.eye;
            float reach2=v.dot(v),z=v.dot(s.f);
            if(z<.42f||reach2>extent*extent||abs(v.dot(s.r))>(.58f*s.W/s.fx)*z+.36f||
               abs(v.dot(s.u))>(.58f*s.H/s.fx)*z+.36f)continue;
            // Keep random phases small even in large world coordinates.
            float roll=random01(hash+3)*2*pi+t*(1.6f+random01(hash+4));
            point=point+V{.19f*cosf(roll),.115f*sinf(roll*1.16f),.144f*sinf(roll)};
            V p=s.proj(point);if(!s.nearScreen(p,25*s.px))continue;
            float lum=globalFade*ease(.65f,1.84f,z)*ease(extent,extent*.63f,sqrtf(reach2));
            float twinkle=sq(sinf(roll*1.24f));
            if(lum<.021f)continue;
            float factor=random01(hash+9);
            float size=clamp((layer?.022f:.012f)*(.54f+.74f*factor)*p.z*s.fx,.56f,15*s.px+.3f);
            // Night moths, candle motes and reflected sparks have softer edges.
            float spark=ease(-.11f,.13f,s.night*.83f-random01(hash+5));
            if(spark>.02f){
                V tint=random01(hash+6)<.69f?V{1,.673f,.27f}:V{.38f,.91f,1};
                float bokeh=min(10.f,sq(.84f-s.focus*p.z)*.83f)*s.px;
                float w=max(.9f,size*.63f)+bokeh;
                float k=lum*spark*(.27f+.58f*twinkle)/(1.f+.22f*bokeh);
                s.radiance(p,w*6,w*6,tint,.4f*k);
                s.brush(p,p,w,w,tint,k,k,1.f);
            }
            if(spark>.977f)continue;
            float blur=min(7.f,abs(1-s.focus*p.z)*(.7f+s.aperture)*.73f)*s.px;
            float radius=size+blur;
            float opacity=lum*(1-spark)*(.52f+.32f*twinkle)*(size/radius);
            float a=roll*1.36f,ca=cosf(a)/radius,sa=sinf(a)/radius;
            float thin=.21f+.47f*abs(cosf(roll*.77f))+.15f*blur/radius;
            V blush=mix(V{.955f,.536f,.442f},V{1.f,.902f,.834f},factor);
            blush=mix(blush,V{.79f,.855f,.94f},s.night*.86f);
            int lx=max(0,int(p.x-radius*1.23f)),hx=min(s.W-1,int(p.x+radius*1.23f+1));
            int ly=max(0,int(p.y-radius*1.23f)),hy=min(s.H-1,int(p.y+radius*1.23f+1));
            float soft=.53f*radius/(blur+.6f);
            for(int y=ly;y<=hy;y++)for(int x=lx,id=y*s.W+lx;x<=hx;x++,id++){
                float along=(x-p.x)*ca+(y-p.y)*sa;
                float across=((y-p.y)*ca-(x-p.x)*sa-.18f*sq(along))/thin;
                float shape=1-sq(along)-sq(across)*(1-.52f*along);
                float cover=sat(.46f+shape*soft)*s.visibility(id,p.z);
                if(cover<.02f)continue;
                float glint=.81f+.127f*along+.13f*abs(across);
                s.ink(id,blush*glint,opacity*cover,white*(.06f*opacity*cover));
            }
        }
    }
}

// Blue-grey grit flicks off the glazed ridge under Qing's leading foot.
void tileDust(const Screen&s){
    float dt=s.t-18.251f;
    if(dt<0||dt>.32f)return;
    for(int j=0;j<27;j++){
        unsigned seed=j*41+887u;
        float t=dt-.042f*random01(seed);
        if(t<0)continue;
        V ground{-182.11f+.23f*random01(seed+1),6.132f,14.85f+.13f*(random01(seed+2)-.5f)};
        V velocity{2.13f*(random01(seed+3)-.67f),.36f+.88f*random01(seed+4),
                   1.39f*(random01(seed+5)-.49f)};
        auto particle=[&](float a){return ground+velocity*a-up*(4.91f*a*a);};
        if(particle(t).y<6.125f)continue;
        auto a=s.proj(particle(t));
        float w=clamp(.0027f*s.fx*a.z,.38f,2.22f*s.px+.27f);
        float k=ease(.29f,.082f,t)*(.23f+.36f*random01(seed+6));
        s.brush(s.proj(particle(max(0.f,t-.016f))),a,w*.4f,w,V{.49f,.68f,.79f},k*.29f,k,.15f,.55f);
    }
}

// A copper willow leaf turns in the draught. Reconstruct the edge at the cut
// from shutter history so the two pieces leave from the blade, not the lens.
void willow(const Screen&s,const std::vector<Sword>& trace){
    float dt=s.t-22.62f;
    if(dt<-.39f||dt>.41f||trace.empty())return;
    float idx=clamp(dt*72.f,0.f,float(trace.size()-1));
    int k=int(idx);
    Sword b=sample(trace[k],trace[min(k+1,int(trace.size()-1))],idx-k);
    float t=max(0.f,dt),lead=max(0.f,-dt);
    V hit=b.at(.83f)+V{-.9f,.56f,-1.46f}*lead;
    float fade=ease(-.39f,-.19f,dt)*ease(.405f,.246f,dt);
    for(int d:{-1,1}){
        float a=.51f+dt*2.4f+t*d*5.1f;
        V along{cosf(a),.24f*sinf(13*dt),sinf(a)};
        V n=along.cross(up);
        V center=hit+V{.94f*d+.32f,.43f*d-3.5f*t,-.37f*d+.58f}*t;
        V prev=s.proj(center);
        float old=0;
        for(int i=1;i<=11;i++){
            float u=i/11.f;
            V p=s.proj(center+along*(.122f*u*d)+n*(.024f*u*u)+up*(.036f*u*u));
            float wide=s.fx*p.z*.032f*(1-u*u)*(.7f+.3f*cosf(dt*14+d*.31f));
            V color=d<0?V{.88f,.36f,.078f}:V{1,.6f,.15f};
            s.brush(prev,p,old,wide,color,.22f*fade,.22f*fade,0,1.6f);
            s.brush(prev,p,.74f*s.px,.52f*s.px,ivory.core,.31f*fade,.22f*fade);
            prev=p;old=wide;
        }
    }
    if(dt>=0)s.glint(s.proj(hit),s.px*18,ivory,.66f*ease(.105f,0,dt),.46f);
}

// Discrete droplets shear off both sides of the V, following the same
// centreline as the city water shader. Each droplet has a fixed launch time.
void spray(const Screen &s,float dt){
    if(dt<.61f)return;
    for(int j=0;j<1100;j++){
        unsigned seed=uint32_t(j)*71+3829u;
        float at=.61f+.735f*random01(seed),age=dt-at;
        if(age<=0||age>.66f)continue;
        float x=5+15*at,d=(j&1)?1.f:-1.f;
        float kick=random01(seed+1),rise=2.4f+7.4f*sq(kick);
        float gain=ease(.61f,.81f,at)*ease(1.345f,1.21f,at);
        auto point=[&](float t){
            float z=.00385f*x*x+.064f*x;
            return V{x+t*(random01(seed+2)*2-.41f),-1.31f+t*(rise*gain-11.f*t),
                     z+d*(.22f+.3f*random01(seed+3)+t*(4.2f+3.85f*random01(seed+4)))};
        };
        V p=point(age);
        if(p.y<-1.32f)continue;
        V a=s.proj(p);
        if(!s.nearScreen(a,4))continue;
        float gain2=ease(.66f,.24f,age)*ease(1.8f,1.5f,dt)*gain;
        float r=clamp(s.fx*a.z*.017f,.48f,1.74f*s.px+.23f);
        V c=mix(V{.43f,.8f,1},white,kick);
        s.brush(s.proj(point(max(0.f,age-.017f))),a,.22f*r,r,c,.07f*gain2,.96f*gain2);
        if(kick>.94f)s.radiance(a,r*9,r*8,c,.35f*gain2);
    }
}

// The two leading edges unwind as a braided crescent over the river.
// At 28.2 the camera tracks the release. Recompute it from the history so the
// effect survives cuts and a second, independently rendered camera pass.
void riverFlight(const Screen &s,Sword left,Sword right,float dt,float strength){
    if(dt<0||dt>=1.8f)return;
    V start=(left.tip+right.tip)*.5f;
    V f=V{1,0,.234f}.norm();
    V side=f.cross(up);
    float sign=(left.tip-right.tip).dot(side)>0?1.f:-1.f;
    float h=sat(dt/1.60f),fade=ease(1.8f,1.5f,dt)*ease(.0f,.072f,dt)*strength;
    spray(s,dt);
    // The first turn is anchored at the actual tips. By the time the energy
    // touches the water its speed and phase match the wake in city.cpp.
    auto middle=[&](float u){
        float x=mix(start.x,5.f,ease(0,.35f,u))+24*u;
        float y=mix(start.y,-.43f,ease(.042f,.535f,u))+3.87f*ease(.784f,1.028f,u);
        return V{x,y,mix(start.z,(.00385f*x+.064f)*x,ease(.0f,.43f,u))};
    };
    for(int line=0;line<2;line++){
        Palette color=line?ivory:jade;
        float polarity=line?-sign:sign;
        V offset=(line?right.tip:left.tip)-start;
        auto beam=[&](float x,float thread=0.f){
            float turn=2*pi*ease(.02f,.574f,x)+pi*.39f*ease(.78f,1.f,x);
            float swell=ease(0,.16f,x),join=ease(.255f,.54f,x);
            float lateral=(.6f+.91f*swell-1.21f*join+1.91f*ease(.69f,1,x)+.12f*thread)*polarity;
            V helix=(side*cosf(turn)+up*(sinf(turn)*.78f))*lateral;
            V curl=side*(thread*(.074f+.28f*sinf(5.41f*turn+thread)))+up*(thread*(.16f+.32f*cosf(3.12f*turn+thread)));
            return middle(x)+mix(offset,helix+curl,swell);
        };
        float tail=max(0.f,h-.575f);
        int n=max(2,int(133*(h-tail)));
        for(int m=0;m<7;m++){
            float thread=(!m)?0:((m%2)?1.f:-1.f)*(.09f+m*.089f);
            V prev{};float oldw=0,oldk=0;
            for(int i=0;i<=n;i++){
                float x=mix(tail,h,i/float(n)),q=h-x;
                V p=s.proj(beam(x,thread));
                float w=clamp(s.fx*p.z*.046f,.76f,12.f*s.px+.35f);
                float k=fade*ease(.575f,.055f,q)*ease(.0f,.014f,x);
                if(i&&p.z>0&&prev.z>0){
                    float len=sqrtf(sq(p.x-prev.x)+sq(p.y-prev.y));
                    if(!m){
                        float broad=min(1.f,len/max(.8f,3.34f*w));
                        s.brush(prev,p,oldw*8,w*8,color.fire,oldk*.44f*broad,k*.44f*broad,4,.4f,.14f);
                        s.brush(prev,p,oldw*2.3f,w*2.3f,color.fire,oldk*.58f,k*.58f,2,.47f,.1f);
                        s.brush(prev,p,oldw*.74f,w*.74f,color.core,oldk,k);
                    }else{
                        float c=.41f+.32f*sq(cosf(x*22+m));
                        s.brush(prev,p,.35f+.17f*oldw,.35f+.17f*w,
                                m%2?color.core:color.fire,oldk*c,k*c,.24f,.28f,.09f);
                    }
                }
                prev=p;oldw=w;oldk=k;
            }
        }
        V head=beam(h);
        V z=s.proj(head);
        float radius=clamp(s.fx*z.z*.9f,13*s.px,99*s.px);
        s.glint(z,radius,color,fade*1.3f);
        // Curved wings fold backwards. They are attached to the fronts in
        // world space and remain separate from the horizontal lens flare.
        float skid=ease(.34f,.54f,h)*ease(.92f,.79f,h);
        V lateral=mix(side*cosf(h*3.78f*pi)+up*sinf(h*3.78f*pi),side,skid)*polarity;
        for(int dir=-1;dir<=1;dir+=2){
            V prev=z;float old=fade;
            for(int i=1;i<=26;i++){
                float q=i/26.f,ext=min(1.f,h*6.f);
                V p=s.proj(head+(lateral*(dir*q*(1.3f+1.37f*skid))-f*((1.53f+1.08f*skid)*q*q)
                         +up*(skid*1.42f*q*q))*ext);
                float k=fade*(1-q*q);
                float w=s.px*(1.83f-1.51f*q);
                s.brush(prev,p,w*6,w*6,color.fire,.41f*old,.41f*k,5,.23f);
                s.brush(prev,p,w,w,color.core,.95f*old,.95f*k);
                prev=p;old=k;
            }
        }
        for(int i=0;i<116;i++){
            float x=random01(i*235+line*13),q=h-x;
            if(q<0||q>.46f)continue;
            float seed=random01(i*327+197*line);
            V flare=V{random01(i*41+17)-.5f,seed-.37f,random01(i*31+53)-.5f}*5.4f;
            V end=beam(x)+flare*q;
            V p=s.proj(end);
            if(!s.nearScreen(p,21*s.px))continue;
            float wid=clamp(p.z*s.fx*.012f,.39f,max(.39f,1.93f*s.px));
            float gain=fade*ease(.46f,.021f,q);
            s.brush(s.proj(end-f*(.07f+seed*.16f)),p,.1f,wid,color.core,gain*.1f,gain);
            if(i%4==1)s.radiance(p,wid*9,wid*9,color.fire,gain*.47f);
        }
    }
}

} // anonymous namespace

// traces[2][N][7], current sample first, 72 samples/s. A negative force marks
// an absent sword or a cut. impact = seconds since contact, strength = [0,1].
extern "C" void aura(int W,int H,unsigned char *rgb,float *depth,float *cam,float *traces,
                     int N,float impact,float strength){
    if(W<1||H<1||!rgb||!cam||!(cam[13]>0))return;
    Screen s(W,H,rgb,depth,cam);
    blossoms(s);
    tileDust(s);
    if(!traces||N<1)return;
    std::vector<Sword> a[2];
    for(int j=0;j<2;j++){
        for(int i=0;i<min(N,156);i++){
            const float *p=traces+(j*N+i)*7;
            if(!(p[6]>=0))break;
            a[j].push_back({{p[0],p[1],p[2]},{p[3],p[4],p[5]},sat(p[6])});
        }
        if(!a[j].empty())Sweep{s,a[j].data(),int(a[j].size()),j,j?ivory:jade,s.t}.paint();
    }
    if(a[0].empty()&&a[1].empty())return;
    willow(s,a[1]);
    float flight=s.t-28.2f;
    if(flight>=0&&flight<1.8f){
        Sword strike[2];bool ready=true;
        for(int j=0;j<2;j++){
            int n=int(a[j].size());
            if(!n){ready=false;break;}
            float u=min(n-1.f,flight*72);
            int k=int(u);
            strike[j]=sample(a[j][k],a[j][min(n-1,k+1)],u-k);
        }
        if(ready)riverFlight(s,strike[0],strike[1],flight,1);
    }
    if(impact<0||impact>.409f||strength<=0)return;
    int key=int(roundf((s.t-impact)*100.f));
    if(key==2262)return;
    Sword history[2];int valid=0;
    for(int j=0;j<2;j++){
        int n=int(a[j].size());
        if(n<1||impact*72>n-.46f)continue;
        float u=min(n-1.f,impact*72);
        int k=int(u);
        history[j]=sample(a[j][k],a[j][min(n-1,k+1)],u-k);valid|=1<<j;
    }
    if(valid==3&&flight<-.02f){
        float gap;
        V p=contact(history[0],history[1],gap);
        if(gap<.37f){
            V axis=(history[0].tip-history[0].grip).norm()+(history[1].tip-history[1].grip).norm();
            if(axis.len()<.35f)axis=history[0].tip-history[0].grip;
            Palette crossed{{1,.83f,.52f},{1,.64f,.26f},{1,1,.92f}};
            burst(s,p,axis.norm(),impact,strength,key,crossed);
            return;
        }
        if(key>=1465)return; // No airborne fireworks if the edges miss.
    }
    for(int j=0;j<2;j++)if(valid&(1<<j)){
        Sword &b=history[j];
        burst(s,b.tip,(b.tip-b.grip).norm(),impact,strength*(valid==3?.71f:.9f),key+j,j?ivory:jade);
    }
}
