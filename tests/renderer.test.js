import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT, normalize } from "../src/geometry.js";
import { renderFace, renderFaceElement, renderStandaloneEye, renderStandaloneMouth } from "../src/renderer.js";

class FakeSvgElement{
  constructor(tag){this.tag=tag;this.attrs={};this.children=[];}
  setAttribute(k,v){this.attrs[k]=String(v);}
  appendChild(child){this.children.push(child);return child;}
}
globalThis.document={createElementNS(_namespace,tag){return new FakeSvgElement(tag);}};
const all=node=>[node,...(node.children||[]).flatMap(all)];

test("assembled face contains guide plus eyes, nose and mouth",()=>{
  const svg=renderFace(DEFAULT,{guide:true}),ids=all(svg).map(n=>n.attrs?.id);
  assert.equal(svg.attrs["data-face-preview"],"true");
  for(const id of ["head-placement-guide","eyes","nose","mouth"])assert.ok(ids.includes(id));
});

test("feature SVGs remain isolated and share one normalized face viewBox",()=>{
  const assembled=renderFace(DEFAULT,{guide:true});
  for(const element of ["eyes","nose","mouth"]){
    const svg=renderFaceElement(DEFAULT,element),nodes=all(svg);
    assert.equal(svg.attrs.viewBox,assembled.attrs.viewBox);
    assert.ok(!nodes.some(n=>n.attrs?.id==="head-placement-guide"));
    const groups=nodes.filter(n=>n.attrs?.["data-element"]).map(n=>n.attrs["data-element"]);
    assert.deepEqual(groups,element==="eyes"?["eyes","eye-left","eye-right"]:[element]);
  }
});

test("standalone eye and mouth editors render visible content within their viewBoxes",()=>{
  const eye=renderStandaloneEye(DEFAULT),mouth=renderStandaloneMouth(DEFAULT);
  assert.equal(eye.attrs["data-eye-preview"],"true");
  assert.equal(mouth.attrs["data-mouth-preview"],"true");
  const eyeView=eye.attrs.viewBox.split(" ").map(Number);
  const mouthView=mouth.attrs.viewBox.split(" ").map(Number);
  const contains=(vb,x,y)=>x>=vb[0]&&x<=vb[0]+vb[2]&&y>=vb[1]&&y<=vb[1]+vb[3];
  assert.ok(contains(eyeView,.275,.76),"eye center must be inside standalone viewport");
  assert.ok(contains(mouthView,0,1.24),"mouth center must be inside standalone viewport");
  assert.ok(all(eye).some(n=>n.attrs?.id==="eye-right"));
  assert.ok(all(mouth).some(n=>n.attrs?.id==="mouth-shape"));
});

test("standalone eye responds to closed and open states",()=>{
  const closed=normalize({face:{eyes:{opening:0}}});
  const open=normalize({face:{eyes:{opening:100}}});
  const closedSvg=renderStandaloneEye(closed),openSvg=renderStandaloneEye(open);
  assert.ok(all(closedSvg).some(n=>n.tag==="path"));
  assert.ok(all(openSvg).some(n=>n.attrs?.["data-layer"]==="iris"));
});

test("custom mouth shape renders and remains part of mouth layer only",()=>{
  const custom=normalize({face:{mouth:{phoneme:"AI",customShape:[.28,.18,.6,.02,.01,.02,1,0]}}});
  const svg=renderFaceElement(custom,"mouth");
  const nodes=all(svg);
  assert.ok(nodes.some(n=>n.attrs?.id==="mouth-shape"));
  assert.ok(!nodes.some(n=>n.attrs?.id==="head-placement-guide"));
});

test("unknown feature export requests fail explicitly",()=>{
  assert.throws(()=>renderFaceElement(DEFAULT,"hair"),/Unknown face element/);
});
