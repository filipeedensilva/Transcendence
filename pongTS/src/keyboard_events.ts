/*******************************
 Keyboard events handler
********************************/
export const map: { [key: string]: boolean } = {};

window.addEventListener("keydown", (evt) => {
  map[evt.key] = true;
  console.log(evt.key, " was pressed"); 
});

window.addEventListener("keyup", (evt) => {
  map[evt.key] = false;
  console.log(evt.key, " was released");
});