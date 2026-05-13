const weatherCreateModalStyle = `
    #ui-weather-create-modal {
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 1100px;
      height: 860px;
      z-index: 101;
    }

    @keyframes scrollGradient {
      0% { background-position: 0% 0%; }
      100% { background-position: 0% 100%; }
    }

    @keyframes starPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(0.8); }
    }

    .weather-create-modal {
      position: relative;
      display: flex;
      flex-direction: column;
      width: 1000px; 
      row-gap: 12px;
      font-weight: 400;
      font-size: 24px;
      padding: 96px 32px 32px 32px;
      pointer-events: all;
      background: #F5FBFF;
      border: 1px solid var(--Primary-Purple-100, #CFD3FF);
      border-radius: 20px;
      align-items: center;
      justify-content: flex-start;
      box-sizing: border-box;
      color: white;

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
          font-weight: 900;
          font-size: 48px;
          line-height: 100%;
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
        display: flex;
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

      .content-area {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        box-sizing: border-box;
        position: relative;
        row-gap: 0px;
        justify-content: center;
        align-items: center;
      }

      /* Mode Toggle */
      #mode-toggle {
        display: flex;
        gap: 8px;
        width: 100%;
        max-width: 1376px;
        margin-bottom: 16px;
      }

      #mode-toggle button {
        flex: 1;
        height: 56px;
        font-size: 24px;
        font-weight: 400;
        font-family: 'Baloo 2', sans-serif;
        border: 2px solid rgba(31, 23, 20, 0.25);
        border-radius: 8px;
        cursor: pointer;
        transition: all 0.2s;
        box-shadow: 0px 4px 0px 2px rgba(31, 23, 20, 0.25);
      }

      #mode-toggle button.active {
        background: var(--Neutral-400, #938F9E);
        color: white;
        border-color: rgba(31, 23, 20, 0.25);
        box-shadow: 0px 4px 0px 2px rgba(31, 23, 20, 0.25), inset 0px 0px 0px 2px rgba(0, 0, 0, 0.25);
      }

      #mode-toggle button:not(.active) {
        background: var(--Neutral-100, #F8F6FE);
        color: #938F9E;
        border-color: rgba(31, 23, 20, 0.25);
        box-shadow: 0px 4px 0px 2px rgba(31, 23, 20, 0.25), inset 0px 0px 0px 2px rgba(255, 255, 255, 0.5);
      }

      /* Event Name Section (Full Width) */
      .event-name-section {
        display: flex;
        flex-direction: column;
        row-gap: 8px;
        width: 100%;
        max-width: 1376px;
        margin-bottom: 0px;
      }

      .event-name-section .label {
        font-size: 24px;
        font-family: var(--ai-font-family);
        font-weight: 700;
        color: #161519;
      }

      .event-name-section input {
        width: 100%;
        height: 56px;
        padding: 12px;
        font-size: 28px;
        line-height: 100%;
        font-family: var(--ai-font-family);
        border: 2px solid var(--Neutral-200, #C9C7CF);
        border-radius: 8px;
        background: #F8F6FE1A;
        box-sizing: border-box;
        color: #161519;
      }

      .event-name-section input::placeholder {
        color: #161519;
        opacity: 0.5;
      }

      /* Simple Mode */
      .simple-mode-content {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 100%;
        row-gap: 16px;
        paint-order: var(--paint-fill-outer-stroke);
      }

      .prompt-area {
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: flex-start;
        column-gap: 32px;
        width: 100%;
        max-width: 1376px;
      }

      .left-inputs {
        display: flex;
        flex-direction: column;
        justify-content: center;
        row-gap: 16px;
        flex: 1;
      }

      .prompt-input {
        display: flex;
        flex-direction: column;
        row-gap: 4px;
        width: 100%;
        max-width: 672px;
        height: 273px;
        -webkit-text-stroke: 0px transparent;
        font-weight: 400;
      }

      .prompt-input .label {
        font-size: 24px;
        font-family: var(--ai-font-family);
        height: 30px;
        color: #161519;
      }

      .prompt-field-wrapper {
        position: relative;
        display: flex;
        width: 100%;
        height: 100%;
      }

      .prompt-field-wrapper .clear-icon {
        position: absolute;
        fill: #14100E;
        width: 32px;
        height: 32px;
        top: 8px;
        right: 8px;
        cursor: pointer;
        paint-order: normal;
        flex-shrink: 0;
      }

      .prompt-field {
        color: #F7F0E7;
        background: #F8F6FE1A;
        width: 100%;
        height: 100%;
        resize: none;
        border-radius: 8px;
        font-size: 28px;
        line-height: 100%;
        font-family: var(--ai-font-family);
        box-sizing: border-box;
        padding: 12px 44px 12px 12px;
        border: 2px solid var(--Neutral-200, #C9C7CF);
        color: #161519;
      }

      .prompt-field::placeholder {
        color: #161519;
        opacity: 0.5;
      }

      .ai-preview {
        display: flex;
        justify-content: center;
        align-items: center;
        width: 300px;
        height: 300px;
        min-width: 300px;
        min-height: 300px;
        flex-shrink: 0;
        background: var(--Primary-Purple-200, #919AFF);
        border-radius: 12px;
        flex-direction: column;
      }

      .ai-preview .icon {
        width: 128px;
        height: 128px;
      }

      .ai-preview #idle {
        display: flex;
      }

      .ai-preview #loading {
        display: none;
      }

      .ai-preview .loading-text {
        display: none;
        position: relative;
        top: 15px;
      }

      .ai-preview.loading {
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
      }

      .ai-preview.loading #idle {
        display: none;
      }

      .ai-preview.loading #loading {
        display: flex;
      }

      .ai-preview.loading .star {
        transform-origin: center;
        animation: starPulse 2s infinite ease-in-out;
      }

      .ai-preview.loading .star-1 {
        animation-delay: 0s;
      }

      .ai-preview.loading .star-2 {
        animation-delay: 1s;
      }

      .ai-preview.loading .loading-text {
        display: flex;
        position: relative;
        font-family: var(--ai-font-family);
        font-weight: 700;
        font-size: 24px;
        top: 15px;
      }

      .suggestions {
        display: flex;
        flex-direction: row;
        align-items: flex-start;
        gap: 16px;
        width: 100%;
        max-width: 1376px;
        flex-wrap: wrap;
      }

      .suggestion {
        display: flex;
        flex-direction: row;
        box-sizing: border-box;
        padding: 8px 12px;
        border: 1px solid #4E6AF5;
        border-radius: 20px;
        justify-content: flex-start;
        align-items: center;
        width: fit-content;
        max-width: 100%;
        column-gap: 8px;
        cursor: pointer;
      }

      .suggestion .icon {
        width: 24px;
        height: 24px;
        fill: #4E6AF5;
        flex-shrink: 0;
      }

      .suggestion .text {
        font-family: var(--ai-font-family);
        color: #4E6AF5;
        font-weight: 700;
        font-size: 18px;
        flex: 1;
        line-height: 1.2;
        word-wrap: break-word;
        overflow-wrap: break-word;
      }

      /* Create Button */
      .create-ai-btn {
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
      }

      .create-ai-btn .main-text {
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;
        height: 45px;
      }

      .create-ai-btn .main-text .text {
        display: flex;
        align-items: center;
        font-family: var(--ai-font-family);
        font-weight: 900;
        font-size: 36px;
        width: 100%;
        height: 100%;
        -webkit-text-stroke: 5px #161519;
      }

      .create-ai-btn .main-text .icon {
        width: 36px;
        height: 36px;
        fill: #F8F6FE;
        stroke: #161519;
        stroke-width: 16px;
      }

      .create-ai-btn .price-text {
        display: flex;
        align-items: center;
        font-family: var(--ai-font-family);
        font-weight: 900;
        font-size: 48px;
        height: 60px;
        -webkit-text-stroke: 5px #161519;
      }

      .create-ai-btn.disabled {
        opacity: 0.5;
        cursor: auto;
      }

      .nav-button {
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

      .nav-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .advanced-mode-content {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 100%;
        row-gap: 16px;
        color: black;
        paint-order: var(--paint-fill-outer-stroke);
      }

      .advanced-state {
        display: none;
        flex-direction: column;
        align-items: center;
        row-gap: 32px;
        width: 100%;
      }

      .advanced-state.active {
        display: flex;
      }

      .advanced-prompt-area {
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: flex-start;
        column-gap: 32px;
        width: 100%;
        max-width: 1376px;
      }

      .advanced-left {
        display: flex;
        flex-direction: column;
        justify-content: center;
        row-gap: 16px;
        flex: 1;
      }

      .advanced-preview {
        width: 300px;
        height: 300px;
        background: var(--Primary-Purple-200, #919AFF);
        border-radius: 12px;
        display: flex;
        justify-content: center;
        align-items: center;
        position: relative;
      }

      .advanced-preview.loading {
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
      }

      .advanced-preview svg {
        width: 128px;
        height: 128px;
      }

      .advanced-preview .loading-text {
        position: absolute;
        bottom: 40px;
        font-family: var(--ai-font-family);
        font-size: 24px;
        font-weight: 700;
        color: #F8F6FE;
        -webkit-text-stroke: 2px #161519;
      }

      .advanced-input-group {
        display: flex;
        flex-direction: column;
        justify-content: center;
        row-gap: 8px;
        width: 100%;
      }

      /* Color Selection - Full Width Below Preview */
      .advanced-color-section {
        display: flex;
        flex-direction: column;
        row-gap: 12px;
        width: 100%;
        max-width: 1376px;
      }

      .color-selection {
        display: flex;
        flex-direction: row;
        flex-wrap: nowrap;
        gap: 4px;
        justify-content: center;
        align-items: center;
      }

      .color-selection-row {
        display: contents;
      }

      .advanced-input-group textarea {
            color: #F7F0E7;
            background: #F8F6FE1A;
            width: 100%;
            height: 273px;
            resize: none;
            border-radius: 8px;
            font-size: 28px;
            line-height: 100%;
            font-family: var(--ai-font-family);
            box-sizing: border-box;
            padding: 12px;
            border: 2px solid var(--Neutral-200, #C9C7CF);
            color: #161519;
          }

          /* Reduce textarea height when checkbox is present */
          #advanced-state-1 .advanced-input-group textarea,
          #advanced-state-4 .advanced-input-group textarea {
            height: 205px;
          }

          .advanced-input-group textarea::placeholder {
            color: #161519;
            opacity: 0.5;
          }

          .advanced-input-group input[type="text"] {
            color: #161519;
            background: #F8F6FE1A;
            width: 100%;
            height: 56px;
            border-radius: 8px;
            font-size: 28px;
            line-height: 100%;
            font-family: var(--ai-font-family);
            box-sizing: border-box;
            padding: 12px;
            border: 2px solid var(--Neutral-200, #C9C7CF);
          }

          .advanced-input-group input[type="text"]::placeholder {
            color: #161519;
            opacity: 0.5;
          }

          .advanced-checkbox {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 18px;
            font-family: var(--ai-font-family);
            color: #161519;
          }

          .advanced-checkbox input[type="checkbox"] {
            appearance: none;
            -webkit-appearance: none;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            padding: 10px;
            gap: 10px;
            width: 32px;
            height: 32px;
            border: 3px solid #7B72F6;
            border-radius: 8px;
            flex: none;
            order: 0;
            flex-grow: 0;
            cursor: pointer;
            background: transparent;
            position: relative;
          }

          .advanced-checkbox input[type="checkbox"]:checked {
            background: #7B72F6;
            border: none;
          }

          .advanced-checkbox input[type="checkbox"]:checked::after {
            content: '';
            position: absolute;
            width: 18.43px;
            height: 14.59px;
            background: #F8F6FE;
            clip-path: polygon(0% 60%, 30% 100%, 100% 0%, 85% 0%, 30% 70%, 15% 60%);
          }

          /* Color Picker */
          .color-option {
            display: flex;
            justify-content: center;
            align-items: center;
            box-sizing: border-box;
            width: 63px;
            height: 63px;
            border-radius: 8px;
            box-shadow: 0px 4px 0px 1px #1F171440, 0px 8px 0px 0px #FFFFFF80 inset, 0px 0px 0px 2px #00000040 inset;
            cursor: pointer;
          }

          .color-option .block-icon {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 36px;
            height: 36px;
            fill: #AEABB6;
          }

          .color-option.selected {
            border: 4px solid var(--Primary-Purple-500, #6726FF);
          }

          .color-option.no-color { background: #FFFFFF; }
          .color-option.dark-gray { background: #505050; }
          .color-option.white { background: #FFFFFF; }
          .color-option.red { background: #F7311D; }
          .color-option.orange { background: #F38621; }
          .color-option.yellow { background: #FFC222; }
          .color-option.lime-green { background: #82C50A; }
          .color-option.dark-green { background: #26741D; }
          .color-option.cyan { background: #0EA3E0; }
          .color-option.blue { background: #1848A5; }
          .color-option.purple { background: #8947D4; }
          .color-option.brown { background: #392013; }
          .color-option.tan { background: #C88B6F; }

      @media (max-width: 768px) {
        .weather-create-modal {
          width: min(94vw, 960px);
          height: auto;
          padding: 120px 40px 40px 40px;
          row-gap: 20px;
        }

        .weather-create-modal .header {
          top: -78px;
          width: min(92vw, 875px);
          height: 155px;
          border-radius: 60px;
        }

        .weather-create-modal .header .text {
          font-size: 60px;
          -webkit-text-stroke: 6px #290F66;
        }

        .weather-create-modal .close-btn,
        .weather-create-modal .back-btn {
          top: -60px;
          width: 120px;
          height: 120px;
        }

        .weather-create-modal .close-btn .icon,
        .weather-create-modal .back-btn .icon {
          width: 70px;
          height: 70px;
          stroke-width: 8px;
        }

        .content-area {
          row-gap: 20px;
        }

        #mode-toggle {
          gap: 12px;
        }

        #mode-toggle button {
          height: 70px;
          font-size: 30px;
        }

        .event-name-section .label {
          font-size: 30px;
        }

        .event-name-section input {
          height: 70px;
          padding: 16px;
          font-size: 35px;
        }

        .simple-mode-content,
        .advanced-mode-content {
          row-gap: 20px;
        }

        .prompt-area,
        .advanced-prompt-area {
          flex-direction: row;
          align-items: flex-start;
          column-gap: 24px;
          row-gap: 0;
          flex-wrap: nowrap;
        }

        .left-inputs,
        .advanced-left {
          row-gap: 20px;
        }

        .prompt-input,
        .advanced-input-group {
          max-width: 100%;
        }

        .prompt-input {
          height: 341px;
        }

        .prompt-input .label,
        .advanced-input-group .label {
          font-size: 30px;
        }

        .prompt-field-wrapper .clear-icon {
          width: 40px;
          height: 40px;
        }

        .prompt-field,
        .advanced-input-group textarea {
          font-size: 35px;
          padding: 16px 54px 16px 16px;
        }

        #advanced-state-1 .advanced-input-group textarea,
        #advanced-state-4 .advanced-input-group textarea {
          height: 256px;
        }

        .suggestions {
          gap: 20px;
        }

        .suggestion {
          padding: 10px 16px;
          column-gap: 12px;
        }

        .suggestion .icon {
          width: 30px;
          height: 30px;
        }

        .suggestion .text {
          font-size: 22px;
        }

        .ai-preview .icon,
        .advanced-preview svg {
          width: 160px;
          height: 160px;
        }

        .ai-preview .loading-text,
        .advanced-preview .loading-text {
          font-size: 30px;
        }

        .create-ai-btn,
        .nav-button {
          width: min(100%, 750px);
        }

        .create-ai-btn {
          height: 170px;
        }

        .create-ai-btn .main-text {
          height: 56px;
        }

        .create-ai-btn .main-text .text {
          font-size: 45px;
        }

        .create-ai-btn .main-text .icon {
          width: 45px;
          height: 45px;
        }

        .create-ai-btn .price-text {
          font-size: 60px;
        }

        .nav-button {
          height: 120px;
          font-size: 60px;
        }

        .advanced-state {
          row-gap: 40px;
        }

        .advanced-checkbox {
          font-size: 22px;
          gap: 12px;
        }

        .advanced-checkbox input[type="checkbox"] {
          width: 40px;
          height: 40px;
        }

        .radio-group {
          gap: 16px;
        }

        .radio-option {
          font-size: 22px;
          padding: 10px 20px;
        }

        .radio-option input[type="radio"] {
          width: 40px;
          height: 40px;
        }

        .pagination-dots {
          gap: 8px;
        }

        .pagination-dot {
          width: 15px;
          height: 15px;
        }

        .pagination-dot.active {
          width: 20px;
          height: 20px;
        }

        .color-selection {
          flex-direction: column;
          gap: 12px;
        }

        .color-selection-row {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
        }
      }

          /* Radio Buttons */
          .radio-group {
            display: flex;
            flex-direction: row;
            gap: 12px;
            flex-wrap: wrap;
          }
      }

      .radio-option {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        font-family: var(--ai-font-family);
        font-size: 18px;
        color: #161519;
        background: transparent;
      }

      .radio-option input[type="radio"] {
        appearance: none;
        -webkit-appearance: none;
        box-sizing: border-box;
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;
        padding: 0px;
        gap: 10px;
        width: 32px;
        height: 32px;
        border: 3px solid #7B72F6;
        border-radius: 100px;
        flex: none;
        order: 0;
        flex-grow: 0;
        cursor: pointer;
        background: transparent;
      }

      .radio-option input[type="radio"]:checked {
        background: #7B72F6;
      }

      .radio-option.selected {
        border-color: transparent;
        background: transparent;
      }

      /* Pagination Dots */
      .pagination-dots {
        display: flex;
        gap: 6px;
        justify-content: center;
        align-items: center;
      }

      .pagination-dot {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: var(--Neutral-200, #C9C7CF);
        cursor: pointer;
      }

      .pagination-dot.active {
        background: var(--Primary-Purple-500, #6726FF);
        width: 16px;
        height: 16px;
      }



      .nav-button:hover {
        transform: scale(1.02);
      }

      .nav-button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
`;

