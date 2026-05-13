const textureCreateModalStyle = `
    #ui-texture-generation {
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 1100px;
      height: 860px;
    }
    
    @media (orientation: portrait) {
      #ui-texture-generation {
        width: 1050px !important;
      }
    }

    .texture-generation {
      position: relative;
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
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
          stroke: #161519;
          stroke-width: 7px;
          flex-shrink: 0;
        }
      }
      
      .texture-edit {
        display: flex;
        flex-direction: column;
        row-gap: 32px;
        justify-content: flex-start;
        align-items: center;
        width: 100%;
        height: 100%;
        
        .texture-selection {
          display: flex;
          flex-direction: column;
          row-gap: 20px;
          width: 100%;
          height: 244px;
          
          /* Target the scrollbar itself */
          ::-webkit-scrollbar {
            height: 16px; /* Controls horizontal scrollbar height */
          }
          
          /* Track (background) of the scrollbar */
          ::-webkit-scrollbar-track {
            background: transparent;
          }
          
          /* Thumb (draggable part) of the scrollbar */
          ::-webkit-scrollbar-thumb {
            background-color: rgba(145, 154, 255, 0.5);
            border-radius: 99px;
            border: 2px solid #f0f0f0;
          }
          
          /* Optional: Hover effect */
          ::-webkit-scrollbar-thumb:hover {
            background-color: rgba(145, 154, 255, 1);
          }
          
          .texture-carousel {
            display: flex;
            flex-direction: row;
            column-gap: 12px;
            justify-content: flex-start;
            align-items: center;
            width: 100%;
            height: 164px;
            overflow-x: auto;
            padding: 0px 4px;
            
            .carousel-box {
              display: flex;
              justify-content: center;
              align-items: center;
              width: 128px;
              height: 128px;
              border-radius: 10px;
              box-shadow: 0px 4px 0px 2px #1F171440;
              box-sizing: border-box;
              flex-shrink: 0;
              box-sizing: border-box;
              cursor: pointer;
              background-size: cover;
              
              .ai-icon {
                width: 56px;
                height: 56px;
                stroke: #161519;
              }
            }
            
            .carousel-box.selected {
              border: 8px solid var(--Primary-Purple-500, #6726FF);
            }
            
            .carousel-box.ai {
              background: linear-gradient(180deg, #A354E6 0%, #4E6AF5 100%);
            }
          }
          
          .texture-carousel.fit {
            justify-content: center;
          }
          
          .texture-carousel.overflowing {
            justify-content: flex-start;
          }
          
          .color-selection {
            display: flex;
            flex-direction: row;
            column-gap: 8px;
            justify-content: center;
            align-items: center;
            
            .color-option {
              display: flex;
              justify-content: center;
              align-items: center;
              box-sizing: border-box;
              width: 56px;
              height: 56px;
              border-radius: 8px;
              box-shadow: 0px 4px 0px 1px #1F171440, 0px 8px 0px 0px #FFFFFF80 inset, 0px 0px 0px 2px #00000040 inset;
              cursor: pointer;
              
              .block-icon {
                display: flex;
                justify-content: center;
                align-items: center;
                width: 32px;
                height: 32px;
                fill: #AEABB6;
              }
            }

            .color-option.selected {
              border: 4px solid var(--Primary-Purple-500, #6726FF);
            }
            
            .color-option.dark-gray {
              background: #505050;
            }
            
            .color-option.white {
              background: #FFFFFF;
            }
            
            .color-option.red {
              background: #F7311D;
            }
            
            .color-option.orange {
              background: #F38621;
            }
            
            .color-option.yellow {
              background: #FFC222;
            }
            
            .color-option.lime-green {
              background: #82C50A;
            }
            
            .color-option.dark-green {
              background: #26741D;
            }
            
            .color-option.cyan {
              background: #0EA3E0;
            }
            
            .color-option.blue {
              background: #1848A5;
            }
            
            .color-option.purple {
              background: #8947D4;
            }
            
            .color-option.brown {
              background: #392013;
            }
            
            .color-option.tan {
              background: #C88B6F;
            }
          }
        }
        
        .previews {
          display: flex;
          flex-direction: row;
          column-gap: 8px;
          justify-content: center;
          align-items: center;
          width: 100%;
          height: 300px;
          
          .preview-box {
            display: flex;
            width: 300px;
            height: 300px;
            background: #919AFF;
            border-radius: 12px;
            background-size: cover;
            justify-content: center;
            align-items: center;
            overflow: hidden;
            
            .color-overlay {
              width: 100%;
              height: 100%;
              border-radius: 12px;
              opacity: 0.25;
            }
            
            .color-overlay.on {
              display: flex;
            }
            
            .color-overlay.off {
              display: none;
            }

            .preview-snapshot {
              width: 100%;
              height: 100%;
            }
          }
          
          .arrow-icon {
            width: 96px;
            height: 96px;
            fill: #7B72F6;
          }
        }
        
        .save-changes-btn {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 600px;
          height: 136px;
          font-family: var(--ai-font-family);
          font-size: 48px;
          font-weight: 900;
          line-height: 100%;
          color: #F8F6FE;
          background: var(--Green, #42A959);
          box-shadow: 0px 4px 0px 2px #1F171440;
          border-radius: 20px;
          box-sizing: border-box;
           -webkit-text-stroke: 5px #161519;
          paint-order: var(--paint-fill-outer-stroke);
          cursor: pointer;
        }
      }
      
      .ai-create {
        display: none;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 100%;
        height: 100%;
        row-gap: 48px;
        paint-order: var(--paint-fill-outer-stroke);
        
        .prompt-area {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          row-gap: 32px;
          width: 100%;
          height: 534;

          .prompt-preview-area {
            display: flex;
            flex-direction: row;
            justify-content: center;
            align-items: center;
            column-gap: 32px;
            width: 100%;
            height: 320px;
            
            .prompt-input {
              display: flex;
              flex-direction: column;
              row-gap: 4px;
              width: 672px;
              height: 273px;
              -webkit-text-stroke: 0px transparent;
              font-weight: 400;
              
              .label {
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
                
                .clear-icon {
                  position: absolute;
                  fill: #484550
                  width: 32px;
                  height: 32px;
                  top: 8px;
                  right: 8px;
                  cursor: pointer;
                  paint-order: normal;
                  flex-shrink: 0;
                }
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
            }
            
            .ai-preview {
              display: flex;
              justify-content: center;
              align-items: center;
              width: 300px;
              height: 300px;
              background: var(--Primary-Purple-200, #919AFF);
              border-radius: 12px;
              flex-direction: column;

              .icon {
                width: 128px;
                height: 128px;
              }
              
              #idle {
                display: flex;
              }
              
              #loading {
                display: none;
              }

			  .loading-text {
				display: none;
				position: relative;
				top: 15px; 
			  }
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
              
              #idle {
                display: none;
              }
              
              #loading {
                display: flex;
              }

              .star {
                /* Center the transform point on each star */
                transform-origin: center;
                animation: starPulse 2s infinite ease-in-out;
              }
          
              .star-1 {
                animation-delay: 0s;
              }
          
              .star-2 {
                animation-delay: 1s; /* half-cycle offset for alternating effect */
              }
			  .loading-text {
				display: flex;
				position: relative;
				color: #F4F7FF;
				font-family: var(--ai-font-family);
				font-weight: 700;
				font-size: 24px;
				top: 15px; 
			  }
            }
          }
          
          .suggestions {
            display: flex;;
            flex-direction: row;
            column-gap: 8px;
            width: 100%;
            height: 52px;
            
            .suggestion {
              display: flex;
              flex-direction: row;
              box-sizing: border-box;
              padding: 11px 7px;
              border: 1px solid #4E6AF5;
              border-radius: 20px;
              justify-content: flex-start;
              align-items: center;
              width: fit-content;
              column-gap: 2px;
              cursor: pointer;
              line-height: 100%;
              
              .icon {
                width: 36px;
                height: 36px;
                fill: #4E6AF5;
              }
              
              .text {
                font-family: var(--ai-font-family);
                color: #4E6AF5;
                font-weight: 700;
                font-size: 24px;
              }
            }
          }
        }
        
        .create-ai-btn {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          width: 600px;
          height:136px;
          background: linear-gradient(180deg, #A354E6 0%, #4E6AF5 100%);
          border-radius: 20px;
          box-shadow: 0px 4px 0px 2px #1F171440;
          cursor: pointer;
          color: #F8F6FE;
          
          .main-text {
            display: flex;
            flex-direction: row;
            justify-content: center;
            align-items: center;
            height: 45px;
            
            .text {
              display: flex;
              align-items: center;
              font-family: var(--ai-font-family);
              font-weight: 900;
              font-size: 36px;
              width: 100%;
              height: 100%;
              -webkit-text-stroke: 5px #161519;
            }
            
            .icon {
              width: 36px;
              height: 36px;
              fill: #F8F6FE;
              stroke: #161519;
              stroke-width: 16px;
            }
          }
          
          .price-text {
            display: flex;
            align-items: center;
            font-family: var(--ai-font-family);
            font-weight: 900;
            font-size: 48px;
            height: 60px;
            -webkit-text-stroke: 5px #161519;
          }
        }
        
        .create-ai-btn.disabled {
          opacity: 0.5;
          cursor: auto;
        }
      }
    }
`;

