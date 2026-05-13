
const resolveAssetUrl = (path) => {
  if (!path || typeof path !== "string") return "";
  const base = globalThis?.endpointUrl ?? "";
  if (!base) return path;
  const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
};

const eventCreateModalStyle = `
    #ui-event-create-modal {
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 1400px;
      height: 860px;
    }

    .event-create-modal {
      position: relative;
      display: flex;
      flex-direction: column;
      row-gap: 36px;
      width: 1000px;
      height: 100%;
      padding: 127px 32px 48px 32px;
      pointer-events: all;
      background: var(--Neutral-100, #F8F6FE);
      border: 1px solid var(--Primary-Purple-100, #CFD3FF);
      box-shadow: 0px 4px 0px 2px #1F171440;
      border-radius: 20px;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      font-weight: 900;
      font-size: 48px;
      line-height: 100%;

      .ai-icon {
        stroke: #290F66;
        stroke-width: 6px;
        width: 48px;
        height: 48px;
        flex-shrink: 0;
      }

      .header {
        position: absolute;
        top: -62px;
        display: flex;
        flex-direction: row;
        column-gap: 7px;
        justify-content: center;
        width: 700px;
        height: 124px;
        align-items: center;
        background: linear-gradient(180deg, #A354E6 0%, #4E6AF5 100%);
        border: 1.5px solid var(--Primary-Purple-800, #290F66);
        border-radius: 48px;

        .text {
          font-family: var(--ai-font-family);
          color: #F4F7FF;
          text-shadow: 0px 5px 0px #4D49734D;
          -webkit-text-stroke: 5px #290F66;
          paint-order: var(--paint-fill-outer-stroke);
        }
      }

      .close-btn {
        position: absolute;
        display: flex;
        justify-content: center;
        align-items: center;
        right: 24px;
        top: -48px;
        width: 96px;
        height: 96px;
        background: var(--Red, #CA5649);
        box-shadow: 0px 4px 0px 2px #1F171440;
        border-radius: 20px;
        box-sizing: border-box;
        cursor: pointer;

        .icon {
          display: flex;
          width: 56px;
          height: 56px;
          stroke: #161519;
          stroke-width: 7px;
          flex-shrink: 0;
        }
      }

      .back-btn {
        position: absolute;
        display: none;
        justify-content: center;
        align-items: center;
        left: 24px;
        top: -48px;
        width: 96px;
        height: 96px;
        background: var(--Primary-Purple-500, #6726FF);
        box-shadow: 0px 4px 0px 2px #1F171440;
        border-radius: 20px;
        box-sizing: border-box;
        cursor: pointer;

        .icon {
          display: flex;
          width: 56px;
          height: 56px;
          stroke: #F8F6FE;
          stroke-width: 7px;
          flex-shrink: 0;
        }
      }

      .menu-panel {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
      }

      .menu-panel.active {
        display: flex;
      }

      .menu-panel.inactive {
        display: none;
      }

      #library-panel {
        row-gap: 0;
      }

      #event-type-panel {
        row-gap: 0;
      }

      /* Event Type Selection Screen */
      .event-type-selection-title {
        font-family: var(--ai-font-family);
        font-size: 48px;
        font-weight: 900;
        color: #787386;
        text-align: center;
        margin: 0;
      }

      .options-area {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 100%;
        row-gap: 36px;
      }

      .event-type-cards {
        display: flex;
        flex-direction: row;
        column-gap: 24px;
        justify-content: center;
        align-items: center;
      }

      .event-type-card {
        position: relative;
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-direction: column;
        width: 280px;
        height: 415px;
        border-radius: 12px;
        padding: 30px;
        box-sizing: border-box;
        background: #919AFF;
        box-shadow: 0px 4px 0px 2px #1F171440;
        cursor: pointer;
        flex-shrink: 0;
      }

      .event-type-card .name {
        font-family: var(--ai-font-family);
        color: #F7F0E7;
        -webkit-text-stroke: 5px #290F66;
        paint-order: var(--paint-fill-outer-stroke);
      }

      .event-type-card .icon {
        width: 300px;
        height: 300px;
        position: relative;
        z-index: 1;
      }

      .event-type-card.selected {
        border: 8px solid var(--Primary-Purple-500, #6726FF);
      }

      /* Disabled/Coming Soon State */
      .event-type-card.disabled {
        background: var(--Primary-Purple-200, #919AFF);
        cursor: not-allowed;
        justify-content: center;
      }

      .event-type-card.disabled .name {
        display: none;
      }

      .event-type-card.disabled .icon {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 1;
      }

      .event-type-card.disabled .card-overlay {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        background: #0A080780;
        border-radius: 12px;
        z-index: 2;
      }

      .event-type-card.disabled .coming-soon-text {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 3;
        font-family: var(--ai-font-family);
        font-size: 48px;
        font-weight: 900;
        color: #F7F0E7;
        -webkit-text-stroke: 5px #290F66;
        paint-order: var(--paint-fill-outer-stroke);
        text-align: center;
        line-height: 1.2;
      }

      .event-type-card.disabled .star-glow {
        position: absolute;
        width: 100%;
        height: 100%;
        top: 0;
        left: 0;
        background: radial-gradient(circle, rgba(255, 215, 0, 0.3) 0%, transparent 70%);
        border-radius: 12px;
        z-index: 0;
        animation: starPulse 2s infinite ease-in-out;
      }

      @keyframes placeholderPulse {
        0%, 100% { opacity: 0.4; }
        50% { opacity: 1; }
      }

      @media (prefers-reduced-motion: reduce) {
        .library-nav-card.image-fallback::after,
        .generation-main-preview.image-fallback::after,
        .generation-side-preview.image-fallback::after {
          animation: none;
          opacity: 0.7;
        }
      }

      /* Continue Button */
      .continue-btn {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 600px;
        height: 136px;
        background: linear-gradient(180deg, #A354E6 0%, #4E6AF5 100%);
        border-radius: 20px;
        box-shadow: 0px 4px 0px 2px #1F171440;
        cursor: pointer;
        color: #F8F6FE;
        margin: 0 auto;
      }

      .continue-btn .text {
        display: flex;
        align-items: center;
        font-family: var(--ai-font-family);
        font-weight: 900;
        font-size: 48px;
        -webkit-text-stroke: 5px #161519;
        paint-order: var(--paint-fill-outer-stroke);
        text-transform: uppercase;
      }

      .continue-btn.disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      /* Event Library Panel */
      .library-nav-grid {
        display: flex;
        flex-direction: row;
        flex-wrap: nowrap;
        column-gap: 12px;
        justify-content: flex-start;
        align-items: center;
        width: 100%;
        overflow-x: auto;
        overflow-y: hidden;
        white-space: nowrap;
        padding: 8px 0 24px 0;
        scrollbar-width: thin;
      }

      .library-nav-grid::-webkit-scrollbar {
        height: 8px;
      }

      .library-nav-grid::-webkit-scrollbar-thumb {
        background: rgba(103, 38, 255, 0.4);
        border-radius: 999px;
      }

      .library-nav-grid::-webkit-scrollbar-track {
        background: transparent;
      }

      .library-nav-card {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 128px;
        height: 128px;
        border-radius: 10px;
        box-shadow: 0px 4px 0px 2px #1F171440;
        cursor: pointer;
        flex-shrink: 0;
      }

      .library-nav-card.ai-card {
        background: linear-gradient(180deg, #A354E6 0%, #4E6AF5 100%);
      }

      .library-nav-card.ai-card .icon {
        width: 56px;
        height: 56px;
        fill: #F8F6FE;
        stroke: #161519;
        stroke-width: 6px;
      }

      .library-nav-card.generation-card {
        position: relative;
        overflow: hidden;
      }

      .library-nav-card.generation-card img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 10px;
        display: block;
      }

      .library-nav-card.generation-card.selected img {
        border-radius: 0;
      }

      .library-nav-card.generation-card.empty {
        background: #919AFF;
        color: #F8F6FE;
        font-size: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .library-nav-card.generation-card.loading {
        background: repeating-linear-gradient(
          180deg,
          #A354E6 0%,
          #A354E6 25%,
          #4E6AF5 50%,
          #A354E6 75%,
          #A354E6 100%
        );
        background-size: 100% 400%;
        animation: scrollGradient 3s linear infinite;
        display: flex;
        justify-content: center;
        align-items: center;
      }

      .library-nav-card.generation-card.loading .star {
        transform-origin: center;
        animation: starPulse 2s infinite ease-in-out;
      }

      .library-nav-card.generation-card.loading .star-1 {
        animation-delay: 0s;
      }

      .library-nav-card.generation-card.loading .star-2 {
        animation-delay: 1s;
      }

      .library-nav-card.image-fallback,
      .generation-main-preview.image-fallback,
      .generation-side-preview.image-fallback {
        position: relative;
        overflow: hidden;
      }

      .library-nav-card.image-fallback::after,
      .generation-main-preview.image-fallback::after,
      .generation-side-preview.image-fallback::after {
        content: '';
        position: absolute;
        inset: 0;
        border-radius: inherit;
        background: var(--Primary-Purple-200, #919AFF);
        animation: placeholderPulse 1.5s ease-in-out infinite;
        pointer-events: none;
      }

      .library-nav-card.image-fallback .library-nav-card-image,
      .generation-main-preview.image-fallback .generation-main-preview-image,
      .generation-side-preview.image-fallback .generation-side-preview-image {
        display: none;
      }

      .library-nav-card.generation-card.selected.image-fallback::after {
        border-radius: 2px;
      }

      .library-nav-card.selected {
        border: 8px solid var(--Primary-Purple-500, #6726FF);
      }

      .library-content-area {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        row-gap: 24px;
        width: 100%;
      }

      .library-ai-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        row-gap: 16px;
        flex: 1;
      }

      .library-ai-content .preview-image {
        max-width: 500px;
        max-height: 375px;
        object-fit: contain;
      }

      .library-ai-content .create-text {
        font-family: Lexend;
        font-size: 32px;
        font-weight: 900;
        color: var(--Neutral-500, #787386);
        text-align: center;
        display: block;
        transform: translateY(-100px);
      }

      .library-generation-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        row-gap: 16px;
        flex: 1;
      }

      .generation-preview-row {
        display: flex;
        flex-direction: row;
        column-gap: 16px;
        align-items: flex-start;
      }

      .generation-main-preview {
        position: relative;
        width: 480px;
        height: 270px;
        border: 1px solid #919AFF;
        border-radius: 12px;
        overflow: hidden;
        display: flex;
        justify-content: center;
        align-items: center;
        background: #919AFF;
      }

      .generation-main-preview-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: none;
      }

      .generation-main-preview-overlay {
        position: absolute;
        inset: 0;
        display: none;
        justify-content: center;
        align-items: center;
        text-align: center;
      }

      .generation-main-preview-overlay-loading {
        background: repeating-linear-gradient(
          180deg,
          #A354E6 0%,
          #A354E6 25%,
          #4E6AF5 50%,
          #A354E6 75%,
          #A354E6 100%
        );
        background-size: 100% 400%;
        animation: scrollGradient 3s linear infinite;
        flex-direction: column;
        gap: 16px;
        color: #F4F7FF;
        padding: 24px;
      }

      .generation-main-preview-overlay-loading svg {
        width: 128px;
        height: 128px;
      }

      .generation-main-preview-loading-text {
        font-family: var(--ai-font-family);
        font-size: 32px;
        font-weight: 900;
        color: #F4F7FF;
        text-shadow: 0px 5px 0px #4D49734D;
        -webkit-text-stroke: 3px #290F66;
        paint-order: var(--paint-fill-outer-stroke);
      }

      .generation-main-preview-overlay-loading .star {
        transform-origin: center;
        animation: starPulse 2s infinite ease-in-out;
      }

      .generation-main-preview-overlay-loading .star-1 {
        animation-delay: 0s;
      }

      .generation-main-preview-overlay-loading .star-2 {
        animation-delay: 1s;
      }

      .generation-main-preview-overlay-blocked {
        background: #919AFF;
        font-size: 64px;
        display: none;
        align-items: center;
        justify-content: center;
      }

      .generation-main-preview.loading .generation-main-preview-overlay-loading {
        display: flex;
      }

      .generation-main-preview.blocked .generation-main-preview-overlay-blocked {
        display: flex;
      }

      .generation-main-preview.show-image .generation-main-preview-image {
        display: block;
      }

      .generation-side-previews {
        display: flex;
        flex-direction: column;
        row-gap: 16px;
      }

      .generation-side-preview {
        position: relative;
        width: 80px;
        height: 80px;
        border: 1px solid #919AFF;
        border-radius: 12px;
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 32px;
        overflow: hidden;
      }

      .generation-side-preview-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 12px;
        display: none;
      }

      .generation-side-preview.has-image .generation-side-preview-image {
        display: block;
      }

      .generation-side-preview.precipitation-preview:not(.has-image):not(.loading)::after {
        content: '🌧️';
      }

      .generation-side-preview-overlay {
        position: absolute;
        inset: 0;
        display: none;
        justify-content: center;
        align-items: center;
        text-align: center;
      }

      .generation-side-preview-overlay-loading {
        background: repeating-linear-gradient(
          180deg,
          #A354E6 0%,
          #A354E6 25%,
          #4E6AF5 50%,
          #A354E6 75%,
          #A354E6 100%
        );
        background-size: 100% 400%;
        animation: scrollGradient 3s linear infinite;
        flex-direction: column;
        gap: 4px;
        color: #F4F7FF;
        padding: 8px;
      }

      .generation-side-preview-overlay-loading svg {
        width: 32px;
        height: 32px;
      }

      .generation-side-preview-loading-text {
        font-family: var(--ai-font-family);
        font-size: 10px;
        font-weight: 900;
        color: #F4F7FF;
        text-shadow: 0px 2px 0px #4D49734D;
        -webkit-text-stroke: 1px #290F66;
        paint-order: var(--paint-fill-outer-stroke);
        display: none;
      }

      .generation-side-preview-overlay-loading .star {
        transform-origin: center;
        animation: starPulse 2s infinite ease-in-out;
      }

      .generation-side-preview-overlay-loading .star-1 {
        animation-delay: 0s;
      }

      .generation-side-preview-overlay-loading .star-2 {
        animation-delay: 1s;
      }

      .generation-side-preview.loading .generation-side-preview-overlay-loading {
        display: flex;
      }

      .generation-side-preview.audio-preview {
        background: #FFFFFF;
        border: 1px solid #DAD6E2;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 12px;
        transition: background 0.2s ease, border-color 0.2s ease;
      }

      .generation-side-preview.audio-preview svg path {
        transition: fill 0.2s ease;
      }

      .generation-side-preview.audio-preview.preview-active {
        background: #6726FF;
        border-color: #6726FF;
      }

      .generation-side-preview.audio-preview.preview-active svg path {
        fill: #FFFFFF;
      }

      .generation-info {
        display: flex;
        flex-direction: column;
        align-items: center;
        row-gap: 8px;
      }

      .generation-info .event-name {
        font-family: Lexend;
        font-size: 32px;
        font-weight: 900;
        color: #787386;
      }

      .generation-info .event-type {
        font-family: Lexend;
        font-size: 24px;
        font-weight: 900;
        color: #787386;
      }

      .select-event-btn {
        position: absolute;
        bottom: 48px;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        justify-content: center;
        align-items: center;
        width: 600px;
        height: 96px;
        background: var(--Green, #42A959);
        border-radius: 20px;
        box-shadow: 0px 4px 0px 2px #1F171440;
        cursor: pointer;
        font-family: var(--ai-font-family);
        font-size: 48px;
        font-weight: 900;
        color: #F8F6FE;
        -webkit-text-stroke: 5px #161519;
        paint-order: var(--paint-fill-outer-stroke);
        border: none;
      }

      .select-event-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .trigger-confirmation-modal {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        border-radius: 20px;
        pointer-events: none;
      }

      .trigger-confirmation-modal .confirmation-content {
        pointer-events: all;
      }

      .confirmation-content {
        position: relative;
        background: var(--Neutral-100, #F8F6FE);
        border: 2px solid var(--Primary-Purple-500, #6726FF);
        border-radius: 20px;
        padding: 24px 32px 32px 32px;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        width: 600px;
        box-shadow: 0px 8px 0px 4px #1F171440;
      }

      .confirmation-close-btn {
        position: absolute;
        top: 16px;
        right: 16px;
        width: 32px;
        height: 32px;
        cursor: pointer;
        fill: #14100E;
        z-index: 1;
      }

      .confirmation-close-btn:hover {
        opacity: 0.7;
      }

      .stopwatch-icon-wrapper {
        width: 80px;
        height: 80px;
        background: #6726FF;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 8px;
      }

      .stopwatch-icon {
        width: 48px;
        height: 48px;
      }

      .confirmation-title {
        font-family: var(--ai-font-family);
        font-size: 32px;
        font-weight: 900;
        color: #290F66;
        margin: 0;
        text-align: center;
      }

      .confirmation-message {
        font-family: Lexend;
        font-size: 18px;
        font-weight: 400;
        color: #787386;
        margin: 0 0 16px 0;
        text-align: center;
      }

      .countdown-time {
        font-weight: 700;
        color: #6726FF;
      }

      .confirmation-buttons {
        display: flex;
        gap: 16px;
        width: 100%;
      }

      .cancel-btn, .confirm-btn {
        flex: 1;
        height: 72px;
        border-radius: 16px;
        font-family: var(--ai-font-family);
        font-size: 24px;
        font-weight: 900;
        cursor: pointer;
        border: none;
        box-shadow: 0px 4px 0px 2px #1F171440;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
      }

      .cancel-btn {
        background: #CA5649;
        color: #F8F6FE;
        font-size: 24px;
        -webkit-text-stroke: 3px #161519;
        paint-order: var(--paint-fill-outer-stroke);
        flex: 0 0 200px;
      }

      .confirm-btn {
        background: linear-gradient(180deg, #A354E6 0%, #4E6AF5 100%);
        color: #F8F6FE;
        flex-direction: column;
        gap: 4px;
        padding: 12px 32px;
        flex: 1;
      }

      .confirm-btn-text {
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 0.5px;
        -webkit-text-stroke: 3px #161519;
        paint-order: var(--paint-fill-outer-stroke);
      }

      .confirm-btn-cost {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 24px;
        font-weight: 900;
        -webkit-text-stroke: 3px #161519;
        paint-order: var(--paint-fill-outer-stroke);
      }

      .coin-icon-small {
        width: 32px;
        height: 32px;
      }

      .cooldown-info, .next-cost-info {
        font-family: var(--ai-font-family);
        font-size: 18px;
        font-weight: 700;
        color: #CA5649;
        margin: 0;
        text-align: center;
      }

      .next-cost-info {
        color: #6726FF;
      }

      .loading-overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(248, 246, 254, 0.95);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        gap: 16px;
        border-radius: 20px;
        z-index: 10;
      }

      .loading-spinner {
        width: 48px;
        height: 48px;
        border: 4px solid var(--Primary-Purple-100, #CFD3FF);
        border-top: 4px solid var(--Primary-Purple-500, #6726FF);
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }

      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      .loading-text {
        font-family: var(--ai-font-family);
        font-size: 24px;
        font-weight: 700;
        color: #290F66;
        margin: 0;
      }

      @media (max-width: 1280px) {
      }
`;

