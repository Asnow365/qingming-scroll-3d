"""Bian Moon, Twin Blades. 24 fps. One timebase for dolly, combat and effects."""
from motion import *
from math import atan2
beats=[(5.6,.73),(9.5,.67),(14.65,.55),(18.75,.41),(21.32,1),(22.62,0),(24.8,.73),(28.2,1)]
cuts=[0,2.25,4,5.125,6.375,8,8.91667,10.5,12,13.25,15.41667,16.58333,17.70833,19.66667,20.5,21.91667,23.33333,25.54167,26.45833,27.33333,28.08333,30,31.375,32.75,36]
def interp(t,a,b):
 k=sat((t-a)/(b-a));return .46*k+.54*ease(k)
def track(t,lo,hi,start,stop):
 return blend(np.asarray(start),np.asarray(stop),interp(t,lo,hi))
def shot(t):
 return max(0,np.searchsorted(cuts,t+.00001,'right')-1)
def blendkeys(rows):
 return PchipInterpolator([x for x,y in rows],[y for x,y in rows])
# Each strike decelerates into its parry before the camera sweeps back around.
start=curves['Slash'](.55).tolist()
meet=[62,7,99,0,26,7,-13,4,1,.83,1,0]
swing=[47,-14,123,-26,26,11,-27,13,.91,.85,.49,0]
roof=blendkeys([(7,rest),(8.41,rest),(8.86,guard),(9.27,high),(9.5,start),(9.84,low),(10.48,guard),(11.2,high),(12,rest)])
bridge=blendkeys([(4,rest),(4.85,rest),(5.12,guard),(5.40,high),(5.6,start),(5.92,low),(6.4,guard),(7.3,high),(8,rest)])
duel=blendkeys([(20,high),(20.54,[5,16,61,54,87,9,28,-3,.64,.25,.26,0]),(21.12,high),(21.32,meet),(21.44,[61,5,105,1,30,3,-12,8,1,.92,.84,0]),(21.78,swing),(22.03,guard),(22.44,[40,-15,89,-12,52,-14,5,8,.7,.76,.43,0]),(22.62,meet),(22.82,high),(23.1,[18,21,72,45,75,2,18,-5,.84,.27,.36,0]),(23.39,guard)])
launch=blendkeys([(25,rest),(25.48,rest),(26.02,guard),(26.63,high),(27.4,guard),(27.92,[29,-27,64,-8,48,2,17,10,.77,.97,.63,0]),(28.2,aim),(28.54,aim),(29.87,[61,7,91,3,15,0,-8,3,.86,.41,.43,0]),(30.1,guard),(30.8,rest)])
# The two fighters do not mirror each other. Key the actual crossed blades in
# world space, including roll, reach and the different lengths of their arms.
# Each row is time, Qing, Bai, then seconds to enter and leave the bind.
contacts=[
 (14.65,[42.35,11.3,100.68,31.94,32.86,8.82,-24.89,16,1,.73,1,360],
        [53.9,-35.36,114.55,-29.41,52.34,-2.19,-9.01,2,.65,1.05,.55,360],.22,.38,.21),
 (18.75,[50.71,19.69,91.03,24.98,17.92,3.84,-23.35,18,1,.85,1,0],
        [55.31,-35.02,113.72,-24.72,50.77,-4.68,-19.42,2,.62,1.35,.61,0],.16,.42,.24),
 (21.32,[65.27,-12.22,97.25,-13.35,29.12,-2.37,-12.76,6,.85,1,1,0],
        [52.41,16.22,110.58,35.24,12.6,14.86,-21.58,13,1,.44,.75,0],.30,.18,.23),
 (24.80,[53.85,6.49,99.79,28.87,20.73,5.03,-13.27,14,.99,.51,1,360],
        [58.16,-27.42,106.02,-25.5,46.48,.45,-9.56,2,.65,1.15,.67,360],.21,.35,.25)]
duck=[29,-31,78,-24,21,2,32,35,1,1.26,.18,0]
thrust=[70,5,85,7,10,8,-15,10,.78,.46,.77,0]
# On the last bind Bai lifts Qing's blade into the vault and pivots beneath
# her. Keep the completed turn in the keys to avoid a second, backwards spin.
releaseQ=blendkeys([(24.8,contacts[-1][1]),
 (24.97,[47,19,74,28,35,-5,7,-13,.97,.06,.82,361]),
 (25.22,[7,11,57,33,73,-2,27,-8,1,-.31,.45,377]),
 (25.54,np.r_[launch(25.54)[:-1],360])])
