const buildVersionHtml = `
<div id="build-version-container">
	<div id="client-container">
		<span id="client-text" class="text debug-only"> Client </span>
		<span id="build-version-text" class="text"> v0.17.04.001 </span>
		<span id="build-branch-text" class="text debug-only"> (Development) </span>
	</div>
	<div id="server-container" class="debug-only">
		<span id="server-text" class="text"> Server </span>
		<span id="server-date-published" class="text debug-only disabled"> 2025-09-25 </span>
		<span id="backend-branch-text" class="text"> (Development) </span>
	</div>
</div>
`

const buildVersionStyle = `
#ui-build-version {
  display: flex;
  position: absolute;
  bottom: 2px;
  left: 5px;
  justify-content: flex-start;
  z-index: 10000;

  .text {
    color: #F7F0E7;
    font-size: 14px;
    font-family: var(--default-font-family);
    letter-spacing: 2px;
    text-align: center;
  }
  
  #client-text, #server-text {
    font-weight: 700;
  }

  .debug-only.disabled {
	display: none;
  }
}
`

const buildVersionUi = {
	main: undefined,
	client: undefined,
	server: undefined,
	clientText: undefined,
	buildVersionText: undefined,
	buildBranchText: undefined,
	serverText: undefined,
	serverDate: undefined,
	backendBranchText: undefined,
}

let multiplayerState;
let buildVersion = '';
let buildBranch = '';
let serverDate = '';
let backendBranch = '';

this.init = function(_game) {
	multiplayerState = _game.multiplayerState;
	buildVersion = this.attributes.buildVersion;
	buildBranch = this.attributes.buildBranch;
	//serverDate = this.attributes.serverDate;
}
this.onStart = function() {
	drawUI();
}
this.onStop = function() {
	detachUI();
}

function drawUI() {
	const element = document.createElement('div');
	element.id = "ui-build-version";
	element.classList.add("hud");
	element.classList.add("modal");
	element.innerHTML = buildVersionHtml;

	buildVersionUi.main = element.querySelector("#build-version-container");
	buildVersionUi.client = buildVersionUi.main.querySelector("#client-container");
	buildVersionUi.buildVersionText = buildVersionUi.client.querySelector("#build-version-text");
	buildVersionUi.buildVersionText.textContent = buildVersion;

	if ( !globalThis.enabledDebugMode ) {
		const debugOnly = buildVersionUi.main.querySelectorAll('.debug-only');
		for(let i = 0; i < debugOnly.length; i++) {
			debugOnly[i].classList.add('disabled');
		}
	} else {
		backendBranch = globalThis.backendBranchName;

		buildVersionUi.clientText = buildVersionUi.client.querySelector("#client-text");

		buildVersionUi.buildBranchText = buildVersionUi.client.querySelector("#build-branch-text");
		buildVersionUi.buildBranchText.textContent = `(${buildBranch})`;

		buildVersionUi.server = buildVersionUi.main.querySelector("#server-container");
		buildVersionUi.serverText = buildVersionUi.server.querySelector("#server-text");

		// buildVersionUi.serverDate = buildVersionUi.server.querySelector("#server-date-published");
		// buildVersionUi.serverDate.textContent = serverDate;

		buildVersionUi.backendBranchText = buildVersionUi.server.querySelector("#backend-branch-text");
		buildVersionUi.backendBranchText.textContent = `(${backendBranch})`;
	}

	globalThis.registerHudElement('ui-build-version', element, { left: 5, bottom: 2, anchor: "left bottom" } );

	const style = document.createElement("style");
	style.id = "build-version-style";
	style.textContent = buildVersionStyle;
	document.head.appendChild(style);
}

function detachUI() {
    const styleTag = document.querySelector('#build-version-style');
    if (styleTag)
      styleTag.remove();
}