import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT, SPEC, EYE_STYLES, EYE_PRESETS, EYE_PALETTES,
  NOSE_STYLES, MOUTH_SHAPES, MOUTH_EXPRESSIONS,
  MOUTH_DEFAULT_CONTROLS, deriveFace, normalize, makeMouthShape
} from "../src/geometry.js";

const close=(actual,expected,tolerance=1e-9)=>assert.ok(Math.abs(actual-expected)<=tolerance,`expected ${actual} to be within ${tolerance} of ${expected}`);

test("schema 2.1 keeps exactly three canonical feature groups",()=>{
  assert.equal(DEFAULT.schemaVersion,"2.1.0");
  assert.equal(SPEC.version,"0.6.0");
  assert.deepEqual(Object.keys(DEFAULT.face).sort(),["eyes","mouth","nose"]);
  assert.equal(SPEC.head.width,1.1);
  assert.equal(SPEC.head.height,1.5);
});

test("paired eye geometry stays symmetric and inside the head guide",()=>{
  const face=deriveFace(DEFAULT.face);
  assert.equal(face.validation.eyesSymmetric,true);
  assert.equal(face.validation.featuresInsideGuide,true);
  close(face.eyes.centers[0].x,-face.eyes.centers[1].x);
  close(face.eyes.centers[0].y,face.eyes.centers[1].y);
  const max=normalize({face:{eyes:{width:1.2,spacing:1.2,height:1.3,irisScale:1.3}}});
  const expanded=deriveFace(max.face);
  assert.equal(expanded.validation.eyesSymmetric,true);
  assert.equal(expanded.validation.featuresInsideGuide,true);
});

test("eye lab contains ten states and five iris palettes",()=>{
  assert.equal(EYE_PRESETS.length,10);
  assert.equal(EYE_PALETTES.length,5);
  assert.equal(new Set(EYE_PRESETS.map(p=>p.id)).size,10);
  assert.ok(EYE_PRESETS.some(p=>p.id==="closed"&&p.opening===0));
  assert.ok(EYE_PRESETS.some(p=>p.id==="surprised"&&p.opening===100));
  assert.equal(EYE_PALETTES[0].name,"Graphite");
});

test("all eye, eyelid and nose constructions remain defined",()=>{
  assert.deepEqual(Object.keys(EYE_STYLES),["standard","narrow","round","angular"]);
  assert.deepEqual(Object.keys(NOSE_STYLES),["line","angular","soft","point"]);
  for(const style of Object.keys(EYE_STYLES)){
    const eye=deriveFace({...DEFAULT.face,eyes:{...DEFAULT.face.eyes,style}});
    assert.equal(eye.eyes.style,style);
  }
  for(const style of Object.keys(NOSE_STYLES)){
    const nose=deriveFace({...DEFAULT.face,nose:{...DEFAULT.face.nose,style}});
    assert.equal(nose.nose.style,style);
  }
});

test("mouth library contains nine phoneme groups and ten expressions",()=>{
  assert.equal(Object.keys(MOUTH_SHAPES).length,10);
  assert.equal(MOUTH_EXPRESSIONS.length,10);
  for(const [phoneme,shape] of Object.entries(MOUTH_SHAPES)){
    const mouth=deriveFace({...DEFAULT.face,mouth:{...DEFAULT.face.mouth,phoneme}});
    assert.equal(mouth.mouth.phoneme,phoneme);
    assert.equal(mouth.mouth.mode,shape.mode);
    assert.ok(mouth.mouth.width>0);
    assert.ok(mouth.mouth.height>=0);
  }
});

test("mouth expression shapes map prototype dimensions into shared face units",()=>{
  for(const expression of MOUTH_EXPRESSIONS){
    const shape=makeMouthShape(expression,MOUTH_DEFAULT_CONTROLS);
    assert.equal(shape.length,8);
    assert.ok(shape[0]>0&&shape[0]<=SPEC.face.mouth.width);
    assert.ok(shape[1]>=0&&shape[1]<=SPEC.face.mouth.maxHeight);
    assert.ok(shape[3]>=0&&shape[3]<=SPEC.face.mouth.maxHeight/2);
  }
});

test("custom mouth geometry participates in placement validation",()=>{
  const expression=MOUTH_EXPRESSIONS.find(p=>p.id==="laugh");
  const customShape=makeMouthShape(expression,{...MOUTH_DEFAULT_CONTROLS,opening:100,width:145});
  const face=normalize({face:{mouth:{phoneme:"AI",customShape}}});
  const metrics=deriveFace(face.face);
  assert.equal(metrics.mouth.height,customShape[1]);
  assert.equal(metrics.validation.mouthInsideGuide,true);
});

test("maximum standard phoneme openings remain within the head guide",()=>{
  for(const phoneme of ["AI","O","L"]){
    const face=normalize({face:{mouth:{phoneme,opening:1.15,offsetY:.06}}});
    assert.equal(deriveFace(face.face).validation.mouthInsideGuide,true,phoneme);
  }
});

test("editing one feature leaves other feature geometry independent",()=>{
  const base=deriveFace(DEFAULT.face);
  const changed=normalize({face:{
    eyes:{width:1.15,spacing:1.1},
    nose:{style:"angular",scale:1.2,offsetX:.03},
    mouth:{phoneme:"O",width:1.1,opening:1.1,offsetY:-.02}
  }});
  const result=deriveFace(changed.face);
  close(result.eyes.width,base.eyes.width*1.15);
  close(result.nose.length,base.nose.length*1.2);
  assert.equal(result.nose.style,"angular");
  assert.equal(result.mouth.phoneme,"O");
  assert.equal(result.eyes.style,base.eyes.style);
});

test("legacy face definitions import into schema 2.1 without body fields",()=>{
  const legacy=normalize({
    schemaVersion:"1.1.0",id:"legacy-character",name:"Legacy",
    morphology:{headScale:1.05},
    face:{eyeStyle:"standard",eyelid:"heavy",iris:"outline",mouth:"O"},
    appearance:{hairEnabled:true,clothesEnabled:true}
  });
  assert.equal(legacy.schemaVersion,"2.1.0");
  assert.equal(legacy.id,"legacy-character");
  assert.equal(legacy.face.eyes.style,"standard");
  assert.equal(legacy.face.eyes.lid,"heavy");
  assert.equal(legacy.face.eyes.iris,"outline");
  assert.equal(legacy.face.mouth.phoneme,"O");
  assert.deepEqual(Object.keys(legacy.face).sort(),["eyes","mouth","nose"]);
  assert.equal("morphology" in legacy,false);
  assert.equal("appearance" in legacy,false);
});
