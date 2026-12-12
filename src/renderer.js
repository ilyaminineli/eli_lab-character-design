const NS="http://www.w3.org/2000/svg";
const el=(tag,attrs={},parent)=>{const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,String(v)));parent?.appendChild(n);return n;};
const path=(d,attrs,parent)=>el("path",{d,...attrs},parent);
const group=(id,parent,attrs={})=>el("g",{id,"data-layer":id,...attrs},parent);
function eye(g,x,y,face,accent,scale=1){
 const variants={standard:[42,14,0],narrow:[37,10,0],wide:[46,16,0],slanted:[42,13,-3]},[w,h]=variants[face.eyeStyle]||variants.standard, lid=face.eyelid;
 const q=el("g",{transform:`translate(${x} ${y}) scale(${scale})`},g),half=w/2;
 let d=`M ${-half} 0 Q 0 ${-h-4} ${half} 0 L ${half-5} 3 Q 0 ${-h+3} ${-half+5} 3 Z`;
 if(lid==="heavy")d=`M ${-half} 0 Q 0 ${-h-8} ${half} 0 L ${half-4} 5 Q 0 ${-h+2} ${-half+4} 5 Z`;
 if(lid==="sharp")d=`M ${-half} 1 L 0 ${-h-2} L ${half} -2 L ${half-6} 4 L ${-half+5} 4 Z`;
 if(lid==="soft")d=`M ${-half} 1 Q 0 ${-h-5} ${half} 1 Q 0 ${-h+5} ${-half} 1 Z`;
 path(d,{fill:"#242321",stroke:"#242321","stroke-width":1},q);
 if(["normal","soft"].includes(lid))path(`M ${-half+4} 2 Q 0 ${h*.78} ${half-4} 2`,{fill:"none",stroke:"#242321","stroke-width":1.3},q);
 const iw=face.eyeStyle==="narrow"?9:13,ih=["half","heavy"].includes(lid)?10:14;
 path(`M ${-iw} 1 L ${iw} 1 L ${iw-2} ${ih} Q 0 ${ih+3} ${-iw+2} ${ih} Z`,{fill:face.iris==="light"?"#bbb7ae":"#77736d"},q);
 if(face.iris==="ring")el("ellipse",{cx:0,cy:ih*.55,rx:5,ry:5,fill:"none",stroke:"#292725","stroke-width":2},q);
 if(face.iris==="split")path(`M ${-iw+2} 2 H 0 V ${ih+1} H ${-iw+2} Z`,{fill:accent},q);
 if(face.iris==="dot")el("circle",{cx:0,cy:ih*.55,r:3,fill:"#242321"},q);
 if(face.iris==="cross")path("M -5 7 H 5 M 0 2 V 12",{stroke:"#242321","stroke-width":1.8},q);
 else if(face.iris!=="dot")el("rect",{x:-2.7,y:0,width:5.4,height:ih*.9,rx:2.5,fill:"#242321"},q);
}
function mouth(g,shape,accent){
 const s={
 rest:["M -13 0 Q 0 3 13 0","none",0],AI:["M -27 -2 Q 0 -27 27 -2 Q 22 25 0 26 Q -22 22 -27 -2 Z","#3c2025",1],E:["M -27 -2 Q 0 -16 27 -2 Q 16 12 0 12 Q -16 12 -27 -2 Z","#3c2025",1],
 O:["M 0 -20 C 22 -20 23 16 0 22 C -23 16 -22 -20 0 -20 Z","#3c2025",1],U:["M 0 -10 C 12 -10 13 9 0 12 C -13 9 -12 -10 0 -10 Z","#3c2025",1],CGKNRSTYZ:["M -25 -2 Q 0 -11 25 -2 Q 0 7 -25 -2 Z","#3c2025",1],FV:["M -24 -3 Q 0 -15 24 -3 Q 0 7 -24 -3 Z","#3c2025",1],L:["M -25 -4 Q 0 -17 25 -4 Q 19 18 0 19 Q -19 15 -25 -4 Z","#3c2025",1],MBP:["M -19 0 Q 0 5 19 0","none",0],WQ:["M -15 -2 Q 0 -9 15 -2 Q 0 6 -15 -2 Z","#3c2025",1]};
 const [d,fill]=s[shape]||s.rest;path(d,{fill,stroke:"#242321","stroke-width":1.7,"stroke-linejoin":"round"},g);
 if(["AI","E"].includes(shape))path("M -20 -4 Q 0 -14 20 -4 L 17 1 Q 0 -3 -17 1 Z",{fill:"#f6eee1",stroke:"none"},g);
 if(["AI","O","L"].includes(shape))path("M -11 13 Q 0 5 11 13 Q 7 21 0 21 Q -7 21 -11 13 Z",{fill:"#c85d69",stroke:"none"},g);
 if(shape==="MBP")path(d,{fill:"none",stroke:accent,"stroke-width":2.3},g);
}
function hair(g,style,accent){if(style==="none")return;const d={
 layered:"M -57 -232 L -43 -288 L -17 -315 L 4 -302 L 26 -321 L 51 -280 L 62 -231 L 43 -252 L 37 -218 L 18 -241 L 2 -217 L -13 -242 L -31 -221 L -40 -255 Z",
 short:"M -55 -235 L -42 -291 L -5 -310 L 39 -290 L 56 -235 L 30 -253 L 8 -239 L -17 -251 L -36 -235 Z",
 long:"M -56 -234 L -43 -290 L -12 -310 L 32 -297 L 55 -239 L 62 -105 L 44 -138 L 40 -210 L -42 -207 L -45 -112 L -60 -92 Z"}[style];path(d,{fill:"#4b4948",stroke:"#242321","stroke-width":2.3,"stroke-linejoin":"round"},g);path("M -19 -298 L -5 -270 L 3 -296 M 23 -302 L 17 -273",{fill:"none",stroke:accent,"stroke-width":2},g);}