const textureCreateModalHtml = `
    <div id="texture-generation" class="texture-generation">
      <div class="header">
        <span class="text">Create Look</span>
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
      <section class="texture-edit">
        <section class="texture-selection">
          <section class="texture-carousel fit">
            <div id="ai-box" class="carousel-box ai">
              <svg class="ai-icon" viewBox="0 0 128 128" fill="none">
                <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z" fill="#F8F6FE"/>
                <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z" fill="#F8F6FE"/>
              </svg>
            </div>
            <div id="default" class="carousel-box"></div>
            <div id="option-1" class="carousel-box"></div>
            <div id="option-2" class="carousel-box"></div>
            <div id="option-3" class="carousel-box"></div>
          </section>
          <section class="color-selection">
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
            <div class="color-option lime-green" data-color="lime-green"></div>
            <div class="color-option dark-green" data-color="dark-green"></div>
            <div class="color-option cyan" data-color="cyan"></div>
            <div class="color-option blue" data-color="blue"></div>
            <div class="color-option purple" data-color="purple"></div>
            <div class="color-option brown" data-color="brown"></div>
            <div class="color-option tan" data-color="tan"></div>
          </section>
        </section>
        <section class="previews">
          <div id="texture-preview" class="preview-box">
            <div class="color-overlay off"></div>
          </div>
          <svg class="arrow-icon" viewBox="0 0 128 128">
            <path d="M10 38.6667L48.1177 38.6667L48.1177 7L118 64L48.1176 121L48.1176 89.3333L10 89.3333L10 38.6667Z"/>
          </svg>
          <div id="model-preview" class="preview-box">
            <img class="preview-snapshot" src="" />
          </div>
        </section>
        <span class="save-changes-btn">SAVE CHANGES</span>
      </section>
      <section class="ai-create">
        <section class="prompt-area">
         	<svg class="back-btn" width="36" height="36" viewBox="0 0 36 36" fill="none">
				<path d="M30 11.7689L22.8197 18.9381L30 24V26.1073L21.4495 34.6449L5.71875 18.9381V17L30 10V11.7689Z" fill="#161519"></path>
					<g filter="url(#filter0_d_139_5825)">
						<path d="M26.2785 9.8926L19.0982 17.0618L26.2785 24.231L21.4491 29.0535L9.43945 17.0618L21.4491 5.07007L26.2785 9.8926Z" fill="#F8F6FE"></path>
					</g>
				<path d="M30 9.89261L22.8197 17.0618L30 24.231L21.4495 32.7686L5.71875 17.0618L21.4495 1.35498L30 9.89261ZM9.43984 17.0618L21.4495 29.0535L26.2789 24.231L19.0986 17.0618L26.2789 9.89261L21.4495 5.07008L9.43984 17.0618Z" fill="#161519"></path>
				<defs>
					<filter id="filter0_d_139_5825" x="9.43945" y="5.07007" width="16.8398" height="25.7361" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
						<feFlood flood-opacity="0" result="BackgroundImageFix"></feFlood>
						<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"></feColorMatrix>
						<feOffset dy="1.75271"></feOffset>
						<feComposite in2="hardAlpha" operator="out"></feComposite>
						<feColorMatrix type="matrix" values="0 0 0 0 0.0862745 0 0 0 0 0.0823529 0 0 0 0 0.0980392 0 0 0 1 0"></feColorMatrix>
						<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_139_5825"></feBlend>
						<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_139_5825" result="shape"></feBlend>
					</filter>
				</defs>
			</svg>
          <div class="prompt-preview-area">
            <section class="prompt-input">
              <label class="label">AI Prompt</label>
              <div class="prompt-field-wrapper">
                <textarea class="prompt-field" placeholder="Enter text here..." required></textarea>
                </textarea>
                <svg class="clear-icon" viewBox="0 0 128 128">
                  <path d="M115 36.0684L87.0674 63.999L115 91.9337L91.9337 115L63.999 87.0674L36.0684 115L13 91.9337L40.9326 63.999L13 36.0684L36.0684 13L63.999 40.9326L91.9337 13L115 36.0684Z"/>
                </svg>
              </div>
            </section>
            <div class="ai-preview">
              	<div class="icon-box">
					<svg id="idle" class="icon" viewBox="0 0 128 128" fill="none">
						<path d="M53.7785 75.592L49.0425 59.72C50.9198 59.2933 52.7972 58.7813 54.6745 58.184C56.6372 57.5867 58.5145 56.904 60.3065 56.136C62.0985 55.368 63.6772 54.472 65.0425 53.448C66.4932 52.424 67.6025 51.2293 68.3705 49.864C69.2238 48.4987 69.6505 47.0053 69.6505 45.384C69.6505 44.2747 69.3945 43.3787 68.8825 42.696C68.4558 42.0133 67.8158 41.5013 66.9625 41.16C66.1092 40.7333 65.0852 40.52 63.8905 40.52C61.5012 40.52 59.0265 41.3733 56.4665 43.08C53.9918 44.7867 51.5172 47.9867 49.0425 52.68L31.7625 36.04C35.7732 29.896 40.5092 25.16 45.9705 21.832C51.5172 18.504 57.3198 16.84 63.3785 16.84C69.1812 16.84 74.4292 18.0347 79.1225 20.424C83.8158 22.728 87.5278 25.928 90.2585 30.024C92.9892 34.0347 94.3545 38.5573 94.3545 43.592C94.3545 47.0053 93.6292 50.4187 92.1785 53.832C90.8132 57.16 88.8505 60.2747 86.2905 63.176C83.8158 66.0773 80.8718 68.5947 77.4585 70.728C74.0452 72.8613 70.2905 74.4827 66.1945 75.592H65.6825H53.7785ZM49.0425 97.608C49.0425 93.8533 50.1945 90.7813 52.4985 88.392C54.8878 86.0027 57.9598 84.808 61.7145 84.808C65.7252 84.808 68.8398 85.9173 71.0585 88.136C73.2772 90.3547 74.3865 93.512 74.3865 97.608C74.3865 101.363 73.1918 104.435 70.8025 106.824C68.4985 109.213 65.4692 110.408 61.7145 110.408C57.7038 110.408 54.5892 109.299 52.3705 107.08C50.1518 104.861 49.0425 101.704 49.0425 97.608Z" fill="#F8F6FE"/>
					</svg>
					<svg id="loading" class="icon"
						viewBox="0 0 128 128"
						fill="none">
						<g class="star star-1">
						<path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z"
								fill="#F8F6FE"/>
						</g>
						<g class="star star-2">
						<path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z"
								fill="#F8F6FE"/>
						</g>
					</svg>
			 	</div>
				<span class="loading-text">Loading</span>
            </div>
          </div>
          <section class="suggestions">
            <div class="suggestion" data-value="frosty crackled crystal">
              <svg class="icon" viewBox="0 0 128 128">
                <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z"/>
                <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z"/>
              </svg>
              <span class="text">frosty crackled crystal</span>
            </div>
            <div class="suggestion" data-value="shine chrome metal">
              <svg class="icon" viewBox="0 0 128 128">
                <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z"/>
                <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z"/>
              </svg>
              <span class="text">shine chrome metal</span>
            </div>
          </section>
        </section>
        <div class="create-ai-btn">
          <div class="main-text">
            <span class="text">CREATE WITH AI</span>
            <svg class="icon" viewBox="0 0 128 128">
              <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z"/>
              <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z"/>
            </svg>
          </div>
          <span class="price-text">FREE</span>
        </div>
      </section>
    </div>
`;