const weatherCreateModalHtml = `
    <div id="weather-create-modal" class="weather-create-modal">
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
      <div class="content-area">
        <!-- Mode Toggle -->
        <div id="mode-toggle">
          <button id="simple-mode-btn" class="active">Simple Mode</button>
          <button id="advanced-mode-btn">Advanced Mode</button>
        </div>

        <!-- Simple Mode Content -->
        <div id="simple-mode-content" class="simple-mode-content">
          <!-- Event Name -->
          <div class="event-name-section">
            <div class="label">Event Name</div>
            <input type="text" id="event-name-input-simple" placeholder="Enter Event Name here" maxlength="24" />
          </div>
          <div class="prompt-area">
            <div class="left-inputs">
              <!-- Prompt Input -->
              <div class="prompt-input">
                <div class="label">AI Prompt</div>
                <div class="prompt-field-wrapper">
                  <textarea id="simple-prompt" class="prompt-field" placeholder="Describe the kind of Weather Event do you wish to create..." maxlength="500"></textarea>
                  <svg class="clear-icon" id="simple-clear-icon" viewBox="0 0 128 128" fill="none" style="display: none;">
                    <path d="M115 36.0684L87.0674 63.999L115 91.9337L91.9337 115L63.999 87.0674L36.0684 115L13 91.9337L40.9326 63.999L13 36.0684L36.0684 13L63.999 40.9326L91.9337 13L115 36.0684Z" fill="#14100E"/>
                  </svg>
                </div>
              </div>

            </div>

            <!-- AI Preview -->
            <div class="ai-preview" id="simple-ai-preview">
              <svg id="idle" class="icon" viewBox="0 0 128 128" fill="none">
                <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
                <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
              </svg>
              <svg id="loading" viewBox="0 0 128 128" fill="none">
                <path class="star star-1" d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
                <path class="star star-2" d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
              </svg>
              <div class="loading-text">Generating...</div>
            </div>
          </div>
          <!-- Suggestions Below 2-Column Layout -->
          <div class="suggestions">
            <div class="suggestion" data-suggestion="A glitter bomb downpour that turns everything into sparkling jewels and makes flowers burst with rainbow colors, with a pop music beat.">
              <svg class="icon" viewBox="0 0 128 128" fill="none">
                <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#4E6AF5"/>
              </svg>
              <span class="text">A glitter bomb downpour that turns everything into sparkling jewels and makes flowers burst with rainbow colors, with a pop music beat.</span>
            </div>
          </div>
          <div class="create-ai-btn" id="simple-create-btn">
            <div class="main-text">
              <span class="text">CREATE WITH AI</span>
              <svg class="icon" viewBox="0 0 128 128" fill="none">
                <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
                <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
              </svg>
            </div>
            <span class="price-text">FREE</span>
          </div>
        </div>

        <!-- Advanced Mode Content -->
        <div id="advanced-mode-content" class="advanced-mode-content" style="display: none;">
          <!-- State 1: Skybox -->
          <div class="advanced-state active" id="advanced-state-1">
            <!-- Event Name (Only in State 1) -->
            <div class="event-name-section">
              <div class="label">Event Name</div>
              <input type="text" id="event-name-input" placeholder="Enter Event Name here" maxlength="24" />
            </div>
            <div class="advanced-prompt-area">
              <div class="advanced-left">
                <div class="advanced-input-group">
                  <div class="label">Skybox AI Prompt</div>
                  <textarea id="skybox-prompt" placeholder="Describe your skybox texture idea..." maxlength="500"></textarea>
                </div>
                <label class="advanced-checkbox">
                  <input type="checkbox" id="fog-enabled" />
                  <span>Include Fog Effect</span>
                </label>
              </div>
              <div class="advanced-preview" id="advanced-preview-1">
                <svg class="icon" viewBox="0 0 128 128" fill="none">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
                  <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
                </svg>
              </div>
            </div>
            <!-- Suggestions Below 2-Column Layout -->
            <div class="suggestions">
              <div class="suggestion" data-suggestion="Dark brown clouds with streams of liquid chocolate falling from the clouds, cartoon style.">
                <svg class="icon" viewBox="0 0 128 128" fill="none">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#4E6AF5"/>
                </svg>
                <span class="text">Dark brown clouds with streams of liquid chocolate falling from the clouds, cartoon style.</span>
              </div>
            </div>
            <div class="pagination-dots">
              <div class="pagination-dot active" data-state="1"></div>
              <div class="pagination-dot" data-state="2"></div>
              <div class="pagination-dot" data-state="3"></div>
              <div class="pagination-dot" data-state="4"></div>
            </div>
            <button class="nav-button" id="next-btn-1">NEXT</button>
          </div>

          <!-- State 2: Precipitation -->
          <div class="advanced-state" id="advanced-state-2">
            <div class="advanced-prompt-area">
              <div class="advanced-left">
                <div class="advanced-input-group">
                  <div class="label">Precipitation AI Prompt</div>
                  <textarea id="precipitation-prompt" placeholder="Describe the precipitation of the weather..." maxlength="300"></textarea>
                </div>
              </div>
              <div class="advanced-preview" id="advanced-preview-2">
                <svg class="icon" viewBox="0 0 128 128" fill="none">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
                  <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
                </svg>
              </div>
            </div>
            <div class="suggestions">
              <div class="suggestion" data-suggestion="Crystal snowflakes">
                <svg class="icon" viewBox="0 0 128 128" fill="none">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#4E6AF5"/>
                </svg>
                <span class="text">Crystal snowflakes</span>
              </div>
              <div class="suggestion" data-suggestion="Raindrops made of chocolates">
                <svg class="icon" viewBox="0 0 128 128" fill="none">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#4E6AF5"/>
                </svg>
                <span class="text">Raindrops made of chocolates</span>
              </div>
            </div>
            <div class="advanced-color-section">
              <div class="color-selection">
                <div class="color-selection-row">
                  <div class="color-option no-color selected" data-color="no-color">
                    <svg class="block-icon" viewBox="0 0 128 128">
                      <path d="M63.9995 121.866C55.9995 121.866 48.4884 120.333 41.4661 117.266C34.4439 114.199 28.3106 110.044 23.0661 104.799C17.8217 99.555 13.6884 93.3995 10.6661 86.3328C7.64392 79.2662 6.13281 71.7328 6.13281 63.7328C6.13281 55.7328 7.64392 48.2439 10.6661 41.2661C13.6884 34.2884 17.8217 28.1995 23.0661 22.9995C28.3106 17.7995 34.4439 13.6884 41.4661 10.6661C48.4884 7.64392 55.9995 6.13281 63.9995 6.13281C71.9995 6.13281 79.5106 7.64392 86.5328 10.6661C93.555 13.6884 99.6884 17.7995 104.933 22.9995C110.177 28.1995 114.311 34.2884 117.333 41.2661C120.355 48.2439 121.866 55.7328 121.866 63.7328C121.866 71.7328 120.355 79.2662 117.333 86.3328C114.311 93.3995 110.177 99.555 104.933 104.799C99.6884 110.044 93.555 114.199 86.5328 117.266C79.5106 120.333 71.9995 121.866 63.9995 121.866ZM63.9995 105.066C68.0884 105.066 72.0884 104.511 75.9995 103.399C79.9106 102.288 83.4661 100.488 86.6662 97.9995L29.7328 41.1995C27.4217 44.5773 25.7106 48.1773 24.5995 51.9995C23.4884 55.8217 22.9328 59.7328 22.9328 63.7328C22.9328 75.1995 26.9328 84.955 34.9328 92.9995C42.9328 101.044 52.6217 105.066 63.9995 105.066ZM98.3995 86.2662C100.622 82.8884 102.288 79.2884 103.399 75.4661C104.511 71.6439 105.066 67.7328 105.066 63.7328C105.066 52.355 101.066 42.7106 93.0661 34.7995C85.0661 26.8884 75.3773 22.9328 63.9995 22.9328C59.9995 22.9328 56.1106 23.4439 52.3328 24.4661C48.555 25.4884 44.9773 27.1106 41.5995 29.3328L98.3995 86.2662Z"/>
                    </svg>
                  </div>
                  <div class="color-option dark-gray" data-color="dark-gray"></div>
                  <div class="color-option white" data-color="white"></div>
                  <div class="color-option red" data-color="red"></div>
                  <div class="color-option orange" data-color="orange"></div>
                  <div class="color-option yellow" data-color="yellow"></div>
                </div>
                <div class="color-selection-row">
                  <div class="color-option lime-green" data-color="lime-green"></div>
                  <div class="color-option dark-green" data-color="dark-green"></div>
                  <div class="color-option cyan" data-color="cyan"></div>
                  <div class="color-option blue" data-color="blue"></div>
                  <div class="color-option purple" data-color="purple"></div>
                  <div class="color-option brown" data-color="brown"></div>
                  <div class="color-option tan" data-color="tan"></div>
                </div>
              </div>
            </div>
            <div class="pagination-dots">
              <div class="pagination-dot" data-state="1"></div>
              <div class="pagination-dot active" data-state="2"></div>
              <div class="pagination-dot" data-state="3"></div>
              <div class="pagination-dot" data-state="4"></div>
            </div>
            <button class="nav-button" id="next-btn-2">NEXT</button>
          </div>

          <!-- State 3: Mutation -->
          <div class="advanced-state" id="advanced-state-3">
            <div class="advanced-prompt-area">
              <div class="advanced-left">
                <div class="advanced-input-group">
                  <div class="label">Mutation Name</div>
                  <input type="text" id="mutation-name-input" placeholder="Enter mutation name..." maxlength="24" />
                </div>
                <div class="advanced-input-group">
                  <div class="label">Mutation Type</div>
                  <div class="radio-group">
                    <label class="radio-option selected">
                      <input type="radio" name="mutation-type" value="Halo" checked />
                      <span>Halo</span>
                    </label>
                    <label class="radio-option">
                      <input type="radio" name="mutation-type" value="Swirl" />
                      <span>Swirl</span>
                    </label>
                    <label class="radio-option">
                      <input type="radio" name="mutation-type" value="Drip" />
                      <span>Drip</span>
                    </label>
                    <label class="radio-option">
                      <input type="radio" name="mutation-type" value="Burst" />
                      <span>Burst</span>
                    </label>
                    <label class="radio-option">
                      <input type="radio" name="mutation-type" value="Color" />
                      <span>Color</span>
                    </label>
                  </div>
                </div>
                <label class="advanced-checkbox">
                  <input type="checkbox" id="emissive-enabled" />
                  <span>Glow</span>
                </label>
                <label class="advanced-checkbox">
                  <input type="checkbox" id="rain-particles-enabled" checked />
                  <span>Use Rain Particles for VFX</span>
                </label>
              </div>
              <div class="advanced-preview" id="advanced-preview-3">
                <svg class="icon" viewBox="0 0 128 128" fill="none">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
                  <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
                </svg>
              </div>
            </div>
            <!-- Color Selection Below Preview -->
            <div class="advanced-color-section">
              <div class="color-selection">
                <div class="color-selection-row">
                  <div class="color-option no-color" data-color="no-color">
                    <svg class="block-icon" viewBox="0 0 128 128">
                      <path d="M63.9995 121.866C55.9995 121.866 48.4884 120.333 41.4661 117.266C34.4439 114.199 28.3106 110.044 23.0661 104.799C17.8217 99.555 13.6884 93.3995 10.6661 86.3328C7.64392 79.2662 6.13281 71.7328 6.13281 63.7328C6.13281 55.7328 7.64392 48.2439 10.6661 41.2661C13.6884 34.2884 17.8217 28.1995 23.0661 22.9995C28.3106 17.7995 34.4439 13.6884 41.4661 10.6661C48.4884 7.64392 55.9995 6.13281 63.9995 6.13281C71.9995 6.13281 79.5106 7.64392 86.5328 10.6661C93.555 13.6884 99.6884 17.7995 104.933 22.9995C110.177 28.1995 114.311 34.2884 117.333 41.2661C120.355 48.2439 121.866 55.7328 121.866 63.7328C121.866 71.7328 120.355 79.2662 117.333 86.3328C114.311 93.3995 110.177 99.555 104.933 104.799C99.6884 110.044 93.555 114.199 86.5328 117.266C79.5106 120.333 71.9995 121.866 63.9995 121.866ZM63.9995 105.066C68.0884 105.066 72.0884 104.511 75.9995 103.399C79.9106 102.288 83.4661 100.488 86.6662 97.9995L29.7328 41.1995C27.4217 44.5773 25.7106 48.1773 24.5995 51.9995C23.4884 55.8217 22.9328 59.7328 22.9328 63.7328C22.9328 75.1995 26.9328 84.955 34.9328 92.9995C42.9328 101.044 52.6217 105.066 63.9995 105.066ZM98.3995 86.2662C100.622 82.8884 102.288 79.2884 103.399 75.4661C104.511 71.6439 105.066 67.7328 105.066 63.7328C105.066 52.355 101.066 42.7106 93.0661 34.7995C85.0661 26.8884 75.3773 22.9328 63.9995 22.9328C59.9995 22.9328 56.1106 23.4439 52.3328 24.4661C48.555 25.4884 44.9773 27.1106 41.5995 29.3328L98.3995 86.2662Z"/>
                    </svg>
                  </div>
                  <div class="color-option dark-gray" data-color="dark-gray"></div>
                  <div class="color-option white" data-color="white"></div>
                  <div class="color-option red" data-color="red"></div>
                  <div class="color-option orange" data-color="orange"></div>
                  <div class="color-option yellow" data-color="yellow"></div>
                </div>
                <div class="color-selection-row">
                  <div class="color-option lime-green" data-color="lime-green"></div>
                  <div class="color-option dark-green" data-color="dark-green"></div>
                  <div class="color-option cyan" data-color="cyan"></div>
                  <div class="color-option blue" data-color="blue"></div>
                  <div class="color-option purple selected" data-color="purple"></div>
                  <div class="color-option brown" data-color="brown"></div>
                  <div class="color-option tan" data-color="tan"></div>
                </div>
              </div>
            </div>
            <div class="pagination-dots">
              <div class="pagination-dot" data-state="1"></div>
              <div class="pagination-dot" data-state="2"></div>
              <div class="pagination-dot active" data-state="3"></div>
              <div class="pagination-dot" data-state="4"></div>
            </div>
            <button class="nav-button" id="next-btn-3">NEXT</button>
          </div>

          <!-- State 4: Music -->
          <div class="advanced-state" id="advanced-state-4">
            <div class="advanced-prompt-area">
              <div class="advanced-left">
                <div class="advanced-input-group">
                  <div class="label">Music AI Prompt</div>
                  <textarea id="music-prompt" placeholder="Describe the background music of this event..." maxlength="500"></textarea>
                </div>
                <label class="advanced-checkbox">
                  <input type="checkbox" id="instrumental-enabled" checked />
                  <span>Instrumental</span>
                </label>
              </div>
              <div class="advanced-preview" id="advanced-preview-4">
                <svg class="icon" viewBox="0 0 128 128" fill="none">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
                  <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
                </svg>
              </div>
            </div>
            <!-- Suggestions Below 2-Column Layout -->
            <div class="suggestions">
              <div class="suggestion" data-suggestion="Calm piano melody">
                <svg class="icon" viewBox="0 0 128 128" fill="none">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#4E6AF5"/>
                </svg>
                <span class="text">Calm piano melody</span>
              </div>
              <div class="suggestion" data-suggestion="Epic orchestral score">
                <svg class="icon" viewBox="0 0 128 128" fill="none">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#4E6AF5"/>
                </svg>
                <span class="text">Epic orchestral score</span>
              </div>
              <div class="suggestion" data-suggestion="Glitch chip tune">
                <svg class="icon" viewBox="0 0 128 128" fill="none">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#4E6AF5"/>
                </svg>
                <span class="text">Glitch chip tune</span>
              </div>
            </div>
            <div class="pagination-dots">
              <div class="pagination-dot" data-state="1"></div>
              <div class="pagination-dot" data-state="2"></div>
              <div class="pagination-dot" data-state="3"></div>
              <div class="pagination-dot active" data-state="4"></div>
            </div>
            <div class="create-ai-btn" id="advanced-create-btn">
              <div class="main-text">
                <span class="text">CREATE WITH AI</span>
                <svg class="icon" viewBox="0 0 128 128" fill="none">
                  <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
                  <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
                </svg>
              </div>
              <span class="price-text">FREE</span>
            </div>
          </div>
        </div>

      </div>
    </div>
`;

