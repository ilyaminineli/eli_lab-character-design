import { SPEC, deriveFace, MOUTH_SHAPES } from "./geometry.js";

const NS = "http://www.w3.org/2000/svg";
const C = {
  ink: "#252423", inkSoft: "#4a4642", skin: "#e9e0d7", skinShade: "#d8ccc1",
  iris: "#343230", detail: "#8d8178", mouth: "#30201f", tongue: "#a65b61",
  teeth: "#faf7f0", guide: "#c7bdb3"
};
const E = (tag, attrs = {}, parent) => {
  const node = document.createElementNS(NS, tag);
  Object.entries(attrs).forEach(([key,value])=>node.setAttribute(key,String(value)));
  parent?.appendChild(node); return node;
};
const G = (name,parent,attrs={}) => E("g",{id:name,"data-layer":name,...attrs},parent);
const P = (d,attrs,parent) => E("path",{d,...attrs},parent);
const N = v => Number(v).toFixed(4);

function drawGuide(parent) {
  const g=G("head-placement-guide",parent,{opacity:".92"});
  P("M 0 .025 C .35 -.025 .55 .20 .55 .57 L .525 .91 Q .505 1.18 .31 1.38 Q .15 1.50 0 1.50 Q -.15 1.50 -.31 1.38 Q -.505 1.18 -.525 .91 L -.55 .57 C -.55 .20 -.35 -.025 0 .025 Z",{fill:C.skin,"fill-opacity":".40",stroke:C.guide,"stroke-width":".014"},g);
  E("ellipse",{cx:"-.55",cy:".83",rx:".055",ry:".11",fill:C.skinShade,"fill-opacity":".28",stroke:C.guide,"stroke-width":".012"},g);
  E("ellipse",{cx:".55",cy:".83",rx:".055",ry:".11",fill:C.skinShade,"fill-opacity":".28",stroke:C.guide,"stroke-width":".012"},g);
}

function eyePath(width,height,style,opening,curve) {
  const w=width/2,h=height/2,open=Math.min(1,Math.max(0,opening)/72);
  const top=-h+(1-open)*h*.62,bottom=h*open,arch=curve*.0005*open;
  if(opening<=1) return `M ${N(-w)} 0 Q 0 ${N(-.006)} ${N(w)} 0`;
  if(style==="narrow") return `M ${N(-w)} ${N(top)} Q ${N(-w*.28)} ${N(top-h*.34-arch)} ${N(w)} ${N(top)} Q ${N(w*.25)} ${N(bottom)} ${N(-w)} ${N(top)} Z`;
  if(style==="round") return `M ${N(-w)} ${N(top)} Q ${N(-w*.55)} ${N(top-h*.92-arch)} 0 ${N(top-h)} Q ${N(w*.65)} ${N(top-h*.92-arch)} ${N(w)} ${N(top)} Q ${N(w*.55)} ${N(bottom)} 0 ${N(bottom)} Q ${N(-w*.62)} ${N(bottom)} ${N(-w)} ${N(top)} Z`;
  if(style==="angular") return `M ${N(-w)} ${N(top)} L ${N(-w*.60)} ${N(top-h*.58)} Q 0 ${N(top-h*.96-arch)} ${N(w)} ${N(top-h*.12)} Q ${N(w*.52)} ${N(bottom)} 0 ${N(bottom*.65)} Q ${N(-w*.65)} ${N(bottom)} ${N(-w)} ${N(top)} Z`;
  return `M ${N(-w)} ${N(top)} Q ${N(-w*.48)} ${N(top-h*.88-arch)} 0 ${N(top-h*.72)} Q ${N(w*.48)} ${N(top-h*.88-arch)} ${N(w)} ${N(top)} Q ${N(w*.52)} ${N(bottom)} 0 ${N(bottom*.72)} Q ${N(-w*.52)} ${N(bottom)} ${N(-w)} ${N(top)} Z`;
}