// Game Properties
let game;
let scene;
let camera;
let player;
let renderer;
let inputManager;

// Attributes
let textureOption1;
let textureOption2;
let textureOption3;
let generateTimeout;
let textInterval;

let dotCount = 0;
let generateTextInterval;
const BASE_TEXT = "Loading";
const MAX_DOT_COUNT = 3;

// Audio Players
let buttonClickAudio;
let openUiAudio;
let closeAudio;

const textureGenerationUi = {
  main: undefined,
  backBtn: undefined,
  textureEdit: {
    main: undefined,
    defaultTextureBox: undefined,
    textureOptionBoxes: [],
    textureCarousel: undefined,
    colorOptions: [],
    texturePreview: undefined,
    textureColorOverlay: undefined,
    modelPreview: undefined,
    previewSnapshot: undefined
  },
  aiCreate: {
    main: undefined,
    promptField: undefined,
    createAiBtn: undefined,
    aiPreview: undefined,
    generatingText: undefined,
  }
};

let toggleInput = false;
const textureLoader = new THREE.TextureLoader();

let defaultTexturePreview = undefined;
let defaultTexture = undefined;
let selectedTexture = undefined;
let selectedColorOption = undefined;
let activeTextureLink = undefined;
const generatedTextureOptions = []
let activePanel = undefined;

