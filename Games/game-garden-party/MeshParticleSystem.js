let game;
let scene;
let object;

let particle;
let textureLoader;

let startOnAwake;
let particleCount;
let particleWidth;
let particleHeight;
let particleTexture;

const particlePositionMin = { x: 0, y: 0, z: 0 };
const particlePositionMax = { x: 0, y: 0, z: 0 };

const particleRotationMin = { x: 0, y: 0, z: 0 };
const particleRotationMax = { x: 0, y: 0, z: 0 };

const particleScaleMinStart = { x: 0, y: 0, z: 0 };
const particleScaleMaxStart = { x: 0, y: 0, z: 0 };

const particleScaleMultiplierEnd = { x: 0, y: 0, z: 0 };

const particleMovementMin = { x: 0, y: 0, z: 0 };
const particleMovementMax = { x: 0, y: 0, z: 0 };
const particleLifeTime = { min: 0, max: 0 };
const alphaOverTime = { start: 0, end: 0 };

const DEFAULT_COLOR = '#ffffff';

let gravity;

let arrayPosition;
let arrayRotation;
let arrayStartScale;
let arrayCurrentScale;
let arrayMovement;
let arrayCurrentLife;
let arrayLifeTime;
let arrayAlpha;

let enableParticle = false;

let baseConfig;
let activeConfig;

let lastTintColor;

const CONFIG_EVENT = 'vfx.configure';

this.init = function (_game) {
    game = _game;
    scene = _game.scene;
};

this.onAdded = function () {
    object = this.target;
    textureLoader = new THREE.TextureLoader();
    if (typeof textureLoader.setCrossOrigin === 'function') {
        textureLoader.setCrossOrigin('anonymous');
    } else {
        textureLoader.crossOrigin = 'anonymous';
    }

    baseConfig = createConfigFromAttributes(this.attributes);
    activeConfig = cloneConfig(baseConfig);

    if (!rebuildParticleSystem(activeConfig, 'onAdded')) {
        console.error('[MeshParticleSystem] Failed to build base particle system');
    }

    object.addEventListener('vfx.toggle', toggleParticle);
    object.addEventListener(CONFIG_EVENT, onConfigureEvent);
};

this.onRemoved = function () {
    object.removeEventListener('vfx.toggle', toggleParticle);
    object.removeEventListener(CONFIG_EVENT, onConfigureEvent);
    disable();
    cleanupParticle();
    baseConfig = undefined;
    activeConfig = undefined;
};

this.update = function (deltaTime) {
    if (enableParticle) animate(deltaTime);
};

