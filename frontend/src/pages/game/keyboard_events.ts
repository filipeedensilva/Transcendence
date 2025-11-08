/*******************************
 Keyboard events handler
********************************/
export const map: { [key: string]: boolean } = {};

export function attachKeyboard(){
  window.addEventListener("keydown", (evt) => {
    map[evt.key] = true;
  });

  window.addEventListener("keyup", (evt) => {
    map[evt.key] = false;
  });

  return () => {
    window.removeEventListener("keydown", (evt) => {
      map[evt.key] = true;
    });

    window.removeEventListener("keyup", (evt) => {
      map[evt.key] = false;
    });
  }
}