const eventCreateModalHtml = `
    <div id="event-create-modal" class="event-create-modal">
      <div class="header">
        <span class="text">Create Event</span>
        <svg class="ai-icon" viewBox="0 0 128 128" fill="none">
          <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
          <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
        </svg>
      </div>
      <div class="close-btn">
        <svg class="icon" viewBox="0 0 128 128" fill="none">
          <path d="M115 36.0684L87.0674 63.999L115 91.9337L91.9337 115L63.999 87.0674L36.0684 115L13 91.9337L40.9326 63.999L13 36.0684L36.0684 13L63.999 40.9326L91.9337 13L115 36.0684Z" fill="#F8F6FE"/>
        </svg>
      </div>
      <div class="back-btn">
        <svg class="icon" viewBox="0 0 128 128" fill="none">
          <path d="M97.6611 34.9121L68.5283 64L97.6611 93.0879L78.0664 112.652L29.3389 64L78.0664 15.3477L97.6611 34.9121Z" fill="#F8F6FE"/>
        </svg>
      </div>
      
      <div id="library-panel" class="menu-panel active">
        
      <div class="library-nav-grid" id="library-nav-grid">
          
          <div class="library-nav-card ai-card selected" data-card-type="ai">
            <svg class="icon" viewBox="0 0 128 128" fill="none">
              <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
              <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
            </svg>
          </div>
        </div>

        
        <div class="library-content-area" id="library-content-area">
          
          <div class="library-ai-content" id="library-ai-content">
            <img class="preview-image" src="" alt="AI Event Creation" id="library-ai-preview">
            <span class="create-text">Create Event Using AI</span>
          </div>

          
          <div class="library-generation-content" id="library-generation-content" style="display: none;">
            <div class="generation-preview-row">
            <div class="generation-main-preview" id="generation-main-preview">
              <img class="generation-main-preview-image" id="generation-main-preview-image" src="" alt="Weather Event Skybox" crossorigin="anonymous" />
              <div class="generation-main-preview-overlay generation-main-preview-overlay-loading" id="generation-main-preview-loading">
                <svg viewBox="0 0 128 128" fill="none">
                  <g class="star star-1">
                    <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
                  </g>
                  <g class="star star-2">
                    <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
                  </g>
                </svg>
                <div class="generation-main-preview-loading-text">Generating...</div>
              </div>
              <div class="generation-main-preview-overlay generation-main-preview-overlay-blocked" id="generation-main-preview-blocked">🔒</div>
            </div>
              <div class="generation-side-previews">
              <div class="generation-side-preview audio-preview" id="generation-music-preview">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M27.594 16C27.594 12.8556 26.3114 10.0008 24.2427 7.93215L25.8977 6.2772C28.3801 8.75963 29.9316 12.1936 29.9316 15.9793C29.9316 19.765 28.4008 23.1991 25.8977 25.6815L24.2427 24.0265C26.3321 21.9785 27.594 19.1444 27.594 16ZM19.9812 12.2143C20.9535 13.1866 21.5535 14.5313 21.5535 16C21.5535 17.4688 20.9535 18.8135 19.9812 19.7857L18.3263 18.1308C18.8848 17.5929 19.2158 16.8275 19.2158 16C19.2158 15.1726 18.8848 14.4071 18.3263 13.8693L19.9812 12.2143ZM22.9395 9.23542C24.6772 10.9731 25.7322 13.3521 25.7322 15.9793C25.7322 18.6066 24.6565 21.0063 22.9395 22.7233L21.2845 21.0683C22.5878 19.765 23.3946 17.9653 23.3946 15.9587C23.3946 13.9727 22.5878 12.173 21.2845 10.849L22.9395 9.23542ZM2.06641 10.9938H4.98326V20.9856H2.06641V10.9938ZM6.20378 10.9938L16.4438 4.91187V27.0882L6.20378 20.9856V10.9938Z" fill="#AEABB6"/>
                </svg>
              </div>
              <div class="generation-side-preview precipitation-preview" id="generation-precipitation-preview">
                <img class="generation-side-preview-image" id="generation-precipitation-preview-image" src="" alt="Precipitation Preview" crossorigin="anonymous" />
                <div class="generation-side-preview-overlay generation-side-preview-overlay-loading" id="generation-precipitation-preview-loading">
                  <svg viewBox="0 0 128 128" fill="none">
                    <g class="star star-1">
                      <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
                    </g>
                    <g class="star star-2">
                      <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
                    </g>
                  </svg>
                  <div class="generation-side-preview-loading-text">Gen...</div>
                </div>
              </div>
              </div>
            </div>
            <div class="generation-info">
              <span class="event-name" id="selected-event-name">Event Name</span>
              <span class="event-type" id="selected-event-type">Event Type: Weather</span>
            </div>
          </div>
        </div>

        
        <button class="select-event-btn" id="select-event-btn">CREATE EVENT</button>
      </div>

      
      <div id="event-type-panel" class="menu-panel inactive">
        <section class="options-area">
          <h2 class="event-type-selection-title">Choose Event Type</h2>
          <div class="event-type-cards">
            <div id="weather-event-card" class="event-type-card">
              <span class="name">Weather</span>
              <img class="icon" src="" alt="Weather Event">
            </div>
            <div id="collection-event-card" class="event-type-card disabled">
              <div class="star-glow"></div>
              <img class="icon" src="" alt="Collection Event">
              <div class="card-overlay"></div>
              <div class="coming-soon-text">Coming<br>Soon!</div>
            </div>
            <div id="crafting-event-card" class="event-type-card disabled">
              <div class="star-glow"></div>
              <img class="icon" src="" alt="Crafting Event">
              <div class="card-overlay"></div>
              <div class="coming-soon-text">Coming<br>Soon!</div>
            </div>
          </div>
          <div class="continue-btn disabled" id="continue-to-library-btn">
            <span class="text">Continue</span>
          </div>
        </section>
      </div>

      
      <div id="trigger-confirmation-modal" class="trigger-confirmation-modal" style="display: none;">
        <div class="confirmation-content">
          <div class="loading-overlay" id="trigger-loading-overlay" style="display: none;">
            <div class="loading-spinner"></div>
            <p class="loading-text">Processing...</p>
          </div>

          
          <svg class="confirmation-close-btn" id="confirmation-close-btn" viewBox="0 0 128 128" fill="none">
            <path d="M115 36.0684L87.0674 63.999L115 91.9337L91.9337 115L63.999 87.0674L36.0684 115L13 91.9337L40.9326 63.999L13 36.0684L36.0684 13L63.999 40.9326L91.9337 13L115 36.0684Z" fill="#14100E"/>
          </svg>

          
          <div class="stopwatch-icon-wrapper">
            <svg class="stopwatch-icon" viewBox="0 0 128 128" fill="none">
              <path d="M64 16C38.5949 16 18 36.5949 18 62C18 87.4051 38.5949 108 64 108C89.4051 108 110 87.4051 110 62C110 36.5949 89.4051 16 64 16ZM64 100C43.0132 100 26 82.9868 26 62C26 41.0132 43.0132 24 64 24C84.9868 24 102 41.0132 102 62C102 82.9868 84.9868 100 64 100Z" fill="#F8F6FE"/>
              <path d="M68 38H60V66H68V38Z" fill="#F8F6FE"/>
              <path d="M88 58H68V66H88V58Z" fill="#F8F6FE"/>
              <path d="M54 8H74V16H54V8Z" fill="#F8F6FE"/>
              <path d="M64 8L56 0L72 0L64 8Z" fill="#F8F6FE"/>
            </svg>
          </div>

          <h2 class="confirmation-title">Start Custom Event</h2>
          <p class="confirmation-message">Start countdown to <span id="event-name-display">Custom Weather Event</span> in <span class="countdown-time" id="trigger-countdown-time">--:--</span>? <span class="queue-status" id="queue-status" style="display: none; padding: 0; margin: 0;"></span></p>

          <div class="confirmation-buttons">
            <button class="cancel-btn" id="trigger-cancel-btn">CANCEL</button>
            <button class="confirm-btn" id="trigger-confirm-btn">
              <span class="confirm-btn-text">START WEATHER COUNTDOWN</span>
              <div class="confirm-btn-cost">
                <img class="coin-icon-small" src="" alt="PlayCoin" crossorigin="anonymous" />
                <span id="trigger-confirm-cost">200,000</span>
              </div>
            </button>
          </div>

          <p class="cooldown-info" id="cooldown-info" style="display: none;">Cooldown: <span id="cooldown-time">60</span> minutes remaining</p>
        </div>
      </div>

    </div>
`;

