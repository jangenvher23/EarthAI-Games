const script = this;

let gameManager = null;
let activeVehicle = null;
let wasUsePressed = false;
let eventTokens = [];

script.init = function(game) {
	gameManager = game;
};

script.onEvent = function(msg, data) {
	if (msg === 'character:entered_vehicle') {
		console.warn("[Player Driver] Entered vehicle", data);
		const vehicle = data?.vehicle;
		if (vehicle) {
			activeVehicle = vehicle;
			wasUsePressed = true; // Сбрасываем стейт клавиши, чтобы не выйти сразу
		}
	} else if (msg === 'character:exited_vehicle') {
		console.warn("[Player Driver] Exited vehicle", data);
		activeVehicle = null;
	}
};

script.update = function(deltaTime) {
	if (!activeVehicle || !gameManager) return;

	const inputManager = gameManager.inputManager;
	if (!inputManager) return;

	// Проверяем выход из машины
	const usePressed = inputManager.getAction('use');
	const shouldExit = usePressed && !wasUsePressed;
	wasUsePressed = usePressed;

	if (shouldExit) {
		gameManager.behaviorManager?.sendEventToObjectBehaviors(activeVehicle, 'vehicle-controls:exit');
		return;
	}

	// Считываем ввод
	const throttle = normalizeAxis(inputManager.getMotion?.('forward') ?? 0);
	const steer = normalizeAxis(inputManager.getMotion?.('lateral') ?? 0);
	const brake = inputManager.getAction?.('jump') ? 1 : 0;

	// Отправляем данные ввода в саму машину (ее vehicle-controls и контроллеры физики)
	gameManager.behaviorManager?.sendEventToObjectBehaviors(activeVehicle, 'vehicle:input', {
		throttle,
		steer,
		brake
	});
};

function normalizeAxis(value) {
	if (typeof value !== 'number' || Number.isNaN(value)) return 0;
	if (value > 1) return 1;
	if (value < -1) return -1;
	return value;
}
