/**
 * Engine Quality Bridge for Inline Scripts
 *
 * This bridge provides direct access to the game engine's quality system
 * avoiding code duplication and ensuring consistency with engine settings.
 */

const EngineQualityBridge = {
    // Cached references
    _game: null,
    _app: null,
    _qualityManager: null,
    _deviceDetector: null,
    _settings: null,
    _initialized: false,

    /**
     * Initialize the bridge with the game instance
     * @param {GameManager} game - The game manager instance from behaviors
     */
    init: function(game) {
        if (this._initialized && this._game === game) {
            return; // Already initialized with same game instance
        }

        this._game = game;

        // Access the application instance through game manager
        if (game && game.app) {
            this._app = game.app;

            // Access quality manager if it's initialized
            if (this._app.qualityManager) {
                this._qualityManager = this._app.qualityManager;
                this._settings = this._qualityManager.getCurrentSettings();
                console.log('Engine Quality Bridge: Connected to QualityManager');
            } else {
                console.warn('Engine Quality Bridge: QualityManager not available');
            }

            // Try to access DeviceCapabilityDetector through the app's constructor
            // This is a bit hacky but necessary since it's not directly exposed
            try {
                const QualitySystemIntegration = this._app.constructor.QualitySystemIntegration;
                if (QualitySystemIntegration) {
                    const integration = QualitySystemIntegration.getInstance();
                    this._qualityManager = integration.getQualityManager();
                    this._settings = this._qualityManager.getCurrentSettings();
                }
            } catch (e) {
                console.warn('Could not access QualitySystemIntegration:', e);
            }
        }

        this._initialized = true;
    },

    /**
     * Get current quality settings from the engine
     * @returns {Object} Current quality settings or defaults
     */
    getSettings: function() {
        if (this._qualityManager) {
            this._settings = this._qualityManager.getCurrentSettings();
        }
        return this._settings || this._getDefaultSettings();
    },

    /**
     * Check if the device is mobile using engine's detection
     * @returns {boolean}
     */
    isMobile: function() {
        // Try to use engine's PlatformDetector if available
        if (this._app && this._app.constructor.PlatformDetector) {
            const info = this._app.constructor.PlatformDetector.getPlatformInfo();
            return info.isMobile;
        }

        // Fallback to DetectDevice utility
        if (this._app && this._app.constructor.DetectDevice) {
            return this._app.constructor.DetectDevice.isMobile();
        }

        // Last resort fallback
        const ua = navigator.userAgent.toLowerCase();
        return /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua);
    },

    /**
     * Get device performance score (0-1)
     * @returns {number}
     */
    getDeviceScore: function() {
        if (this._qualityManager) {
            const performanceMonitor = this._qualityManager.performanceMonitor;
            if (performanceMonitor && performanceMonitor.getPerformanceScore) {
                return performanceMonitor.getPerformanceScore();
            }
        }

        // Fallback scoring based on platform
        return this.isMobile() ? 0.3 : 0.7;
    },

    /**
     * Get device tier based on quality settings
     * @returns {string} 'low', 'medium', or 'high'
     */
    getDeviceTier: function() {
        const settings = this.getSettings();

        // Determine tier from settings
        if (settings.rendering) {
            if (settings.rendering.shadowQuality === 'none' ||
                settings.rendering.pixelRatio < 0.75) {
                return 'low';
            }
            if (settings.rendering.shadowQuality === 'ultra' &&
                settings.rendering.ssao === true) {
                return 'high';
            }
        }

        // Fallback to score-based tier
        const score = this.getDeviceScore();
        if (score < 0.4) return 'low';
        if (score < 0.7) return 'medium';
        return 'high';
    },

    /**
     * Check if particles should be enabled
     * @returns {boolean}
     */
    shouldEnableParticles: function() {
        const settings = this.getSettings();
        return settings.rendering && settings.rendering.particles !== false;
    },

    /**
     * Get optimized particle count based on quality settings
     * @param {number} baseCount - Original particle count
     * @returns {number} Optimized count
     */
    getOptimizedParticleCount: function(baseCount) {
        const settings = this.getSettings();

        if (settings.rendering && settings.rendering.particleDensity) {
            return Math.floor(baseCount * settings.rendering.particleDensity);
        }

        // Fallback based on tier
        const tier = this.getDeviceTier();
        switch (tier) {
            case 'low': return Math.floor(baseCount * 0.25);
            case 'medium': return Math.floor(baseCount * 0.5);
            default: return baseCount;
        }
    },

    /**
     * Get optimized buffer size
     * @param {number} baseSize - Original buffer size
     * @returns {number} Optimized size
     */
    getOptimizedBufferSize: function(baseSize) {
        const settings = this.getSettings();

        // Use scene max vertices if available
        if (settings.scene && settings.scene.maxVertices) {
            const maxPerObject = Math.floor(settings.scene.maxVertices / 100);
            return Math.min(baseSize, maxPerObject);
        }

        // Fallback based on tier
        const tier = this.getDeviceTier();
        switch (tier) {
            case 'low': return Math.min(baseSize, 100);
            case 'medium': return Math.min(baseSize, 500);
            default: return baseSize;
        }
    },

    /**
     * Get default settings fallback
     * @private
     */
    _getDefaultSettings: function() {
        const isMobile = this.isMobile();

        return {
            rendering: {
                particles: !isMobile,
                particleDensity: isMobile ? 0.3 : 1.0,
                shadowQuality: isMobile ? 'none' : 'medium',
                textureQuality: isMobile ? 'low' : 'high',
                pixelRatio: isMobile ? 0.75 : 1.0,
                fog: true,
                reflections: !isMobile,
                bloom: !isMobile,
                ssao: false,
                dof: false,
                volumetricLighting: false
            },
            behavior: {
                updateRate: isMobile ? 30 : 60,
                maxConcurrentBehaviors: isMobile ? 50 : 200
            },
            scene: {
                maxVertices: isMobile ? 50000 : 500000,
                maxTriangles: isMobile ? 100000 : 1000000,
                lodBias: isMobile ? 0.5 : 1.0
            },
            physics: {
                updateRate: isMobile ? 30 : 60,
                maxBodies: isMobile ? 50 : 200
            }
        };
    },

    /**
     * Additional helper methods for common optimizations
     */
    shouldEnableVFX: function(vfxType) {
        const settings = this.getSettings();
        const tier = this.getDeviceTier();

        switch (vfxType) {
            case 'particles':
                return this.shouldEnableParticles() && tier !== 'low';
            case 'weather':
                return tier !== 'low';
            case 'shadows':
                return settings.rendering && settings.rendering.shadowQuality !== 'none';
            default:
                return tier !== 'low';
        }
    },

    shouldEnableFeature: function(feature) {
        const tier = this.getDeviceTier();
        return tier !== 'low';
    },

    getOptimizedUpdateRate: function(baseRate) {
        const settings = this.getSettings();
        if (settings.behavior && settings.behavior.updateRate) {
            return Math.min(baseRate, settings.behavior.updateRate);
        }
        return baseRate;
    },

    getTextureQualityMultiplier: function() {
        const settings = this.getSettings();
        if (settings.rendering && settings.rendering.textureQuality) {
            switch (settings.rendering.textureQuality) {
                case 'low': return 0.25;
                case 'medium': return 0.5;
                case 'high': return 0.75;
                case 'ultra': return 1.0;
            }
        }
        return this.isMobile() ? 0.5 : 1.0;
    },

    getPoolSize: function(objectType, defaultSize) {
        const settings = this.getSettings();
        if (settings.behavior && settings.behavior.maxConcurrentBehaviors) {
            const scale = settings.behavior.maxConcurrentBehaviors / 100;
            return Math.floor(defaultSize * scale);
        }

        const tier = this.getDeviceTier();
        switch (tier) {
            case 'low': return Math.floor(defaultSize * 0.3);
            case 'medium': return Math.floor(defaultSize * 0.6);
            default: return defaultSize;
        }
    }
};

// Make globally available for inline scripts
if (typeof window !== 'undefined') {
    window.EngineQualityBridge = EngineQualityBridge;
}
