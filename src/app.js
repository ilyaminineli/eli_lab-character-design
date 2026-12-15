import {
  DEFAULT, clone, normalize, deriveFace, SPEC, EYE_PRESETS, EYE_PALETTES,
  MOUTH_SHAPES, MOUTH_EXPRESSIONS, makeMouthShape, MOUTH_DEFAULT_CONTROLS
} from "./geometry.js";
import {
  renderFace, renderFaceElement, renderStandaloneEye, renderStandaloneMouth
} from "./renderer.js";
import { jsonExport, svgExport, pngExport, packageExport, elementSvgExport, eyeSvgExport, mouthSvgExport } from "./export.js";

let faceDefinition=clone();
const $=id=>document.getElementById(id);
const libraryKey="eliLab.faceElements.library.v1";
const sessionKey="eliLab.faceElements.current.v1";
let activeView="construct";
let playing=false,playTimer=null,transitionFrame=0,blinkTimer=null,blinkFrame=0,blinkAmount=0,pointerPoint=null;

function freshFace(){
  const next=clone(DEFAULT);
  next.id="eli-face-"+Date.now().toString(36);
  next.createdAt=new Date().toISOString();
  next.updatedAt=next.createdAt;
  return next;
}
function persist(){
  faceDefinition.updatedAt=new Date().toISOString();
  try{localStorage.setItem(sessionKey,JSON.stringify(faceDefinition));$("status").textContent="SAVED LOCALLY";}
  catch{$("status").textContent="LOCAL STORAGE UNAVAILABLE";}
}
function setText(id,value){const node=$(id);if(node)node.textContent=value;}
function setPath(path,value){
  let target=faceDefinition;
  const keys=path.split(".");
  for(const key of keys.slice(0,-1))target=target[key];
  target[keys.at(-1)]=value;
}
function valueAt(path){return path.split(".").reduce((o,k)=>o[k],faceDefinition);}
function bindRange(id,path,format=(v)=>Number(v).toFixed(2)){
  const input=$(id),out=$(id+"-out");
  if(!input)return;
  input.value=valueAt(path);
  if(out)out.textContent=format(input.value);
  input.addEventListener("input",()=>{
    const value=Number(input.value);
    setPath(path,value);
    if(out)out.textContent=format(value);
    render();
  });
}
function bindSelect(id,path){
  const input=$(id);if(!input)return;
  input.value=valueAt(path);
  input.addEventListener("change",()=>{setPath(path,input.value);render();});
}
function readLibrary(){
  try{return JSON.parse(localStorage.getItem(libraryKey)||"[]");}catch{return [];}
}
function saveLibrary(){
  const list=readLibrary(),i=list.findIndex(x=>x.id===faceDefinition.id);
  if(i<0)list.unshift(clone(faceDefinition));else list[i]=clone(faceDefinition);
  localStorage.setItem(libraryKey,JSON.stringify(list));
  $("status").textContent="SAVED TO LIBRARY";
  showLibrary();
}
function showLibrary(){
  const host=$("library");host.replaceChildren();
  const list=readLibrary();
  if(!list.length){
    const empty=document.createElement("div");empty.className="empty";
    empty.textContent="NO SAVED FACES YET / SAVE A FACE DEFINITION FROM THE CONSTRUCTOR.";
    host.append(empty);return;
  }
  for(const item of list){
    const card=document.createElement("article");card.className="card";
    const thumb=document.createElement("div");thumb.className="thumb";thumb.append(renderFace(normalize(item),{guide:true}));
    const title=document.createElement("h3");title.textContent=item.name||"Untitled face";
    const date=document.createElement("p");date.textContent="UPDATED "+new Date(item.updatedAt||item.createdAt).toLocaleDateString();
    const open=document.createElement("button");open.textContent="OPEN";
    open.onclick=()=>{faceDefinition=normalize(item);syncControls();render();activate("construct");};
    const del=document.createElement("button");del.textContent="DELETE";
    del.onclick=()=>{localStorage.setItem(libraryKey,JSON.stringify(readLibrary().filter(x=>x.id!==item.id)));showLibrary();};
    card.append(thumb,title,date,open,del);host.append(card);
  }
}
function syncControls(){
  const values={
    name:faceDefinition.name,
    "eye-style":faceDefinition.face.eyes.style,
    "eye-lid":faceDefinition.face.eyes.lid,
    "eye-iris":faceDefinition.face.eyes.iris,
    "eye-width":faceDefinition.face.eyes.width,
    "eye-height":faceDefinition.face.eyes.height,
    "eye-spacing":faceDefinition.face.eyes.spacing,
    "iris-scale":faceDefinition.face.eyes.irisScale,
    gaze:faceDefinition.face.eyes.gaze,
    "nose-style":faceDefinition.face.nose.style,
    "nose-scale":faceDefinition.face.nose.scale,
    "nose-offset":faceDefinition.face.nose.offsetX,
    "mouth-phoneme":faceDefinition.face.mouth.phoneme,
    "mouth-width":faceDefinition.face.mouth.width,
    "mouth-opening":faceDefinition.face.mouth.opening,
    "mouth-offset":faceDefinition.face.mouth.offsetY
  };
  for(const [id,v] of Object.entries(values)){const el=$(id);if(el)el.value=v;}
}
function activate(view){
  if(activeView==="mouth"&&view!=="mouth")stopMouthLoop();
  activeView=view;
  document.querySelectorAll(".view").forEach(s=>s.classList.toggle("active",s.id==="view-"+view));
  document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  if(view==="library")showLibrary();
  if(view==="eye")renderEyeLab();
  if(view==="mouth")renderMouthLab();
}
function renderElementThumbnail(element){
  const svg=renderFaceElement(faceDefinition,element);
  svg.setAttribute("viewBox",({eyes:"-0.66 0.48 1.32 0.56",nose:"-0.34 0.66 0.68 0.72",mouth:"-0.52 0.91 1.04 0.66"})[element]);
  return svg;
}
function render(){
  const metrics=deriveFace(faceDefinition.face);
  $("face-preview").replaceChildren(renderFace(faceDefinition,{guide:$("guide-toggle").checked}));
  for(const el of ["eyes","nose","mouth"])$("element-"+el).replaceChildren(renderElementThumbnail(el));
  setText("eye-summary",faceDefinition.face.eyes.style.toUpperCase()+" / "+faceDefinition.face.eyes.lid.toUpperCase()+" LID");
  setText("nose-summary",faceDefinition.face.nose.style.toUpperCase()+" / "+Number(faceDefinition.face.nose.scale).toFixed(2)+" SCALE");
  setText("mouth-summary",faceDefinition.face.mouth.phoneme+" / "+metrics.mouth.mode.toUpperCase());
  const pass=metrics.validation.eyesSymmetric&&metrics.validation.featuresInsideGuide&&metrics.validation.mouthInsideGuide;
  const status=$("eye-validation");status.textContent=pass?"PASS":"CHECK";status.classList.toggle("pass",pass);
  if(activeView==="eye")renderEyeLab();
  if(activeView==="mouth")renderMouthLab();
  persist();
}
function renderEyeLab(){
  const eye=faceDefinition.face.eyes;
  const preview=$("eye-lab-preview");
  if(preview)preview.replaceChildren(renderStandaloneEye(faceDefinition));
  const values={"eye-open":eye.opening,"eye-gaze-x":eye.gazeX,"eye-gaze-y":eye.gazeY,"eye-pupil-size":eye.pupilSize,"eye-curve":eye.curve,"eye-tilt":eye.tilt};
  for(const [id,value] of Object.entries(values)){
    const input=$(id);if(input)input.value=value;
    const output=$(id+"-out");if(output)output.textContent=String(value)+(id.includes("open")||id.includes("size")?"%":"");
  }
  setText("eye-state-label",(EYE_PRESETS.find(p=>p.id===eye.expression)?.label)||"CUSTOM");
  setText("eye-loop-state",playing?"PLAYING PRESETS":"MANUAL");
  for(const palette of EYE_PALETTES){
    const button=document.querySelector('[data-iris-color="'+palette.color+'"]');
    if(button)button.classList.toggle("selected",eye.irisColor===palette.color);
  }
  const host=$("eye-presets");if(!host)return;
  host.replaceChildren();
  for(const preset of EYE_PRESETS){
    const button=document.createElement("button");button.type="button";
    button.className="eye-preset"+(eye.expression===preset.id?" selected":"");
    button.dataset.eyePreset=preset.id;
    const thumb=document.createElement("span");thumb.className="preset-art";
    const temp=clone(faceDefinition);
    Object.assign(temp.face.eyes,{opening:preset.opening,gazeX:preset.x,gazeY:preset.y,pupilSize:preset.pupil,tilt:preset.tilt,curve:preset.curve,expression:preset.id});
    thumb.append(renderStandaloneEye(temp));
    const label=document.createElement("b");label.textContent=preset.label||preset.name;
    button.append(thumb,label);button.onclick=()=>setEyeExpression(preset);host.append(button);
  }
}