// Game Properties
let game;
let player;
let playerUuid;
let inputManager;

// Attributes
let buttonClickAudio;
let openUiAudio;
let closeAudio;

// UI References
const weatherCreateUi = {
  main: undefined,
  backBtn: undefined,
  closeBtn: undefined,
  eventNameInputSimple: undefined,
  eventNameInputAdvanced: undefined,
  // Simple Mode
  simplePromptInput: undefined,
  simpleClearIcon: undefined,
  simpleAiPreview: undefined,
  simpleCreateBtn: undefined,
  // Advanced Mode
  advancedContent: undefined,
  skyboxPrompt: undefined,
  fogEnabled: undefined,
  precipitationPrompt: undefined,
  precipitationColor: undefined,
  mutationNameInput: undefined,
  mutationType: undefined,
  emissiveEnabled: undefined,
  rainParticlesEnabled: undefined,
  mutationColor: undefined,
  musicPrompt: undefined,
  instrumentalEnabled: undefined,
  advancedCreateBtn: undefined
};

// State
let isOpen = false;
let currentMode = 'simple'; // 'simple' | 'advanced'
let currentAdvancedState = 1; // 1-4 for advanced mode pagination
let isCreating = false; // Loading state for AI generation
let selectedPrecipitationColor = 'blue';
let selectedMutationColor = 'purple';
let selectedMutationType = 'Halo';

