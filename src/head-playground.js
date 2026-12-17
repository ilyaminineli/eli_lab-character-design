export const HEAD_PLAYGROUND_ROLL_PIVOT_Y = (176 - 31) / (248 / 1.5);

import { SPEC } from "./geometry.js";

export const HEAD_PLAYGROUND_NEUTRAL = Object.freeze({
  width: 100,
  height: 100,
  jaw: 50,
  turn: 0,
  tilt: 0,
});

export const HEAD_PLAYGROUND_CONTROLS = Object.freeze([
  { key: "width", label: "Head width", min: 82, max: 118, unit: "%" },
  { key: "height", label: "Head height", min: 84, max: 114, unit: "%" },
  { key: "jaw", label: "Jaw fullness", min: 10, max: 90, unit: "%" },
  { key: "turn", label: "Head turn", min: -55, max: 55, unit: "°" },
  { key: "tilt", label: "Head tilt", min: -15, max: 15, unit: "°" },
]);

export const HEAD_PLAYGROUND_VIEWS = Object.freeze([
  { id: "three-quarter-left", label: "¾ Left", turn: -45 },
  { id: "front", label: "Front", turn: 0 },
  { id: "three-quarter-right", label: "¾ Right", turn: 45 },
]);

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function readHeadPlaygroundGeometry(character) {
  const head = character?.face?.head || {};
  const shape = head.geometry || {};
  const view = character?.face?.view || {};
  const jawWidth = Number(shape.jawWidth ?? 0.75);
  return {
    width: Math.round((Number(head.width ?? SPEC.head.width) / SPEC.head.width) * 100),
    height: Math.round((Number(head.height ?? SPEC.head.height) / SPEC.head.height) * 100),
    jaw: Math.round(10 + ((jawWidth - 0.6) / 0.3) * 80),
    turn: Math.round(Number(view.yaw || 0)),
    tilt: Math.round(Number(view.roll || 0)),
  };
}

export function applyHeadPlaygroundGeometry(character, geometry) {
  const face = character.face;
  const head = face.head;
  const next = {
    width: clamp(Number(geometry.width ?? 100), 82, 118),
    height: clamp(Number(geometry.height ?? 100), 84, 114),
    jaw: clamp(Number(geometry.jaw ?? 50), 10, 90),
    turn: clamp(Number(geometry.turn ?? 0), -180, 180),
    tilt: clamp(Number(geometry.tilt ?? 0), -25, 25),
  };

  head.width = SPEC.head.width * (next.width / 100);
  head.height = SPEC.head.height * (next.height / 100);
  head.geometry = {
    ...head.geometry,
    jawWidth: 0.6 + ((next.jaw - 10) / 80) * 0.3,
  };
  head.jawStyle = "custom";
  face.view = {
    ...face.view,
    yaw: next.turn,
    roll: next.tilt,
  };
  return next;
}