const MIN_CUSTOM_EVENT_LEAD_SECONDS = 10;
const DEFAULT_CUSTOM_EVENT_DURATION_MINUTES = 4;
const DEFAULT_CUSTOM_EVENT_DURATION_MS = DEFAULT_CUSTOM_EVENT_DURATION_MINUTES * 60 * 1000;

// Game Properties
let game;
let player;
let playerUuid;
let inputManager;

// Music preview state
let musicPreviewAudio;
let musicPreviewTimer;
let isMusicPreviewActive = false;
let previousBgmId = null;

// Attributes
let weatherEventImage;
let collectionEventImage;
let craftingEventImage;
let aiPreviewImage;
let buttonClickAudio;
let openUiAudio;
let closeAudio;

// UI References
const eventCreateUi = {
  main: undefined,
  libraryPanel: undefined,
  eventTypePanel: undefined,
  backBtn: undefined,
  closeBtn: undefined,
  continueBtn: undefined,
  libraryNavGrid: undefined,
  libraryAiContent: undefined,
  libraryGenerationContent: undefined,
  generationMainPreview: undefined,
  generationMainPreviewImage: undefined,
  generationMainPreviewLoading: undefined,
  generationMainPreviewBlocked: undefined,
  generationMusicPreview: undefined,
  generationPrecipitationPreview: undefined,
  generationPrecipitationPreviewImage: undefined,
  selectEventBtn: undefined,
  // Confirmation modal
  confirmationModal: undefined,
  triggerConfirmCost: undefined,
  triggerCancelBtn: undefined,
  triggerConfirmBtn: undefined,
  cooldownInfo: undefined,
  cooldownTime: undefined,
  triggerLoadingOverlay: undefined,
  triggerCountdownTime: undefined,
  queueStatus: undefined,
};