// Called only once when the behavior is instantiated
this.init = function (_game) {
  game = _game;
  inputManager = _game?.inputManager;

  // Load attributes
  aiPreviewImage = this.attributes.aiPreviewImage;
}

  try {
    if (this.target) {
      if (!this.target.material) {
        this.target.material = { color: { set: () => {} } };
      } else if (!this.target.material.color) {
        this.target.material.color = { set: () => {} };
      }
    }
  } catch (e) {
    // noop safeguard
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
  if (isOpen) {
    toggleWeatherCreateModal(false, false);
  }
  detachUI();
  removeEventListeners();
}

//#region Event Listeners
function setEventListeners() {
  EventBus.instance.subscribe("toggle-weather-create-modal", onToggleWeatherCreateModalEvent);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("toggle-weather-create-modal", onToggleWeatherCreateModalEvent);
}

function onToggleWeatherCreateModalEvent(_, data) {
  const { toggle } = data;
  toggleWeatherCreateModal(toggle);
}

function onWeatherEventCreated(data) {
  isCreating = false;

  if (weatherCreateUi.simpleAiPreview) {
    weatherCreateUi.simpleAiPreview.classList.remove('loading');
  }
  if (weatherCreateUi.simpleCreateBtn) {
    weatherCreateUi.simpleCreateBtn.disabled = false;
    weatherCreateUi.simpleCreateBtn.classList.remove('disabled');
  }
  if (weatherCreateUi.advancedCreateBtn) {
    weatherCreateUi.advancedCreateBtn.disabled = false;
    weatherCreateUi.advancedCreateBtn.classList.remove('disabled');
  }

  if (data.success) {
    const event = data.data;
    console.log('[WeatherCreateModal] Event created successfully, sending to EventCreateModal:', event);

    EventBus.instance.send("weather-event-created", { event });
  } else {
    console.error('Failed to create weather event:', data.message);

    EventBus.instance.send("weather-event-creation-failed", { message: data.message });
  }
}
//#endregion

