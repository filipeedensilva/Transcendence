import { socket } from './init'


/*******************************
 Keyboard events handler
********************************/
export const map: { [key: string]: boolean } = {};

export function attachKeyboard() {
	window.addEventListener("keyup", sendKeyUp);
	window.addEventListener("keydown", sendKeyDown);

	return () => {
		window.removeEventListener("keyup", sendKeyUp);
		window.removeEventListener("keydown", sendKeyDown);
	}
}

function sendKeyDown(event: KeyboardEvent){
	socket.send(JSON.stringify({"down": event.key}));
}

function sendKeyUp(event: KeyboardEvent){
	socket.send(JSON.stringify({"up": event.key}));
}