function clothes(g,style,accent){if(style==="none")return;let d="M -37 -163 L -73 -145 L -90 -58 L -65 -48 L -53 -104 L -53 0 L 53 0 L 53 -104 L 65 -48 L 90 -58 L 73 -145 L 37 -163 L 0 -145 Z";if(style==="plain")d="M -35 -163 L -70 -140 L -83 -50 L -58 -43 L -43 -109 L -43 0 L 43 0 L 43 -109 L 58 -43 L 83 -50 L 70 -140 L 35 -163 L 0 -145 Z";if(style==="coat")d="M -37 -163 L -78 -139 L -94 -32 L -65 -25 L -53 -99 L -60 0 L 60 0 L 53 -99 L 65 -25 L 94 -32 L 78 -139 L 37 -163 L 0 -130 Z";path(d,{fill:style==="plain"?"#aaa69e":"#88857e",stroke:"#242321","stroke-width":2.2,"stroke-linejoin":"round"},g);if(style!=="plain"){path("M -35 -160 L 0 -127 L 35 -160 L 17 -105 L 0 -91 L -17 -105 Z",{fill:"#d7d3ca",stroke:"#242321","stroke-width":1.5},g);path("M 0 -126 V -2",{stroke:accent,"stroke-width":3},g);}}
export function renderCharacter(c){
 const a=c.appearance,f=c.face,m=c.morphology,svg=el("svg",{xmlns:NS,viewBox:"-180 -360 360 920",role:"img","aria-label":c.name||"Geometric character",preserveAspectRatio:"xMidYMid meet"});
 const defs=el("defs",{},svg),grad=el("linearGradient",{id:"skin",x1:"0",y1:"0",x2:"0",y2:"1"},defs);el("stop",{offset:"0%","stop-color":"#e1cfc0"},grad);el("stop",{offset:"100%","stop-color":"#c8b4a6"},grad);
 const root=group("character-root",svg),body=group("01-base-body",root),skin="url(#skin)",hs=Number(m.headScale),sw=Number(m.shoulderWidth),tl=Number(m.torsoLength),ll=Number(m.legLength),top=-480,bottom=-300*tl,hip=-300*tl,knee=-150*ll;
 // Body construction is an early stylized mannequin. Landmarks and segment closure are under geometry validation in M0.
 path(`M -43 ${hip} L -34 ${knee} L -39 -43 L -61 -9 Q -63 0 -53 0 L -7 0 L -5 -12 L -20 -45 L -18 ${knee} L 0 ${hip} Z`,{fill:skin,stroke:"#292725","stroke-width":2.1,"stroke-linejoin":"round"},body);
 path(`M 43 ${hip} L 34 ${knee} L 39 -43 L 61 -9 Q 63 0 53 0 L 7 0 L 5 -12 L 20 -45 L 18 ${knee} L 0 ${hip} Z`,{fill:skin,stroke:"#292725","stroke-width":2.1,"stroke-linejoin":"round"},body);
 path(`M ${-36*sw} ${top} L ${-55*sw} ${top+24} L -43 ${bottom+10} L -39 ${hip} Q 0 ${hip+15} 39 ${hip} L 43 ${bottom+10} L ${55*sw} ${top+24} L ${36*sw} ${top} Z`,{fill:skin,stroke:"#292725","stroke-width":2.1},body);
 path(`M ${-52*sw} ${top+22} L ${-76*sw} ${top+130} L -67 -245 L -58 -237 L -54 ${top+125} L ${-37*sw} ${top+45} Z M ${52*sw} ${top+22} L ${76*sw} ${top+130} L 67 -245 L 58 -237 L 54 ${top+125} L ${37*sw} ${top+45} Z`,{fill:skin,stroke:"#292725","stroke-width":2.1},body);
 path("M -15 -515 L -15 -486 L 15 -486 L 15 -515 Z",{fill:skin,stroke:"#292725","stroke-width":1.8},body);
 const head=group("02-head",root),hw=66*hs;path(`M 0 -600 C ${hw*.8} -600 ${hw} -550 ${hw*.9} -536 C ${hw*.8} -515 ${hw*.36} -511 0 -510 C ${-hw*.36} -511 ${-hw*.8} -515 ${-hw*.9} -536 C ${-hw} -550 ${-hw*.8} -600 0 -600 Z`,{fill:skin,stroke:"#292725","stroke-width":2.2},head);
 el("ellipse",{cx:-hw*.91,cy:-535,rx:8,ry:13,fill:"#cfb9aa",stroke:"#292725","stroke-width":1.5},head);el("ellipse",{cx:hw*.91,cy:-535,rx:8,ry:13,fill:"#cfb9aa",stroke:"#292725","stroke-width":1.5},head);
 const face=group("03-face-elements",root);eye(face,-23,-550,f,a.accent,hs);eye(face,23,-550,f,a.accent,hs);path("M 0 -540 L -3 -525 L 2 -523",{fill:"none",stroke:"#76665e","stroke-width":1.3},face);mouth(group("mouth",face,{transform:"translate(0 -514)"}),f.mouth,a.accent);
 const garment=group("04-clothing-overlay",root);if(a.clothesEnabled)clothes(garment,a.clothingStyle,a.accent);
 const hairGroup=group("05-hair-overlay",root);if(a.hairEnabled)hair(hairGroup,a.hairStyle,a.accent);
 const details=group("06-identity-details",root);path("M 52 -535 L 62 -526 L 52 -517",{fill:"none",stroke:a.accent,"stroke-width":3},details);
 const guides=group("construction-guides",root,{class:"guide",fill:"none",stroke:"#b84a42","stroke-width":.8,"stroke-dasharray":"4 5",opacity:.7});path("M 0 -620 V 5 M -120 -600 H 120 M -120 -550 H 120 M -120 -300 H 120 M -120 0 H 120",{},guides);
 return svg;
}