//#region UI
function drawUI() {
  const element = document.createElement("div");
  element.id = "ui-weather-create-modal";
  element.classList.add("hud");
  element.classList.add("modal");
  element.innerHTML = weatherCreateModalHtml;

  weatherCreateUi.main = element.querySelector("#weather-create-modal");
  weatherCreateUi.backBtn = weatherCreateUi.main.querySelector(".back-btn");
  weatherCreateUi.closeBtn = weatherCreateUi.main.querySelector(".close-btn");
  weatherCreateUi.eventNameInputSimple = weatherCreateUi.main.querySelector("#event-name-input-simple");
  weatherCreateUi.eventNameInputAdvanced = weatherCreateUi.main.querySelector("#event-name-input");

  // Simple Mode Elements
  weatherCreateUi.simplePromptInput = weatherCreateUi.main.querySelector("#simple-prompt");
  weatherCreateUi.simpleClearIcon = weatherCreateUi.main.querySelector("#simple-clear-icon");
  weatherCreateUi.simpleAiPreview = weatherCreateUi.main.querySelector("#simple-ai-preview");
  weatherCreateUi.simpleCreateBtn = weatherCreateUi.main.querySelector("#simple-create-btn");

  // Advanced Mode Elements
  weatherCreateUi.advancedContent = weatherCreateUi.main.querySelector("#advanced-mode-content");
  weatherCreateUi.skyboxPrompt = weatherCreateUi.main.querySelector("#skybox-prompt");
  weatherCreateUi.fogEnabled = weatherCreateUi.main.querySelector("#fog-enabled");
  weatherCreateUi.precipitationPrompt = weatherCreateUi.main.querySelector("#precipitation-prompt");
  weatherCreateUi.mutationNameInput = weatherCreateUi.main.querySelector("#mutation-name-input");
  weatherCreateUi.emissiveEnabled = weatherCreateUi.main.querySelector("#emissive-enabled");
  weatherCreateUi.rainParticlesEnabled = weatherCreateUi.main.querySelector("#rain-particles-enabled");
  weatherCreateUi.musicPrompt = weatherCreateUi.main.querySelector("#music-prompt");
  weatherCreateUi.instrumentalEnabled = weatherCreateUi.main.querySelector("#instrumental-enabled");
  weatherCreateUi.advancedCreateBtn = weatherCreateUi.main.querySelector("#advanced-create-btn");

  element.addEventListener("pointerenter", () => {
    globalThis.hoverUi = weatherCreateUi.main.id;
  });
  element.addEventListener("pointerleave", () => {
    globalThis.hoverUi = undefined;
  });

  // Close button
  weatherCreateUi.closeBtn.addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    toggleWeatherCreateModal(false);
  });

  // Back button - go back to event type selection
  weatherCreateUi.backBtn.addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    toggleWeatherCreateModal(false);
    EventBus.instance.send("toggle-event-create-modal", { toggle: true });
  });

  // Mode toggle buttons
  element.querySelector("#simple-mode-btn").addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    toggleMode('simple');
  });

  element.querySelector("#advanced-mode-btn").addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    toggleMode('advanced');
  });

  // Simple Mode: Clear icon
  weatherCreateUi.simpleClearIcon.addEventListener("click", () => {
    weatherCreateUi.simplePromptInput.value = '';
    weatherCreateUi.simpleClearIcon.style.display = 'none';
  });

  weatherCreateUi.simplePromptInput.addEventListener("input", () => {
    if (weatherCreateUi.simplePromptInput.value.length > 0) {
      weatherCreateUi.simpleClearIcon.style.display = 'block';
    } else {
      weatherCreateUi.simpleClearIcon.style.display = 'none';
    }
  });

  // Simple Mode: Suggestions
  element.querySelectorAll('#simple-mode-content .suggestion').forEach(suggestion => {
    suggestion.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      const text = suggestion.getAttribute('data-suggestion');
      weatherCreateUi.simplePromptInput.value = text;
      weatherCreateUi.simpleClearIcon.style.display = 'block';
    });
  });

  // Simple Mode: Create button
  weatherCreateUi.simpleCreateBtn.addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    tryCreateWeatherEvent();
  });

  // Advanced Mode: Color pickers
  setupColorPickers();

  // Advanced Mode: Radio buttons
  setupRadioButtons();

  // Advanced Mode: Suggestions
  setupAdvancedSuggestions();

  // Advanced Mode: Pagination
  setupPagination();

  // Advanced Mode: Navigation buttons
  setupAdvancedNavigation();

  // Advanced Mode: Create button
  weatherCreateUi.advancedCreateBtn.addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    tryCreateWeatherEvent();
  });

  // UI Parent
  globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

  toggleWeatherCreateModal(false, false);

  const style = document.createElement("style");
  style.id = "weather-create-modal-style";
  style.textContent = weatherCreateModalStyle;
  document.head.appendChild(style);
}