function stopMouthLoop(){
  playing=false;
  if(playTimer){clearInterval(playTimer);playTimer=null;}
  if(transitionFrame){cancelAnimationFrame(transitionFrame);transitionFrame=0;}
  const button=$("mouth-play");if(button)button.textContent="▶ PLAY LOOP";
}
function activeMouthPoses(){
  const mouth=faceDefinition.face.mouth;
  return mouth.bank==="expressions"
    ? MOUTH_EXPRESSIONS.map(p=>({id:p.id,label:p.label,phoneme:"AI",shape:makeMouthShape(p,mouth.editor)}))
    : Object.entries(MOUTH_SHAPES).map(([key,shape])=>({id:key,label:shape.label,phoneme:key,shape:null}));
}
function setMouthPose(pose,animate=true){
  if(transitionFrame){cancelAnimationFrame(transitionFrame);transitionFrame=0;}
  const mouth=faceDefinition.face.mouth;
  const from=Array.isArray(mouth.customShape)?mouth.customShape.slice():null;
  let target=null;
  if(mouth.bank==="expressions"){
    const source=MOUTH_EXPRESSIONS.find(p=>p.id===pose.id);
    if(!source)return;
    target=makeMouthShape(source,mouth.editor);
    mouth.phoneme="AI";mouth.expression=pose.id;
  }else{
    mouth.phoneme=pose.phoneme;mouth.expression="neutral";mouth.customShape=null;
  }
  if(!target){render();return;}
  if(!animate||!from||matchMedia("(prefers-reduced-motion: reduce)").matches){
    mouth.customShape=target;render();return;
  }
  const started=performance.now(),duration=235;
  function frame(now){
    const t=Math.min(1,(now-started)/duration),ease=1-Math.pow(1-t,3);
    mouth.customShape=target.map((value,i)=>from[i]+(value-from[i])*ease);
    if(t<1){
      renderMouthLab();
      transitionFrame=requestAnimationFrame(frame);
    }else{
      transitionFrame=0;
      mouth.customShape=target;
      render();
    }
  }
  transitionFrame=requestAnimationFrame(frame);
}
function toggleMouthLoop(){
  if(playing){stopMouthLoop();return;}
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){
    $("status").textContent="LOOP DISABLED BY REDUCED MOTION";
    return;
  }
  playing=true;
  $("mouth-play").textContent="Ⅱ PAUSE LOOP";
  let index=0;
  const poses=activeMouthPoses();
  playTimer=setInterval(()=>{
    const current=activeMouthPoses();
    if(!current.length)return;
    index=(index+1)%current.length;
    setMouthPose(current[index],true);
  },730);
}

