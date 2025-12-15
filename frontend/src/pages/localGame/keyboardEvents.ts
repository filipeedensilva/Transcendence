/*******************************
 Keyboard events handler
********************************/
export const map: { [key: string]: boolean } = {};

export function attachKeyboard() {
	window.addEventListener("keyup", setKeyUp);
	window.addEventListener("keydown", setKeyDown);

	return () => {
		window.removeEventListener("keyup", setKeyUp);
		window.removeEventListener("keydown", setKeyDown);
	}
}

function setKeyDown(event: KeyboardEvent){
	map[event.key] = true;
}

function setKeyUp(event: KeyboardEvent){
	map[event.key] = false;
}