function resetMainPreview() {
  const {
    generationMainPreview,
    generationMainPreviewImage
  } = eventCreateUi;

  generationMainPreview?.classList.remove('loading', 'blocked', 'show-image', 'image-fallback');

  if (generationMainPreviewImage) {
    generationMainPreviewImage.src = '';
    generationMainPreviewImage.alt = 'Weather Event Skybox';
  }
}

function setMainPreviewLoading() {
  resetMainPreview();
  eventCreateUi.generationMainPreview?.classList.add('loading');
}


function setupImageFallback(img, container) {
  if (!img || !container) return;
  if (img.dataset.fallbackBound === 'true') return;

  const handleLoad = () => {
    container.classList.remove('image-fallback');
  };

  const handleError = () => {
    if (container.classList.contains('loading')) return;
    
    container.classList.remove('loading', 'show-image');
    container.classList.add('image-fallback');
  };

  img.addEventListener('load', handleLoad);
  img.addEventListener('error', handleError);
  img.dataset.fallbackBound = 'true';
}

function setMainPreviewImage(textureUrl) {
  resetMainPreview();

  if (textureUrl && eventCreateUi.generationMainPreviewImage) {
    eventCreateUi.generationMainPreviewImage.crossOrigin = 'anonymous';
    eventCreateUi.generationMainPreviewImage.src = textureUrl || '';
    eventCreateUi.generationMainPreview?.classList.add('show-image');
  } else {
    eventCreateUi.generationMainPreview?.classList.add('blocked');
  }
}

function setMainPreviewBlocked() {
  resetMainPreview();
  eventCreateUi.generationMainPreview?.classList.add('blocked');
}

function resetPrecipitationPreview() {
  const { generationPrecipitationPreview, generationPrecipitationPreviewImage } = eventCreateUi;

  if (!generationPrecipitationPreview || !generationPrecipitationPreviewImage) return;

  generationPrecipitationPreview.classList.remove('loading', 'has-image', 'image-fallback');
  generationPrecipitationPreviewImage.src = '';
  generationPrecipitationPreviewImage.alt = 'Precipitation Preview';
}

function setPrecipitationPreviewLoading() {
  resetPrecipitationPreview();
  eventCreateUi.generationPrecipitationPreview?.classList.add('loading');
}

function updatePrecipitationSidePreview(textureUrl) {
  resetPrecipitationPreview();

  const { generationPrecipitationPreview, generationPrecipitationPreviewImage } = eventCreateUi;

  if (!generationPrecipitationPreview || !generationPrecipitationPreviewImage) return;

  if (textureUrl) {
    generationPrecipitationPreviewImage.crossOrigin = 'anonymous';
    generationPrecipitationPreviewImage.src = textureUrl || '';
    generationPrecipitationPreview.classList.add('has-image');
  }
}

// State
let isOpen = false;
let selectedEventType = null; // 'weather' | 'collection' | 'crafting'
let selectedLibraryCard = 'ai'; // 'ai' | event ID
let currentPanel = 'library'; // 'library' | 'event-type'
let weatherEvents = []; // User's event library
let loadingEventId = null;
let selectedEventForTrigger = null; // Event selected for triggering
let triggerCost = 200000; // Current trigger cost
let triggerCountdownRequestToken = 0;

const eventPreviewCache = new Map();

function normalizeWeatherEvents(events) {
  if (!Array.isArray(events)) return [];
  return events.map(normalizeWeatherEvent);
}

function normalizeWeatherEvent(event) {
  if (!event || typeof event !== 'object') return event;

  const normalized = {
    ...event,
    skybox: event?.skybox ? { ...event.skybox } : event?.skybox,
    precipitation: event?.precipitation ? { ...event.precipitation } : event?.precipitation
  };

  const skyboxData = normalized.skybox || {};
  const explicitThumb = skyboxData.thumbnailUrl || skyboxData.thumbnail || skyboxData.thumbUrl;
  normalized.__ui = {
    thumbnailTexture: explicitThumb || skyboxData.texture
  };

  return normalized;
}

function getEventThumbnailUrl(event) {
  if (!event || event.isLoading) return '';
  const thumb = event.__ui?.thumbnailTexture;
  return thumb || '';
}

function getEventPreviewAssets(event) {
  if (!event || event.isLoading) {
    return { skyboxUrl: '', precipitationUrl: '' };
  }

  const cacheKey = event.id || JSON.stringify(event);
  const cached = eventPreviewCache.get(cacheKey);
  if (cached) return cached;

  const skyboxUrl = event.skybox?.texture || '';
  const precipitationUrl = event.precipitation?.texture || '';

  const assets = { skyboxUrl, precipitationUrl };
  eventPreviewCache.set(cacheKey, assets);
  return assets;
}

// Called only once when the behavior is instantiated
this.init = function (_game) {
  game = _game;
  inputManager = _game?.inputManager;
  multiplayerState = _game?.multiplayerState;

  // Load event type images from attributes
  weatherEventImage = this.attributes.weatherEventImage;
  collectionEventImage = this.attributes.collectionEventImage;
  craftingEventImage = this.attributes.craftingEventImage;
  aiPreviewImage = this.attributes.aiPreviewImage;
}