releaseB=blendkeys([(24.8,contacts[-1][2]),
 (24.97,[49,4,87,29,54,1,-8,-7,.82,.61,.97,357]),
 (25.21,[8,-8,64,15,76,-12,5,7,.88,1,.53,366]),
 (25.54,np.r_[launch(25.54+2/24)[:-1],360])])
def swordtime(t,q):
 if t<8:return bridge(max(t,4))
 if t<12:return roof(t)
 if t<15.42:return curves['Spin'](sat(.758+(t-14.65)/3.24))
 if t<19.667:return curves['Slash'](sat(.55+(t-18.75)/2.97))
 if t<20.5:return high
 if t<23.334:
  return duel(t) if q else duel(t+sin((t-21.32)*pi/1.3)*.093)
 if t<25.542:return curves['Spin'](sat(.76+(t-24.8)/2.05))
 # Bai cues the stroke two frames early, Qing completes it on the downbeat.
 return launch(min(t+(0 if q else 2/24),30.8))
# Continuous tracking rail. Pull through the descending strike, crest above the bridge
# then follow the counterstroke across the axis. No editorial cut during the exchange.
rail=PchipInterpolator([20.5,20.95,21.11,21.30,21.62,22.24,22.40,22.62,22.78,22.97,23.20,23.72,24.06,24.28,24.80,25.04,25.30,25.55],[
 [7.15,.98,-.064,1.58,1.26],[5.97,.52,.035,1.63,1.37],[5.26,.37,.04,1.59,1.32],[3.56,.145,.068,1.71,1.22],
 [4.55,-.27,.39,1.55,1.26],[5.47,-.84,1.12,1.42,1.22],[5.02,-.96,1.32,1.36,1.22],
 [4.84,-1.03,1.35,1.39,1.17],[5.46,-1.1,1.35,1.34,1.10],[7.22,-1.57,1.26,1.31,1.06],[8.53,-2.91,.81,1.19,1.19],
 [8.88,-4.74,.43,1.36,1.06],[7.69,-5.51,.32,1.39,1.02],[6.95,-5.72,.08,1.41,1.1],[4.95,-6.23,-.129,1.53,1.17],
 [6.78,-6.09,-.153,1.31,1.14],[7.21,-5.39,-.118,1.27,1.14],[5.47,-4.23,-.092,1.34,1.11]])
# Follow the descending edge from behind the pair, skim the wake, then open out.
riverRail=PchipInterpolator([28.08,28.30,28.55,28.91,29.18,29.46,29.75,30],[
 [4.71,10.55,-.88,6,2.54,.054,1.16],[6.14,10.36,-.79,6.5,2.66,.153,1.18],
 [9.97,7.89,.16,8.81,3.01,.376,1.18],[15.88,1.36,1.91,11.81,3.59,.265,1.12],
 [20.09,.52,2.9,13.82,3.79,.114,1.07],[23.59,.69,3.58,14.19,4.05,.066,1.07],
 [27.31,1.46,4.48,16.08,4.34,.124,1.098],[29.35,2.86,5.44,18,4.54,.12,1.08]])
def bodytrack(*rows):
 # Angles at the pelvis (pitch, bank and yaw). Then the height lost, weight
 # shift, span, left/right foot heights in metres and independent torso pitch.
 # The leading foot stays consistent through a stroke, even when inverted.
 return PchipInterpolator([row[0] for row in rows],[row[1:] for row in rows])