const matrix = new THREE.Matrix4();
function setInitialValues( setAll = true, index = -1 ) {

    if ( setAll ) {
        for ( let i = 0; i < particleCount; i++ ) {
            
            arrayPosition[i * 3 + 0] = THREE.MathUtils.randFloat( particlePositionMin.x, particlePositionMax.x );
            arrayPosition[i * 3 + 1] = THREE.MathUtils.randFloat( particlePositionMin.y, particlePositionMax.y );
            arrayPosition[i * 3 + 2] = THREE.MathUtils.randFloat( particlePositionMin.z, particlePositionMax.z );

            arrayRotation[i * 3 + 0] = THREE.MathUtils.randFloat( particleRotationMin.x, particleRotationMax.x );
            arrayRotation[i * 3 + 1] = THREE.MathUtils.randFloat( particleRotationMin.y, particleRotationMax.y );
            arrayRotation[i * 3 + 2] = THREE.MathUtils.randFloat( particleRotationMin.z, particleRotationMax.z );

            arrayStartScale[i * 3 + 0] = THREE.MathUtils.randFloat( particleScaleMinStart.x, particleScaleMaxStart.x );
            arrayStartScale[i * 3 + 1] = THREE.MathUtils.randFloat( particleScaleMinStart.y, particleScaleMaxStart.y );
            arrayStartScale[i * 3 + 2] = THREE.MathUtils.randFloat( particleScaleMinStart.z, particleScaleMaxStart.z );

            arrayCurrentScale[i * 3 + 0] = arrayStartScale[i * 3 + 0];
            arrayCurrentScale[i * 3 + 1] = arrayStartScale[i * 3 + 1];
            arrayCurrentScale[i * 3 + 2] = arrayStartScale[i * 3 + 2];

            arrayMovement[i * 3 + 0] = THREE.MathUtils.randFloat( particleMovementMin.x, particleMovementMax.x );
            arrayMovement[i * 3 + 1] = THREE.MathUtils.randFloat( particleMovementMin.y, particleMovementMax.y );
            arrayMovement[i * 3 + 2] = THREE.MathUtils.randFloat( particleMovementMin.z, particleMovementMax.z );
            
            arrayLifeTime[i] = THREE.MathUtils.randFloat( particleLifeTime.min, particleLifeTime.max );

            arrayCurrentLife[i] = 0;
            arrayAlpha[i] = alphaOverTime.start;

            const position = new THREE.Vector3(arrayPosition[i * 3 + 0], arrayPosition[i * 3 + 1], arrayPosition[i * 3 + 2]);
            const rotation = new THREE.Euler(arrayRotation[i * 3 + 0], arrayRotation[i * 3 + 1], arrayRotation[i * 3 + 2], 'XYZ');
            const scale = new THREE.Vector3(arrayCurrentScale[i * 3 + 0], arrayCurrentScale[i * 3 + 1], arrayCurrentScale[i * 3 + 2]);

            matrix.compose( position, new THREE.Quaternion().setFromEuler(rotation), scale );
            particle.setMatrixAt(i, matrix);
            particle.instanceMatrix.needsUpdate = true;

        }
    } else {

        const i = index;
        arrayPosition[i * 3 + 0] = THREE.MathUtils.randFloat( particlePositionMin.x, particlePositionMax.x );
        arrayPosition[i * 3 + 1] = THREE.MathUtils.randFloat( particlePositionMin.y, particlePositionMax.y );
        arrayPosition[i * 3 + 2] = THREE.MathUtils.randFloat( particlePositionMin.z, particlePositionMax.z );

        arrayRotation[i * 3 + 0] = THREE.MathUtils.randFloat( particleRotationMin.x, particleRotationMax.x );
        arrayRotation[i * 3 + 1] = THREE.MathUtils.randFloat( particleRotationMin.y, particleRotationMax.y );
        arrayRotation[i * 3 + 2] = THREE.MathUtils.randFloat( particleRotationMin.z, particleRotationMax.z );

        arrayCurrentScale[i * 3 + 0] = THREE.MathUtils.randFloat( particleScaleMinStart.x, particleScaleMaxStart.x );
        arrayCurrentScale[i * 3 + 1] = THREE.MathUtils.randFloat( particleScaleMinStart.y, particleScaleMaxStart.y );
        arrayCurrentScale[i * 3 + 2] = THREE.MathUtils.randFloat( particleScaleMinStart.z, particleScaleMaxStart.z );

        arrayMovement[i * 3 + 0] = THREE.MathUtils.randFloat( particleMovementMin.x, particleMovementMax.x );
        arrayMovement[i * 3 + 1] = THREE.MathUtils.randFloat( particleMovementMin.y, particleMovementMax.y );
        arrayMovement[i * 3 + 2] = THREE.MathUtils.randFloat( particleMovementMin.z, particleMovementMax.z );
        
        arrayLifeTime[i] = THREE.MathUtils.randFloat( particleLifeTime.min, particleLifeTime.max );

        arrayCurrentLife[i] = 0;
        arrayAlpha[i] = alphaOverTime.start;

        const position = new THREE.Vector3(arrayPosition[i * 3 + 0], arrayPosition[i * 3 + 1], arrayPosition[i * 3 + 2]);
        const rotation = new THREE.Euler(arrayRotation[i * 3 + 0], arrayRotation[i * 3 + 1], arrayRotation[i * 3 + 2]);
        const scale = new THREE.Vector3(arrayCurrentScale[i * 3 + 0], arrayCurrentScale[i * 3 + 1], arrayCurrentScale[i * 3 + 2]);

        matrix.compose( position, new THREE.Quaternion().setFromEuler(rotation), scale );
        particle.setMatrixAt(i, matrix);
        particle.instanceMatrix.needsUpdate = true;

    }

}