// Called when the behavior is added to the target
this.onAdded = function () {
  player = game.player;
  playerUuid = player.uuid;
  drawUI();
  setEventListeners();
  loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function () {
  detachUI();
  removeEventListeners();
}

//#region Event Listeners
function setEventListeners() {
  EventBus.instance.subscribe("toggle-event-create-modal", onToggleEventCreateModalEvent);
  EventBus.instance.subscribe("weather-event-creating", onWeatherEventCreatingEvent);
  EventBus.instance.subscribe("weather-event-created", onWeatherEventCreatedEvent);
  EventBus.instance.subscribe("weather-event-creation-failed", onWeatherEventCreationFailedEvent);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("toggle-event-create-modal", onToggleEventCreateModalEvent);
  EventBus.instance.unsubscribe("weather-event-creating", onWeatherEventCreatingEvent);
  EventBus.instance.unsubscribe("weather-event-created", onWeatherEventCreatedEvent);
  EventBus.instance.unsubscribe("weather-event-creation-failed", onWeatherEventCreationFailedEvent);
}

function onToggleEventCreateModalEvent(_, data) {
  const { toggle } = data;
  toggleEventCreateModal(toggle);
}

function onWeatherEventCreatingEvent(_, data) {
  const { tempEventId, eventName } = data;

  const loadingEvent = {
    id: tempEventId,
    name: eventName,
    isLoading: true,
    createdAt: Date.now(),
    skybox: {
      texture: '',
      fogEnabled: false
    },
    precipitation: {
      texture: '',
      color: '#FFFFFF'
    },
    mutation: {
      type: 'Halo',
      color: '#FFFFFF',
      emissive: false,
      useRainParticles: true
    },
    music: {
      enabled: false,
      audioUrl: ''
    }
  };

  weatherEvents.push(loadingEvent);
  loadingEventId = tempEventId;

  renderEventLibrary();
  selectLibraryCard(tempEventId);

  switchPanel('library');
}

function onWeatherEventCreatedEvent(_, data) {
  console.log('[EventCreateModal] Received weather-event-created event:', data);
  const { event } = data;
  const normalizedEvent = normalizeWeatherEvent(event);

  console.log('[EventCreateModal] Current loadingEventId:', loadingEventId);
  console.log('[EventCreateModal] Current weatherEvents:', weatherEvents);

  if (loadingEventId) {
    const loadingIndex = weatherEvents.findIndex(e => e.id === loadingEventId);
    console.log('[EventCreateModal] Loading event index:', loadingIndex);

    if (loadingIndex !== -1) {
      weatherEvents[loadingIndex] = normalizedEvent;
      console.log('[EventCreateModal] Replaced loading event with real event');
    } else {

      weatherEvents.push(normalizedEvent);
      console.log('[EventCreateModal] Loading event not found, added new event');
    }
    loadingEventId = null;
  } else {

    weatherEvents.push(normalizedEvent);
    console.log('[EventCreateModal] No loading event, added new event');
  }

  console.log('[EventCreateModal] Updated weatherEvents:', weatherEvents);
  renderEventLibrary();

  // Switch to the new event's preview
  selectLibraryCard(event.id);

  switchPanel('library');

  loadEventLibrary();
}

function onWeatherEventCreationFailedEvent(_, data) {
  if (loadingEventId) {
    weatherEvents = weatherEvents.filter(e => e.id !== loadingEventId);
    loadingEventId = null;
    renderEventLibrary();

    selectLibraryCard('ai');
    loadEventLibrary();
  }

  EventBus.instance.send("toggle-weather-create-modal", { toggle: false });
  
  const rawMessage = data?.message || "";
  const errorMessage = extractUserFriendlyError(rawMessage) || "Event generation failed.";
  const failedAssets = data?.data?.failedAssets?.join(', ') || '';
  
  const isDetailedError = errorMessage.toLowerCase().includes('rate limit') ||
                          errorMessage.toLowerCase().includes('timeout') ||
                          errorMessage.toLowerCase().includes('server error');
  const subInfo = isDetailedError
    ? "Please try again later."
    : (failedAssets ? `Failed to generate: ${failedAssets}. Please try again.` : "Please try again.");

  EventBus.instance.send("toggle-system-modal", {
    toggle: true,
    toggleBlurred: true,
    header: "Failed to Generate Event",
    mainInfo: errorMessage,
    subInfo: subInfo,
    confirmData: {
      text: "Return",
      action: () => {
        EventBus.instance.send("toggle-system-modal", {
          toggle: false,
          toggleBlurred: false
        });
      },
    },
    showLoading: false
  });
}

function extractUserFriendlyError(message) {
  if (!message || typeof message !== 'string') return '';
  
  let cleaned = message.replace(/^[A-Z_]+:\s*/i, '');
  
  if (cleaned.length > 0) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  
  return cleaned;
}

function onWeatherEventLibraryReceived(data) {
  console.log('[EventCreateModal] Received library data:', data);

  if (data.success) {
    loadingEventId = null;
    weatherEvents = normalizeWeatherEvents(data.data || []);
    console.log('[EventCreateModal] Set weatherEvents from library:', weatherEvents);
    renderEventLibrary();
  } else {
    console.error('Failed to load event library:', data.message);
  }
}
//#endregion

//#region UI
function drawUI() {
  const element = document.createElement("div");
  element.id = "ui-event-create-modal";
  element.classList.add("hud");
  element.classList.add("modal");
  element.innerHTML = eventCreateModalHtml;

  eventCreateUi.main = element.querySelector("#event-create-modal");
  eventCreateUi.libraryPanel = eventCreateUi.main.querySelector("#library-panel");
  eventCreateUi.eventTypePanel = eventCreateUi.main.querySelector("#event-type-panel");
  eventCreateUi.backBtn = eventCreateUi.main.querySelector(".back-btn");
  eventCreateUi.closeBtn = eventCreateUi.main.querySelector(".close-btn");
  eventCreateUi.continueBtn = eventCreateUi.main.querySelector("#continue-to-library-btn");
  eventCreateUi.libraryNavGrid = eventCreateUi.main.querySelector("#library-nav-grid");
  eventCreateUi.libraryAiContent = eventCreateUi.main.querySelector("#library-ai-content");
  eventCreateUi.libraryGenerationContent = eventCreateUi.main.querySelector("#library-generation-content");
  eventCreateUi.generationMainPreview = eventCreateUi.main.querySelector("#generation-main-preview");
  eventCreateUi.generationMainPreviewImage = eventCreateUi.main.querySelector("#generation-main-preview-image");
  eventCreateUi.generationMainPreviewLoading = eventCreateUi.main.querySelector("#generation-main-preview-loading");
  eventCreateUi.generationMainPreviewBlocked = eventCreateUi.main.querySelector("#generation-main-preview-blocked");
  eventCreateUi.generationMusicPreview = eventCreateUi.main.querySelector("#generation-music-preview");
  eventCreateUi.generationPrecipitationPreview = eventCreateUi.main.querySelector("#generation-precipitation-preview");
  eventCreateUi.generationPrecipitationPreviewImage = eventCreateUi.main.querySelector("#generation-precipitation-preview-image");
  eventCreateUi.selectEventBtn = eventCreateUi.main.querySelector("#select-event-btn");

  // Confirmation modal elements
  eventCreateUi.confirmationModal = eventCreateUi.main.querySelector("#trigger-confirmation-modal");
  eventCreateUi.triggerConfirmCost = eventCreateUi.main.querySelector("#trigger-confirm-cost");
  eventCreateUi.triggerCancelBtn = eventCreateUi.main.querySelector("#trigger-cancel-btn");
  eventCreateUi.triggerConfirmBtn = eventCreateUi.main.querySelector("#trigger-confirm-btn");
  eventCreateUi.cooldownInfo = eventCreateUi.main.querySelector("#cooldown-info");
  eventCreateUi.cooldownTime = eventCreateUi.main.querySelector("#cooldown-time");
  eventCreateUi.triggerLoadingOverlay = eventCreateUi.main.querySelector("#trigger-loading-overlay");
  eventCreateUi.triggerCountdownTime = eventCreateUi.main.querySelector("#trigger-countdown-time");
  eventCreateUi.queueStatus = eventCreateUi.main.querySelector("#queue-status");

  setupImageFallback(eventCreateUi.generationMainPreviewImage, eventCreateUi.generationMainPreview);
  setupImageFallback(eventCreateUi.generationPrecipitationPreviewImage, eventCreateUi.generationPrecipitationPreview);

  // Set event type images
  const weatherCard = eventCreateUi.main.querySelector("#weather-event-card .icon");
  const collectionCard = eventCreateUi.main.querySelector("#collection-event-card .icon");
  const craftingCard = eventCreateUi.main.querySelector("#crafting-event-card .icon");

  if (weatherCard) weatherCard.src = weatherEventImage || "";
  if (collectionCard) collectionCard.src = collectionEventImage || "";
  if (craftingCard) craftingCard.src = craftingEventImage || "";

  // Set library AI preview image
  const aiPreview = eventCreateUi.main.querySelector("#library-ai-preview");
  if (aiPreview) aiPreview.src = aiPreviewImage || "";

  element.addEventListener("pointerenter", () => {
    globalThis.hoverUi = eventCreateUi.main.id;
  });
  element.addEventListener("pointerleave", () => {
    globalThis.hoverUi = undefined;
  });

  eventCreateUi.closeBtn.addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    toggleEventCreateModal(false);
  });

  // Back button
  eventCreateUi.backBtn.addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();

    if (currentPanel === 'library') {
      // Go back to AI Create Modal
      toggleEventCreateModal(false);
      EventBus.instance.send("toggle-ai-create-modal", { toggle: true });
    } else if (currentPanel === 'event-type') {
      // Go back to library
      switchPanel('library');
    }
  });

  // Event type card selection
  eventCreateUi.main.querySelector("#weather-event-card").addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    selectEventType('weather');
  });

  eventCreateUi.main.querySelector("#collection-event-card").addEventListener("click", (e) => {
    // Disabled
    e.preventDefault();
  });

  eventCreateUi.main.querySelector("#crafting-event-card").addEventListener("click", (e) => {
    // Disabled
    e.preventDefault();
  });

  element.querySelector('[data-card-type="ai"]').addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    selectLibraryCard('ai');
  });

  // Library: Select event button
  eventCreateUi.selectEventBtn.addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();

    if (selectedLibraryCard === 'ai') {
      switchPanel('event-type');
    } else {
      const event = weatherEvents.find(e => e.id === selectedLibraryCard);
      if (event) {
        showTriggerConfirmation(event);
      }
    }
  });

  eventCreateUi.continueBtn.addEventListener("click", () => {
    if (selectedEventType) {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      toggleEventCreateModal(false);
      EventBus.instance.send("toggle-weather-create-modal", { toggle: true });
    }
  });

  element.querySelector("#confirmation-close-btn").addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    hideTriggerConfirmation();
  });

  eventCreateUi.triggerCancelBtn.addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    hideTriggerConfirmation();
  });

  eventCreateUi.triggerConfirmBtn.addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    confirmTriggerEvent();
  });

  // UI Parent
  globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

  toggleEventCreateModal(false, false);

  const style = document.createElement("style");
  style.id = "event-create-modal-style";
  style.textContent = eventCreateModalStyle;
  document.head.appendChild(style);
}

