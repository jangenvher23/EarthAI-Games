let endpointUrl; // URL for the REST API endpoint
let websocketEntryPoint; // URL for the WebSocket connection
let localEndPointUrl; 

// Flags for ENV to use
// NOTE: Throw an error if multiple are selected
const envToUse = {
	localHost: false, // Flag to determine if local endpoints should be used
	development: false,
	staging: false,
	main: false,
	lts: false,
}

// Called only once when the behavior is instantiated
this.init = function(game) {
	
	try {
		// Retrieve the useLocal attribute to determine which endpoint to use
		envToUse.localHost = this.attributes.useLocal;
		envToUse.development = this.attributes.useDevelopment;
		envToUse.staging = this.attributes.useStaging;
		envToUse.main = this.attributes.useMain;
		envToUse.lts = this.attributes.useLTS;
		generativeImageAiEndpoint = this.attributes.generativeImageAiEndpoint;
		localEndPointUrl = this.attributes.localEndPointUrl;

		const currentEnv = [];
		Object.entries(envToUse).forEach(
			([key, value]) => {
				if ( value ) {
					currentEnv.push(key);
				}
			}
		);

		if ( currentEnv.length > 1 ) {
			throw new Error(`Multiple environment are selected`, { cause: currentEnv });
		} else if ( currentEnv.length < 1 ) {
			throw new Error("No environment is selected", { cause: currentEnv });
		}

		const endpointInfo = determineBackendBranch(currentEnv[0]);

		if (envToUse.localHost) {
			// Construct URLs for public usage
			endpointUrl = `http://${endpointInfo.endpoint}/api/v1`;
			websocketEntryPoint = `ws://${endpointInfo.endpoint}`;
		}  else if (window.location.host.includes("discordsays.com")) {
			// Construct URLs for Discord specified usage
			endpointUrl = `https://${window.location.host}/${this.attributes.discordSuffix}/api/v1`;
			websocketEntryPoint = `wss://${window.location.host}/${this.attributes.discordSuffix}`; // Fixed to use window.location.host
		} else  {
			// Construct URLs for public usage
			endpointUrl = `https://${endpointInfo.endpoint}/api/v1`;
			websocketEntryPoint = `wss://${endpointInfo.endpoint}`;
		}

		// Store the endpoint and websocket point in global scope for access
		globalThis.endpointUrl = endpointUrl; // Expose endpoint URL globally
		globalThis.websocketEntryPoint = websocketEntryPoint; // Expose WebSocket URL globally
		globalThis.backendBranchName = endpointInfo.name;
	} catch ( err ) {
		alert(`[ENDPOINT] ${err.message}: ${err.cause}`);
		console.error(`[ENDPOINT] ${err.message}:`, err.cause);
	}
};

function determineBackendBranch(currentEnv) {
	switch (currentEnv) {
		case 'development':
			return { name: 'Development', endpoint: 'gardenparty.api.develop.erth.ai' };
		case 'staging':
			return { name: 'Staging', endpoint: 'gardenparty.api.staging.erth.ai' };
		case 'main':
			return { name: 'Main', endpoint: 'gardenparty.api.next.erth.ai' };
		case 'lts':
			return { name: 'LTS', endpoint: 'gardenparty.api.erth.ai' };
		case 'localHost':
			return { name: 'LocalHost', endpoint: localEndPointUrl };
		default:
			throw new Error("Environment not found");
	}
}