let _position = new THREE.Vector3();
let _quaternion = new THREE.Quaternion();
let _scale = new THREE.Vector3();
function animate(deltaTime) {
    if (!particle) return;

    try {
        for ( let i = 0; i < particleCount; i++ ) {
            if ( arrayCurrentLife[i] < arrayLifeTime[i] ) {
                particle.getMatrixAt(i, matrix);
                matrix.decompose( _position, _quaternion, _scale );

                arrayPosition[i * 3 + 0] += arrayMovement[i * 3 + 0] * deltaTime;
                arrayMovement[i * 3 + 1] -= gravity * deltaTime;
                arrayPosition[i * 3 + 1] += arrayMovement[i * 3 + 1] * deltaTime;
                arrayPosition[i * 3 + 2] += arrayMovement[i * 3 + 2] * deltaTime;

                arrayCurrentScale[i * 3 + 0] = THREE.MathUtils.lerp( arrayStartScale[i * 3 + 0], arrayStartScale[i * 3 + 0] * particleScaleMultiplierEnd.x, arrayCurrentLife[i] / arrayLifeTime[i] );
                arrayCurrentScale[i * 3 + 1] = THREE.MathUtils.lerp( arrayStartScale[i * 3 + 1], arrayStartScale[i * 3 + 0] * particleScaleMultiplierEnd.y, arrayCurrentLife[i] / arrayLifeTime[i] );
                arrayCurrentScale[i * 3 + 2] = THREE.MathUtils.lerp( arrayStartScale[i * 3 + 2], arrayStartScale[i * 3 + 0] * particleScaleMultiplierEnd.z, arrayCurrentLife[i] / arrayLifeTime[i] );

                const avgAlpha = THREE.MathUtils.lerp( alphaOverTime.start, alphaOverTime.end, arrayCurrentLife[i] / arrayLifeTime[i] );
                arrayAlpha[i] = avgAlpha;

                _position.set(arrayPosition[i * 3 + 0], arrayPosition[i * 3 + 1], arrayPosition[i * 3 + 2]);
                _scale.set(arrayCurrentScale[i * 3 + 0], arrayCurrentScale[i * 3 + 1], arrayCurrentScale[i * 3 + 2]);

                matrix.compose( _position, _quaternion, _scale );
                particle.setMatrixAt(i, matrix);
                particle.instanceMatrix.needsUpdate = true;

                arrayCurrentLife[i] += deltaTime;
            } else {
                setInitialValues(false, i);
                arrayCurrentLife[i] = 0;
            }
        }
    } catch (err) {
        console.error('[MeshParticleSystem] Animation tick failed', err);
    }
}

function toggleParticle(data) {
    if (!particle) {
        console.error('[MeshParticleSystem] Toggle requested but particle mesh missing');
        return;
    }

    if ( data.toggle ) {
        enable();
    } else {
        disable();
    }
}

function enable() {
    if (!particle) {
        console.error('[MeshParticleSystem] Enable called without particle');
        return;
    }

    setInitialValues();
    particle.visible = true;

    enableParticle = true;
}

function disable() {
    enableParticle = false;
    if (particle) {
        particle.visible = false;
    }
}

function onConfigureEvent(event) {
    const restoreDefaults = event.restoreDefaults === true;
    const overrides = event.config || {};
    const reason = event.reason || 'unknown';

    if (!baseConfig) {
        console.error('[MeshParticleSystem] Received config before baseConfig was ready');
        return;
    }

    const targetConfig = restoreDefaults
        ? cloneConfig(baseConfig)
        : mergeConfig(activeConfig || baseConfig, overrides);

    if (!rebuildParticleSystem(targetConfig, reason)) {
        console.error('[MeshParticleSystem] Failed to apply config', { reason, overrides });
        return;
    }

    activeConfig = targetConfig;
}