function detachUI() {
  const styleTag = document.querySelector('#event-create-modal-style');
  if (styleTag)
    styleTag.remove();
}

function toggleEventCreateModal(toggle, playAudio = true) {
  if (!eventCreateUi?.main)
    return;

  const wasOpen = isOpen;
  eventCreateUi.main.style.display = toggle ? "flex" : "none";
  isOpen = toggle;

  if (toggle && !wasOpen) {
    EventBus.instance.send("teleport-buttons:visible", { visible: false });
    lockGameplayInput();
    if (globalThis.hoverUi === eventCreateUi.main?.id) {
      globalThis.hoverUi = undefined;
    }
  } else if (!toggle && wasOpen) {
    EventBus.instance.send("teleport-buttons:visible", { visible: true });
    unlockGameplayInput();
  }

  if (toggle) {
    if (eventCreateUi.libraryPanel) {
      eventCreateUi.libraryPanel.style.display = '';
    }
    if (eventCreateUi.confirmationModal) {
      eventCreateUi.confirmationModal.style.display = 'none';
    }

    // Load event library and start at library panel
    if (!loadingEventId) {
      loadEventLibrary();
    }
    switchPanel('library');
    selectedEventType = null; // Reset selection

    // Reset continue button to disabled state
    eventCreateUi.continueBtn.classList.add('disabled');

    // Clear any previous selections
    const weatherCard = eventCreateUi.main.querySelector("#weather-event-card");
    const collectionCard = eventCreateUi.main.querySelector("#collection-event-card");
    const craftingCard = eventCreateUi.main.querySelector("#crafting-event-card");
    weatherCard?.classList.remove('selected');
    collectionCard?.classList.remove('selected');
    craftingCard?.classList.remove('selected');
  }

  if (playAudio) {
    if (toggle) {
      openUiAudio?.stop();
      openUiAudio?.play();
    } else {
      closeAudio?.stop();
      closeAudio?.play();
    }
  }
}

function lockGameplayInput() {
  inputManager?.pause?.();
  globalThis.canInteract = false;
  globalThis.blockHotbarKeys = true;
  globalThis.blockItem = true;
  EventBus.instance.send("touchControls:disable");
}

function unlockGameplayInput() {
  inputManager?.resume?.();
  globalThis.canInteract = true;
  globalThis.blockHotbarKeys = false;
  globalThis.blockItem = false;
  EventBus.instance.send("touchControls:enable");
}

function selectEventType(type) {
  selectedEventType = type;

  // Update card selection visuals
  const weatherCard = eventCreateUi.main.querySelector("#weather-event-card");
  const collectionCard = eventCreateUi.main.querySelector("#collection-event-card");
  const craftingCard = eventCreateUi.main.querySelector("#crafting-event-card");

  weatherCard.classList.remove('selected');
  collectionCard.classList.remove('selected');
  craftingCard.classList.remove('selected');

  if (type === 'weather') weatherCard.classList.add('selected');
  else if (type === 'collection') collectionCard.classList.add('selected');
  else if (type === 'crafting') craftingCard.classList.add('selected');

  // Enable continue button
  eventCreateUi.continueBtn.classList.remove('disabled');
}

function switchPanel(panelName) {
  currentPanel = panelName;

  // Hide all panels
  eventCreateUi.libraryPanel.classList.remove('active');
  eventCreateUi.libraryPanel.classList.add('inactive');
  eventCreateUi.libraryPanel.style.display = '';
  eventCreateUi.eventTypePanel.classList.remove('active');
  eventCreateUi.eventTypePanel.classList.add('inactive');
  eventCreateUi.eventTypePanel.style.display = '';

  // Show selected panel
  if (panelName === 'library') {
    eventCreateUi.libraryPanel.classList.remove('inactive');
    eventCreateUi.libraryPanel.classList.add('active');
    eventCreateUi.backBtn.style.display = 'flex';
  } else if (panelName === 'event-type') {
    eventCreateUi.eventTypePanel.classList.remove('inactive');
    eventCreateUi.eventTypePanel.classList.add('active');
    eventCreateUi.backBtn.style.display = 'flex';
  }
}

function renderEventLibrary() {
  const existingCards = eventCreateUi.libraryNavGrid.querySelectorAll('.library-nav-card.generation-card');
  const previousSelection = selectedLibraryCard;
  existingCards.forEach(card => card.remove());

  const orderedEvents = [...weatherEvents];
  orderedEvents.reverse();

  orderedEvents.forEach(event => {
    const card = createLibraryNavCard(event);
    eventCreateUi.libraryNavGrid.appendChild(card);
  });

  let selectionTarget = previousSelection;
  const isGenerationSelection = selectionTarget && selectionTarget !== 'ai';
  const hasGenerationCard = isGenerationSelection
    ? weatherEvents.some(event => event.id === selectionTarget)
    : false;

  if (!selectionTarget || (isGenerationSelection && !hasGenerationCard)) {
    selectionTarget = 'ai';
  }

  selectLibraryCard(selectionTarget);
}

function createLibraryNavCard(event) {
  const div = document.createElement('div');
  div.className = 'library-nav-card generation-card';
  div.dataset.cardType = 'generation';
  div.dataset.eventId = event.id;

  if (event.isLoading) {
    div.classList.add('loading');
    div.innerHTML = `
      <svg viewBox="0 0 128 128" fill="none" style="width: 64px; height: 64px;">
        <g class="star star-1">
          <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
        </g>
        <g class="star star-2">
          <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
        </g>
      </svg>
    `;
  } else {
    const thumbnailUrl = getEventThumbnailUrl(event);
    if (thumbnailUrl) {
      const img = document.createElement('img');
      img.className = 'library-nav-card-image';
      img.crossOrigin = 'anonymous';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = event.name || 'Weather Event Skybox Thumbnail';
      setupImageFallback(img, div);
      img.src = thumbnailUrl;
      div.appendChild(img);
    } else if (event.skybox?.texture) {
      const img = document.createElement('img');
      img.className = 'library-nav-card-image';
      img.crossOrigin = 'anonymous';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = event.name || 'Weather Event Skybox';
      setupImageFallback(img, div);
      img.src = event.skybox.texture || '';
      div.appendChild(img);
    } else {
      div.classList.add('empty');
      div.textContent = '🌥️';
    }
  }

  if (!div.hasChildNodes()) {
    const img = document.createElement('img');
    img.className = 'library-nav-card-image';
    img.crossOrigin = 'anonymous';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = event.name || 'Weather Event Skybox';
    setupImageFallback(img, div);
    img.src = event.skybox?.texture || '';
    div.appendChild(img);
  }

  div.addEventListener('click', () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    selectLibraryCard(event.id);
  });

  return div;
}

const selectButtonLabels = {
  ai: 'CREATE EVENT',
  generation: 'SELECT EVENT'
};

function getSelectButtonLabel(cardType) {
  return selectButtonLabels[cardType] || selectButtonLabels.generation;
}

function selectLibraryCard(cardId) {
  selectedLibraryCard = cardId;

  const allCards = eventCreateUi.libraryNavGrid.querySelectorAll('.library-nav-card');
  allCards.forEach(card => card.classList.remove('selected'));

  if (cardId === 'ai') {
    const aiCard = eventCreateUi.libraryNavGrid.querySelector('[data-card-type="ai"]');
    aiCard?.classList.add('selected');
    showLibraryAiContent();
  } else {
    const genCard = eventCreateUi.libraryNavGrid.querySelector(`[data-event-id="${cardId}"]`);
    genCard?.classList.add('selected');

    const event = weatherEvents.find(e => e.id === cardId);
    if (event) {
      showLibraryGenerationContent(event);
    }
  }
}

