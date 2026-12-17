"""Hand-keyed performance. Angles in degrees. Curves preserve authored extrema."""
from rig import *
from functools import lru_cache
durations={'Idle':4,'Walk':1,'Run':.64,'Wave':2.4,'Salute':2.2,'Slash':1.6,'Spin':2.,'Guard':2.4}
rad=pi/180
#      upper arm azimuth & elevation, forearm azimuth & elevation, blade angle, wrist roll,
#      torso yaw, lean, counter arm opening, crouch, sword energy, integrated turn.
rest=[-8,-69,70,-48,43,0,0,0,0,0,.03,0]
high=[16,8,67,45,99,-7,22,-6,.75,.38,.32,0]
low=[0,-28,74,-27,29,-6,-29,13,1,.86,.52,0]
guard=[58,-32,108,2,73,-11,-15,5,.36,.55,.15,0]
aim=[63,0,92,0,16,-2,-3,7,.95,.55,1,0]
SLASH=[(0,rest),(.12,[2,-59,52,-27,62,0,13,1,.19,.17,.07,0]),(.36,high),(.43,[19,25,65,58,101,-6,25,-9,.83,.58,.47,0]),(.50,[42,22,74,27,54,5,4,0,1,.78,.9,0]),(.55,[68,8,97,2,23,8,-16,7,1,.97,1,0]),(.61,[61,-11,124,-22,24,8,-34,13,1,1,1,0]),(.69,[50,-31,134,-27,18,4,-38,16,1,.95,.76,0]),(.76,[27,-36,111,-20,29,4,-26,13,.82,.76,.34,0]),(.91,[4,-59,67,-39,48,0,1,2,.1,.16,.06,0]),(1,rest)]
SPIN=[(0,rest),(.16,guard),(.27,[53,-16,99,-13,38,50,-39,12,.66,.91,.47,-22]),(.39,[10,-14,45,-1,27,43,-11,4,1,.52,.9,32]),(.51,[-6,18,20,12,23,25,7,-9,1,-.28,1,139]),(.64,[8,17,34,4,24,32,22,-6,1,-.41,1,273]),(.76,[45,3,79,-2,19,15,-4,8,1,.5,1,360]),(.82,[60,-15,106,-15,22,0,-18,12,.9,1,.82,383]),(.93,[9,-55,72,-41,43,0,0,1,.14,.2,.21,369]),(1,rest[:-1]+[360])]
GUARD=[(0,rest),(.18,guard),(.32,[61,-15,110,20,58,-20,-21,1,.6,.73,.58,0]),(.46,[43,-26,95,12,67,-9,-9,3,.54,.54,.18,0]),(.64,[29,-19,85,13,55,4,11,1,.74,.52,.28,0]),(.73,aim),(.82,[51,-8,88,-6,26,0,-16,6,.88,.76,.59,0]),(1,rest)]
SALUTE=[(0,rest),(.28,[56,-46,100,10,67,0,-8,0,.1,.05,.23,0]),(.51,[62,-42,114,12,72,1,-9,8,.1,.08,.09,0]),(.71,[50,-41,111,10,73,1,-7,1,.09,.04,.12,0]),(1,rest)]
curves={key:PchipInterpolator([i for i,_ in rows],[k for _,k in rows]) for key,rows in zip(['Slash','Spin','Guard','Salute'],[SLASH,SPIN,GUARD,SALUTE])}
def direction(s,a,e):return vec(s*cos(a)*cos(e),sin(e),sin(a)*cos(e))
def align(v,w):
 a=unit(v);b=unit(w)
 k=np.cross(a,b);h=np.array([[0.,-k[2],k[1]],[k[2],0.,-k[0]],[-k[1],k[0],0.]])
 return I+h+(h@h)/max(.000001,1+a@b)

