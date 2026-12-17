// Position cluster representative shared across UV seams. Keep split corners for normals,
 // material islands and texture coordinates. Units are Tripo's native normalized units.
#include <cmath>
#include <algorithm>
#include <vector>
#include <unordered_map>
#include <cstdint>
using namespace std;
using U=unsigned;
struct V{float x=0,y=0,z=0;
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}
 V operator*(float f)const{return{x*f,y*f,z*f};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return{y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 V unit()const{return *this*(1.f/sqrtf(dot(*this)+1e-21f));}
};
struct UV{float u,v;};
struct Average{V p;int head=-1;U n=0;};
struct Corner{V dir;float u=0,v=0;int count=0,next=-1;U cluster=0;};
extern "C" int compact(int count,V* src,V* normal,UV* uvs,int m,U* face,float resolution,V* p,V* n,UV* uv,U* indices,int* num){
 unordered_map<uint64_t,U> keys;keys.reserve(400000);
 vector<Average> nodes;vector<Corner> cor;vector<U> to(count);
 nodes.reserve(300000);cor.reserve(400000);
 for(int i=0;i<count;i++){
  V v=src[i],d=normal[i];UV q=uvs[i];
  bool fine=v.y>.8f||fabsf(v.x)>.32f||(v.y>.16f&&v.y<.6f&&v.z>.090f);
  float res=resolution*(v.y>.8f?2.65f:fine?1.65f:1.f);
  auto hash=[&](float a){return uint64_t(4096+int(roundf(a*res)));};
  uint64_t key=(uint64_t(fine)<<60)|(hash(v.x)<<40)|(hash(v.y)<<20)|hash(v.z);
  auto r=keys.emplace(key,nodes.size());if(r.second)nodes.emplace_back();
  U id=r.first->second;auto& g=nodes[id];g.p=g.p+v;g.n++;
  int j=g.head;
  for(;j>=0;j=cor[j].next){
   auto& a=cor[j];
   if(a.dir.dot(d)>.56f*a.count&&fabsf(a.u-q.u*a.count)<.008f*a.count&&fabsf(a.v-q.v*a.count)<.008f*a.count)break;
  }
  if(j<0){j=cor.size();cor.emplace_back();cor[j].cluster=id;cor[j].next=g.head;g.head=j;}
  auto& a=cor[j];a.dir=a.dir+d;a.count++;a.u+=q.u;a.v+=q.v;to[i]=j;
 }
 vector<U> remap(cor.size(),~0u);int size=0,used=0;
 for(int t=0;t<m;t+=3){
  U a=to[face[t]],b=to[face[t+1]],c=to[face[t+2]];
  if(a==b||a==c||b==c||cor[a].cluster==cor[b].cluster||cor[b].cluster==cor[c].cluster||cor[c].cluster==cor[a].cluster)continue;
  for(U k:{a,b,c}){
   if(remap[k]==~0u){
    auto& u=cor[k];auto& g=nodes[u.cluster];
    if(used>=900000||size>=4800000)return -1;
    remap[k]=used;p[used]=g.p*(1.f/g.n);n[used]=u.dir.unit();uv[used]={u.u/u.count,u.v/u.count};used++;
   }
   if(size>=4800000)return -1;
   indices[size++]=remap[k];
  }
 }
 *num=size;return used;
}
extern "C" void tangents(int count,V* pos,V* norm,UV* uv,int m,U* tr,float* out){
 vector<V> s(count),t(count);
 for(int i=0;i<m;i+=3){
  U a=tr[i],b=tr[i+1],c=tr[i+2];V l=pos[b]-pos[a],r=pos[c]-pos[a];
  float x=uv[b].u-uv[a].u,y=uv[b].v-uv[a].v,u=uv[c].u-uv[a].u,v=uv[c].v-uv[a].v;
  float det=x*v-u*y;if(fabsf(det)<1e-12f)continue;
  V ds=(l*v-r*y)*(1.f/det),dt=(r*x-l*u)*(1.f/det);
  for(U j:{a,b,c}){s[j]=s[j]+ds.unit();t[j]=t[j]+dt.unit();}
 }
 for(int i=0;i<count;i++){
  V n=norm[i],d=s[i]-n*n.dot(s[i]);if(d.dot(d)<1e-11f)d=n.cross(fabsf(n.x)>.8f?V{0,1,0}:V{1,0,0});
  d=d.unit();out[i*4]=d.x;out[i*4+1]=d.y;out[i*4+2]=d.z;out[i*4+3]=n.cross(d).dot(t[i])<0?-1:1;
 }
}
