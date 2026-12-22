#include <bits/stdc++.h>
#include <omp.h>
using namespace std;typedef double D;
struct V{D x,y,z;V(D a=0):x(a),y(a),z(a){}V(D a,D b,D c):x(a),y(b),z(c){}V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}V operator*(D b)const{return{x*b,y*b,z*b};}};
D dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}V nrm(V a){return a*(1/sqrt(dot(a,a)));}V crs(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}V mix(V a,V b,D t){return a*(1-t)+b*t;}D sst(D a,D b,D x){x=min(1.,max(0.,(x-a)/(b-a)));return x*x*(3-2*x);}
V hx(int c){auto f=[](int v){return pow(v/255.,2.2);};return{f(c>>16&255),f(c>>8&255),f(c&255)};}
uint32_t hs(int a,int b,int c,int s=0){uint32_t h=a*374761393u+b*668265263u+c*2147483647u*3u+s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
D h1(int a,int b,int c,int s=0){return hs(a,b,c,s)/4294967296.;}
D vn(D x,D z,int s){int a=floor(x),b=floor(z);D u=x-a,v=z-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return (h1(a,b,0,s)*(1-u)+h1(a+1,b,0,s)*u)*(1-v)+(h1(a,b+1,0,s)*(1-u)+h1(a+1,b+1,0,s)*u)*v;}
D fbm(D x,D z,int s){D r=0,a=.5;for(int i=0;i<4;i++){r+=a*vn(x,z,s+i);x*=2.03;z*=2.03;a*=.5;}return r;}
struct M{V c;V e;int t;D n;};// t:0 diffuse 1 gloss 2 water ; n texel noise
enum{AIR,GRASS,DIRT,STONE,WATER,SAND,WOOD,LEAF,LEAFR,BRICK,BRICKD,ROOF,WIN,LANT,MOON,MOOND,LAVA,CRYS,BANR,PLANK,CLOUD,SNOW,PATH,FLOW,GOLD,IRON,DIA,NETH,NETHD,CREAM,TEAL,TEALD,CORAL,BLACK,WHITE,EYE,BROWN,DIA2,IRON2,NM};
M m[NM];
void mats(){auto s=[&](int i,int c,D n,int t=0,D e=0){m[i]={hx(c),hx(c)*e,t,n};};
s(GRASS,0x4d8a4e,.25);s(DIRT,0x5e4632,.25);s(STONE,0x7d8285,.2);s(WATER,0x1c6a74,0,2);s(SAND,0xd9c08a,.12);s(WOOD,0x57402c,.25);s(LEAF,0x2f6b4f,.4);s(LEAFR,0xe0603e,.35);s(BRICK,0xb3ab9c,.16);s(BRICKD,0x7c776f,.18);s(ROOF,0x1f5a63,.2);s(WIN,0xffb45a,.1,0,5);s(LANT,0xff9a3c,.1,0,9);s(MOON,0xf0dcb8,.12);s(MOOND,0xc3a988,.14);s(LAVA,0xff5a26,.3,0,4.5);s(CRYS,0xff7a4a,.3,0,2.6);s(BANR,0xe24a2e,.1);s(PLANK,0x96703f,.2);s(CLOUD,0xffe6d2,0);s(SNOW,0xe9f0f0,.05);s(PATH,0xa58a5c,.2);s(FLOW,0xffd36b,.1);
s(GOLD,0xe89f22,.16,1);s(IRON,0xc9ced1,.1,1);s(IRON2,0x8e969b,.1,1);s(DIA,0x4fdcd6,.14,1);s(DIA2,0x1f9fa6,.14,1);s(NETH,0x4a4148,.16,1);s(NETHD,0x2b262c,.16,1);s(CREAM,0xf3e2c2,.07);s(TEAL,0x1d6670,.09);s(TEALD,0x124650,.09);s(CORAL,0xf05a38,.09);s(BLACK,0x15181a,.05);s(WHITE,0xf7f4ec,.04);s(EYE,0xff7a3a,.0,0,5);s(BROWN,0x5a3a24,.15);}
struct G{int X,Y,Z;vector<uint8_t>d,c;int cx,cy,cz;G(int x,int y,int z):X(x),Y(y),Z(z),d((size_t)x*y*z){}
uint8_t g(int x,int y,int z)const{return x<0||y<0||z<0||x>=X||y>=Y||z>=Z?0:d[((size_t)z*Y+y)*X+x];}
void s(int x,int y,int z,int v){if(x<0||y<0||z<0||x>=X||y>=Y||z>=Z)return;d[((size_t)z*Y+y)*X+x]=v;}
void box(int a,int b,int c,int e,int f,int g_,int v){for(int z=c;z<=g_;z++)for(int y=b;y<=f;y++)for(int x=a;x<=e;x++)s(x,y,z,v);}
void fin(){cx=(X+7)/8;cy=(Y+7)/8;cz=(Z+7)/8;c.assign(cx*cy*cz,0);for(int z=0;z<Z;z++)for(int y=0;y<Y;y++)for(int x=0;x<X;x++)if(g(x,y,z))c[((z>>3)*cy+(y>>3))*cx+(x>>3)]=1;}
};
struct H{D t;int m;V p,n;int x,y,z;};
bool tr(const G&g,V o,V d,H&h,D tmax=1e9){D O[3]={o.x,o.y,o.z},R[3]={d.x,d.y,d.z},B[3]={(D)g.X,(D)g.Y,(D)g.Z},t=0,te=1e18;int ax=1;
for(int i=0;i<3;i++){if(fabs(R[i])<1e-9)R[i]=1e-9;D a=-O[i]/R[i],b=(B[i]-O[i])/R[i];if(a>b)swap(a,b);if(a>t){t=a;ax=i;}te=min(te,b);}
if(t>=te)return 0;const D e=1e-4;
for(int k=0;k<4000;k++){D tt=t+e;if(tt>te||tt>tmax)return 0;int c[3];for(int i=0;i<3;i++)c[i]=(int)floor(O[i]+R[i]*tt);
if(c[0]<0||c[1]<0||c[2]<0||c[0]>=g.X||c[1]>=g.Y||c[2]>=g.Z){t+=e;continue;}
int sz=1;if(!g.c[((c[2]>>3)*g.cy+(c[1]>>3))*g.cx+(c[0]>>3)])sz=8;else{int v=g.g(c[0],c[1],c[2]);if(v){h.t=t;h.m=v;h.p={O[0]+R[0]*t,O[1]+R[1]*t,O[2]+R[2]*t};D n[3]={0,0,0};n[ax]=R[ax]>0?-1:1;h.n={n[0],n[1],n[2]};h.x=c[0];h.y=c[1];h.z=c[2];return 1;}}
D b=1e18;for(int i=0;i<3;i++){D w=R[i]>0?(c[i]/sz+1)*sz:(c[i]/sz)*sz;D q=(w-O[i])/R[i];if(q<b){b=q;ax=i;}}t=max(b,t+1e-7);}
return 0;}
struct Rn{uint64_t s;D operator()(){s^=s<<13;s^=s>>7;s^=s<<17;return (s>>11)*(1./9007199254740992.);}};
bool studio=false;V sun=nrm({-.62,.42,-.55}),sunc=V(1.0,.6,.36)*2.7;
V sky(V d){if(studio){D k=sst(-.3,1,d.y);V b=mix(V(.35,.42,.45),V(1.0,1.0,.98),k);D s=dot(d,nrm({-.5,.7,-.5}));b=b+V(1.6,1.45,1.25)*sst(.8,.97,s);D r=dot(d,nrm({.9,.1,-.1}));b=b+V(1.6,.6,.35)*sst(.7,.98,r)*.8;return b;}
D y=d.y;V c=mix(hx(0xff9f6a)*.95,hx(0xd9705f)*.62,sst(-.02,.13,y));c=mix(c,hx(0x3b7a88)*.42,sst(.08,.33,y));c=mix(c,hx(0x0f3444)*.42,sst(.28,.8,y));
if(y>.12){int a=floor(atan2(d.x,d.z)*420),b=floor(asin(y)*420);if(h1(a,b,7)>.9975)c=c+V(.9,.85,.75)*sst(.12,.4,y)*h1(a,b,9);}return c;}
V tex(const H&h){const M&k=m[h.m];D q=16;int u,v,f;V p=h.p;if(fabs(h.n.x)>.5)u=floor(p.z*q),v=floor(p.y*q),f=1;else if(fabs(h.n.y)>.5)u=floor(p.x*q),v=floor(p.z*q),f=2;else u=floor(p.x*q),v=floor(p.y*q),f=3;
D n=h1(u,v,h.x*7+h.y*31+h.z*131+f,h.m)*.6+h1(u>>1,v>>1,h.x*7+h.y*31+h.z*131+f,h.m+50)*.4;V c=k.c;int vv=((v%16)+16)%16,uu=((u%16)+16)%16;
if(h.m==GRASS&&f!=2&&vv<7-(int)(4*h1(u,0,h.x+h.z*9)))c=m[DIRT].c;
if(h.m==BRICK||h.m==BRICKD){int r=vv/8;int o=(uu+(r?4:12))%16;if(vv%8==0||o==0)c=c*.62;}
if(h.m==PLANK&&vv%4==0)c=c*.6;
return c*(1+(n-.5)*2*k.n)*(studio?1:1+.18*(h1(h.x,h.y,h.z,3)-.5));}
V cosd(V n,Rn&r){D a=6.2831853*r(),u=2*r()-1,s=sqrt(1-u*u);V v=n+V(s*cos(a),s*sin(a),u);D l=dot(v,v);return l<1e-9?n:nrm(v);}
V path(const G&g,V o,V d,Rn&r,D&al){V L(0),T(1);bool spec=1;al=1;for(int b=0;b<5;b++){H h;if(!tr(g,o,d,h)){V s=sky(d);if(b==0&&studio){al=0;return V(0);}if(!spec&&studio)s=s*.8;L=L+T*s;break;}
const M&k=m[h.m];V fogT(1);if(b==0&&!studio&&h.m!=MOON&&h.m!=MOOND&&!(h.z>330&&h.y>95)){D f=1-exp(-pow(h.t/430,1.7));V s=sky(nrm({d.x,max(d.y,.0)*.4+.03,d.z}));L=L+s*f;T=T*(1-f);}
V c=tex(h);V e=k.e;if(e.x>0){D w=(b==0?.34:1);if(b==0&&h.m==CRYS)w=.13+.14*(h.n.y>.5)+.1*(h.n.x<-.5);L=L+T*e*w*(c.x/k.c.x);if(h.m!=CRYS||b)break;}
V p=h.p+h.n*2e-4;if(h.m==WATER){V n=h.n;if(n.y>.5){D a=vn(h.p.x*1.3,h.p.z*2.6,5)-.5,q=vn(h.p.x*1.3+40,h.p.z*2.6,6)-.5;n=nrm({a*.09,1,q*.09});}D fr=.04+.96*pow(1-min(1.,fabs(dot(d,n))),4);if(r()<fr+.12){d=d-n*2*dot(d,n);if(d.y<.002)d.y=.002;d=nrm(d);o=p;spec=1;continue;}}
if(k.t==1){D fr=.1+.75*pow(1-fabs(dot(d,h.n)),4);if(r()<fr+.12){V q=d-h.n*2*dot(d,h.n);V j=cosd(h.n,r);d=nrm(q+j*.18);T=T*mix(V(1),c*1.3,.55);o=p;spec=1;continue;}}
T=T*c;V sd=nrm(sun+V(r()-.5,r()-.5,r()-.5)*.04);D nl=dot(h.n,sd);if(nl>0){H q;if(!tr(g,p,sd,q))L=L+T*sunc*nl;}
d=cosd(h.n,r);o=p;spec=0;if(b>1){D q=max(T.x,max(T.y,T.z));if(r()>q)break;T=T*(1/q);}}
D x=max(L.x,max(L.y,L.z));if(x>6)L=L*(6/x);return L;}
D aces(D x){x*=.9;return min(1.,max(0.,x*(2.51*x+.03)/(x*(2.43*x+.59)+.14)));}
void render(const G&g,V o,V at,D fov,int W,int Ht,int spp,string fn,D ex=1){V f=nrm(at-o),ri=nrm(crs({0,1,0},f)),up=crs(f,ri);D k=tan(fov*M_PI/360);vector<uint8_t>im(W*Ht*4);
#pragma omp parallel for schedule(dynamic,4)
for(int y=0;y<Ht;y++)for(int x=0;x<W;x++){Rn r{hs(x,y,1)*4294967296ull+hs(y,x,2)+1};V a(0);D A=0;for(int s=0;s<spp;s++){D u=(2*(x+r())-W)/Ht*k,v=(Ht-2*(y+r()))/Ht*k,al;V c=path(g,o,nrm(f+ri*u+up*v),r,al);a=a+c;A+=al;}
D q=A>0?1/A:0;if(!studio)q=1./spp;D c[3]={a.x*q*ex,a.y*q*ex,a.z*q*ex};for(int i=0;i<3;i++)im[(y*W+x)*4+i]=255*pow(aces(c[i]),1/2.2)+.5;im[(y*W+x)*4+3]=255*A/spp+.5;}
FILE*F=fopen((fn+".pam").c_str(),"wb");fprintf(F,"P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n",W,Ht);fwrite(im.data(),1,im.size(),F);fclose(F);}

const int CX=285,CZ=190,CH=66,WL=40;
D hgt(D x,D z){D n=fbm(x/60,z/60,11);D rv=205+38*sin(z/62.)-z*.12;D dr=fabs(x-rv);D h=WL-5+sst(8,46,dr)*(10+n*22)+fbm(x/17,z/17,20)*5*sst(8,30,dr);
D edge=sst(60,190,dr);h+=edge*fbm(x/42,z/42,31)*62;h+=sst(250,400,z)*(fbm(x/38,z/38,44)*70-8)*sst(10,60,dr);
D dc=hypot((x-CX)*.9,z-CZ);D k=1-sst(36,64,dc+6*(vn(x/6,z/6,3)-.5));h=h*(1-k)+CH*k;
D cr=hypot(x-128,z-128);if(cr<30){D e=1-sst(16,30,cr);h=h*(1-e)+(56-7*(1-sst(4,15,cr)))*e;}
if(cr<95){D lim=56+.10*max(0.,cr-18)+3*fbm(x/9,z/9,71);D k_=1-sst(70,95,cr);h=min(h,h*(1-k_)+lim*k_);}
if(z<46){D q=(1-sst(20,46,z))*(1-sst(150,196,x));h=max(h,h*(1-q)+58*q);}return h;}
void tree(G&g,int x,int y,int z,int t){int s=x*31+z;if(t){int H=9+hs(x,z,1)%6;g.box(x,y,z,x,y+H-2,z,WOOD);for(int i=0;i<H-1;i++){int r=((H-i)*.38)*((i%3)?1:.62)+.6;for(int a=-r;a<=r;a++)for(int b=-r;b<=r;b++)if(a*a+b*b<=r*r+1&&h1(x+a,i,z+b,5)>.1&&!g.g(x+a,y+2+i,z+b))g.s(x+a,y+2+i,z+b,LEAF);}g.s(x,y+H+1,z,LEAF);}
else{int H=5+hs(x,z,1)%3;g.box(x,y,z,x,y+H,z,WOOD);for(int a=-4;a<=4;a++)for(int b=-3;b<=3;b++)for(int c=-4;c<=4;c++){D r=a*a/14.+b*b/6.+c*c/14.;if(r<1+.35*(h1(x+a,b,z+c,8)-.5)&&!g.g(x+a,y+H+1+b,z+c))g.s(x+a,y+H+1+b,z+c,LEAFR);}}}
void tower(G&g,int x,int z,int r,int b,int h,bool roof){for(int y=b-14;y<=b+h;y++)for(int a=-r-1;a<=r+1;a++)for(int c=-r-1;c<=r+1;c++){D q=a*a+c*c;bool top=y>=b+h-3;D R=top?(r+1)*(r+1)+1:r*r+1;D I=(r-1)*(r-1)+1;if(q<=R&&(q>I||y<b||y==b+h-3||y==b+h-10))if(!(y==b+h&&((a+c+40)&1)))g.s(x+a,y,z+c,h1(x+a,y,z+c)>.84?BRICKD:BRICK);}
for(int y=b+5;y<b+h-5;y+=7){g.s(x,y,z-r,WIN);g.s(x,y+1,z-r,WIN);g.s(x-r,y,z,WIN);g.s(x-r,y+1,z,WIN);}
if(roof){int H=r*2+5;for(int i=0;i<=H;i++){D R=(r+1.6)*(1-(D)i/H);for(int a=-r-2;a<=r+2;a++)for(int c=-r-2;c<=r+2;c++)if(a*a+c*c<=R*R+.3)g.s(x+a,b+h+1+i,z+c,ROOF);}int t=b+h+1+H;g.box(x,t,z,x,t+5,z,WOOD);g.box(x+1,t+3,z,x+5,t+5,z,BANR);g.s(x+5,t+4,z,AIR);}
else for(int k=0;k<4;k++)g.s(x+(k&1?r:-r),b+h+1,z+(k&2?r:-r),LANT);}
void wall(G&g,int x0,int z0,int x1,int z1,int b,int h){int n=max(abs(x1-x0),abs(z1-z0));for(int i=0;i<=n;i++){int x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;for(int w=-1;w<=1;w++){int X=x+(abs(z1-z0)>abs(x1-x0)?w:0),Z=z+(abs(z1-z0)>abs(x1-x0)?0:w);int t=b+h-(w==0?1:0)+(w&&i%2?1:0);for(int y=b-14;y<=t;y++)g.s(X,y,Z,h1(X,y,Z)>.82?BRICKD:BRICK);}if(i%12==6)g.s(x,b+h,z,LANT);}}
void world(G&g){vector<int>H(g.X*g.Z);for(int z=0;z<g.Z;z++)for(int x=0;x<g.X;x++){int h=min(150.,hgt(x,z));H[z*g.X+x]=h;D sl=fabs(hgt(x+1.5,z)-hgt(x-1.5,z))+fabs(hgt(x,z+1.5)-hgt(x,z-1.5));D dc=hypot(x-CX,z-CZ);
for(int y=0;y<=h;y++){int k=STONE;if(y>h-4)k=y==h?GRASS:DIRT;if(sl>5.5||h>96+8*h1(x,z,2))k=STONE;if(h>108+10*vn(x/5.,z/5.,3)&&y>h-3)k=SNOW;if(h<=WL+1&&y>h-3)k=SAND;if(h<WL+16&&h>WL&&k==GRASS&&dc<34)k=PATH;g.s(x,y,z,k);}
for(int y=h+1;y<=WL;y++)g.s(x,y,z,WATER);}
for(int z=22;z<330;z++)for(int x=2;x<g.X-2;x++){int h=H[z*g.X+x];if(h<=WL+1||h>98||g.g(x,h,z)!=GRASS)continue;if(hypot(x-CX,z-CZ)<42||hypot(x-128,z-128)<30||(x>80&&x<128&&z>60&&z<128)||(z>128&&fabs((x-128)-(z-128)*.695)<14+(z-128)*.16&&z<240))continue;D q=vn(x/22.,z/22.,77);if(h1(x,z,55)<.004+.03*sst(.45,.8,q)&&!(z<40&&x>185&&x<240))tree(g,x,h+1,z,vn(x/30.,z/30.,99)>.42);
else if(h1(x,z,56)<.006)g.s(x,h+1,z,LEAFR);}
// castle
int b=CH+1;wall(g,CX-28,CZ-26,CX+28,CZ-26,b,11);wall(g,CX-28,CZ+26,CX+28,CZ+26,b,11);wall(g,CX-28,CZ-26,CX-28,CZ+26,b,11);wall(g,CX+28,CZ-26,CX+28,CZ+26,b,11);
for(int a=-1;a<=1;a+=2)for(int c=-1;c<=1;c+=2)tower(g,CX+28*a,CZ+26*c,5,b,20+(a<0?4:0),true);
tower(g,CX-8,CZ-26,3,b,16,false);tower(g,CX+8,CZ-26,3,b,16,false);g.box(CX-3,b,CZ-29,CX+3,b+7,CZ-22,AIR);g.box(CX-2,b+8,CZ-29,CX+2,b+8,CZ-22,AIR);for(int x=-3;x<=3;x+=2)g.box(CX+x,b+3,CZ-26,CX+x,b+8,CZ-26,WOOD);
// keep
g.box(CX-14,b-2,CZ-8,CX+14,b+30,CZ+16,BRICK);for(int x=-14;x<=14;x++)for(int z=-8;z<=16;z++){if((x==-14||x==14||z==-8||z==16)&&((x+z)&1))g.s(CX+x,b+31,CZ+z,BRICK);for(int y=0;y<=30;y++)if(h1(x,y,z,4)>.86)g.s(CX+x,b+y,CZ+z,BRICKD);}
for(int x=-10;x<=10;x+=5)for(int y=8;y<28;y+=8)if(x)g.box(CX+x,b+y,CZ-8,CX+x,b+y+2,CZ-8,WIN);for(int z=-4;z<=12;z+=5)for(int y=8;y<28;y+=8)g.box(CX-14,b+y,CZ+z,CX-14,b+y+2,CZ+z,WIN);
g.box(CX-2,b+9,CZ-9,CX+2,b+27,CZ-9,BANR);g.box(CX-1,b+18,CZ-10,CX+1,b+20,CZ-10,FLOW);g.s(CX-2,b+9,CZ-9,AIR);g.s(CX+2,b+9,CZ-9,AIR);
for(int a=-1;a<=1;a+=2)tower(g,CX+14*a,CZ-8,4,b+4,36+(a>0?5:0),true);tower(g,CX,CZ+8,8,b+20,38,true);
for(int i=0;i<34;i++){int x=CX-24+(hs(i,1,1)%49),z=CZ-20+(hs(i,2,1)%12);if(abs(x-CX)>4&&i%6==0){g.box(x,b,z,x,b+2,z,WOOD);g.s(x,b+3,z,LANT);}}
// village along river
for(int i=0;i<16;i++){int x=226+(hs(i,3,3)%22)-(i%2)*62,z=66+i*9;int h=H[z*g.X+x];int w=3+i%2;if(h<=WL+1||h>66||H[(z+w+1)*g.X+x+w+1]>h+4||H[(z+w+1)*g.X+x-w-1]>h+4)continue;for(int a=-w-1;a<=w+1;a++)for(int c=-w-1;c<=w+1;c++)for(int y=h-4;y<=h;y++)g.s(x+a,y,z+c,BRICKD);for(int y=h+1;y<h+14;y++)for(int a=-w-1;a<=w+1;a++)for(int c=-w-1;c<=w+1;c++)g.s(x+a,y,z+c,AIR);
g.box(x-w,h+1,z-w,x+w,h+5,z+w,PLANK);for(int a=-1;a<=1;a+=2)for(int c=-1;c<=1;c+=2)g.box(x+a*w,h+1,z+c*w,x+a*w,h+5,z+c*w,WOOD);g.box(x-1,h+3,z-w,x-1,h+4,z-w,WIN);g.box(x+1,h+3,z-w,x+1,h+4,z-w,WIN);g.box(x-w,h+3,z,x-w,h+4,z,WIN);for(int k=0;k<=w+1;k++)g.box(x-w-1+k,h+6+k,z-w-1,x+w+1-k,h+6+k,z+w+1,i%3?ROOF:BANR);}
// crater shards
{int h=51;for(int i=0;i<9;i++){D a=i*.7+.3,r=8+(i%3)*2.5;D L=6+hs(i,5,5)%6;for(D y=-3;y<L;y+=.5){D w=2.1*(1-y/L)+.3;D ox=cos(a)*(r+y*.55),oz=sin(a)*(r+y*.55);for(int p=-3;p<=3;p++)for(int q=-3;q<=3;q++)if(hypot(p,q)<=w)g.s(128+p+ox,h+y,128+q+oz,CRYS);}}
for(int a=-12;a<=12;a++)for(int b=-12;b<=12;b++)for(int c=-12;c<=12;c++){D q=sqrt(a*a+b*b*1.15+c*c);if(q>9.8+1.6*(vn(a/3.+9,b/3.+c/4.+9,3)-.5)*2)continue;D k=fabs(a*.6+b*.5-c*.4+5*(vn(a/4.+20,b/4.+c/5.+20,8)-.5)*2);D k2=fabs(a*.5-b*.8+c*.3+5*(vn(a/4.+30,b/4.-c/5.+30,18)-.5)*2-2);int t_=(vn(a/3.+40,(b+c)/3.+40,5)>.6?MOOND:MOON);if(k<.8||k2<.6)t_=q<8?LAVA:AIR;else if(q<8)t_=LAVA;g.s(128+a,h+4+b,128+c,t_);}
for(int i=0;i<500;i++){D a=h1(i,1,1)*6.283,r=6+h1(i,2,1)*20;int x=128+cos(a)*r,z=128+sin(a)*r,y=H[z*g.X+x];g.s(x,y,z,r<13?LAVA:(i%3?MOOND:STONE));if(i%9==0)g.s(x,y+1,z,MOON);}}
// floating islands
int I[][4]={{150,104,215,15},{196,122,290,12},{392,120,245,18},{96,110,300,20},{60,95,190,10}};for(auto&p:I){int R=p[3];for(int a=-R;a<=R;a++)for(int c=-R;c<=R;c++){D q=hypot(a,c)/R+.3*(vn((a+p[0])/5.,(c+p[2])/5.,8)-.5);if(q>1)continue;int dn=(1-q)*(R*1.1+8*h1(a,c,p[0])),up=(1-q)*4;for(int y=-dn;y<=up;y++)g.s(p[0]+a,p[1]+y,p[2]+c,y==up?GRASS:y>up-3?DIRT:STONE);if(h1(a,c,p[2])<.035&&q<.75)tree(g,p[0]+a,p[1]+up+1,p[2]+c,(R&1));}}
// moon
D mx=345,my=176,mz=440,R=66;for(int z=mz-R-1;z<=mz+R&&z<g.Z;z++)for(int y=my-R-1;y<=my+R+1;y++)for(int x=mx-R-1;x<=mx+R+1;x++){V p(x-mx,y-my,z-mz);D r=sqrt(dot(p,p));if(r>R)continue;
D cut=(p.x*-.78+p.y*-.62)+7*(vn(x/7.,y/7.,5)-.5)*2+5*(vn(z/6.,y/6.,6)-.5);if(cut>30)continue;
D ck=fabs(p.x*.5-p.y*.86+9*(fbm(x/13.,y/13.,9)-.5)*2+6);D c2=fabs(p.x*.9+p.y*.3+14*(fbm(x/12.,y/12.,19)-.5)*2-8);bool deep=cut>25;int k=MOON;if(vn(x/15.,y/15.,61)*.6+vn(x/6.,y/6.,62)*.4>.6)k=MOOND;if(r>R-6&&((ck<1.6&&p.x<25)||(c2<1.1&&p.y<18)))continue;if(r<=R-6)k=deep?(vn(x/6.,y/6.,71)>.42?LAVA:MOOND):LAVA;g.s(x,y,z,k);}
for(int i=0;i<46;i++){D t=pow(h1(i,1,8),.8);D s=2+9*(1-t)*h1(i,2,8);D x=mx-48-t*150+(h1(i,3,8)-.5)*50*(1-t*.3),y=my-36-t*52+(h1(i,4,8)-.5)*60,z=mz-20-t*150;if(y<100)continue;for(int a=-12;a<=12;a++)for(int b_=-12;b_<=12;b_++)for(int c=-12;c<=12;c++){D q=sqrt(a*a+b_*b_*1.3+c*c)+3*(h1((x+a)/3,(y+b_)/3,(z+c)/3,i)-.5)*(s>4);if(q<s)g.s(x+a,y+b_,z+c,(a*.7+b_*.6>s*.5&&s>4)?LAVA:MOON);}}
}
// items
void ell(G&g,D x,D y,D z,D a,D b,D c,int k){for(int i=0;i<g.X;i++)for(int j=0;j<g.Y;j++)for(int l=0;l<g.Z;l++){D p=(i+.5-x)/a,q=(j+.5-y)/b,r=(l+.5-z)/c;if(p*p+q*q+r*r<=1)g.s(i,j,l,k);}}
void helm(G&g,int A,int B,int kind){// front is -z ; 12 wide centred 16
int x0=9,x1=22,y0=6,y1=19,z0=9,z1=22;g.box(x0,y0,z0,x1,y1,z1,A);g.box(x0+1,y1+1,z0+1,x1-1,y1+1,z1-1,A);g.box(x0+2,y0,z0+2,x1-2,y1-2,z1-2,AIR);g.box(x0+2,y0+4,z0,x1-2,y0+7,z0+1,BLACK);g.box(15,y0,z0-1,16,y0+9,z0,B);g.box(x0+4,y0,z0,x1-4,y0+3,z0+1,BLACK);g.box(15,y0,z0-1,16,y0+9,z0,B);g.box(x0-1,y0+8,z0-1,x1+1,y0+9,z1+1,B);g.box(x0,y0,z0+4,x0,y0+2,z1,B);g.box(x1,y0,z0+4,x1,y0+2,z1,B);g.box(x0-1,y0+4,14,x0-1,y0+6,16,B);
if(kind==1){for(int s=0;s<2;s++)for(int i=0;i<9;i++){int x=s?x1+1+min(i,4):x0-1-min(i,4),y=y0+10+max(0,i-2)*1.4;g.box(x,y,14,x+(s?1:-1)*0,y+2,16,i>6?WHITE:B);g.box(min(x,x+(s?-1:1)),y,14,max(x,x+(s?-1:1)),y+1,16,B);}g.box(15,y1+2,z0+1,16,y1+3,z1,B);g.box(14,y0+10,z0-1,17,y0+12,z0-1,WHITE);}
if(kind==2){for(int x=x0-1;x<=x1+1;x++)for(int z=z0-1;z<=z1+1;z++)if(x<x0||x>x1||z<z0||z>z1){int e=(x+z)&3;g.box(x,y1-1,z,x,y1+1+(e==0?4:e==2?0:1),z,GOLD);}g.box(15,y1,z0-2,16,y1+1,z0-1,EYE);g.box(x0+3,y0+5,z0+1,x0+4,y0+6,z0+1,EYE);g.box(x1-4,y0+5,z0+1,x1-3,y0+6,z0+1,EYE);g.box(x0+2,y0+4,z0,x1-2,y0+7,z0,AIR);g.box(15,y0,z0-1,16,y0+9,z0,B);
for(int s=0;s<2;s++)for(int i=0;i<4;i++)g.box(s?x1+1+i:x0-1-i,y0+3-i/2,12,s?x1+1+i:x0-1-i,y0+5+i,18,B);}}
void coin(G&g,D x,int y,D z){for(int a=-6;a<=6;a++)for(int c=-6;c<=6;c++){D q=a*a+c*c;if(q<=34){g.s(x+a,y,z+c,GOLD);if(q>20)g.s(x+a,y+1,z+c,GOLD);else g.s(x+a,y+1,z+c,abs(a)+abs(c)<=2?CORAL:FLOW+0==0?0:GOLD);}}}
int main(int ac,char**av){mats();string w=av[1];D q=atof(av[2]);if(w=="world"){G g(512,256,512);world(g);g.fin();int c=ac>3?atoi(av[3]):-1;auto S=[&](int s){return max(4,(int)(s*q));};
D k=q<.5?.4:1;int W=2200*k,h=1240*k;if(c<0||c==0)render(g,{196,71,4},{243,87,200},47,W,h,S(150),"hero",1.05);
if(c<0||c==1)sunc=sunc*.42,render(g,{98,64,93},{139,71,142},52,1400*k,900*k,S(150),"crater",1.9);
if(c<0||c==2)render(g,{236,92,122},{289,88,192},55,1400*k,900*k,S(150),"castle",1.05);
}else{studio=true;sunc=V(1,.93,.82)*1.5;sun=nrm({-.45,.75,-.5});for(int i=0;i<11;i++){G g(32,34,32);string n;
if(i==0)helm(g,IRON,IRON2,0),n="iron";if(i==1)helm(g,DIA,DIA2,1),n="diamant";if(i==2)helm(g,NETH,NETHD,2),n="netherite";
if(i>=3&&i<=6){n="coins"+to_string(i-2);int st[4][5]={{3,0,0,0,0},{6,3,0,0,0},{9,6,4,2,0},{0,0,0,0,0}};D px[5][2]={{16,16},{9,10},{23,11},{10,24},{24,24}};if(i<6)for(int s=0;s<5;s++)for(int j=0;j<st[i-3][s];j++)coin(g,px[s][0]+(hs(s,j,1)%3)*.6-.6+(i==3?0:0),j*2,px[s][1]);
else{g.box(4,0,8,27,10,24,PLANK);for(int a:{4,15,16,27})g.box(a,0,7,a,10,25,GOLD);g.box(4,10,8,27,10,24,BROWN);g.box(5,10,9,26,11,23,GOLD);for(int a=5;a<27;a++)for(int c=9;c<24;c++){int t=11+5*exp(-(pow((a-15.5)/7,2)+pow((c-16)/5.,2)))+h1(a/2,c/2,1)*2.4;g.box(a,11,c,a,t,c,h1(a/2,c/2,4)>.88?CORAL:GOLD);}g.box(4,11,24,27,24,26,PLANK);g.box(6,13,24,25,22,24,BROWN);for(int a:{4,15,16,27})g.box(a,11,24,a,25,27,GOLD);g.box(14,6,6,17,9,7,IRON);}}
if(i==7){n="peluche";g.box(9,0,12,14,6,19,CREAM);g.box(17,0,12,22,6,19,CREAM);g.box(9,0,11,14,1,19,TEAL);g.box(17,0,11,22,1,19,TEAL);g.box(8,7,11,23,16,20,CREAM);g.box(11,8,10,20,14,10,WHITE);g.box(4,7,12,7,15,18,CREAM);g.box(24,7,12,27,15,18,CREAM);g.box(4,7,12,7,8,18,TEAL);g.box(24,7,12,27,8,18,TEAL);g.box(7,17,9,24,29,22,CREAM);g.box(8,30,10,23,30,21,CREAM);g.box(10,21,8,12,24,8,BLACK);g.box(19,21,8,21,24,8,BLACK);g.s(10,24,8,WHITE);g.s(19,24,8,WHITE);g.box(15,20,7,16,21,8,BROWN);g.box(8,19,8,9,20,8,CORAL);g.box(22,19,8,23,20,8,CORAL);for(int j=0;j<7;j++)g.box(19-j/2-(j%2),30-j,9,20-j/2-(j%2),30-j,9,CORAL),g.box(19-j/2-(j%2),30-j,8,20-j/2-(j%2),30-j,8,j<5?CORAL:AIR);g.box(7,16,10,24,17,21,CORAL);g.box(19,9,9,22,16,10,CORAL);}
if(i==8){n="pull";g.box(9,3,13,22,23,19,TEAL);g.box(9,2,13,22,4,19,TEALD);for(int s=0;s<2;s++)for(int j=0;j<19;j++){int x=s?23+j*.46:8-j*.46,y=23-j;g.box(min(x,x+(s?-3:3)),y-2,13,max(x,x+(s?-3:3)),y,18,j>16?TEALD:TEAL);}g.box(12,24,13,19,25,19,TEALD);g.box(13,23,13,18,25,17,BLACK);for(int a=-5;a<=5;a++)for(int b=-5;b<=5;b++){D r=a*a+b*b;if(r<=26&&!(a<-1&&b<-1)&&!(a==b+1&&a>-2))g.s(16+a,14+b,12,CREAM);}g.s(12,10,12,CORAL);g.s(13,9,12,CORAL);g.s(11,12,12,CORAL);g.box(9,6,12,22,6,12,CORAL);}
if(i==9){n="mug";for(int a=-9;a<=9;a++)for(int c=-9;c<=9;c++){D r=hypot(a,c);for(int y=3;y<=25;y++)if(r<9.3&&(r>7.4||y<5||y==22))g.s(15+a,y,16+c,y==22&&r<=7.4?BROWN:(y<6||y>23)?CORAL:TEALD);}for(int a=0;a<=7;a++)for(int y=-7;y<=7;y++){D r=hypot(a,y);if(r<7.4&&r>4.6)g.box(24+a,14+y,15,24+a,14+y,17,CORAL);}
for(int x=6;x<25;x++)for(int y=8;y<22;y++)for(int z=6;z<14;z++)if(g.g(x,y,z)==TEALD){D r=hypot(x-14.5,y-14.5);if(r<5&&!(x<13&&y<13)&&x-y!=1)g.s(x,y,z,CREAM);}}
if(i==10){n="epee";auto P=[&](int x,int y,int k){g.box(x,y,15,x,y,17,k);};for(int j=0;j<17;j++)for(int o=-2;o<=2;o++){int x=12+j,y=12+j;if(o>=0)P(x+0,y-o,o==0?CREAM:o==1?CORAL:BROWN);else if(o>-2)P(x+o,y,CREAM);if(j<16)P(x+1,y,CREAM);}P(29,29,WHITE);for(int o=-6;o<=6;o++){P(11+o,11-o,GOLD);P(11+o,10-o,GOLD);P(10+o,10-o,GOLD);}for(int j=0;j<7;j++){P(9-j,9-j,BROWN);P(9-j,8-j,j%2?BLACK:BROWN);P(8-j,9-j,BROWN);}g.box(1,1,14,4,4,18,GOLD);}
g.fin();V c(16,i>=3&&i<=5?6:i==6?12:15,16);D dist=70;V o=c+nrm(i==10?V(-.25,.12,-1):V(-.55,.48,-1))*dist;render(g,o,c,i>=3&&i<=5?26:32,560*max(q,.4),560*max(q,.4),max(24,(int)(220*q)),n,1.0);}}}