function renderMouthLab(){
  const mouth=faceDefinition.face.mouth,controls=mouth.editor||MOUTH_DEFAULT_CONTROLS;
  const preview=$("mouth-lab-preview");
  if(preview)preview.replaceChildren(renderStandaloneMouth(faceDefinition));
  const keys={width:"mouth-geom-width",opening:"mouth-geom-opening",cornerRadius:"mouth-corner",curve:"mouth-curve"};
  for(const [key,id] of Object.entries(keys)){
    const input=$(id);if(input)input.value=controls[key];
    const out=$(id+"-out");if(out)out.textContent=String(controls[key])+(key==="cornerRadius"?" px":key==="curve"?"%":"%");
  }
  const selected=mouth.bank==="expressions"?MOUTH_EXPRESSIONS.find(p=>p.id===mouth.expression):null;
  const play=$("mouth-play");if(play)play.textContent=playing?"Ⅱ PAUSE LOOP":"▶ PLAY LOOP";
  const host=$("mouth-pose-bank");if(host){
    host.replaceChildren();
    const poses=mouth.bank==="expressions"?MOUTH_EXPRESSIONS:Object.entries(MOUTH_SHAPES).map(([id,p])=>({id:id.toLowerCase(),key:id,label:p.label,detail:p.mode}));
    for(const pose of poses){
      const btn=document.createElement("button");btn.type="button";
      btn.className="pose-tile"+((mouth.bank==="expressions"?mouth.expression===pose.id:mouth.phoneme===pose.key)?" selected":"");
      const art=document.createElement("span");art.className="pose-art";
      const temp=clone(faceDefinition);
      if(mouth.bank==="expressions"){
        temp.face.mouth.customShape=makeMouthShape(pose,controls);
        temp.face.mouth.phoneme="AI";
      }else{temp.face.mouth.phoneme=pose.key;temp.face.mouth.customShape=null;}
      art.append(renderStandaloneMouth(temp));
      const label=document.createElement("b");label.textContent=pose.label;
      const detail=document.createElement("small");detail.textContent=pose.detail||"PHONEME";
      btn.append(art,label,detail);
      btn.onclick=()=>{
        stopMouthLoop();
        setMouthPose(mouth.bank==="expressions"
          ? pose
          : {id:pose.id,phoneme:pose.key},true);
      };
      host.append(btn);
    }
  }
  document.querySelectorAll("[data-mouth-bank]").forEach(button=>button.classList.toggle("active",button.dataset.mouthBank===mouth.bank));
  setText("mouth-current-label",mouth.bank==="expressions"?(selected?.label||mouth.expression): (MOUTH_SHAPES[mouth.phoneme]?.label||mouth.phoneme));
}
function setEyeExpression(preset){
  const eye=faceDefinition.face.eyes;
  eye.expression=preset.id;eye.opening=preset.opening;eye.gazeX=preset.x;eye.gazeY=preset.y;
  eye.pupilSize=preset.pupil;eye.tilt=preset.tilt;eye.curve=preset.curve;
  render();
}
function stopBlink(){
  if(blinkTimer){clearInterval(blinkTimer);blinkTimer=null;}
  if(blinkFrame)cancelAnimationFrame(blinkFrame);
  blinkAmount=0;
  const preview=$("eye-lab-preview");if(preview)preview.style.transform="";
}
function blink(){
  stopBlink();
  const preview=$("eye-lab-preview");if(!preview)return;
  const start=performance.now(),duration=260;
  function frame(now){
    const t=Math.min(1,(now-start)/duration),phase=t<.42?t/.42:(1-t)/.58;
    blinkAmount=Math.max(0,phase);
    preview.style.transform="scaleY("+Math.max(.025,1-blinkAmount*.975)+")";
    if(t<1)blinkFrame=requestAnimationFrame(frame);
    else{preview.style.transform="";blinkAmount=0;blinkFrame=0;}
  }
  blinkFrame=requestAnimationFrame(frame);
}