qingBody=bodytrack(
 (12,     14,-23,  8, .02, .04,.53,.38,.038, 5),
 (12.64,  54,-31,  4, .01, .02,.64,.41,.022, 3),
 (13.20,  59,-27,  6, .04,-.05,.66,.08,.46, -8),
 (13.74,  33,-44,-19, .07, .02,.49,.43,.03,  4),
 (14.12,  62,-36,-16, .02, .01,.67,.33,.04,  3),
 (14.39,  47,-19, -8, .01, .03,.65,.45,.02,  4),
 (14.65,  19, -5,  0, .04, .06,.54,.43,.025, 3),
 (14.93, -36, 16,  4, .05,-.08,.54,.06,.45,  0),
 (15.42, -57, 41, 13, .01,-.07,.66,.03,.37, -6),
 # Catch the ridge with the lead foot, compress, drive off the rear leg.
 (17.70,   7,  5,  0, .02, .02,.48,.05,.44,  7),
 (18.12,   2,  1,  0, .02, .02,.59,.02,.19,  4),
 (18.29,   0,  0,  0, .07, .03,.68,  0,.03,  6),
 (18.40,   0,  0,  0, .26, .09,.75,  0,  0, 23),
 (18.57,   0,  0,  0, .14,-.04,.76,  0,  0, -4),
 (18.75,   0,  0,  0, .17, .11,.77,  0,  0, 12),
 (18.94,   0,  0,  0, .25, .10,.78,  0,  0, 22),
 (19.12, -14, -8,  6, .06,-.03,.72,.04,.28,  5),
 (19.63, -61,-34,  4, .02,-.07,.75,.16,.42, -2),
 # Bai drives the first overhead beat. Qing catches on a bent front knee.
 (20.50,  52, 18, -4, .03, .02,.67,.36,.035, 7),
 (20.96,  28,-28, 12, .08,-.02,.48,.40,.05, -7),
 (21.32, -13,-11,  0, .08,-.04,.53,.44,.015, 4),
 (21.64, -40,-24, 11, .06,-.08,.66,.32,.04, -4),
 (22.04,  13,-44, 23, .04, .04,.48,.45,.03, -3),
 (22.31, -28,-22,  8, .07,-.08,.65,.04,.45, -3),
 (22.63, -72,-18, -7, .02,-.03,.69,.04,.43,-10),
 (22.88, -40, 28,-17, .08,-.07,.61,.34,.06, -5),
 (23.24,  19, 36, -6, .11, .04,.51,.44,.04, 12),
 (23.71,  63, 15,  3, .03, .06,.68,.41,.03,  4),
 (24.14,  48,-19,  8, .06, .02,.58,.04,.39,  0),
 (24.53,  61,-21,  5, .03, .06,.62,.35,.05,  4),
 (24.80,  18, -4,  0, .03, .05,.59,.38,.026, 3),
 # The kick, tucked rotation and extension are one continuous forward vault.
 (24.96,  61,-23, -7, .02, .06,.67,.45,.035,11),
 (25.12, 149,-26, -8, .06, .00,.43,.47,.20, 12),
 (25.25, 249,-18, -3, .06, .00,.42,.22,.44, 15),
 (25.43, 337,-11,  4, .04,-.04,.62,.03,.44,  8),
 (25.68, 383, 12,  3, .04, .02,.57,.38,.03,  3),
 (26.09, 375,  7,  1, .04, .04,.48,.33,.05,  4),
 (26.59, 357, -4,  0, .02,-.01,.59,.16,.23, -2),
 (27.33, 359, -4,  0, .01, .00,.46,.11,.20,  0),
 (27.64, 361, -2,  0, .02, .00,.52,.12,.27,  1),
 (27.92, 351, -8, -4, .13,-.05,.54,.08,.43, -3),
 (28.20, 380,  3,  1, .03, .09,.64,.43,.04,  4),
 (28.59, 418, 11,  1, .01, .05,.61,.39,.025, 7),
 (29.26, 406, 17, -1, .01, .03,.57,.32,.03,  4),
 (30,    362, -3,  0, .02, .01,.43,.13,.21,  1))