let onSaveChanges = undefined;

let isOpen = false

// Sub Scene Variables
let subObjectPositionPoint;
let subCamera;
let subObject;
let subObjectSnapshot;
const rendererState = {
  clearColor: new THREE.Color(),
  clearAlpha: undefined,
};
let rendererCached = false;

let width;
let height;
let target;
let snapshotScene;
// Called only once when the behavior is instantiated
this.init = function (_game) {
  game = _game;

  if (game.textureCreateModal) {
    this.update = () => {};
    this.onAdded = () => {};
    this.onRemoved = () => {};
    return;
  }

  game.textureCreateModal = this;

  scene = _game.scene;
  camera = _game.camera;
  player = _game.player;
  renderer = _game.renderer;
  inputManager = _game.inputManager;

  textureOption1 = this.attributes.textureOption1;
  textureOption2 = this.attributes.textureOption2;
  textureOption3 = this.attributes.textureOption3;
  generateTimeout = this.attributes.generateTimeout * 1000;
  textInterval = this.attributes.textInterval;
  subObjectPositionPoint = scene.getObjectByProperty('uuid', this.attributes.subObjectPositionPoint);

  width = 256; //window.innerWidth;
  height = 256; //window.innerHeight;
  target = new THREE.WebGLRenderTarget(width, height);
  target.texture.colorSpace = renderer.outputColorSpace;

  snapshotScene = new THREE.Scene();
  snapshotScene.background = new THREE.Color(0x919aff);
  snapshotScene.add(new THREE.AmbientLight(0xffffff, 1));
  const directionalLight = new THREE.DirectionalLight( 0xffffff, 2.5 );
  snapshotScene.add( directionalLight );
}

