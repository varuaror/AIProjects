# Draws the link preview: loose parts wired into a finished whole. Prints a page; screenshot it at 1200x630 as preview.jpg.
import random,math
R=random.Random(11); C=105
BL,DB,YE,VI,RE,CY,WH,LB='#33446f','#1c2745','#ffd02e','#b99bff','#ec5a4c','#7cc7df','#f6f3ea','#4a5f95'
def gear(r,n,c,h):
    p=[]
    for i in range(n):
        a=2*math.pi*i/n; s=math.pi/n
        for d,q in((-.55,r*.78),(-.36,r),(.36,r),(.55,r*.78)): p.append(f'{q*math.cos(a+s*d):.1f},{q*math.sin(a+s*d):.1f}')
    return f'<polygon points="{" ".join(p)}" fill="{c}"/><circle r="{r*.34:.1f}" fill="{h}"/>'
h=C/2
def sq(c): return f'<rect x="{-h}" y="{-h}" width="{C}" height="{C}" fill="{c}"/>'
def quarter(b,f): return sq(b)+f'<path d="M{-h} {-h}h{C}a{C} {C} 0 0 1 {-C} {C}z" fill="{f}"/>'
def arcs(b,f,g): return sq(b)+''.join(f'<path d="M{-h} {-h}h{r}a{r} {r} 0 0 1 {-r} {r}z" fill="{c}"/>' for r,c in((C,f),(C*.72,b),(C*.46,g),(C*.2,b)))
def half(b,f,g): return sq(b)+f'<path d="M{-h} 0a{h} {h} 0 0 1 {C} 0z" fill="{f}"/><path d="M{-h} {h}a{h} {h} 0 0 1 {C} 0z" fill="{g}"/>'
def stripes(b,f): return sq(b)+''.join(f'<rect x="{-h}" y="{-h+i*C/6:.1f}" width="{C}" height="{C/12:.1f}" fill="{f}"/>' for i in range(6))
def stairs(b,f): return sq(b)+f'<path d="M{-h} {h}V{h-C/4}h{C/4}v{-C/4}h{C/4}v{-C/4}h{C/4}v{-C/4}h{C/4}V{h}z" fill="{f}"/>'
def net(b,f,g):
    P=[(-30,-28),(-30,2),(-30,31),(2,-14),(2,18),(32,2)]
    E=[(0,3),(0,4),(1,3),(1,4),(2,3),(2,4),(3,5),(4,5)]
    return sq(b)+''.join(f'<path d="M{P[a][0]} {P[a][1]}L{P[e][0]} {P[e][1]}" stroke="{f}" stroke-width="2.5"/>' for a,e in E)+''.join(f'<circle cx="{x}" cy="{y}" r="{10 if i==5 else 7}" fill="{g if i==5 else f}"/>' for i,(x,y) in enumerate(P))
def code(b,f,g): return sq(b)+f'<path d="M-16 -24L-36 0L-16 24M16 -24L36 0L16 24" fill="none" stroke="{f}" stroke-width="10"/><path d="M6 -28L-6 28" stroke="{g}" stroke-width="8"/>'
def spark(b,f): return sq(b)+f'<path d="M0 -44Q5 -5 44 0Q5 5 0 44Q-5 5 -44 0Q-5 -5 0 -44z" fill="{f}"/>'
def cog(b,f): return sq(b)+gear(45,9,f,b)
def nut(b,f): return sq(b)+f'<polygon points="{" ".join(f"{42*math.cos(math.pi/3*i):.1f},{42*math.sin(math.pi/3*i):.1f}" for i in range(6))}" fill="{f}"/><circle r="19" fill="{b}"/>'
def wrench(b,f): return sq(b)+f'<g transform="rotate(45)"><rect x="-9" y="-20" width="18" height="78" fill="{f}"/><circle cy="-26" r="26" fill="{f}"/><rect x="-10" y="-56" width="20" height="34" fill="{b}"/></g>'
def clip(s): return s
def dots(b,f): return sq(b)+''.join(f'<circle cx="{-h+C*(i+.5)/4:.1f}" cy="{-h+C*(j+.5)/4:.1f}" r="{2.5+1.9*i:.1f}" fill="{f}"/>' for i in range(4) for j in range(4))
def tri(b,f): return sq(b)+f'<path d="M{-h} {h}L{h} {-h}V{h}z" fill="{f}"/>'
def slider(b,f,g): return sq(b)+''.join(f'<rect x="-38" y="{y-2.5}" width="76" height="5" fill="{f}"/><circle cx="{x}" cy="{y}" r="9.5" fill="{g}"/>' for x,y in((14,-26),(-18,0),(4,26)))
# the finished block, right hand side: 5 columns by 6 rows
G=[[lambda:arcs(DB,YE,RE),lambda:net(VI,DB,WH),lambda:stripes(YE,DB),lambda:quarter(RE,WH),lambda:cog(DB,CY)],
 [lambda:tri(CY,DB),lambda:cog(YE,DB),lambda:quarter(WH,RE),lambda:code(DB,WH,YE),lambda:half(VI,DB,WH)],
 [lambda:code(WH,DB,RE),lambda:half(RE,YE,DB),lambda:spark(DB,YE),lambda:arcs(CY,DB,WH),lambda:stairs(YE,RE)],
 [lambda:dots(DB,VI),lambda:quarter(CY,WH),lambda:slider(VI,DB,WH),lambda:tri(RE,DB),lambda:net(WH,DB,RE)],
 [lambda:stairs(WH,DB),lambda:wrench(DB,RE),lambda:arcs(YE,DB,WH),lambda:nut(CY,DB),lambda:quarter(DB,VI)],
 [lambda:spark(RE,WH),lambda:stripes(VI,WH),lambda:tri(DB,CY),lambda:half(WH,DB,YE),lambda:cog(RE,DB)]]