baiBody=bodytrack(
 (12,     32, 21,-10, .02, .02,.52,.05,.38,  4),
 (12.63,   7, 35,  9, .07,-.02,.53,.38,.03, -4),
 (13.23, -24, 52, 14, .02,-.05,.59,.41,.04, -7),
 (13.78,  47, 28,  6, .02, .05,.62,.05,.39,  3),
 (14.21,  32, -7, -4, .03, .05,.58,.04,.41,  0),
 (14.65, -15,  9,  0, .06,-.04,.49,.025,.44,-3),
 (14.99,  22,-27, 11, .07, .01,.52,.07,.33,  6),
 (15.42,  59,-46, 17, .02, .03,.58,.03,.39,  5),
 (17.70,  16,-15,  1, .02, .04,.65,.39,.18,  4),
 (18.14,   2, -2,  0, .04, .01,.54,.16,.02,  5),
 (18.29,   0,  0,  0, .06, .01,.56,.04,  0,  4),
 (18.43,   0,  0,  0, .25,-.08,.62,  0,  0, 14),
 (18.75,   0,  0,  0, .16,-.03,.62,  0,  0, -3),
 (18.91,   0,  0,  0, .08, .06,.62,  0,  0,  2),
 (19.14,  21, -8,  4, .04, .02,.79,.35,.13,  9),
 (19.64,  45, 37,-12, .01, .00,.73,.18,.36, -2),
 (20.50, -28, 39, -4, .04,-.03,.55,.36,.03, -5),
 (20.89,  14, 22,  8, .03, .02,.62,.04,.43,  0),
 (21.11,  47, 17,  3, .03, .06,.67,.02,.37,  6),
 (21.32,  17,  4,  0, .04, .05,.56,.015,.46, 4),
 (21.74,  36, 19, -7, .04, .04,.62,.03,.39,  7),
 (22.09, -19, 28, -5, .09,-.07,.57,.43,.04, -3),
 (22.39,  18, 14,  6, .08, .03,.58,.05,.40,  4),
 (22.62,  35,  5,  1, .03, .08,.66,.03,.44,  3),
 (22.91,  24, -9, -4, .06, .07,.57,.03,.41,  4),
 # Roll sideways outside the guard, open into a low receiving position.
 (23.19,  15,-47,-14, .03, .02,.62,.39,.04,  2),
 (23.49,   4,-135, 2, .06, .00,.45,.43,.13,  3),
 (23.75,  12,-239, 5, .06, .00,.42,.16,.45,  7),
 (24.12,   8,-322, 1, .03,-.03,.61,.06,.39,  1),
 (24.49, -17,-353, 6, .04,-.06,.53,.03,.41, -1),
 (24.80,  -7,-354, 0, .07,-.02,.46,.012,.47, 1),
 (25.07,  21,-376,-4, .15, .04,.50,.035,.40, 6),
 (25.29,  37,-386,-8, .10, .05,.54,.02,.42, 11),
 (25.58,  18,-377,-2, .05, .03,.56,.04,.38,  4),
 (26.10,  -6,-366, 4, .02,-.02,.52,.32,.04, -2),
 (26.49,  -2,-361, 0, .01,-.01,.47,.14,.21, -1),
 (27.15,   1,-360, 0, .01, .00,.46,.17,.12,  0),
 (27.51,  12,-354, 3, .05, .02,.52,.05,.36,  2),
 (27.84,  -7,-349, 5, .11,-.03,.57,.41,.035,-5),
 (28.12,  16,-363, 0, .04, .05,.63,.03,.43,  4),
 (28.55,  44,-373, 4, .02, .04,.62,.02,.39,  8),
 (29.13,  38,-381,-8, .02, .02,.58,.04,.35,  6),
 (30,      3,-364, 0, .02, .00,.52,.18,.14,  0))
def bodypose(t,q,key):
 a,b,c,drop,drive,span,left,right,lean=(qingBody if q else baiBody)(t)
 if not q and 23.02<t<24.8:
  # The side roll supplies the rotation here, avoid twisting the spine
  # through an additional somersault while the camera crosses the axis.
  key[11]=0
 if 22.28<t<22.96:
  k=ease(1-abs(t-22.62)/.34)
  if q:
   key[7]=blend(key[7],4,k)
   key[1]=blend(key[1],-57,k);key[3]=blend(key[3],-48,k)
  else:
   key[1]+=23*k;key[3]+=32*k
 # Lead the descent with the sword, not the crown of the head.
 if 27.90<t<29.80:
  k=ease((t-27.90)/.21)*(1-ease((t-29.30)/.50))
  key[1]+=k*((a+180)%360-180)*.78
  key[3]+=k*((a+180)%360-180)*.94
 lead=1 if q else -1
 if q and 17.70<=t<19.67:
  # Set the right foot along the tile, then follow with the rear toe.
  lead=-1;left,right=right,left
 return (a,b,c),(drop,drive,span,left,right,lead,lean)
# Solo passages. Qing drives off the right foot and rolls above the bridge.
# Bai coils over the rear leg, then unwinds into a stretched dive.
qingLift=bodytrack(
 (4,0,0,0,0,0,0,0,0,0),
 (4.85,0,0,0,0,0,0,0,0,0),
 (5.15,0,0,0,.08,-.04,.35,.07,0,-3),
 (5.38,0,0,0,.115,-.11,.62,.21,0,-6),
 (5.60,0,0,0,.193,.15,.91,0,0,15),
 (5.81,0,0,0,.21,.17,.94,0,0,18),
 (6.05,0,0,0,.12,-.05,.77,0,0,2),
 (6.25,0,0,0,.24,-.13,.73,0,0,18),
 (6.375,0,0,0,.155,.04,.73,0,.034,12),
 (6.57,18,-17,0,.032,.075,.73,.47,.10,8),
 (6.97,56,-49,5,.005,0,.83,.32,.12,2),
 (7.33,35,-65,-12,.07,.04,.52,.33,.45,7),
 (7.7,30,-31,-12,.04,0,.74,.15,.37,8),
 (8,53,-14,-8,.035,.03,.85,.31,.13,4))
