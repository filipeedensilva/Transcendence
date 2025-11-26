import { sendMessageToServer } from "../socket";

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
	sendMessageToServer(JSON.stringify({"down": event.key}));
}

function sendKeyUp(event: KeyboardEvent){
	sendMessageToServer(JSON.stringify({"up": event.key}))
}