function showLibraryAiContent() {
  eventCreateUi.libraryAiContent.style.display = 'flex';
  eventCreateUi.libraryGenerationContent.style.display = 'none';
  eventCreateUi.selectEventBtn.textContent = getSelectButtonLabel('ai');
  eventCreateUi.selectEventBtn.disabled = false;
  resetPrecipitationPreview();
  setMainPreviewBlocked();
  stopMusicPreview();
}

function showLibraryGenerationContent(event) {
  eventCreateUi.libraryAiContent.style.display = 'none';
  eventCreateUi.libraryGenerationContent.style.display = 'flex';
  const eventName = eventCreateUi.main.querySelector('#selected-event-name');
  const eventType = eventCreateUi.main.querySelector('#selected-event-type');

  if (eventName) {
    eventName.textContent = event.name || 'Unnamed Event';
  }

  if (eventType) {
    eventType.textContent = `Event Type: Weather`;
  }

  eventCreateUi.selectEventBtn.textContent = getSelectButtonLabel('generation');

  if (event.isLoading) {
    setMainPreviewLoading();
    setPrecipitationPreviewLoading();
    eventCreateUi.selectEventBtn.disabled = true;
  } else {
    const { skyboxUrl, precipitationUrl } = getEventPreviewAssets(event);
    setMainPreviewImage(skyboxUrl);
    if (eventCreateUi.generationMainPreviewImage) {
      eventCreateUi.generationMainPreviewImage.alt = event.name || 'Weather Event Skybox';
    }
    updatePrecipitationSidePreview(precipitationUrl || null);
    eventCreateUi.selectEventBtn.disabled = !skyboxUrl;
  }

  setupMusicPreview(event);
}

function getEventPreviewAssets(event) {
  const skyboxUrl = event.skybox?.texture || null;
  const precipitationUrl = event.precipitation?.texture || null;
  return { skyboxUrl, precipitationUrl };
}

//#endregion

//#region Music Preview
function setupMusicPreview(event) {
  if (!eventCreateUi.generationMusicPreview) {
    return;
  }

  eventCreateUi.generationMusicPreview.classList.remove('preview-active');
  eventCreateUi.generationMusicPreview.onclick = null;

  if (!event?.music?.enabled || !event?.music?.audioUrl) {
    eventCreateUi.generationMusicPreview.classList.add('disabled');
    return;
  }

  eventCreateUi.generationMusicPreview.classList.remove('disabled');
  eventCreateUi.generationMusicPreview.onclick = () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    handleMusicPreview(event.music);
  };
}

function handleMusicPreview(musicData) {
  if (isMusicPreviewActive) {
    stopMusicPreview({ resumeBgm: true });
    return;
  }

  if (!musicData?.audioUrl) {
    return;
  }

  previousBgmId = getCurrentBgmId();
  playMusicPreview(musicData);
}

function playMusicPreview(musicData) {
  try {
    stopMusicPreview();

    const camera = game?.camera;
    if (!camera || typeof THREE === 'undefined') {
      console.warn('[EventCreateModal] Unable to access camera/THREE for music preview');
      return;
    }

    if (typeof globalThis.stopMusic === 'function') {
      globalThis.stopMusic(0.5);
    }

    const listener = camera.children.find(child => child instanceof THREE.AudioListener) || new THREE.AudioListener();
    if (!camera.children.includes(listener)) {
      camera.add(listener);
    }

    const previewAudio = new THREE.Audio(listener);
    const audioLoader = new THREE.AudioLoader();
    const fullMusicUrl = musicData.audioUrl.startsWith('http')
      ? musicData.audioUrl
      : `${globalThis.endpointUrl}${musicData.audioUrl}`;

    audioLoader.load(
      fullMusicUrl,
      (buffer) => {
        previewAudio.setBuffer(buffer);
        previewAudio.setLoop(false);

        const gain = previewAudio.getOutput().gain;
        const ctx = previewAudio.context;
        const shouldMute = typeof globalThis.getMute === 'function' ? !!globalThis.getMute() : false;
        const targetVolume = THREE.MathUtils.clamp(musicData.volume ?? 0.5, 0, 1);

        gain.cancelScheduledValues(ctx.currentTime);
        gain.setValueAtTime(0, ctx.currentTime);
        if (!shouldMute) {
          gain.linearRampToValueAtTime(targetVolume, ctx.currentTime + 0.25);
        }
        previewAudio.play();

        musicPreviewAudio = previewAudio;
        isMusicPreviewActive = true;
        eventCreateUi.generationMusicPreview?.classList.add('preview-active');

        musicPreviewTimer = setTimeout(() => {
          stopMusicPreview({ resumeBgm: true });
        }, 10_000);
      },
      undefined,
      (error) => {
        console.error('[EventCreateModal] Failed to load music preview:', error);
        stopMusicPreview({ resumeBgm: true });
      }
    );
  } catch (error) {
    console.error('[EventCreateModal] Error playing music preview:', error);
    stopMusicPreview({ resumeBgm: true });
  }
}

function stopMusicPreview({ resumeBgm = false } = {}) {
  if (musicPreviewTimer) {
    clearTimeout(musicPreviewTimer);
    musicPreviewTimer = undefined;
  }

  if (musicPreviewAudio) {
    try {
      if (musicPreviewAudio.isPlaying) {
        musicPreviewAudio.stop();
      }
    } catch (err) {
      console.error('[EventCreateModal] Error stopping preview audio:', err);
    }
    if (musicPreviewAudio.parent) {
      musicPreviewAudio.parent.remove(musicPreviewAudio);
    }
    musicPreviewAudio = undefined;
  }

  if (isMusicPreviewActive && resumeBgm) {
    resumePreviousMusic();
  }

  isMusicPreviewActive = false;
  eventCreateUi.generationMusicPreview?.classList.remove('preview-active');
}

function resumePreviousMusic() {
  try {
    if (previousBgmId && typeof globalThis.playMusic === 'function') {
      globalThis.playMusic(previousBgmId);
    } else if (typeof EventBus?.instance?.send === 'function') {
      EventBus.instance.send('weather/request-resume-music');
    }
  } catch (error) {
    console.error('[EventCreateModal] Failed to resume previous music:', error);
  } finally {
    previousBgmId = null;
  }
}

function getCurrentBgmId() {
  try {
    if (typeof EventBus?.instance?.send === 'function') {
      const state = globalThis?.currentBgmState;
      if (state?.id) return state.id;
    }
  } catch (err) {
    console.warn('[EventCreateModal] Unable to read current BGM id', err);
  }
  return null;
}
//#endregion

//#region API Functions
async function loadEventLibrary() {
  player.userData.sendWsMessage("api:weatherEvent:getLibrary", {
    userId: playerUuid
  }, (response) => {
    onWeatherEventLibraryReceived(response);
  });
}

function showTriggerConfirmation(event) {
  selectedEventForTrigger = event;

  eventCreateUi.libraryPanel.style.display = 'none';
  
  eventCreateUi.confirmationModal.style.display = 'flex';

  const eventNameDisplay = eventCreateUi.main.querySelector("#event-name-display");
  if (eventNameDisplay) {
    eventNameDisplay.textContent = event.name || "Custom Weather Event";
  }

  const playcoinIcon = eventCreateUi.main.querySelector(".coin-icon-small");
  if (playcoinIcon) {
    playcoinIcon.src = resolveAssetUrl("images/icons/ico_3D_playcoin.png");
  }

  try {
    player.userData.sendWsMessage("api:weatherEvent:getTriggerStatus", { userId: playerUuid }, (res) => {
      if (res?.success && typeof res?.data?.requiredCost === 'number') {
        triggerCost = res.data.requiredCost;
        if (eventCreateUi?.triggerConfirmCost) {
          eventCreateUi.triggerConfirmCost.textContent = triggerCost.toLocaleString();
        }
      }
    });
  } catch (_) {}

  {
    if (eventCreateUi?.triggerConfirmCost) {
      eventCreateUi.triggerConfirmCost.textContent = triggerCost.toLocaleString();
    }
  }

  eventCreateUi.cooldownInfo.style.display = 'none';

  setTriggerCountdownLoading();
  const roomId = globalThis.roomId || 'global';
  requestTriggerCountdownPreview(roomId);
}

function hideTriggerConfirmation({ restoreLibrary = true } = {}) {
  eventCreateUi.confirmationModal.style.display = 'none';
  eventCreateUi.triggerLoadingOverlay.style.display = 'none';
  eventCreateUi.triggerConfirmBtn.disabled = false;
  eventCreateUi.triggerCancelBtn.disabled = false;
  selectedEventForTrigger = null;
  
  if (restoreLibrary) {
    eventCreateUi.libraryPanel.style.display = '';
  }
}