baiLift=bodytrack(
 (8,0,0,0,0,0,0,0,0,0),
 (8.69,0,0,0,0,0,0,0,0,0),
 (8.92,0,0,0,.051,-.01,.35,0,.09,4),
 (9.19,0,0,0,.158,-.117,.72,0,.049,-10),
 (9.51,0,0,0,.185,.09,.87,0,0,13),
 (9.77,0,0,0,.115,.15,.86,0,0,14),
 (10.05,0,0,0,.104,-.06,.69,0,0,-3),
 (10.36,0,0,0,.22,-.05,.68,.02,0,15),
 (10.5,0,0,0,.11,.05,.65,.12,0,7),
 (10.72,45,9,-5,.04,.06,.81,.1,.38,6),
 (11.08,65,24,4,.04,.03,.78,.13,.43,9),
 (11.52,37,54,4,.04,.02,.67,.36,.14,1),
 (12,28,20,5,.04,.04,.74,.15,.39,4))
def soloMotion(t,q,key,extra):
 forward,roll,turn,drop,slide,split,left,right,lean=(qingLift if q else baiLift)(t)
 if q:
  extra+=.105*ease((t-4.19)/.30)*(1-ease((t-4.51)/.19))
 else:
  extra+=.073*ease((t-8.06)/.30)*(1-ease((t-8.37)/.25))
 extra-=rad*forward*.28
 return dict(flight=(forward,roll,turn),stance=(drop,slide,split,left,right,1 if q else -1,lean)),extra