function drawOneEye(parent,face,index) {
  const left=index===0,eye=face.eyes,center=eye.centers[index];
  const group=G(left?"eye-left":"eye-right",parent,{transform:`translate(${N(center.x)} ${N(center.y)}) rotate(${N(eye.tilt)})${left?" scale(-1 1)":""}`,"data-element":left?"eye-left":"eye-right"});
  const displayHeight=eye.height*Math.max(1,eye.opening/72);
  const d=eyePath(eye.width,displayHeight,eye.style,eye.opening,eye.curve),open=Math.min(1,Math.max(0,eye.opening)/72);
  const top=-(displayHeight/2)+(1-open)*(displayHeight/2)*.62,bottom=(displayHeight/2)*open;
  if(eye.opening>1) {
    P(d,{fill:C.teeth,stroke:C.ink,"stroke-width":".012","stroke-linejoin":"round"},group);
    const clipId="eye-clip-"+(left?"l":"r"),defs=E("defs",{},group),clip=E("clipPath",{id:clipId},defs); P(d,{},clip);
    const gazeX=Math.max(-eye.width*.2,Math.min(eye.width*.2,left?-eye.gazeX:eye.gazeX));
    const gazeY=Math.max(-displayHeight*.35,Math.min(displayHeight*.35,eye.gazeY));
    const pupilW=eye.pupilWidth,pupilH=eye.pupilHeight,iris=G("iris",group);
    E("ellipse",{cx:N(gazeX),cy:N((top+bottom)/2+gazeY),rx:N(pupilW*.78),ry:N(pupilH*.68),fill:eye.irisColor||C.iris,stroke:C.ink,"stroke-width":".007","clip-path":`url(#${clipId})`},iris);
    E("rect",{x:N(gazeX-pupilW/2),y:N(-pupilH*.35+gazeY),width:N(pupilW),height:N(pupilH),rx:N(pupilW*.35),fill:C.ink,"clip-path":`url(#${clipId})`},iris);
    E("circle",{cx:N(gazeX-pupilW*.2),cy:N(-pupilH*.22+gazeY),r:".009",fill:C.teeth,opacity:".8","clip-path":`url(#${clipId})`},iris);
    if(eye.lid==="heavy") P(`M ${N(-eye.width/2)} ${N(top)} Q 0 ${N(top+displayHeight*.20)} ${N(eye.width/2)} ${N(top)} L ${N(eye.width/2)} ${N(top+displayHeight*.30)} Q 0 ${N(top+displayHeight*.42)} ${N(-eye.width/2)} ${N(top+displayHeight*.30)} Z`,{fill:C.ink,stroke:"none"},group);
    else if(eye.lid==="low") P(`M ${N(-eye.width/2)} ${N(top)} Q 0 ${N(top+displayHeight*.28)} ${N(eye.width/2)} ${N(top)}`,{fill:"none",stroke:C.ink,"stroke-width":".022","stroke-linecap":"round"},group);
    else P(`M ${N(-eye.width/2)} ${N(top)} Q 0 ${N(top-displayHeight*.16)} ${N(eye.width/2)} ${N(top)}`,{fill:"none",stroke:C.ink,"stroke-width":".019","stroke-linecap":"round"},group);
    P(`M ${N(-eye.width*.34)} ${N(bottom-displayHeight*.02)} Q 0 ${N(bottom+displayHeight*.10)} ${N(eye.width*.30)} ${N(bottom-displayHeight*.02)}`,{fill:"none",stroke:C.detail,"stroke-width":".008",opacity:".55"},group);
  } else P(d,{fill:"none",stroke:C.ink,"stroke-width":".022","stroke-linecap":"round"},group);
  return group;
}
function drawEyes(parent,face) { const group=G("eyes",parent,{"data-element":"eyes"}); drawOneEye(group,face,0); drawOneEye(group,face,1); return group; }

function drawNose(parent,face) {
  const n=face.nose,g=G("nose",parent,{"data-element":"nose"}),x=n.centerX,y=n.centerY,h=n.length,w=n.width;
  if(n.style==="angular") P(`M ${N(x-w*.18)} ${N(y-h*.37)} L ${N(x-w*.12)} ${N(y+h*.30)} L ${N(x+w*.54)} ${N(y+h*.42)} L ${N(x+w*.30)} ${N(y+h*.50)}`,{fill:"none",stroke:C.ink,"stroke-width":".014","stroke-linecap":"round","stroke-linejoin":"round"},g);
  else if(n.style==="soft") { P(`M ${N(x-w*.05)} ${N(y-h*.44)} Q ${N(x-w*.16)} ${N(y+h*.24)} ${N(x+w*.35)} ${N(y+h*.44)}`,{fill:"none",stroke:C.inkSoft,"stroke-width":".016","stroke-linecap":"round"},g); P(`M ${N(x+w*.10)} ${N(y+h*.48)} Q ${N(x+w*.34)} ${N(y+h*.40)} ${N(x+w*.50)} ${N(y+h*.48)}`,{fill:"none",stroke:C.detail,"stroke-width":".009","stroke-linecap":"round"},g); }
  else if(n.style==="point") P(`M ${N(x+w*.12)} ${N(y+h*.30)} l ${N(w*.36)} ${N(h*.10)}`,{fill:"none",stroke:C.ink,"stroke-width":".018","stroke-linecap":"round"},g);
  else P(`M ${N(x-w*.06)} ${N(y-h*.44)} Q ${N(x-w*.08)} ${N(y+h*.26)} ${N(x+w*.34)} ${N(y+h*.39)}`,{fill:"none",stroke:C.ink,"stroke-width":".014","stroke-linecap":"round"},g);
  return g;
}