def legChain(g,sideSign,stance,flight,hip,pos,rot,air,energy):
 # All IK calculations take place relative to the pelvis, before the airborne
 # turn is applied. The knee bends in the plane defined by foot and pole.
 s=sideSign;t=side(s);j=lambda k:g.ind[k+t];k0,j1,j2=j('Thigh'),j('Shin'),j('Foot')
 drop,slide,split,liftL,liftR,lead,lean=stance
 lift=liftL if s==1 else liftR
 span=s*lead*split*.5
 load=ease((abs(split)+abs(slide)+abs(lift))/.47)
 rear=max(0,-s*lead)*load
 scale=g.scale
 offset=pos[g.ind['Hips']]-g.local[g.ind['Hips']]
 base=hip@g.local[k0]
 toeAngle=.20*rear+.73*ease(lift/.47)
 footM=XYZ(x=toeAngle,y=s*(.20*load+.59*rear))
 # Keep the rear ball of the foot on the surface while the heel rises.
 toe=g.local[j('Toe')]+vec(0,-.015,.011)
 toeY=(toe-footM@toe)[1]
 goal=g.rest[j2]-g.rest[g.ind['Hips']]-offset+vec(s*.037*load,(lift/scale)+toeY,span/scale)
 delta=goal-base;axis=unit(delta)
 pole=unit(vec(.25*s+.44*s*rear,0,1))
 pole=unit(pole-axis*(pole@axis))
 aa,bb=map(np.linalg.norm,[g.local[j1],g.local[j2]])
 d=min(aa+bb-1.e-6,max(.086,np.linalg.norm(delta)))
 along=.5*(d+(aa*aa-bb*bb)/d)
 knee=axis*along+pole*sqrt(max(0,aa*aa-along*along))
 shin=axis*d-knee
 thighM=align(g.local[j1],knee);shinM=align(g.local[j2],shin)
 rot[k0]=hip.T@thighM;rot[j1]=thighM.T@shinM;rot[j2]=shinM.T@footM
 rot[j('Toe')]=XYZ(-toeAngle*.68)
 # Drive each side of the skirt from its own knee. Anchor the hem near its ankle
 # and allow the outer panel to trail instead of forcing it through the shin.
 ankle=base+axis*d
 restFoot=g.rest[j2]-g.rest[g.ind['Hips']]
 restKnee=g.rest[j1]-g.rest[g.ind['Hips']]
 deltaFoot=ankle-restFoot
 deltaKnee=base+knee-restKnee
 for k in range(3):
  top,hem=j('Skirt'+str(k)),j('Hem'+str(k))
  face=[1,0,-1][k]
  advance=deltaKnee[2]*(.73+.27*face)+min(0,deltaFoot[2])*(.21-.19*face)
  # Draw the hem in at the fast ankle while the upper pleats keep
  # following the knee. In flight the unsupported cloth streams aft.
  moveZ=deltaFoot[2]*(.765-.098*min(air,1)+.053*face*np.sign(deltaFoot[2]))-.048*air*(1-.33*face)
  advance=.84*advance-.012*air
  flare=s*(.063*energy+.12*load)
  topM=XYZ(x=-np.arctan2(advance,.236),y=s*.061*energy,z=flare)
  hemM=XYZ(x=-np.arctan2(moveZ-advance,.31),y=s*.079*energy,z=.29*flare)
  topP=hip@g.local[top]
  # The effective panel end is just above the ankles.
  tail=vec(s*.029,-.199,.017*face)
  travel=vec(.9*deltaFoot[0]+s*.018*load,deltaFoot[1]-.75*toeY+.009*load-.029*air+.006*face*load,moveZ)
  dest=g.rest[hem]-g.rest[g.ind['Hips']]+tail+travel-hemM@tail
  pos[hem]=topM.T@(dest-topP)
  rot[top]=hip.T@topM
  rot[hem]=topM.T@hemM