function detachUI() {
  const styleTag = document.querySelector('#weather-create-modal-style');
  if (styleTag)
    styleTag.remove();
}

function toggleWeatherCreateModal(toggle, playAudio = true) {
  const wasOpen = isOpen;
  weatherCreateUi.main.style.display = toggle ? "flex" : "none";
  isOpen = toggle;

  if (toggle && !wasOpen) {
    EventBus.instance.send("teleport-buttons:visible", { visible: false });
    inputManager?.pause?.();
    globalThis.canInteract = false;
    globalThis.blockHotbarKeys = true;
    globalThis.blockItem = true;
    EventBus.instance.send("touchControls:disable");
    EventBus.instance.send("toggle-blurred-overlay", { toggle: true, number: 2 });
  } else if (!toggle && wasOpen) {
    inputManager?.resume?.();
    globalThis.canInteract = true;
    globalThis.blockHotbarKeys = false;
    globalThis.blockItem = false;
    EventBus.instance.send("touchControls:enable");
    EventBus.instance.send("toggle-blurred-overlay", { toggle: false, number: 2 });
    EventBus.instance.send("teleport-buttons:visible", { visible: true });
    if (globalThis.hoverUi === weatherCreateUi.main?.id) {
      globalThis.hoverUi = undefined;
    }
  }

  if (toggle) {
    // Reset form
    if (weatherCreateUi.eventNameInputSimple) weatherCreateUi.eventNameInputSimple.value = '';
    if (weatherCreateUi.eventNameInputAdvanced) weatherCreateUi.eventNameInputAdvanced.value = '';
    if (weatherCreateUi.simplePromptInput) weatherCreateUi.simplePromptInput.value = '';
    if (weatherCreateUi.simpleClearIcon) weatherCreateUi.simpleClearIcon.style.display = 'none';
    if (weatherCreateUi.simpleAiPreview) weatherCreateUi.simpleAiPreview.classList.remove('loading');

    // Reset advanced mode inputs
    if (weatherCreateUi.skyboxPrompt) weatherCreateUi.skyboxPrompt.value = '';
    if (weatherCreateUi.precipitationPrompt) weatherCreateUi.precipitationPrompt.value = '';
    if (weatherCreateUi.mutationNameInput) weatherCreateUi.mutationNameInput.value = '';
    if (weatherCreateUi.musicPrompt) weatherCreateUi.musicPrompt.value = '';
    if (weatherCreateUi.fogEnabled) weatherCreateUi.fogEnabled.checked = false;
    if (weatherCreateUi.emissiveEnabled) weatherCreateUi.emissiveEnabled.checked = false;
    if (weatherCreateUi.rainParticlesEnabled) weatherCreateUi.rainParticlesEnabled.checked = true;
    if (weatherCreateUi.instrumentalEnabled) weatherCreateUi.instrumentalEnabled.checked = true;

    // Reset to simple mode
    toggleMode('simple');

    // Reset create buttons
    if (weatherCreateUi.simpleCreateBtn) {
      weatherCreateUi.simpleCreateBtn.disabled = false;
      weatherCreateUi.simpleCreateBtn.classList.remove('disabled');
    }
    if (weatherCreateUi.advancedCreateBtn) {
      weatherCreateUi.advancedCreateBtn.disabled = false;
      weatherCreateUi.advancedCreateBtn.classList.remove('disabled');
    }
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

function toggleMode(mode) {
  currentMode = mode;
  const simpleBtn = weatherCreateUi.main.querySelector("#simple-mode-btn");
  const advancedBtn = weatherCreateUi.main.querySelector("#advanced-mode-btn");
  const simpleContent = weatherCreateUi.main.querySelector("#simple-mode-content");
  const advancedContent = weatherCreateUi.main.querySelector("#advanced-mode-content");

  if (mode === 'simple') {
    simpleBtn.classList.add('active');
    advancedBtn.classList.remove('active');
    simpleContent.style.display = 'flex';
    advancedContent.style.display = 'none';
  } else {
    advancedBtn.classList.add('active');
    simpleBtn.classList.remove('active');
    advancedContent.style.display = 'flex';
    simpleContent.style.display = 'none';
    // Reset to first state when switching to advanced mode
    switchAdvancedState(1);
  }
}

function setupColorPickers() {
  // Precipitation color picker
  weatherCreateUi.main.querySelectorAll('#advanced-state-2 .color-option').forEach(option => {
    option.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      // Deselect all
      weatherCreateUi.main.querySelectorAll('#advanced-state-2 .color-option').forEach(o => o.classList.remove('selected'));
      // Select clicked
      option.classList.add('selected');
      selectedPrecipitationColor = option.getAttribute('data-color');
    });
  });

  // Mutation color picker
  weatherCreateUi.main.querySelectorAll('#advanced-state-3 .color-option').forEach(option => {
    option.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      // Deselect all
      weatherCreateUi.main.querySelectorAll('#advanced-state-3 .color-option').forEach(o => o.classList.remove('selected'));
      // Select clicked
      option.classList.add('selected');
      selectedMutationColor = option.getAttribute('data-color');
    });
  });
}