def cast(t,q):
 """Return local performance, foot placement, heading and contact shadow flag."""
 i=shot(t);s=1 if q else -1;sh=0;extra=0;gaze=0
 if t<4 or 15.41666<=t<17.70833 or 19.66666<=t<20.5 or t>=32.75:return None
 # Slow into contact, including the root, so a true bind is visible even
 # when its musical cue is between two film frames. Keep the lens running.
 hit,green,white,leadQ,leadB,leave=min(contacts,key=lambda row:abs(t-row[0]))
 offset=t-hit
 if abs(offset)<.18:
  t=hit+offset*ease((abs(offset)-.027)/.153)
 key=swordtime(t,q)
 if t<8:
  if not q:return None
  # Bridge, then a leap off the deck.
  pos=vec(-3.20,3.41,12.3);yaw=.20+.52*ease((t-4.2)/1.3)
  sh=1;gaze=-.44+.48*ease((t-4.11)/.89)
  if t>=6.375:
   u=sat((t-6.375)/1.625)
   pos=vec(-3.20+u*u*10,3.41+7.9*sin(pi*u*.673),12.3-u*8.63);sh=int(u<.014)
   yaw=1.15-.77*sin(u*pi);key=curves['Spin'](.08+.86*ease(u))
 elif t<12:
  if q:return None
  pos=vec(-135.64,9.578,4.92);yaw=1.35;sh=1
  gaze=.31-.49*ease((t-8.04)/.82)
  if t>=10.5:
   u=(t-10.5)/1.5;pos=vec(-135.64+u*9.79,9.58+4.91*sin(u*2.43),4.92-u*5.44)
   yaw=1.68+u;sh=0;key=curves['Spin'](.14+.73*ease(u))
 elif t<15.41666:
  u=sat((t-12)/2.65);v=ease((t-14.64)/.78)
  r=1.079+7.91*(1-u)**1.46+1.63*v
  pos=vec(-s*r,9.65+1.44*sin(u*pi)+v*1.06,-.27*s+2*v*s)
  yaw=s*(1.51+.43*v);gaze=.14*s
 elif t<19.66666:
  # Land on an actual 6.125 m ridge cap. Step from either end, catch the blade,
  # then recoil, retaining the direction of travel into the next shot.
  u=t-18.75;v=sat((t-17.70833)/1.04167)
  r=1.069+2.51*(1-sat(v/.56))**1.51+1.83*ease((u-.19)/.67)
  lift=(1-ease(v/.56))*(.63 if q else 1.28)+ease((u-.19)/.79)**1.16*(1.8 if q else 1.04)
  # Turn the shoulders toward the bind while both feet stay over the
  # narrow ridge tile. Lateral travel resumes only after take-off.
  pos=vec(-181-s*r,6.125+lift,14.86+.023*s-.28*max(0,u-.19))
  yaw=s*1.41+.275+(.27 if q else .08);extra=-.02;sh=int(lift<.06)
  if not q:
   # Bai settles low on the ridge before Qing attacks.
   key=blend(np.asarray(guard),np.asarray(low),ease((t-18.04)/.34))
   if t>18.75:key=blend(np.asarray(guard),np.asarray(high),ease((t-18.75)/.23))
  elif t<18.39:
   key=blend(np.array(rest),curves['Slash'](.55-.36/2.97),ease((t-17.86)/.53))
  if t>18.98:
   key=blend(np.array(swing if q else high),np.array(guard),ease((t-18.98)/.66))
 elif t<25.54167:
  # Travel across the span in one long take. The players counterbalance each
  # other in height and trade foreground positions as the lens circles them.
  u=t-21.32;w=t-24.80
  amount=ease((t-22.67)/.96)
  r0=1.08+.91*abs(sin(pi*u/1.3))**1.55
  r1=1.093+(1-ease((t-23.48)/1.32))*2.16
  r=blend(r0,r1,amount)
  diff=(.51+.29*amount)*sin(pi*u/1.3)*(1-ease((t-23.56)/.58))+.51*sin(pi*w/1.14)*amount
  pos=vec(-s*r+1.31*sin(.92*u),10.72+.96*sin(u*2.2)+.53*amount+diff*s,
          -.26*s+2.93*(t-22.93)+.17*diff)
  yaw=s*1.49+.18*diff
  if t>=22.82:
   key=blend(np.asarray(duel(min(t,23.34))),curves['Spin'](sat(.76+w/2.05)),ease((t-22.82)/.72))
   extra=-.078*amount
  if w>0:
   # Separate in depth before crossing in the frame. The camera follows the
   # common centre as Qing vaults past Bai, turning a duel into a duet.
   v=ease((w-.018)/.70);cross=ease((w-.025)/.49)
   pos[0]=blend(pos[0],3.4+s*.21,v)
   pos[1]=blend(pos[1],9.12+.22*sin((t-25.5)*2.26),v)+.53*s*sin(pi*v)
   pos[2]=blend(pos[2],4.1+s*.72,cross)
   yaw=blend(yaw,1.34+s*.063,ease((w-.08)/.54))
   extra*=1-v;gaze=-.062*s*v
 elif t<30:
  # A matched pair, facing east along the river.
  yaw=1.34+s*.063
  pos=vec(3.4+.42*ease((t-28)/.3)+.21*s,9.12+.22*sin((t-25.5)*2.26),4.1-5.2*ease((t-25.55)/1.75)+s*.72)
  glance=ease((t-26.16-.46*q)/.43)*(1-ease((t-27.14-.50*q)/.36))
  gaze=-.062*s+(.74 if q else -.67)*glance
  extra=-.066*glance+.096*q*sin(pi*sat((t-27.49)/.35))
 elif t<31.375:
  pos=vec(-209.58,0.041,-1.18) if not q else vec(-207.81,.041,-1.07)
  yaw=s*-1.49;sh=1;gaze=.12*s
  return pos,yaw,sh,dict(clip='Salute',t=.38+1.04*(t-30),clock=t,gaze=gaze)
 else:
  pos=vec(-.72*s,10.63+.36*sin(2.5*t),1.2+.54*s-3*(t-31.375))
  yaw=3.06-.13*s;key=blend(np.array(rest),np.array(high),.18);extra=-.14;pos[0]*=1.38
 air=0 if sh else (.26 if i in (17,18,19) else .75+.22*sin(4.2*t+s))
 bank=air*s*(.167*sin(t*3.38)+.19*sin(t*1.6))
 if i in (14,15,16):
  bank+=s*.34*sin(pi*sat((t-23.33)/1.48))
  air+=.39*ease((t-22.75)/.74)*(1-ease((t-24.36)/.37))
 if i==12:air*=ease(lift/.72)
 if i in (12,14,15,16):
  gap=min(abs(t-v) for v in [18.75,21.32,22.62,24.8])
  air*=.19+.81*ease(gap/.38);bank*=ease(gap/.32)
 if i in (9,12,14,15,16):
  key=np.array(key);key[8]=.69*key[8]+.29+.07*sin(3*t+s)
  # A slight lead and counter-rotation to distinguish strike and parry.
  if not q:key[5]+=14*sin(t*4);key[7]-=4.1*cos(t*3.1)
 if 21.93<=t<23.33 and q:
  key=np.array(key);win=sin(pi*(t-21.93)/1.4)**2
  key[6]+=win*16*sin((t-22.62)*4);key[5]-=win*46*sin((t-22.62)*5)
 if abs(t-22.62)<.34:
  # Bai's return thrust just misses. Qing slips inside it, sword low.
  slip=ease(1-abs(t-22.62)/.34)
  pos[0]+=.38*s*slip
  if q:
   pos[1]-=.12*slip;bank=blend(bank,-.15,slip)
  key=blend(np.asarray(key),np.asarray(duck if q else thrust),slip)
 reach=leave if t>hit else leadQ if q else leadB
 if abs(t-hit)<reach:
  key=blend(np.asarray(key),np.asarray(green if q else white),ease(1-abs(t-hit)/reach))
 if 24.8<t<25.54167:
  key=(releaseQ if q else releaseB)(min(t,25.54))
  settle=ease((t-25.13)/.40)
  air=blend(air,.26,settle)
  bank=blend(bank,.26*s*(.167*sin(t*3.38)+.19*sin(t*1.6)),settle)
 performance={}
 if t<12:
  performance,extra=soloMotion(t,q,key,extra)
  if t<6.375:gaze=-.44+.56*ease((t-4.45)/.29)
  if 8<=t<10.5:gaze=.29-.59*ease((t-8.36)/.31)
  if 6.375<=t<8:
   key=blend(np.asarray(bridge(6.375)),np.asarray(key),ease((t-6.375)/.31))
  if 10.5<=t<12:
   key=blend(np.asarray(roof(10.5)),np.asarray(key),ease((t-10.5)/.32))
 if 31.375<=t<32.75:
  step=ease((t-31.375)/1.18)
  performance=dict(flight=(12+step*37,s*(4+15*step),0),
    stance=(.01,.03,.72,.19+.16*(q==1),.19+.16*(q==0),s,2))
 if 12<=t<30:
  key=np.array(key,copy=True)
  flight,stance=bodypose(t,q,key)
  performance=dict(flight=flight,stance=stance)
  extra-=.34*rad*((flight[0]+180)%360-180)*ease(1-abs((flight[0]+180)%360-180)/135)
 return pos,yaw,sh,dict(custom=key,clock=t,gaze=gaze,extra_nod=extra,emote=.14,air=air,bank=bank,**performance)