def actionPose(clip,u,t,q,dip,air,clock):
 # Height, forward weight shift, stride, left and right ankle lift, lead foot and lean.
 if clock is not None:return None,(0,0,0)
 if clip=='Idle':
  ready=sin(pi*u)**2
  return (.036*ready,-.018*ready,.21*ready,0,0,1,3*ready),(0,0,0)
 if clip not in ['Slash','Guard','Spin']:return None,(0,0,0)
 window=ease(u/.24)*(1-ease((u-.78)/.22))
 attack=ease((u-.36)/.23)*(1-ease((u-.72)/.23))
 if clip=='Guard':attack=ease((u-.53)/.20)*(1-ease((u-.76)/.19))
 spring=sin(pi*sat((u-.26)/.51))**2 if clip=='Spin' else 0
 press=.106*window+.081*attack-.126*spring
 stride=.47*window+.34*attack
 lift=.104*sin(pi*sat((u-.19)/.32))**2+.30*spring
 retreat=.082*sin(pi*sat((u-.766)/.21))**2
 return (press, -.064*window+.187*attack,stride,lift+retreat,.096*spring,1,-8*window+21*attack),(0, -18*spring,0)

def perform(g,clip='Idle',t=0,*,custom=None,clock=None,gaze=0,emote=0,extra_nod=0,turn=True,air=0,bank=0,flight=None,stance=None):
 q=g.q;u=sat(t/durations[clip]);tm=t if clock is None else clock
 a,b,c,d,h,roll,twist,lean,spread,dip,energy,spin=custom if custom is not None else curves[clip](u) if clip in curves else rest
 run=clip=='Run';walk=run or clip=='Walk';wave=clip=='Wave';salute=clip=='Salute'
 ph=u*2*pi;stride=sin(ph) if walk else 0;stride2=sin(ph-.3) if walk else 0
 amp=1 if clock is not None else sin(pi*u)**2 if not walk else 0
 breath=sin((tm/4+.18*q)*2*pi)*(.92 if clip=='Idle' else amp)
 waveAmount=(ease((u-.06)/.24)*(1-ease((u-.66)/.28))) if wave else 0
 greet=(ease(u/.29)*(1-ease((u-.68)/.32))) if salute else 0
 blink=0
 if walk:breath=0
 elif clock is None:
  for h0 in ([.31+.09*q,.86] if clip=='Idle' else [.125 if clip=='Wave' else .93]):
   blink=max(blink,ease(1-abs(u-h0)*durations[clip]/.105))
 else:
  blink=ease(1-abs((tm+q*.83)%3.13-1.2)/.107)
 # Separate facial curves. Both halves have slightly different tension.
 determined=min(1,energy*.92+emote)
 smile=.86*waveAmount+.59*greet
 pos=g.local.copy();rot=np.tile(I,(len(g.names),1,1))
 def r(name,M):rot[g.ind[name]]=M
 def move(name,x=0,y=0,z=0):pos[g.ind[name]]+=vec(x,y,z)
 if turn:r('Root',XYZ(y=spin*rad)@XYZ(x=air*.18,z=bank))
 if stance is None:
  stance,auto=actionPose(clip,u,tm,q,dip,air,clock)
  if flight is None:flight=auto
 if flight is None:flight=(0,0,0)
 forward,tilt,turning=flight
 sweep=XYZ(x=forward*rad,y=turning*rad,z=tilt*rad)
 gait=.015 if run else .009
 bob=-gait*(.52-.48*cos(ph*2)) if walk else .0008*breath
 drop=.061*max(dip,0)
 sway=(.011 if run else .008)*stride2
 move('Hips',sway-.019*dip,bob-drop,.012*dip)
 hip=XYZ(0,twist*.28*rad-.096*stride,-.025*stride2)
 if stance is not None:
  move('Hips',0,-stance[0]/g.scale,stance[1]/g.scale)
  lean+=stance[6]
 r('Hips',sweep@hip);pitch=lean*rad+(.185 if run else .04 if walk else 0)
 spine=XYZ(.53*pitch+.007*breath,.36*twist*rad+.107*stride,.013*stride+.025*spread)
 chest=XYZ(.47*pitch-.012*breath,.36*twist*rad+.099*stride,.016*stride-.071*spread)
 r('Spine',spine);r('Chest',chest);move('Chest',0,breath*.0016,breath*.0018)
 nod=sin(ph*2-.3)*.018 if walk else (.1*greet+.042*waveAmount+.023*breath)
 headYaw=gaze+.057*amp*sin(2.2*tm+.5*q)-twist*rad*.61-.08*stride
 r('Neck',XYZ(nod*.42-pitch*.27,headYaw*.35,-.017*spread))
 r('Head',XYZ(extra_nod+nod*.58-pitch*.41+.032*determined,headYaw*.65,.055*waveAmount-.031*spread))
 r('Ribbon',XYZ(-.17*float(walk)-.35*energy,.075*breath+.21*stride,.28*energy+.051*breath))
 move('Jaw',0,-.0018*energy-.00036*breath,.0005*smile)
 for s in [1,-1]:
  suffix=side(s)
  move('Brow'+suffix,0,.0014*smile-.0019*determined+.00029*breath*s,-.00028*determined)
  r('Brow'+suffix,XYZ(z=s*(.143*determined-.035*smile)))
  move('Smile'+suffix,s*.00104*smile,smile*.0027-.0006*determined,.00041*smile)
  move('Lid'+suffix,0,-.0047*blink-.00085*determined,.00031*blink)
  move('LowerLid'+suffix,0,.00275*blink+.0006*smile,.00024*blink)
  # Curvature with a delayed travelling wave. Solve in the parent's co-ordinates.
  tm0=tm if clock is not None else (4*u if walk or clip!='Idle' else tm)
  globalB=hip@spine
  for k in range(10):
   a0=k/9
   flow=sin(tm0*pi*1.5-k*.73+.82*s)
   wind=.075+.13*energy+.22*air+.15*run+.1*walk
   tail=XYZ((.98-.79*min(1,a0*3))+.08+wind*(1+.66*flow)+air*.58,
            (.35+wind)*sin(tm0*pi-k*.52+.51*s),
            s*(.52-.28*a0)+wind*.87*cos(3*pi*tm0-k*.51+s))
   r('Sash'+str(k)+suffix,globalB.T@tail);globalB=tail
  # Forward kinematics of the limb, with forearm twist distinct from the silk panels.
  upper='UpperArm'+suffix;lower='Forearm'+suffix;tw='Twist'+suffix;hand='Hand'+suffix
  if s==-1:
   ua=direction(s,rad*a,rad*(b+8*stride2+breath*.78))
   az=c*rad;el=(d+stride*(17 if run else 10)+1.5*breath)*rad
   fa=direction(s,az,el)
   bladeP=el+h*rad
   X=direction(s,az,bladeP-pi/2);Z=direction(s,az,bladeP)
   handM=basis(s*X,Z)@XYZ(x=rad*roll)
  else:
   # Palm faces the viewer in a greeting, inwards during a sword salute.
   ua=direction(1,rad*(4+spread*3),rad*(-68+spread*62-10*stride2+.57*breath))
   fa=direction(1,rad*(87-56*spread),rad*(-50+46*spread-stride*(21 if run else 14)-1.3*breath))
   if not q:
    ua=unit(ua+vec(0,0,.065));fa=unit(fa+vec(-.32,.15,.25))
   ua=unit(blend(blend(ua,vec(.68,-.57,.46),waveAmount),vec(.2,-.9,.45),greet))
   fa=unit(blend(blend(fa,vec(.04,.84,.53),waveAmount),vec(-.69,.26,.71),greet))
   hello=sin(4*pi*(u-.3)/.46)
   curl=unit(blend(fa,vec(.19*hello,.96,.159),waveAmount))
   handM=basis(curl,blend(vec(.06,0,1),vec(-1,.07,.055),waveAmount))
   if greet>.001:handM=basis(blend(curl,vec(-.3,.84,.28),greet),blend(handM[:,2],vec(.16,-.1,.96),greet))
  # A stable perpendicular avoids shoulder roll when raising the blade.
  upM=basis(s*ua,vec(0,.04,1))
  loM=basis(s*fa,unit(upM[:,2]+vec(0,.16,.13)))
  rel=R.from_matrix(loM.T@handM).as_rotvec()
  twistM=loM@R.from_rotvec([.54*rel[0],0,0]).as_matrix()
  clav=XYZ(0,-s*.028*spread,s*(.08*spread+.064*waveAmount))
  r('Clavicle'+suffix,clav);r(upper,clav.T@upM);r(lower,upM.T@loM)
  r(tw,loM.T@twistM);r(hand,twistM.T@handM)
  # Sleeves hang under the actual elbow and the cuff even with the palms facing forward.
  body=hip@spine@chest
  for k in range(4):
   name='Silk'+str(k)+suffix;ref=upM if k==0 else loM
   drape=XYZ(.095*stride*s+.045*breath+.16*energy,-.13*spread,s*(.08+.11*energy+.024*k))
   r(name,ref.T@body.T@drape)
   # Silk converges under the wrist but hangs behind the grip.
   offset=body.T@vec(s*.006*k/3,0,-.015*k/3)
   pos[g.ind[name]]+=ref.T@offset
  for i,digit in enumerate(['Index','Middle','Ring','Pinky','Thumb']):
   if s<0:
    flex=[1.14,1.29,.83] if i!=4 else [.28,.51,.62]
    fan=-.018*(i-1.2) if i!=4 else -.29
   else:
    loose=1-.83*waveAmount-.85*greet
    flex=[(.122+.071*i)*loose+.018*breath,(.22+.067*i)*loose,.114*loose] if i!=4 else [.10+.075*loose,.12*loose,.124*loose]
    fan=(i-1.4)*(.008+.071*waveAmount) if i!=4 else .13-.15*waveAmount
    if i in [2,3] and spread>.6:flex=[f+.82*ease((spread-.6)/.4) for f in flex]
   for j,angle in enumerate(flex):
    r(digit+str(j+1)+suffix,XYZ(.16*s if i==4 and j==0 else 0,s*fan if j==0 else 0,-s*angle))
  if s==-1:
   ref=hip@spine@chest@handM
   r('Cord',ref.T@XYZ(.28*energy+.21*stride,.1*breath,-.36*energy-.13*stride))
  if stance is not None:
   legChain(g,s,stance,flight,hip,pos,rot,air,energy)
   continue
  step=s*stride*(.129 if run else .093)+s*dip*.077
  lift=(.084 if run else .045)*max(0,s*cos(ph))**2 if walk else 0
  knee=max(0,lift*4.5+.19*dip)
  # Two-bone chain, foot plant compensates pelvis bob and length loss.
  thigh=XYZ(-2.1*step-knee,0,s*(.035*dip))
  shin=XYZ(2*knee)
  ankle=XYZ((.34 if run else .19)*max(0,s*cos(ph))**2 if walk else air*(.53+.22*s))
  step-=air*(.153+.066*s)
  lift+=air*(.092+.036*s)
  r('Thigh'+suffix,hip.T@thigh);r('Shin'+suffix,shin);r('Foot'+suffix,(thigh@shin).T@ankle)
  r('Toe'+suffix,XYZ(-.08*lift*11))
  name='Foot'+suffix
  loc=hip@g.local[g.ind['Thigh'+suffix]]+thigh@g.local[g.ind['Shin'+suffix]]+thigh@shin@g.local[g.ind[name]]
  target=g.rest[g.ind[name]]-g.rest[g.ind['Hips']]+vec(-sway+.019*dip+s*.044*dip,lift+drop-bob,step-.012*dip)
  pos[g.ind[name]]+=(thigh@shin).T@(target-loc)
  for k in range(3):
   front=[max(0,step)*1.87+abs(stride)*.085,.52*step,min(0,step)*1.29-.046*walk][k]
   sw=sin(2*pi*u-.48) if walk else breath*.18
   skirt=XYZ(-front+air*(.29+.077*s),.093*sw+.076*energy,s*(.03*energy+.066*dip))
   hem=XYZ(-.51*front-.073*sw*s+air*(.177+.083*sin(tm*5+s)),.175*energy,.047*stride+s*.15*energy)
   r('Skirt'+str(k)+suffix,hip.T@skirt);r('Hem'+str(k)+suffix,hem)
   move('Hem'+str(k)+suffix,0,drop*.84+.012*abs(stride),0)
 return pos,rot,energy
def matrices(g,p,r):
 m=np.zeros((len(p),4,4));m[:,:3,:3]=r;m[:,:3,3]=p;m[:,3,3]=1
 for i,parent in enumerate(g.parent):
  if parent>=0:m[i]=m[parent]@m[i]
 return m