function setupRadioButtons() {
  weatherCreateUi.main.querySelectorAll('.radio-option').forEach(option => {
    option.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      // Deselect all radio options
      weatherCreateUi.main.querySelectorAll('.radio-option').forEach(o => o.classList.remove('selected'));
      // Select clicked option
      option.classList.add('selected');
      // Check the radio input
      const radio = option.querySelector('input[type="radio"]');
      if (radio) {
        radio.checked = true;
        selectedMutationType = radio.value;
      }
    });
  });
}

function setupAdvancedSuggestions() {
  // Skybox suggestions
  weatherCreateUi.main.querySelectorAll('#advanced-state-1 .suggestion').forEach(suggestion => {
    suggestion.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      const text = suggestion.getAttribute('data-suggestion');
      weatherCreateUi.skyboxPrompt.value = text;
    });
  });

  // Precipitation suggestions
  weatherCreateUi.main.querySelectorAll('#advanced-state-2 .suggestion').forEach(suggestion => {
    suggestion.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      const text = suggestion.getAttribute('data-suggestion');
      weatherCreateUi.precipitationPrompt.value = text;
    });
  });

  // Music suggestions
  weatherCreateUi.main.querySelectorAll('#advanced-state-4 .suggestion').forEach(suggestion => {
    suggestion.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      const text = suggestion.getAttribute('data-suggestion');
      weatherCreateUi.musicPrompt.value = text;
    });
  });
}