function bindEyeLab(){
  const controls={
    "eye-open":["opening",Number],"eye-gaze-x":["gazeX",Number],"eye-gaze-y":["gazeY",Number],
    "eye-pupil-size":["pupilSize",Number],"eye-curve":["curve",Number],"eye-tilt":["tilt",Number]
  };
  for(const [id,[key,convert]] of Object.entries(controls)){
    const input=$(id);if(!input)continue;
    input.value=faceDefinition.face.eyes[key];
    input.oninput=()=>{faceDefinition.face.eyes[key]=convert(input.value);render();};
  }
  document.querySelectorAll("[data-iris-color]").forEach(button=>button.onclick=()=>{
    faceDefinition.face.eyes.irisColor=button.dataset.irisColor;render();
  });
  document.querySelectorAll("[data-eye-preset]").forEach(button=>button.onclick=()=>{
    const preset=EYE_PRESETS.find(p=>p.id===button.dataset.eyePreset);if(preset)setEyeExpression(preset);
  });
  $("eye-blink").onclick=blink;
  $("eye-auto-blink").onchange=()=>{
    if(blinkTimer){clearInterval(blinkTimer);blinkTimer=null;}
    if($("eye-auto-blink").checked&&!matchMedia("(prefers-reduced-motion: reduce)").matches)blinkTimer=setInterval(blink,4200);
  };
  $("eye-reset").onclick=()=>{
    const defaults=clone(DEFAULT.face.eyes);
    for(const key of Object.keys(defaults))faceDefinition.face.eyes[key]=defaults[key];
    stopBlink();render();
  };
  $("eye-track").onchange=()=>{pointerPoint=null;};
  $("eye-lab-preview").addEventListener("pointermove",event=>{
    if(!$("eye-track").checked||event.pointerType==="touch")return;
    const rect=event.currentTarget.getBoundingClientRect();
    faceDefinition.face.eyes.gazeX=((event.clientX-rect.left)/rect.width-.5)*100;
    faceDefinition.face.eyes.gazeY=((event.clientY-rect.top)/rect.height-.5)*100;
    render();
  });
  $("eye-export").onclick=()=>eyeSvgExport(faceDefinition);
}
function bindMouthLab(){
  const fields={ "mouth-geom-width":"width","mouth-geom-opening":"opening","mouth-corner":"cornerRadius","mouth-curve":"curve" };
  for(const [id,key] of Object.entries(fields)){
    const input=$(id);if(!input)continue;
    input.value=faceDefinition.face.mouth.editor[key];
    input.oninput=()=>{
      faceDefinition.face.mouth.editor[key]=Number(input.value);
      if(faceDefinition.face.mouth.customShape){
        const state=MOUTH_EXPRESSIONS.find(p=>p.id===faceDefinition.face.mouth.expression);
        if(state)faceDefinition.face.mouth.customShape=makeMouthShape(state,faceDefinition.face.mouth.editor);
      }
      render();
    };
  }
  document.querySelectorAll("[data-mouth-bank]").forEach(button=>button.onclick=()=>{
    stopMouthLoop();
    faceDefinition.face.mouth.bank=button.dataset.mouthBank;
    if(faceDefinition.face.mouth.bank==="phonemes")faceDefinition.face.mouth.customShape=null;
    else{
      const state=MOUTH_EXPRESSIONS.find(p=>p.id===faceDefinition.face.mouth.expression)||MOUTH_EXPRESSIONS[0];
      faceDefinition.face.mouth.expression=state.id;
      faceDefinition.face.mouth.customShape=makeMouthShape(state,faceDefinition.face.mouth.editor);
      faceDefinition.face.mouth.phoneme="AI";
    }
    render();
  });
  $("mouth-reset").onclick=()=>{
    stopMouthLoop();
    faceDefinition.face.mouth.editor={...MOUTH_DEFAULT_CONTROLS};
    faceDefinition.face.mouth.customShape=null;
    faceDefinition.face.mouth.phoneme="REST";
    faceDefinition.face.mouth.expression="neutral";render();
  };
  $("mouth-export").onclick=()=>mouthSvgExport(faceDefinition);
  $("mouth-play").onclick=toggleMouthLoop;
}