// Called when the behavior is added to the target
this.onAdded = function () {
  console.log(`QQQ Texture Create Modal`);
  drawUI();
  setEventListeners();
  loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function () {
  detachUI();
  removeEventListeners();
  destroySubSceneSystem();
  target.dispose();
}

//#region Event Listeners
function setEventListeners() {
  EventBus.instance.subscribe("toggle-texture-generation", onToggleTextureGenerationModalEvent);
  EventBus.instance.subscribe("append-generated-texture", onAppendGeneratedTextureEvent);
  window.addEventListener("resize", onResize);
}

function removeEventListeners() {
  EventBus.instance.unsubscribe("toggle-texture-generation", onToggleTextureGenerationModalEvent);
  EventBus.instance.unsubscribe("append-generated-texture", onAppendGeneratedTextureEvent);
  window.removeEventListener("resize", onResize);
}

function onToggleTextureGenerationModalEvent(event, data) {
  const { toggle, model, modelRotationOverrides = {}, options, onSave } = data;
  onSaveChanges = onSave;
  toggleTextureGenerationModal(toggle);
  setModelPreview(model, modelRotationOverrides);
  setOptions(options);
}

function onAppendGeneratedTextureEvent(event, data) {
  const { texture } = data;
  appendNewCarouselBox(texture, false);
}

let resizeEndTimeout;
function onResize(event) {
  clearTimeout(resizeEndTimeout);
  resizeEndTimeout = setTimeout(() => {
    // This runs ~100ms after the last resize event
    onResizeEnd();
  }, 100); // adjust delay as needed
}

function onResizeEnd() {
  calculateTextureCarousel();
}
//#endregion

//#region UI
function drawUI() {
  const element = document.createElement("div");
  element.id = "ui-texture-generation";
  element.classList.add("hud");
  element.classList.add("modal");
  element.innerHTML = textureCreateModalHtml;

  textureGenerationUi.main = element.querySelector("#texture-generation");
  textureGenerationUi.backBtn = textureGenerationUi.main.querySelector(".back-btn");

  element.addEventListener("pointerenter", () => {
    globalThis.hoverUi = textureGenerationUi.main.id;
  });
  element.addEventListener("pointerleave", () => {
    globalThis.hoverUi = undefined;
  });

  // General
  textureGenerationUi.main.querySelector(".close-btn").addEventListener("click", () => {
    toggleTextureGenerationModal(false);
  });

  textureGenerationUi.backBtn.addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    switchPanel("texture-edit");
  });

  // Texture Edit Panel
  textureGenerationUi.textureEdit.main = textureGenerationUi.main.querySelector(".texture-edit");
  textureGenerationUi.textureEdit.textureCarousel = textureGenerationUi.textureEdit.main.querySelector(".texture-carousel");
  textureGenerationUi.textureEdit.defaultTextureBox = textureGenerationUi.main.querySelector("#default");
  textureGenerationUi.textureEdit.texturePreview = textureGenerationUi.textureEdit.main.querySelector("#texture-preview");
  textureGenerationUi.textureEdit.textureColorOverlay = textureGenerationUi.textureEdit.texturePreview.querySelector(".color-overlay");
  textureGenerationUi.textureEdit.modelPreview = textureGenerationUi.textureEdit.main.querySelector("#model-preview");
  textureGenerationUi.textureEdit.previewSnapshot = textureGenerationUi.textureEdit.main.querySelector(".preview-snapshot");

  textureGenerationUi.textureEdit.defaultTextureBox.addEventListener("click", () => {
    selectTextureBox(textureGenerationUi.textureEdit.defaultTextureBox, "default");
  });

  textureGenerationUi.textureEdit.main.querySelectorAll(".carousel-box").forEach(element => {
    if (element.id === "ai-box" || element.id === "default")
      return;

    let textureLink;
    switch (element.id) {
      case "option-1":
        textureLink = textureOption1;
        break;
      case "option-2":
        textureLink = textureOption2;
        break;
      case "option-3":
        textureLink = textureOption3;
        break;
    }

    element.setAttribute("data-texture", textureLink);
    element.style.backgroundImage = `url(${textureLink})`;
    // TODO: Add On Click for these to change the texture of the model preview
    element.addEventListener("click", () => {
      selectTextureBox(element, textureLink);
    })

    textureGenerationUi.textureEdit.textureOptionBoxes.push(element);
  });

  textureGenerationUi.textureEdit.main.querySelectorAll(".color-option").forEach(element => {
    element.addEventListener("click", () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();

      const dataColor = element.getAttribute("data-color");
      selectColor(element, dataColor);
    })
    textureGenerationUi.textureEdit.colorOptions.push(element);
  });

  textureGenerationUi.textureEdit.main.querySelector("#ai-box").addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    switchPanel("ai-create");
  });

  textureGenerationUi.textureEdit.main.querySelector(".save-changes-btn").addEventListener("click", () => {
    saveChanges();
  });

  // AI Create Panel
  textureGenerationUi.aiCreate.main = textureGenerationUi.main.querySelector(".ai-create");
  textureGenerationUi.aiCreate.promptField = textureGenerationUi.aiCreate.main.querySelector(".prompt-field");
  textureGenerationUi.aiCreate.aiPreview = textureGenerationUi.aiCreate.main.querySelector(".ai-preview");
  textureGenerationUi.aiCreate.generatingText = textureGenerationUi.aiCreate.aiPreview.querySelector(".loading-text");
  textureGenerationUi.aiCreate.createAiBtn = textureGenerationUi.aiCreate.main.querySelector(".create-ai-btn");
  textureGenerationUi.aiCreate.main.querySelectorAll(".suggestion").forEach(element => {
    element.addEventListener('click', () => {
      buttonClickAudio?.stop();
      buttonClickAudio?.play();
      textureGenerationUi.aiCreate.promptField.value = element.getAttribute("data-value");
    });
  })

  textureGenerationUi.aiCreate.main.querySelector('.clear-icon').addEventListener('click', () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    textureGenerationUi.aiCreate.promptField.value = "";
  });

  textureGenerationUi.aiCreate.main.querySelector(".back-btn").addEventListener("click", () => {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
    switchPanel("texture-edit");
  });

  textureGenerationUi.aiCreate.createAiBtn.addEventListener("click", () => {
    if (textureGenerationUi.aiCreate.createAiBtn.classList.contains("disabled"))
      return;

    tryGenerateTexture();
  });

  // UI Parent
  globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

  // Initialize Model Preview
  initializeSubCamera();

  toggleTextureGenerationModal(false, false)
  toggleInput = true;

  const style = document.createElement("style");
  style.id = "texture-generation-style";
  style.textContent = textureCreateModalStyle;
  document.head.appendChild(style);
}

function saveChanges() {
  buttonClickAudio?.stop();
  buttonClickAudio?.play();
  if (onSaveChanges)
    onSaveChanges(activeTextureLink, selectedColorOption);
  toggleTextureGenerationModal(false);
}

function setOptions(options) {
  const { defaultTexturePreview, defaultTexture, texture, color } = options;
  setDefaultTexture(defaultTexturePreview, defaultTexture);
  findAndSelectTextureBox(texture);
  findAndSelectColor(color);
}

function setDefaultTexture(texturePreview, texture) {
  textureGenerationUi.textureEdit.defaultTextureBox.style.backgroundImage = `url(${texturePreview})`;
  defaultTexturePreview = texturePreview;
  defaultTexture = texture;
}

function selectTextureBox(element, textureLink, playAudio = true) {
  if (playAudio) {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
  }
  deselectAllTextureBoxes()
  element.classList.add("selected");
  activeTextureLink = textureLink;
  updateTexturePreview();
  updateModelTexture();
}