function mouthPath(shape) {
  const [width,height,taper,radius,upper,lower]=shape,a=width/2,b=a*taper,y=height/2,r=Math.min(radius,y,b),dx=(a-b)*(height?r/height:0);
  return `M ${N(-a+r)} ${N(-y)} Q 0 ${N(-y+upper)} ${N(a-r)} ${N(-y)} Q ${N(a)} ${N(-y)} ${N(a-dx)} ${N(-y+r)} L ${N(b+dx)} ${N(y-r)} Q ${N(b)} ${N(y)} ${N(b-r)} ${N(y)} Q 0 ${N(y+lower)} ${N(-b+r)} ${N(y)} Q ${N(-b)} ${N(y)} ${N(-b-dx)} ${N(y-r)} L ${N(-a+dx)} ${N(-y+r)} Q ${N(-a)} ${N(-y)} ${N(-a+r)} ${N(-y)} Z`;
}
function drawMouth(parent,face) {
  const m=face.mouth,phoneme=MOUTH_SHAPES[m.phoneme]||MOUTH_SHAPES.REST,group=G("mouth",parent,{"data-element":"mouth"});
  const shape=m.shape||[m.width,Math.max(.008,m.height),.72,.012,0,0,0,0], [w,h,,,,,insert]=shape;
  const g=G("mouth-shape",group,{transform:`translate(${N(m.centerX)} ${N(m.centerY)})`}),path=mouthPath(shape),filled=!(phoneme.mode==="rest"||phoneme.mode==="closed");
  P(path,{fill:filled?C.mouth:"none",stroke:C.ink,"stroke-width":".014","stroke-linejoin":"round","stroke-linecap":"round"},g);
  if(insert>0&&phoneme.mode==="teeth") { P(path,{fill:C.teeth,stroke:"none"},g); P(`M ${N(-w*.34)} ${N(-h*.08)} L ${N(w*.34)} ${N(-h*.08)}`,{fill:"none",stroke:C.inkSoft,"stroke-width":".008"},g); }
  else if(insert>0&&phoneme.mode==="tongue") P(`M ${N(-w*.38)} ${N(h*.25)} Q 0 ${N(-h*.12)} ${N(w*.40)} ${N(h*.25)}`,{fill:"none",stroke:C.tongue,"stroke-width":".018","stroke-linecap":"round"},g);
  else if(insert>0) P(`M ${N(-w*.35)} ${N(h*.18)} Q 0 ${N(h*.30)} ${N(w*.35)} ${N(h*.18)}`,{fill:"none",stroke:C.teeth,"stroke-width":".010"},g);
  return group;
}

export function renderFace(character,options={}) {
  const face=deriveFace(character.face),svg=E("svg",{xmlns:NS,viewBox:[SPEC.canvas.x,SPEC.canvas.y,SPEC.canvas.width,SPEC.canvas.height].join(" "),role:"img","aria-label":(character.name||"Face")+" geometric face element preview","preserveAspectRatio":"xMidYMid meet","data-face-preview":"true"}),root=G("face-artwork",svg);
  if(options.guide!==false) drawGuide(root);
  if(!options.only||options.only==="eyes") drawEyes(root,face);
  if(!options.only||options.only==="nose") drawNose(root,face);
  if(!options.only||options.only==="mouth") drawMouth(root,face);
  return svg;
}
export function renderFaceElement(character,element) { if(!["eyes","nose","mouth"].includes(element)) throw new Error("Unknown face element: "+element); return renderFace(character,{guide:false,only:element}); }
export function renderStandaloneEye(character) {
  const face=deriveFace(character.face), center=face.eyes.centers[1];
  const svg=E("svg",{xmlns:NS,viewBox:[center.x-.34,center.y-.22,.68,.44].join(" "),role:"img","aria-label":"Adjustable single eye","data-eye-preview":"true"});
  drawOneEye(G("eye-artwork",svg),face,1); return svg;
}
export function renderStandaloneMouth(character) {
  const face=deriveFace(character.face), y=face.mouth.centerY;
  const svg=E("svg",{xmlns:NS,viewBox:[-.60,y-.24,1.20,.48].join(" "),role:"img","aria-label":"Adjustable mouth","data-mouth-preview":"true"});
  drawMouth(G("mouth-artwork",svg),face); return svg;
}