function setTriggerCountdownLoading() {
  if (eventCreateUi.triggerCountdownTime) {
    eventCreateUi.triggerCountdownTime.textContent = '--:--';
  }
  if (eventCreateUi.queueStatus) {
    eventCreateUi.queueStatus.textContent = 'Calculating queue…';
    eventCreateUi.queueStatus.style.display = 'block';
  }
}

function setTriggerCountdownError(message) {
  if (eventCreateUi.triggerCountdownTime) {
    eventCreateUi.triggerCountdownTime.textContent = '--:--';
  }
  if (eventCreateUi.queueStatus) {
    eventCreateUi.queueStatus.textContent = message || 'Unable to load queue status.';
    eventCreateUi.queueStatus.style.display = 'block';
  }
}

function requestTriggerCountdownPreview(roomId) {
  if (!player?.userData?.sendWsMessage) {
    setTriggerCountdownError();
    return;
  }

  const requestToken = ++triggerCountdownRequestToken;

  try {
    player.userData.sendWsMessage("api:weatherSchedule:get", { roomId }, (response) => {
      if (requestToken !== triggerCountdownRequestToken) {
        return;
      }

      if (response?.success && response?.data?.schedule) {
        const preview = calculateCustomTriggerPreview(response.data.schedule);
        if (preview) {
          applyTriggerCountdownPreview(preview);
          return;
        }
      }

      setTriggerCountdownError(response?.message ? `Unable to load queue status: ${response.message}` : undefined);
    });
  } catch (err) {
    setTriggerCountdownError();
  }
}

function applyTriggerCountdownPreview(preview) {
  if (eventCreateUi.triggerCountdownTime) {
    eventCreateUi.triggerCountdownTime.textContent = formatCountdown(preview.countdownSeconds);
  }

  if (eventCreateUi.queueStatus) {
    if (preview.queuePosition > 0) {
      const plural = preview.queuePosition === 1 ? '' : 's';
      eventCreateUi.queueStatus.textContent = `${preview.queuePosition} event${plural} currently queued.`;
    } else {
      eventCreateUi.queueStatus.textContent = 'This event will start immediately.';
    }
    eventCreateUi.queueStatus.style.display = 'block';
  }
}

function formatCountdown(totalSeconds) {
  const safeSeconds = Math.max(0, Number.isFinite(totalSeconds) ? totalSeconds : 0);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function calculateCustomTriggerPreview(schedule) {
  if (!schedule) return null;

  const active = schedule.active || null;
  const queue = Array.isArray(schedule.queue) ? schedule.queue : [];
  const now = Date.now();
  const leadMs = MIN_CUSTOM_EVENT_LEAD_SECONDS * 1000;

  let cursor = now;
  let eventsAhead = 0;

  const activeIsPreemptibleNormal = !!(active && active.kind === 'Normal');

  if (active && !activeIsPreemptibleNormal) {
    eventsAhead += 1;
    const activeStart = Math.max(now, active.startAtEpochMs || now);
    const activeDuration = active.durationMs || DEFAULT_CUSTOM_EVENT_DURATION_MS;
    if (active.state === 'active') {
      const activeEnd = (active.startAtEpochMs || now) + activeDuration;
      cursor = Math.max(cursor, activeEnd);
    } else if (active.state === 'scheduled') {
      cursor = activeStart + activeDuration;
    } else {
      cursor = Math.max(cursor, activeStart);
    }
  } else {
    cursor = now;
  }

  for (const entry of queue) {
    const entryDuration = entry?.durationMs || DEFAULT_CUSTOM_EVENT_DURATION_MS;
    const entryStart = Math.max(cursor, entry?.startAtEpochMs || cursor);
    cursor = entryStart + entryDuration;
    eventsAhead += 1;
  }

  const predictedStart = Math.max(cursor, now + leadMs);
  const countdownSeconds = Math.max(0, Math.ceil((predictedStart - now) / 1000));

  return {
    countdownSeconds,
    queuePosition: eventsAhead,
    startsAtEpochMs: predictedStart,
  };
}

function confirmTriggerEvent() {
  if (!selectedEventForTrigger) {
    console.error('[EventCreateModal] No event selected for triggering');
    return;
  }

  eventCreateUi.triggerLoadingOverlay.style.display = 'flex';
  eventCreateUi.triggerConfirmBtn.disabled = true;
  eventCreateUi.triggerCancelBtn.disabled = true;

  const roomId = globalThis.roomId || 'global';

  player.userData.sendWsMessage("api:weatherEvent:trigger", {
    eventId: selectedEventForTrigger.id,
    roomId
  }, (response) => {
    onWeatherEventTriggered(response);
  });
}

function onWeatherEventTriggered(data) {
  eventCreateUi.triggerLoadingOverlay.style.display = 'none';

  eventCreateUi.triggerConfirmBtn.disabled = false;
  eventCreateUi.triggerCancelBtn.disabled = false;

  if (data.success) {
    console.log('Weather event triggered successfully:', data.data);
    console.log('>>>[WeatherSync] Weather event triggered, broadcasting via multiplayerStatee', {
      eventId: data.data?.event?.id,
      eventName: data.data?.event?.name,
      hasSchedule: !!data.data?.schedule
    });

    // Broadcast weather event to all players in multiplayer instance via setPlayerData
    if (game?.multiplayerState) {
      try {
        const scheduleData = data.data?.schedule;
        if (scheduleData?.schedule?.active) {
          const activeEvent = scheduleData.schedule.active;
          if (activeEvent?.kind === 'Custom' && activeEvent?.event) {
            const broadcastData = {
              weatherId: activeEvent.weatherId,
              state: activeEvent.state,
              kind: activeEvent.kind,
              event: activeEvent.event,
              schedule: scheduleData
            };
            game.multiplayerState.setPlayerData('CustomWeatherEvent', JSON.stringify(broadcastData));
            console.log('>>>[WeatherSync] Broadcasted weather event via multiplayer setPlayerData', {
              eventName: activeEvent.event?.name,
              weatherId: activeEvent.weatherId,
              state: activeEvent.state
            });
          }
        }
      } catch (error) {
        console.error('>>>[WeatherSync] Error broadcasting weather event via multiplayer', error);
      }
    }

    if (typeof data?.data?.remainingPlaycoins === 'number') {
      globalThis.userModel.playcoins = data.data.remainingPlaycoins;
      EventBus.instance.send("update-currency");
    }

    hideTriggerConfirmation({ restoreLibrary: false });

    toggleEventCreateModal(false);

    const countdownMinutes = Math.floor((data.data.countdownSeconds || 1200) / 60);
    EventBus.instance.send("show-announcement-notif", {
      id: "weather-event-triggered",
      notif: `<b>${data.data.event.name}</b> weather event starting in ${countdownMinutes} minutes!`,
      type: "update",
      isStackable: false
    });

    if (data.data.nextTriggerCost) {
      triggerCost = data.data.nextTriggerCost;
    }
  } else {
    console.error('Failed to trigger weather event:', data.message);

    if (data.code === 'WEATHER_EVENT_COOLDOWN_ACTIVE' && data.data) {
      const remainingMinutes = Math.ceil(data.data.remainingCooldownMinutes || 60);
      EventBus.instance.send("show-announcement-notif", {
        id: "weather-event-cooldown",
        notif: `Weather event on cooldown. Try again in <b>${remainingMinutes}</b> minutes.`,
        type: "error",
        isStackable: false
      });
      hideTriggerConfirmation();
    } else if (data.code === 'INSUFFICIENT_PLAYCOINS' && data.data?.required) {
      triggerCost = data.data.required;

      if (eventCreateUi?.triggerConfirmCost) {
        eventCreateUi.triggerConfirmCost.textContent = triggerCost.toLocaleString();
      }

      hideTriggerConfirmation();

      EventBus.instance.send("toggle-system-modal", {
        toggle: true,
        toggleBlurred: true,
        header: "Insufficient Funds",
        mainInfo: "Not enough playcoins",
        subInfo: null,
        confirmData: {
          text: "OK",
          action: () => {
            EventBus.instance.send("toggle-system-modal", {
              toggle: false,
              toggleBlurred: false
            });
          },
        },
        cancelData: null,
        showLoadingDisplay: false
      });
    } else {
      EventBus.instance.send("show-announcement-notif", {
        id: "weather-event-error",
        notif: `Failed to trigger weather event: ${data.message}`,
        type: "error",
        isStackable: false
      });
      hideTriggerConfirmation();
    }
  }
}
//#endregion

//#region Audio
async function loadAudio() {
  const [
    buttonClick,
    openUi,
    close
  ] = await Promise.all([
    globalThis.loadSound("SFX_BUTTON_CLICK_EVENT_CREATE_MODAL", "UI_2_3", "sfx", false),
    globalThis.loadSound("SFX_OPEN_UI_EVENT_CREATE_MODAL", "UI_2_4", "sfx", false),
    globalThis.loadSound("SFX_CLOSE_UI_EVENT_CREATE_MODAL", "UI_1_2", "sfx", false),
  ]);

  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}
//#endregion