function findAndSelectTextureBox(texture) {
  if (texture === "default") {
    selectTextureBox(textureGenerationUi.textureEdit.defaultTextureBox, "default", false);
  } else {
    let found = undefined;
    for (let i = 0; i < textureGenerationUi.textureEdit.textureOptionBoxes.length; i++) {
      const optionBox = textureGenerationUi.textureEdit.textureOptionBoxes[i];
      if (optionBox.getAttribute("data-texture") === texture) {
        found = optionBox;;
        break;
      }
    }

    if (!found) {
      for (let i = 0; i < generatedTextureOptions.length; i++) {
        const genBox = generatedTextureOptions[i].box;
        if (genBox.getAttribute("data-texture") === texture) {
          found = genBox;
          break;
        }
      }
    }

    if (found)
      selectTextureBox(found, found.getAttribute("data-texture"), false);
  }
}

function deselectAllTextureBoxes() {
  textureGenerationUi.textureEdit.defaultTextureBox.classList.remove("selected");
  for (let i = 0; i < textureGenerationUi.textureEdit.textureOptionBoxes.length; i++) {
    const box = textureGenerationUi.textureEdit.textureOptionBoxes[i];
    box.classList.remove("selected");
  }

  for (let i = 0; i < generatedTextureOptions.length; i++) {
    generatedTextureOptions[i].box.classList.remove("selected");
  }
}

function selectColor(element, color, playAudio = true) {
  if (playAudio) {
    buttonClickAudio?.stop();
    buttonClickAudio?.play();
  }
  deselectAllColors();
  element.classList.add("selected");
  selectedColorOption = color;
  updateTexturePreview();
  updateModelTexture();
}

function findAndSelectColor(color) {
  deselectAllColors();
  const colorOption = textureGenerationUi.textureEdit.colorOptions.find(e => e.classList.contains(color));
  if (colorOption)
    selectColor(colorOption, color, false);
}

function deselectAllColors() {
  for (let i = 0; i < textureGenerationUi.textureEdit.colorOptions.length; i++) {
    const colorOption = textureGenerationUi.textureEdit.colorOptions[i];
    colorOption.classList.remove("selected");
  }
}

function updateTexturePreview() {
  const textureLink = activeTextureLink === "default" ? defaultTexturePreview : activeTextureLink;
  textureGenerationUi.textureEdit.texturePreview.style.backgroundImage = `url(${textureLink})`;
  if (selectedColorOption === "no-color") {
    textureGenerationUi.textureEdit.textureColorOverlay.classList.replace("on", "off");
  } else {
    textureGenerationUi.textureEdit.textureColorOverlay.classList.replace("off", "on");
    textureGenerationUi.textureEdit.textureColorOverlay.style.backgroundColor = `${globalThis.getHexFromColor(selectedColorOption)}`;
  }
}

function switchPanel(newActivePanel) {
  switch (newActivePanel) {
    case "texture-edit":
      textureGenerationUi.textureEdit.main.style.display = "flex";
      textureGenerationUi.aiCreate.main.style.display = "none";
      textureGenerationUi.backBtn.style.display = "none";
      globalThis.rafDelay(100).then(() => {
        calculateTextureCarousel();
      })
      break;
    case "ai-create":
      textureGenerationUi.textureEdit.main.style.display = "none";
      textureGenerationUi.aiCreate.main.style.display = "flex";
      textureGenerationUi.backBtn.style.display = "flex";
      break;
  }
  activePanel = newActivePanel;
}

async function tryGenerateTexture() {
  buttonClickAudio?.stop();
  buttonClickAudio?.play();

  let prompt = textureGenerationUi.aiCreate.promptField.value;
  if (!prompt)
    return;

  setLoading(true);
  const texture = await generateTexture(prompt);
  setLoading(false);

  if (prompt) {
    appendNewCarouselBox(texture, true)
    switchPanel("texture-edit");
  } else {
    EventBus.instance.send("toggle-system-modal", {
      toggle: true,
      toggleBlurred: true,
      header: "Failed to Generate Image",
      mainInfo: "Texture generation failed.",
      subInfo: "Please try again",
      confirmData: {
        text: "Return",
        action: () => {
          EventBus.instance.send("toggle-system-modal", {
            toggle: false,
            toggleBlurred: true
          })
        },
      },
      showLoading: false
    });
  }
}

function setLoading(loading) {
  if (loading) {
    textureGenerationUi.aiCreate.createAiBtn.classList.add("disabled");
    textureGenerationUi.aiCreate.aiPreview.classList.add("loading");
    activateGeneratingInterval()
  } else {
    textureGenerationUi.aiCreate.createAiBtn.classList.remove("disabled");
    textureGenerationUi.aiCreate.aiPreview.classList.remove("loading");
    deactiveGeneratingInterval();
  }
}

function activateGeneratingInterval() {
  dotCount = 0;
  generateTextInterval = setInterval(() => {
    const dots = ".".repeat(dotCount);
    textureGenerationUi.aiCreate.generatingText.textContent = `${BASE_TEXT}${dots}`;
    dotCount = (dotCount + 1) % (MAX_DOT_COUNT + 1);
  }, textInterval);
}

function deactiveGeneratingInterval() {
  if (!generateTextInterval)
    return;

  textureGenerationUi.aiCreate.generatingText.textContent = `${BASE_TEXT}`;
  clearInterval(generateTextInterval);
}