function setupPagination() {
  weatherCreateUi.main.querySelectorAll('.pagination-dot').forEach(dot => {
    dot.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      const state = parseInt(dot.getAttribute('data-state'));
      switchAdvancedState(state);
    });
  });
}

function setupAdvancedNavigation() {
  // Next buttons
  weatherCreateUi.main.querySelector("#next-btn-1").addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    switchAdvancedState(2);
  });

  weatherCreateUi.main.querySelector("#next-btn-2").addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    switchAdvancedState(3);
  });

  weatherCreateUi.main.querySelector("#next-btn-3").addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    switchAdvancedState(4);
  });
}

function switchAdvancedState(state) {
  currentAdvancedState = state;

  // Hide all states
  weatherCreateUi.main.querySelectorAll('.advanced-state').forEach(s => s.classList.remove('active'));

  // Show selected state
  const selectedState = weatherCreateUi.main.querySelector(`#advanced-state-${state}`);
  if (selectedState) {
    selectedState.classList.add('active');
  }

  // Update pagination dots
  weatherCreateUi.main.querySelectorAll('.pagination-dot').forEach(dot => {
    const dotState = parseInt(dot.getAttribute('data-state'));
    if (dotState === state) {
      dot.classList.add('active');
    } else {
      dot.classList.remove('active');
    }
  });
}
//#endregion



//#region API Functions
async function tryCreateWeatherEvent() {
  if (isCreating) {
    console.warn('Already creating an event');
    return;
  }

  // Get event name from the correct input based on mode
  const eventName = currentMode === 'simple'
    ? weatherCreateUi.eventNameInputSimple?.value?.trim()
    : weatherCreateUi.eventNameInputAdvanced?.value?.trim();

  if (!eventName) {
    // TODO: Implement proper validation notification UI
    alert('Please enter an event name');
    return;
  }

  const tempEventId = 'temp-' + Date.now();

  let requestData = {
    userId: playerUuid,
    mode: currentMode,
    eventName: eventName
  };

  if (currentMode === 'simple') {
    const prompt = weatherCreateUi.simplePromptInput?.value?.trim();

    if (!prompt) {
      // TODO: Implement proper validation notification UI
      alert('Please enter a description for your weather event');
      return;
    }

    if (prompt.length < 3) {
      // TODO: Implement proper validation notification UI
      alert('Please enter a more detailed description (at least 3 characters)');
      return;
    }

    requestData.prompt = prompt;

    // Show loading state on simple mode
    weatherCreateUi.simpleAiPreview.classList.add('loading');
    weatherCreateUi.simpleCreateBtn.disabled = true;
    weatherCreateUi.simpleCreateBtn.classList.add('disabled');
  } else {
    // Advanced mode - collect all prompts
    const skyboxPrompt = weatherCreateUi.skyboxPrompt?.value?.trim();
    const precipitationPrompt = weatherCreateUi.precipitationPrompt?.value?.trim();
    const musicPrompt = weatherCreateUi.musicPrompt?.value?.trim();

    if (!skyboxPrompt) {
      // TODO: Implement proper validation notification UI
      alert('Please enter a skybox description');
      switchAdvancedState(1);
      return;
    }

    if (!precipitationPrompt) {
      // TODO: Implement proper validation notification UI
      alert('Please enter a precipitation description');
      switchAdvancedState(2);
      return;
    }

    const customMutationName = weatherCreateUi.mutationNameInput?.value?.trim();

    requestData.prompts = {
      skybox: skyboxPrompt,
      precipitation: precipitationPrompt,
      music: musicPrompt || 'ambient background music',
      fogEnabled: weatherCreateUi.fogEnabled?.checked || false,
      precipitationColor: selectedPrecipitationColor,
      mutationType: selectedMutationType,
      mutationColor: selectedMutationColor,
      customMutationName: customMutationName || '',
      emissive: weatherCreateUi.emissiveEnabled?.checked || false,
      useRainParticles: weatherCreateUi.rainParticlesEnabled?.checked || true,
      instrumental: weatherCreateUi.instrumentalEnabled?.checked || true
    };

    // Show loading state on advanced mode
    weatherCreateUi.advancedCreateBtn.disabled = true;
    weatherCreateUi.advancedCreateBtn.classList.add('disabled');
  }

  isCreating = true;

  EventBus.instance.send("weather-event-creating", {
    tempEventId: tempEventId,
    eventName: eventName
  });

  toggleWeatherCreateModal(false);
  EventBus.instance.send("toggle-event-create-modal", { toggle: true });

  player.userData.sendWsMessage("api:weatherEvent:create", requestData, (response) => {
    onWeatherEventCreated(response);
  });
}
//#endregion

//#region Audio
async function loadAudio() {
  const [
    buttonClick,
    openUi,
    close
  ] = await Promise.all([
    globalThis.loadSound("SFX_BUTTON_CLICK_WEATHER_CREATE_MODAL", "UI_2_3", "sfx", false),
    globalThis.loadSound("SFX_OPEN_UI_WEATHER_CREATE_MODAL", "UI_2_4", "sfx", false),
    globalThis.loadSound("SFX_CLOSE_UI_WEATHER_CREATE_MODAL", "UI_1_2", "sfx", false),
  ]);

  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}
//#endregion