function importFile(event){
  const file=event.target.files?.[0];if(!file)return;
  const reader=new FileReader();
  reader.onload=()=>{
    try{faceDefinition=normalize(JSON.parse(reader.result));syncControls();render();activate("construct");}
    catch(error){alert("Face import failed: "+error.message);}
    event.target.value="";
  };
  reader.readAsText(file);
}

function bind(){
  const bindings={
    name:["name",String],"eye-style":["face.eyes.style",String],"eye-lid":["face.eyes.lid",String],"eye-iris":["face.eyes.iris",String],
    "eye-width":["face.eyes.width",Number],"eye-height":["face.eyes.height",Number],"eye-spacing":["face.eyes.spacing",Number],
    "iris-scale":["face.eyes.irisScale",Number],gaze:["face.eyes.gaze",Number],
    "nose-style":["face.nose.style",String],"nose-scale":["face.nose.scale",Number],"nose-offset":["face.nose.offsetX",Number],
    "mouth-phoneme":["face.mouth.phoneme",String],"mouth-width":["face.mouth.width",Number],"mouth-opening":["face.mouth.opening",Number],"mouth-offset":["face.mouth.offsetY",Number]
  };
  for(const [id,[path,convert]] of Object.entries(bindings)){
    const input=$(id);if(!input)continue;
    input.addEventListener(input.type==="range"||id==="name"?"input":"change",event=>{setPath(path,convert(event.target.value));render();});
  }
  $("reset").onclick=()=>{stopMouthLoop();faceDefinition=freshFace();syncControls();render();stopBlink();};
  $("guide-toggle").onchange=render;
  $("grid-toggle").onchange=()=>$("stage").classList.toggle("no-grid",!$("grid-toggle").checked);
  $("clear-guide").onclick=()=>{$("guide-toggle").checked=!$("guide-toggle").checked;render();};
  $("center-face").onclick=()=>{faceDefinition.face.nose.offsetX=0;faceDefinition.face.mouth.offsetY=0;faceDefinition.face.eyes.gaze=0;syncControls();render();};
  document.querySelectorAll("[data-open-lab]").forEach(button=>button.onclick=()=>activate(button.dataset.openLab));
  $("export-single-eye").onclick=()=>eyeSvgExport(faceDefinition);
  $("package").onclick=()=>packageExport(faceDefinition);
  $("svg").onclick=()=>svgExport(faceDefinition);
  $("png").onclick=()=>pngExport(faceDefinition);
  $("json").onclick=()=>jsonExport(faceDefinition);
  document.querySelectorAll("[data-export-element]").forEach(button=>button.onclick=()=>elementSvgExport(faceDefinition,button.dataset.exportElement));
  $("save").onclick=saveLibrary;
  $("import").onclick=()=>$("file").click();
  $("file").onchange=importFile;
  $("new").onclick=()=>{faceDefinition=freshFace();syncControls();render();activate("construct");};
  document.querySelectorAll("[data-view]").forEach(button=>button.onclick=()=>activate(button.dataset.view));
}
function init(){
  try{const saved=JSON.parse(localStorage.getItem(sessionKey));if(saved)faceDefinition=normalize(saved);}catch{}
  syncControls();bind();bindEyeLab();bindMouthLab();
  $("stage").classList.toggle("no-grid",!$("grid-toggle").checked);
  render();showLibrary();
}
init();