function appendNewCarouselBox(textureLink, isSelected = true) {
  const carouselBox = document.createElement("div");
  carouselBox.classList.add("carousel-box");
  carouselBox.style.backgroundImage = `url(${textureLink})`;
  carouselBox.setAttribute("data-texture", textureLink);
  textureGenerationUi.textureEdit.textureCarousel.appendChild(carouselBox);

  if (isSelected) {
    selectTextureBox(carouselBox, textureLink, false);
  }

  const onCarouselBoxClicked = (event) => {
    selectTextureBox(carouselBox, textureLink);
  }

  carouselBox.addEventListener("click", onCarouselBoxClicked);
  if (generatedTextureOptions.length >= 4) {
    const firstBox = generatedTextureOptions[0];
    firstBox.box.removeEventListener("click", firstBox.onClick);
    textureGenerationUi.textureEdit.textureCarousel.removeChild(firstBox.box);
    generatedTextureOptions[0] = null;
    generatedTextureOptions.shift();
  }

  generatedTextureOptions.push({ box: carouselBox, onClick: onCarouselBoxClicked });
}

function calculateTextureCarousel() {
  if (!textureGenerationUi.textureEdit.textureCarousel)
    return;

  const contentWidth = textureGenerationUi.textureEdit.textureCarousel.scrollWidth;
  const containerWidth = textureGenerationUi.textureEdit.textureCarousel.clientWidth;

  const isOverflowing = contentWidth > containerWidth;

  textureGenerationUi.textureEdit.textureCarousel.classList.toggle('fit', !isOverflowing);
  textureGenerationUi.textureEdit.textureCarousel.classList.toggle('overflowing', isOverflowing);
}

function toggleTextureGenerationModal(toggle, playAudio = true) {
  //console.error('[DEBUG] toggleTextureGenerationModal called, toggle:', toggle, 'isOpen was:', isOpen, 'subObject exists:', !!subObject);

  // Always update display state
  textureGenerationUi.main.style.display = toggle ? "flex" : "none"

  // Prevent duplicate event handling if already in that state
  if (isOpen === toggle) {
    //console.error('[DEBUG] Modal already in requested state, skipping event handlers');
    return;
  }

  isOpen = toggle;
  if (isOpen) {
    //console.error('[DEBUG] Modal OPENING');
    switchPanel("texture-edit");
    if (toggleInput) {
      inputManager.pause();
      globalThis.canInteract = false;
      globalThis.blockHotbarKeys = true;
      globalThis.blockItem = true;
      EventBus.instance.send("touchControls:disable");
    }
  } else {
    //console.error('[DEBUG] Modal CLOSING');
    disposeSubObject();
    rendererCached = false;
    subObjectSnapshot = null;
    //console.error('[DEBUG] Cleared subObjectSnapshot');
    if (toggleInput) {
      inputManager.resume();
      globalThis.canInteract = true;
      globalThis.blockHotbarKeys = false;
      globalThis.blockItem = false;
      EventBus.instance.send("touchControls:enable");
    }
  }

  EventBus.instance.send("toggle-blurred-overlay", { toggle: toggle, number: 1 });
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

function detachUI() {
  const styleTag = document.querySelector('#texture-generation-style');
  if (styleTag)
    styleTag.remove();
}
//#endregion

//#region Sub Scene Related

function initializeSubCamera() {
  subCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 1000);
}

function destroySubSceneSystem() {
  subCamera = null;
  disposeSubObject();
}

function disposeSubObject() {
  //console.error('[DEBUG] disposeSubObject called, subObject exists:', !!subObject, 'visible:', subObject?.visible);
  requestAnimationFrame(() => {
    // Remove and dispose previous preview object
    if (subObject) {
      snapshotScene.remove(subObject);
      //console.error('[DEBUG] Removed subObject from scene');

      subObject.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();

        if (obj.material) {
          const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
          materials.forEach(mat => {
            if (mat.map) mat.map.dispose();
            if (mat.normalMap) mat.normalMap.dispose();
            if (mat.roughnessMap) mat.roughnessMap.dispose();
            mat.dispose();
          });
        }
      });

      subObject = null;
    }
  });
}
//#endregion

//#region Sub Scene Model
function setModelPreview(sourceObject, rotationOverrides) {
  //console.error('[DEBUG] setModelPreview called, sourceObject:', sourceObject?.name);
  if (!sourceObject) return;

  // Clone and center the new object
  if (!subObject) {
    subObject = sourceObject.clone(true);

    subObject.userData = {};
    subObject.visible = false;
    //console.error('[DEBUG] Created new subObject, set visible = false (will only be visible during snapshots)');

    const material = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: false, emissiveIntensity: 1 });
    // Clone the material
    subObject.traverse(obj => {
      if (obj.isMesh && obj.material) {
        const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (let mat of materials) {
          material.map = mat.map;

          if (mat.map) mat.map.dispose();
          if (mat.normalMap) mat.normalMap.dispose();
          if (mat.roughnessMap) mat.roughnessMap.dispose();
          mat.dispose();

          mat = material;
        }
      }
    });

    // Teleport and center
    const positionPoint = subObjectPositionPoint.position;
    centerObjectGeometryAtPoint(subObject, positionPoint);
    tryApplyRotationOverrides(subObject, rotationOverrides);
    snapshotScene.add(subObject);

    // Adjust Camera based on sub object size
    const box = new THREE.Box3().setFromObject(subObject);
    const size = box.getSize(new THREE.Vector3()).length();
    const distance = size / (2 * Math.tan((subCamera.fov * Math.PI) / 360));

    subCamera.position.copy(positionPoint.clone().add(new THREE.Vector3(0, 0, distance)));
    subCamera.lookAt(positionPoint);
  }

  updateModelPreview(true);
}

function centerObjectGeometryAtPoint(object, targetPoint) {
  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());

  // Shift object so its center aligns with targetPoint
  object.position.sub(center).add(targetPoint);
}

