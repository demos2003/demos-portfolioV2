// Mutable state shared between the DOM (scroll, pointer, hover) and the WebGL
// scene. It is deliberately not React state: the scene reads it every frame,
// and re-rendering on scroll would cost more than the scene itself.
export const STAGES = [
  "home",
  "about",
  "services",
  "process",
  "projects",
  "skills",
  "writing",
  "contact",
] as const

export const world = {
  /** Float index into STAGES: 2.5 is halfway between services and process. */
  stage: 0,
  /** 0..1 over the whole page. */
  progress: 0,
  /** -1..1, pointer position over the viewport. */
  pointerX: 0,
  pointerY: 0,
  /** 0..1, decays each frame; hovering a service row pushes it up. */
  boost: 0,
  reduced: false,
}