def lens(t):
 i=shot(t);lo,hi=cuts[i:i+2];u=interp(t,lo,hi)
 def A(a,b):return blend(a,b,u)
 def C(a,b):return blend(np.asarray(a),np.asarray(b),u)
 q=cast(t,1);b=cast(t,0)
 night=.16*ease((t-6)/6)+.32*ease((t-11)/2)+.52*ease((t-15.45)/1.4)
 # Camera radius, azimuth, elevation, focal length / frame height, moon and foreground clearance.
 moon=.95;alt=.22;f=1.46;ap=.5;clr=0;shift=0
 if i==0:
  x,y,z,d,r,p=C([0,2.45,1,85,.80,.53],[2,3,0,38,1.14,.24]);moon=.49
 elif i==1:
  x,y,z,d,r,p=C([0,.6,1,32,1.23,.041],[0,3,0,18,1.51,-.079]);f=A(1.24,1.49)
 elif i==2:
  x,y,z=q[0]+C([.12,1.48,.03],[.026,1.55,.053]);r=A(-.55,.56);p=A(.037,-.022);d=A(2.06,1.29);f=2.07;ap=3.3;clr=d-.35
 elif i==3:
  x,y,z=q[0]+C([.17,1.04,.16],[.32,.89,.28]);r=A(-.65,-.12);p=A(.07,-.061);d=4.77-.63*sin(u*pi);f=1.54;ap=2.9;clr=d-1.19
 elif i==4:
  x,y,z=q[0]+vec(.095,.96-.19*sin(pi*u),0);d=4.35+4.25*ease((u-.46)/.54);r=-.2+3.86*ease(u);p=A(-.107,.57);f=A(1.57,1.25);ap=1.1;clr=d-.38
 elif i==5:
  x,y,z=b[0]+vec(.07,1.58,.02);r=A(2.47,1.63);p=A(-.04,.06);d=A(1.17,1.93);f=2;ap=3.7;clr=d-.42
 elif i==6:
  x,y,z=b[0]+vec(.17,.96,.014);r=A(1.24,.11);p=A(.165,-.101);d=A(4.57,5.2);f=1.62;ap=2.1;clr=d-.55
 elif i==7:
  x,y,z=b[0]+vec(.08,.91,0);d=4.72+7.18*ease((u-.49)/.51);r=A(.17,1.59);p=A(-.078,.34);f=1.43;clr=d-.93
 elif i==8:
  x,y,z,d,r,p=C([0,3,0,45,.88,.154],[0,9.65,-.2,15,.38,.068]);moon=.64;alt=.114;f=1.41
 elif i==9:
  x,y,z=0,10.58,.06;r=A(.72,-.58);d=5.53+4*(1-u)**2+4*ease((u-.69)/.32);p=A(.31,-.17);moon=-.54;alt=.19;ap=.88
 elif i==10:
  x,y,z,d,r,p=C([-184,2,0,69,1.29,.43],[-180,4.1,-2,47,1.05,.28]);moon=.78;alt=.089
 elif i==11:
  x,y,z,d,r,p=C([-141,6,0,49,1.6,.076],[-141,6.75,0,34,1.37,.022]);moon=1.055;alt=.172;f=1.25
 elif i==12:
  if t<18.41666:
   # Match the ridge line to the previous city panorama. Bare foot touches glazed tile.
   k=interp(t,17.708,18.41667)
   x,y,z=q[0]+vec(.24,.19+.054*(1-k),0)
   r=-.88+.552*k;p=.15-.097*k;d=2.93-1.46*k;ap=4.27;f=1.81;clr=d-.72
  else:
   k=interp(t,18.41667,19.66667)
   x,y,z=(q[0]+b[0])*.5+vec(0,.878,.012)
   r=-.31+.83*k;p=-.119+.213*k;d=4.66+1.26*(1-ease(k*3))+3.89*ease((k-.41)*1.73)
   moon=.399;alt=.211;ap=1.81;f=1.401;clr=d-1.5
 elif i==13:
  x,y,z,d,r,p=C([0,.2,0,32,1.21,-.03],[0,2,0,26,1.32,-.072]);f=1.34;moon=1.09;alt=.285
 elif 14<=i<=16:
  d,r,p,f,up=rail(t)
  d*=1+.275*ease(1-abs(t-22.92)/.32)+.08*ease(1-abs(t-25.12)/.37)
  x,y,z=(q[0]+b[0])*.5+vec(0,up,0)
  moon=-.47;alt=.262;ap=1.22+7.32*ease((t-21.82)/.49)*(1-ease((t-22.86)/.62))
 elif i==17:
  x,y,z=(q[0]+b[0])*.5+vec(0,1.34,.01);d=A(5.4,3.94);r=A(2.12,1.38);p=-.06;moon=1.25;ap=1.57
 elif i==18:
  x,y,z=b[0]+C([.078,1.494,.02],[.077,1.525,.11])
  d=A(1.82,1.21);r=A(1.84,1.12);p=A(.061,.028);f=2.22;ap=5.27;clr=d-.44;moon=1.25
 elif i==19:
  x,y,z=q[0]+C([.079,1.512,.021],[.238,1.38,-.61]);d=A(1.39,3.92);r=A(1.88,1.49);p=A(.03,-.15);f=A(2.09,1.59);moon=1.24;ap=A(4.62,1.45);clr=d-.89
 elif i==20:
  x,y,z,d,r,p,f=riverRail(t);moon=3.77;alt=.233;clr=max(0,d-3.7)*ease((t-28.32)/.27)
 elif i==21:
  x,y,z=(q[0]+b[0])*.5+vec(0,1.16,.04);d=A(4.81,6.21);r=A(-.57,.12);p=A(.021,.093);f=1.66;ap=2;clr=d-1.4
 elif i==22:
  x,y,z=(q[0]+b[0])*.5+vec(0,1.38,.1);r=A(-.42,.11);p=A(.063,-.16);f=1.32;d=A(5.1,11.96);moon=.094;alt=.286
 else:
  x,y,z,d,r,p=C([0,4,.1,31,1.135,-.105],[0,4,0,44,1.25,-.066]);f=1.54;moon=1.13;alt=.261
 delta,strength=max([(t-h,w) for h,w in beats if h<=t],key=lambda v:-v[0],default=(99,0))
 span=.102 if 21.32<=t<22.62 else .17
 if delta<span:
  k=ease(1-delta/span)*strength
  p+=k*.012*sin(delta*89);r+=k*.011*sin(delta*125);d*=1-.045*k*sin(delta*31)
 return np.array([x,y,z,d,r,p,t,d+shift,ap,0,night,moon,alt,f,clr],F),delta,strength