function rebuildParticleSystem(config, reason) {
    const wasEnabled = enableParticle;
    disable();
    cleanupParticle();

    try {
        particleCount = Math.max(1, config.particleCount || 1);
        particleWidth = config.particleSize?.width ?? 1;
        particleHeight = config.particleSize?.height ?? 1;
        particleTexture = config.texture;
        gravity = config.gravity ?? 0;
        startOnAwake = config.startOnAwake === true;

        copyVector(particlePositionMin, config.spawnBox?.min);
        copyVector(particlePositionMax, config.spawnBox?.max);
        copyVector(particleRotationMin, config.rotation?.min);
        copyVector(particleRotationMax, config.rotation?.max);
        copyVector(particleScaleMinStart, config.scale?.minStart);
        copyVector(particleScaleMaxStart, config.scale?.maxStart);
        copyVector(particleScaleMultiplierEnd, config.scale?.multiplierEnd);
        copyVector(particleMovementMin, config.movement?.min);
        copyVector(particleMovementMax, config.movement?.max);

        particleLifeTime.min = config.lifeTime?.min ?? 1;
        particleLifeTime.max = config.lifeTime?.max ?? Math.max(1, particleLifeTime.min);
        alphaOverTime.start = config.alpha?.start ?? 1;
        alphaOverTime.end = config.alpha?.end ?? 0;

        arrayPosition = new Float32Array(particleCount * 3);
        arrayRotation = new Float32Array(particleCount * 3);
        arrayStartScale = new Float32Array(particleCount * 3);
        arrayCurrentScale = new Float32Array(particleCount * 3);
        arrayMovement = new Float32Array(particleCount * 3);
        arrayCurrentLife = new Float32Array(particleCount);
        arrayLifeTime = new Float32Array(particleCount);
        arrayAlpha = new Float32Array(particleCount);

        const plane = new THREE.PlaneGeometry(particleWidth, particleHeight, 1, 1);
        
        const uvOffset = { x: 0.33, y: 0.33 };  
        const uvScale = { x: 0.34, y: 0.34 };   
        const uvAttr = plane.attributes.uv;
        for (let i = 0; i < uvAttr.count; i++) {
            uvAttr.setXY(
                i,
                uvOffset.x + uvAttr.getX(i) * uvScale.x,
                uvOffset.y + uvAttr.getY(i) * uvScale.y
            );
        }
        uvAttr.needsUpdate = true;
        const texture = textureLoader.load(
            particleTexture,
            (loadedTexture) => {
                if ('colorSpace' in loadedTexture) {
                    loadedTexture.colorSpace = THREE.SRGBColorSpace;
                } else if ('encoding' in loadedTexture) {
                    loadedTexture.encoding = THREE.sRGBEncoding;
                }
                loadedTexture.needsUpdate = true;
                if (particle && particle.material) {
                    particle.material.needsUpdate = true;
                }
            },
            undefined,
            (error) => console.error('[MeshParticleSystem][DEBUG] Texture load FAILED', { reason, url: particleTexture, error })
        );
        
        if ('colorSpace' in texture) {
            texture.colorSpace = THREE.SRGBColorSpace;
        } else if ('encoding' in texture) {
            texture.encoding = THREE.sRGBEncoding;
        }

        const tint = parseColor(config.color);
        lastTintColor = tint.clone();

        const material = new THREE.MeshBasicMaterial({
            map: texture,
            color: tint,
            transparent: true,
            opacity: 1.0,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending, 
            alphaTest: 0.5 
        });

        particle = new THREE.InstancedMesh(plane, material, particleCount);
        particle.frustumCulled = false;

        const bboxMin = new THREE.Vector3(
            Math.min(particlePositionMin.x ?? 0, particlePositionMax.x ?? 0),
            Math.min(particlePositionMin.y ?? -10, particlePositionMax.y ?? 10),
            Math.min(particlePositionMin.z ?? 0, particlePositionMax.z ?? 0)
        );
        const bboxMax = new THREE.Vector3(
            Math.max(particlePositionMin.x ?? 0, particlePositionMax.x ?? 0),
            Math.max(particlePositionMin.y ?? -10, particlePositionMax.y ?? 10),
            Math.max(particlePositionMin.z ?? 0, particlePositionMax.z ?? 0)
        );

        particle.geometry.boundingBox = new THREE.Box3(bboxMin, bboxMax);
        particle.visible = false;
        scene.add(particle);

        if (wasEnabled || startOnAwake) {
            enable();
        } else {
            disable();
        }

        return true;
    } catch (error) {
        console.error('[MeshParticleSystem] Rebuild failed', { reason, error });
        cleanupParticle();
        return false;
    }
}

function cleanupParticle() {
    if (!particle) return;

    try {
        if (scene && particle) {
            scene.remove(particle);
        }
        if (particle.geometry) particle.geometry.dispose();
        if (particle.material) particle.material.dispose();
    } catch (error) {
        console.error('[MeshParticleSystem] Cleanup failed', error);
    }

    particle = undefined;
}

