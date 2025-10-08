/*******************************
 Keyboard events handler
********************************/
export const map: { [key: string]: boolean } = {};

window.addEventListener("keydown", (evt) => {
  map[evt.key] = true;
});

window.addEventListener("keyup", (evt) => {
  map[evt.key] = false;
});