LO=[lambda:cog(YE,DB),lambda:net(WH,DB,RE),lambda:quarter(RE,WH),lambda:arcs(DB,CY,YE),lambda:code(VI,DB,WH),lambda:stairs(CY,DB),lambda:half(DB,YE,RE),lambda:spark(YE,DB),lambda:tri(WH,RE),lambda:wrench(CY,DB),lambda:dots(DB,YE),lambda:slider(WH,DB,RE),lambda:nut(RE,WH),lambda:stripes(DB,VI)]
o=[];wire=[];X0=1200-5*C
def tile(x,y,a,s,t,sh=0):
    if sh: o.append(f'<g transform="translate({x+sh:.1f} {y+sh*1.2:.1f}) rotate({a:.1f}) scale({s:.2f})" opacity=".45">{sq("#111a33")}</g>')
    o.append(f'<g transform="translate({x:.1f} {y:.1f}) rotate({a:.1f}) scale({s:.3f})" clip-path="url(#c)">{t}</g>')
# loose parts: further left means smaller, more turned, sparser
L=[(610,58,5,.97),(596,262,-6,.95),(586,472,6,.86),(478,150,-13,.84),(492,372,15,.82),(470,566,-9,.84),(352,60,24,.68),(346,262,-24,.66),(352,470,20,.66),(226,160,38,.5),(222,372,-34,.5),(214,560,30,.48),(110,70,-50,.34),(108,274,48,.34),(100,470,-42,.32)]
for i,(x,y,a,s) in enumerate(L):
    ty=min(5,max(0,round((y-h)/C)))*C+h
    wire.append(f'<path d="M{x} {y}C{x+130} {y} {X0-130} {ty} {X0+6} {ty}"/>')
for i,(x,y,a,s) in enumerate(L): tile(x,y,a,s,LO[i%len(LO)](),9*s)
for r in range(6):
    for c in range(5):
        if (r,c) in((1,0),(4,0)): continue
        tile(X0+c*C+h,r*C+h,0,1.004,G[r][c]())
# two pieces caught just before they lock in
slot=''.join(f'<rect x="{X0+3}" y="{r*C+3}" width="{C-6}" height="{C-6}" fill="{DB}" stroke="{CY}" stroke-width="2.5" stroke-dasharray="9 7"/>' for r in(1,4))
o2=o;o=[];tile(X0+h-17,1*C+h-8,-8,1,G[1][0](),12);tile(X0+h-19,4*C+h+9,9,1,G[4][0](),12)
near=''.join(o)
grid=''.join(f'<path d="M{x} 0V630" />' for x in range(45,1200,35))+''.join(f'<path d="M0 {y}H1200"/>' for y in range(0,631,35))
nodes=''.join(f'<circle cx="{x-60*s-16:.0f}" cy="{y}" r="{3+3*s:.1f}"/>' for x,y,a,s in L)
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><clipPath id="c"><rect x="{-h}" y="{-h}" width="{C}" height="{C}"/></clipPath>
<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  .9 .9 0 0 -.62"/></filter></defs>
<rect width="1200" height="630" fill="{BL}"/><g stroke="{LB}" stroke-width="1" opacity=".5">{grid}</g>
<g fill="none" stroke="{YE}" stroke-width="2.5" opacity=".85">{"".join(wire)}</g><g fill="{YE}">{nodes}</g>
{"".join(o2)}{slot}{near}<rect width="1200" height="630" filter="url(#n)" opacity=".28" style="mix-blend-mode:overlay"/></svg>'''
print('<body style="margin:0">'+svg)