function tryApplyRotationOverrides(object, rotationOverrides) {
  const { x = 0, y = 0, z = 0 } = rotationOverrides;

  // Convert degrees to radians
  const degToRad = Math.PI / 180;
  object.rotation.set(x * degToRad, y * degToRad, z * degToRad);
}

function cacheRendererSettings() {
  renderer.getClearColor(rendererState.clearColor);
  rendererState.clearAlpha = renderer.getClearAlpha();
  rendererCached = true;
  //console.error('[DEBUG] Cached renderer settings, clearColor:', rendererState.clearColor, 'clearAlpha:', rendererState.clearAlpha);
}

function updateModelPreview(hidePreview = false) {
  if (!subObject) return;

  if (hidePreview)
    textureGenerationUi.textureEdit.previewSnapshot.style.display = "none";

  globalThis.rafDelay(100).then(() => {
    takeSubObjectSnapshot();
    if (hidePreview) {
      // Wait a bit for snapshot to complete before showing preview
      setTimeout(() => {
        textureGenerationUi.textureEdit.previewSnapshot.style.display = "flex";
      }, 50);
    }
  });

}

async function takeSubObjectSnapshot() {
  //console.error('[DEBUG] takeSubObjectSnapshot START, subObject visible:', subObject?.visible, 'rendererCached:', rendererCached);
  if (!subObject || !subCamera) return;

  if (!rendererCached)
    cacheRendererSettings();

  subObject.visible = true;

  subObjectSnapshot = await takeSnapshot();
  // Update the preview after snapshot is taken
  setPreviewSnapshot();

}

async function takeSnapshot() {
  if (!subCamera || !snapshotScene) return null;

  renderer.setRenderTarget(target);
  renderer.render(snapshotScene, subCamera);
  renderer.setRenderTarget(null);

  const pixels = await renderer.readRenderTargetPixelsAsync(target, 0, 0, width, height);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  const imageData = ctx.createImageData(width, height);
  //imageData.data.set(pixels);

  const rowSize = width * 4;

  for (let y = 0; y < height; y++) {
    const src = (height - 1 - y) * rowSize;
    const dst = y * rowSize;

    imageData.data.set(
      pixels.subarray(src, src + rowSize),
      dst
    );
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.6);
}

function setPreviewSnapshot() {
  if (!subObjectSnapshot || !textureGenerationUi.textureEdit.previewSnapshot) return;

  // Create a completely new Image element to bypass all browser caching
  const newImg = new Image();
  newImg.className = textureGenerationUi.textureEdit.previewSnapshot.className;
  newImg.style.cssText = textureGenerationUi.textureEdit.previewSnapshot.style.cssText;

  // Replace the old image element with the new one
  const parent = textureGenerationUi.textureEdit.previewSnapshot.parentElement;
  const oldImg = textureGenerationUi.textureEdit.previewSnapshot;

  // newImg.onload = () => {
  //   console.error('[DEBUG] Preview image loaded, data URL length:', subObjectSnapshot.length);
  // };

  newImg.src = subObjectSnapshot;
  parent.replaceChild(newImg, oldImg);

  // Update the reference to point to the new element
  textureGenerationUi.textureEdit.previewSnapshot = newImg;
}

function updateModelTexture() {
  //console.error('[DEBUG] updateModelTexture called, subObject exists:', !!subObject, 'visible:', subObject?.visible);
  if (!subObject) return;

  const color = globalThis.getHexFromColor(selectedColorOption);

  // Handle texture loading with callback to ensure it's ready before snapshot
  if (activeTextureLink === "default") {
    // Default texture is already loaded
    applyTextureAndColor(defaultTexture, color);
  } else {
    // Load texture and wait for it to complete
    textureLoader.load(
      activeTextureLink,
      (texture) => {
        // Success callback - texture is loaded
        texture.colorSpace = THREE.SRGBColorSpace;
        //console.error('[DEBUG] Texture loaded successfully:', activeTextureLink);
        applyTextureAndColor(texture, color);
      },
      undefined,
      (error) => {
        // Error callback - fallback to default
        console.error('[DEBUG] Texture loading failed, using default:', error);
        applyTextureAndColor(defaultTexture, color);
      }
    );
  }
}

function applyTextureAndColor(texture, color) {
  if (!subObject) return;

  if (texture) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;  // Force texture upload to GPU
  }

  const subObjectMaterial = subObject.getObjectByProperty('isMesh', true)?.material;

  if (subObjectMaterial) {
    subObjectMaterial.map = texture;
    subObjectMaterial.emissive.set(color);
    subObjectMaterial.needsUpdate = true;
  }

  //console.error('[DEBUG] Applied texture and color, taking immediate snapshot');

  // Take snapshot immediately without delay to preserve texture state
  takeSubObjectSnapshot();
}
//#endregion

async function generateTexture(prompt) {
  return new Promise((resolve, reject) => {
    player.userData.sendWsMessage("api:aiTexture:create", { prompt: prompt, timeout: generateTimeout }, (response) => {
      if (!response.success)
        resolve(undefined);

      resolve(response.data);
    });
  });
}

async function loadAudio() {
  const [
    buttonClick,
    openUi,
    close
  ] = await Promise.all([
    globalThis.loadSound("SFX_BUTTON_CLICK_TEXTURE_GENERATION_MODAL", "UI_2_3", "sfx", false),
    globalThis.loadSound("SFX_OPEN_UI_TEXTURE_GENERATION_MODAL", "UI_2_4", "sfx", false),
    globalThis.loadSound("SFX_CLOSE_UI_TEXTURE_GENERATION_MODAL", "UI_1_2", "sfx", false),
  ]);

  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}