function createConfigFromAttributes(attributes) {
    return {
        startOnAwake: attributes.startOnAwake === true,
        particleCount: attributes.particleCount,
        particleSize: {
            width: attributes.particleWidth,
            height: attributes.particleHeight
        },
        texture: attributes.particleTexture,
        gravity: attributes.gravity,
        color: attributes.particleTint ?? DEFAULT_COLOR,
        spawnBox: {
            min: { x: attributes.positionMin_x, y: attributes.positionMin_y, z: attributes.positionMin_z },
            max: { x: attributes.positionMax_x, y: attributes.positionMax_y, z: attributes.positionMax_z }
        },
        rotation: {
            min: { x: attributes.rotationMin_x, y: attributes.rotationMin_y, z: attributes.rotationMin_z },
            max: { x: attributes.rotationMax_x, y: attributes.rotationMax_y, z: attributes.rotationMax_z }
        },
        scale: {
            minStart: { x: attributes.scaleMinStart_x, y: attributes.scaleMinStart_y, z: attributes.scaleMinStart_z },
            maxStart: { x: attributes.scaleMaxStart_x, y: attributes.scaleMaxStart_y, z: attributes.scaleMaxStart_z },
            multiplierEnd: { x: attributes.scaleMultiplierEnd_x, y: attributes.scaleMultiplierEnd_y, z: attributes.scaleMultiplierEnd_z }
        },
        movement: {
            min: { x: attributes.movementMin_x, y: attributes.movementMin_y, z: attributes.movementMin_z },
            max: { x: attributes.movementMax_x, y: attributes.movementMax_y, z: attributes.movementMax_z }
        },
        lifeTime: {
            min: attributes.lifeTime_min,
            max: attributes.lifeTime_max
        },
        alpha: {
            start: attributes.alpha_start,
            end: attributes.alpha_end
        }
    };
}

function cloneConfig(config) {
    return JSON.parse(JSON.stringify(config));
}

function mergeConfig(base, overrides) {
    const result = cloneConfig(base);

    if (typeof overrides.particleCount === 'number') {
        result.particleCount = overrides.particleCount;
    }

    if (overrides.particleSize) {
        result.particleSize.width = overrides.particleSize.width ?? result.particleSize.width;
        result.particleSize.height = overrides.particleSize.height ?? result.particleSize.height;
    }

    if (typeof overrides.texture === 'string') {
        result.texture = overrides.texture;
    }

    if (typeof overrides.gravity === 'number') {
        result.gravity = overrides.gravity;
    }

    if (overrides.color) {
        result.color = overrides.color;
    }

    if (overrides.spawnBox) {
        mergeVector(result.spawnBox.min, overrides.spawnBox.min);
        mergeVector(result.spawnBox.max, overrides.spawnBox.max);
    }

    if (overrides.rotation) {
        mergeVector(result.rotation.min, overrides.rotation.min);
        mergeVector(result.rotation.max, overrides.rotation.max);
    }

    if (overrides.scale) {
        mergeVector(result.scale.minStart, overrides.scale.minStart);
        mergeVector(result.scale.maxStart, overrides.scale.maxStart);
        mergeVector(result.scale.multiplierEnd, overrides.scale.multiplierEnd);
    }

    if (overrides.movement) {
        mergeVector(result.movement.min, overrides.movement.min);
        mergeVector(result.movement.max, overrides.movement.max);
    }

    if (overrides.lifeTime) {
        result.lifeTime.min = overrides.lifeTime.min ?? result.lifeTime.min;
        result.lifeTime.max = overrides.lifeTime.max ?? result.lifeTime.max;
    }

    if (overrides.alpha) {
        result.alpha.start = overrides.alpha.start ?? result.alpha.start;
        result.alpha.end = overrides.alpha.end ?? result.alpha.end;
    }

    if (typeof overrides.startOnAwake === 'boolean') {
        result.startOnAwake = overrides.startOnAwake;
    }

    return result;
}

function copyVector(target, source) {
    if (!source || !target) return;
    if (typeof source.x === 'number') target.x = source.x;
    if (typeof source.y === 'number') target.y = source.y;
    if (typeof source.z === 'number') target.z = source.z;
}

function mergeVector(target, source) {
    if (!source || !target) return;
    if (typeof source.x === 'number') target.x = source.x;
    if (typeof source.y === 'number') target.y = source.y;
    if (typeof source.z === 'number') target.z = source.z;
}

function parseColor(input) {
    const fallback = new THREE.Color(DEFAULT_COLOR);
    if (!input) return fallback;

    try {
        if (input instanceof THREE.Color) {
            return input.clone();
        }

        if (typeof input === 'string') {
            const color = new THREE.Color();
            color.set(input);
            return color;
        }

        if (typeof input === 'object') {
            const { r, g, b } = input;
            if ([r, g, b].every((v) => typeof v === 'number')) {
                return new THREE.Color(r, g, b);
            }
        }
    } catch (error) {
        console.error('[MeshParticleSystem] Failed to parse color, using fallback', { input, error });
    }

    return fallback;
}
