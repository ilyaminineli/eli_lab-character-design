import {DEFAULT,PRESETS,clone,normalize,deriveRig} from "./geometry.js";
import {renderCharacter} from "./renderer.js";
import {jsonExport,svgExport,pngExport,packageExport} from "./export.js";
let character=clone(),showPivots=false;const $=id=>document.getElementById(id),libraryKey="eliLab.characterDesign.library.v1",sessionKey="eliLab.characterDesign.current.v1";
function freshCharacter(){const next=clone(DEFAULT);next.id="eli-character-"+Date.now().toString(36);next.createdAt=new Date().toISOString();next.updatedAt=next.createdAt;return next;}
function persist(){character.updatedAt=new Date().toISOString();localStorage.setItem(sessionKey,JSON.stringify(character));$("status").textContent="SAVED LOCALLY";}
function render(){
 const rig=deriveRig(character.morphology);
 ["front","side","back"].forEach(view=>{const host=$("preview-"+view);host.replaceChildren(renderCharacter(character,view,showPivots));});
 $("headOut").textContent=Number(character.morphology.headScale).toFixed(2);
 $("shoulderOut").textContent=Number(character.morphology.shoulderWidth).toFixed(2);
 $("torsoOut").textContent=Number(character.morphology.torsoLength).toFixed(2);
 $("legsOut").textContent=Number(character.morphology.legLength).toFixed(2);
 document.querySelectorAll("[data-preset]").forEach(b=>b.classList.toggle("selected",b.dataset.preset===character.bodyPreset));
 const labels={head:"Head",neck:"Neck",torso:"Torso",pelvis:"Pelvis",thigh:"Thighs",lowerLeg:"Lower legs",footHeight:"Feet"};
 const host=$("segment-readout");host.replaceChildren();
 Object.entries(rig.verticalSegments).forEach(([key,segment])=>{const row=document.createElement("div");row.className="segment-row";const label=document.createElement("span");label.textContent=labels[key];const track=document.createElement("span");track.className="segment-track";const fill=document.createElement("i");fill.style.width=(segment.length/10*100)+"%";track.append(fill);const value=document.createElement("strong");value.textContent=segment.length.toFixed(2);row.append(label,track,value);host.append(row);});
 $("geometry-status").textContent=rig.validation.closed&&rig.validation.leftRightSymmetric?rig.validation.sum.toFixed(2)+" / PASS":"ERROR";
 persist();
}
const bindings={name:["name",String],head:["morphology.headScale",Number],shoulder:["morphology.shoulderWidth",Number],torso:["morphology.torsoLength",Number],legs:["morphology.legLength",Number],eyes:["face.eyeStyle",String],lid:["face.eyelid",String],iris:["face.iris",String],mouth:["face.mouth",String],hair:["appearance.hairStyle",String],clothes:["appearance.clothingStyle",String],accent:["appearance.accent",String]};
function setPath(path,value){const keys=path.split(".");let target=character;for(const key of keys.slice(0,-1))target=target[key];target[keys.at(-1)]=value;}
function readLibrary(){try{return JSON.parse(localStorage.getItem(libraryKey)||"[]");}catch{return [];}}
function saveLibrary(){const list=readLibrary(),index=list.findIndex(x=>x.id===character.id);if(index<0)list.unshift(clone(character));else list[index]=clone(character);localStorage.setItem(libraryKey,JSON.stringify(list));$("status").textContent="SAVED TO LIBRARY";showLibrary();}
function showLibrary(){const host=$("library");host.replaceChildren();const list=readLibrary();if(!list.length){const empty=document.createElement("div");empty.className="empty";empty.textContent="NO SAVED CHARACTERS YET / USE “SAVE TO LOCAL LIBRARY” IN THE CONSTRUCTOR.";host.append(empty);return;}list.forEach(item=>{const card=document.createElement("article");card.className="card";const thumb=document.createElement("div");thumb.className="thumb";thumb.append(renderCharacter(item));const title=document.createElement("h3");title.textContent=item.name;const date=document.createElement("p");date.textContent="UPDATED "+new Date(item.updatedAt).toLocaleDateString();const open=document.createElement("button");open.textContent="OPEN";open.onclick=()=>{character=normalize(item);syncControls();render();activate("construct");};const del=document.createElement("button");del.textContent="DELETE";del.onclick=()=>{localStorage.setItem(libraryKey,JSON.stringify(readLibrary().filter(x=>x.id!==item.id)));showLibrary();};card.append(thumb,title,date,open,del);host.append(card);});}
function syncControls(){for(const [id,[path]] of Object.entries(bindings)){const v=path.split(".").reduce((o,k)=>o[k],character);$(id).value=v;}$("hairOn").checked=character.appearance.hairEnabled;$("clothesOn").checked=character.appearance.clothesEnabled;}
function activate(view){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));$("view-"+view).classList.add("active");document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view));if(view==="library")showLibrary();}
function bind(){
 for(const [id,[path,convert]] of Object.entries(bindings))$(id).addEventListener(id==="name"?"input":"change",e=>{if(path.startsWith("morphology."))character.bodyPreset="custom";setPath(path,convert(e.target.value));render();});
 $("hairOn").addEventListener("change",e=>{character.appearance.hairEnabled=e.target.checked;render();});$("clothesOn").addEventListener("change",e=>{character.appearance.clothesEnabled=e.target.checked;render();});
 document.querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",()=>{character.bodyPreset=b.dataset.preset;character.morphology={...PRESETS[b.dataset.preset]};syncControls();render();}));
 $("reset").onclick=()=>{character=freshCharacter();syncControls();render();};$("grid").onclick=()=>{$("stage").classList.toggle("no-grid");$("grid").classList.toggle("active");};$("rig-toggle").onclick=()=>{showPivots=!showPivots;$("stage").classList.toggle("show-pivots",showPivots);$("rig-toggle").classList.toggle("active",showPivots);render();};
 const getViews=()=>Object.fromEntries(["front","side","back"].map(view=>[view,$("preview-"+view).querySelector("svg")]));$("json").onclick=()=>jsonExport(character);$("svg").onclick=()=>svgExport(getViews(),character);$("png").onclick=()=>pngExport(getViews(),character);$("package").onclick=()=>packageExport(getViews(),character);
 $("save").onclick=saveLibrary;$("import").onclick=()=>$("file").click();$("file").onchange=importFile;
 $("new").onclick=()=>{character=freshCharacter();syncControls();render();activate("construct");};
 document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>activate(b.dataset.view)));
}
function importFile(e){const file=e.target.files?.[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{try{const parsed=JSON.parse(reader.result);if(!parsed.schemaVersion||!parsed.morphology||!parsed.face||!parsed.appearance)throw Error("Unsupported character schema");character=normalize(parsed);syncControls();render();activate("construct");}catch(error){alert("Import failed: "+error.message);}e.target.value="";};reader.readAsText(file);}
function init(){try{const saved=JSON.parse(localStorage.getItem(sessionKey));if(saved)character=normalize(saved);}catch{}syncControls();bind();render();showLibrary();}
init();
