const billboardGenerationStyle = `
    #ui-billboard-generation {
      display: flex;
      position: absolute;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 1100px;
      height: 860px;
    }
    
    @media (orientation: portrait) {
      #ui-billboard-generation {
        width: 1050px !important;
      }
    }
      
    .billboard-generation {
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
      
      .billboard-edit {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        row-gap: 48px;
        width: 100%;
        height: 100%;
        paint-order: var(--paint-fill-outer-stroke);
        
        .edit-area {
          display: flex;
          flex-direction: column;
          row-gap: 32px;
          width: 100%;
          height: 534px;
          
          .image-list {
            display: flex;
            flex-direction: row;
            justify-content: flex-start;
            align-items: center;
            column-gap: 12px;
            width: 100%;
            height: 84px;
            
            .image-box {
              display: flex;
              flex-direction: row;
              justify-content: center;
              align-items: center;
              column-gap: 8px;
              width: 150px;
              height: 84px;
              border-radius: 8px;
              border: 2px solid var(--Dark-500, #332722);
              box-sizing: border-box;
              cursor: pointer;
              background-size: 100% 100%;

              .icon {
                width: 32px;
                height: 32px;
                stroke: #14100E;
                paint-order: normal;
                stroke-width: 7px;
              }
              
              .box-text {
                display: flex;
                font-size: 24px;
                font-family: var(--ai-font-family);
                width: 97px;
                height: 100%;
                line-height: 120%;
                text-align: center;
                align-items: center;
                -webkit-text-stroke: 4px #342013;
              }

            }
            
            .image-box.selected {
              border: 8px solid #6726FF;
            }
            
            .image-box.empty {
              background-color: #EFE1D0;
            }
            
            .image-box.ai {
              background: linear-gradient(180deg, #A354E6 0%, #4E6AF5 100%);
            }
            
          }
          
          .area {
            display: flex;
            justify-content: center;
            align-items: center;
            flex-direction: row;
            width: 100%;
            height: 418px;
            column-gap: 24px;
            
            .text-edit {
              display: flex;
              flex-direction: column;
              width: 412px;
              height: 100%;
              row-gap: 24px;
              
              .text-input-options {
                display: flex;
                flex-direction: column;
                width: 100%;
                height: 197px;
                font-weight: 400;
                row-gap: 12px;
                -webkit-text-stroke: 0 transparent;
                
                .text-input {
                  display: flex;
                  flex-direction: column;
                  row-gap: 4px;
                  
                  .label {
                    font-size: 24px;
                    line-height: 100%;
                    font-family: 'Oxanium';
                    color: #14100E;
                  }
                  
                  .text-field-wrapper {
                    position: relative;
                    display: flex;
                    width: 100%;
                    height: 98px;
                    
                    .clear-icon {
                      position: absolute;
                      width: 32px;
                      height: 32px;
                      top: 8px;
                      right: 8px;
                      cursor: pointer;
                      paint-order: normal;
                    }
                  }
                  
                  .text-field {
                    position: relative;
                    display: flex;
                    box-sizing: border-box;
                    width: 100%;
                    height: 100%;
                    background: #F7F0E71A;
                    border-radius: 8px;
                    border: 2px solid var(--Dark-200, #ADA9A7);
                    padding: 12px 40px 12px 12px;
                    font-family: 'Oxanium';
                    font-weight: 700;
                    font-size: 24px;
                    line-height: 100%;
                    color: #14100E;
                    resize: none;
                  }
                  
                  .text-field::placeholder {
                    color: #14100E;
                    opacity: 0.5;
                  }

                }
                
                .font-options {
                  display: flex;
                  flex-direction: row;
                  column-gap: 12px;
                  width: 100%;
                  height: 54px;
                  
                  .font-colors {
                    display: flex;
                    flex-direction: row;
                    column-gap: 4px;
                    width: 100px;
                    height: 100%;
                    justify-content: flex-start;
                    align-items: center;
                    
                    .color-option {
                      display: flex;
                      width: 48px;
                      height: 48px;
                      box-sizing: border-box;
                      border: 2px solid var(--Shops-Brown-700, #4E2F1C);
                      border-radius: 8px;
                      cursor: pointer;
                    }
                    
                    .color-option.white {
                      background: #F7F0E7;
                    }
                    
                    .color-option.black {
                      background: #332722;
                    }
                    
                    .color-option.selected {
                      border: 4px solid #5F61ED;
                    }
                  }
                  
                  .select-wrapper {
                    position: relative;
                    width: 300px;
                    height: 100%;
                    cursor: pointer;
                    
                    .dropdown-arrow {
                      width: 32px;
                      height: 32px;
                      position: absolute;
                      top: 11px;
                      right: 12px;
                      pointer-events: none;
                    }
                  }
                  
                  .font-family-dropdown {
                    appearance: none;
                    width: 100%;
                    height: 100%;
                    font-family: var(--ai-font-family);
                    border: 1px solid var(--Dark-800, #14100E);
                    border-radius: 8px;
                    font-size: 24px;
                    line-height: 100%;
                    padding: 8px 45px 8px 12px;
                    box-sizing: border-box;
                    background: transparent;
                    color: #14100E;
                    cursor: pointer;
                  }

                  .font-family-dropdown.baloo-2 {
                    font-family: 'Baloo 2';
                  }

                  .font-family-dropdown.bevan {
                    font-family: Bevan;
                  }
                  
                  .font-family-dropdown option {
                    background-color: var(--Neutral-100, #F8F6FE);
                  }
                  
                  .font-family-dropdown option:hover {
                    background: #824F2F;
                    cursor: pointer;
                  }
                }
              }
            }
            
            
            .billboard-preview {
              position: relative;
              display: flex;
              justify-content: center;
              width: 480px;
              height: 270px;
              border-radius: 12px;
              padding: 4px;
              box-sizing: border-box;
			        background-size: 100% 100%;
			        border: 3px solid var(--Dark-500, #332722);
			        
			        .billboard-text {
			          position: absolute;
			          display: flex;
			          justify-content: center;
			          align-items: center;
			          width: 98%;
			          text-align: center;
			          font-size: 32px;
			          font-weight: 400;
			          line-height: 100%;
                overflow-wrap: anywhere;
			        }
			        
			        .billboard-text.top-text {
			          top: 5px;
			        }
			        
			        .billboard-text.bottom-text {
			          bottom: 5px;
			        }
			        
			        .billboard-text.black {
			          color: #332722;
			          -webkit-text-stroke: 5px #F7F0E7;
			        }
			        
			        .billboard-text.white {
			          color: #F7F0E7;
			          -webkit-text-stroke: 5px #332722;
			        }
			        
			        .billboard-text.baloo-2 {
			          font-family: "Baloo 2";
                font-weight: 800;
			        }
			        
			        .billboard-text.bevan {
			          font-family: Bevan;
                font-size: 28px;
			        }
            }
            
            .billboard-preview.empty {
              background-color: #EFE1D0;
            }
          }
        }
        
        .save-billboard-btn {
          display: flex;
          justify-content: center;
          align-items: center;
          width: 600px;
          height: 136px;
          background: var(--Green, #42A959);
          font-family: var(--ai-font-family);
          border-radius: 20px;
          box-shadow: 0px 4px 0px 2px #1F171440;
          cursor: pointer;
          font-weight: 900;
          font-size: 48px;
          -webkit-text-stroke: 5px #161519;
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
                  fill: #14100E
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

const billboardGenerationHtml = `
    <div id="billboard-generation" class="billboard-generation">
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
      
      <section class="billboard-edit">
        <section class="edit-area">
          <section class="image-list">
            <div class="image-box ai">
              <span class="box-text">CREATE</span>
              <svg class="icon" viewBox="0 0 128 128" fill="none">
                <path d="M51.451 37.4678C52.3658 33.7619 57.6342 33.7619 58.549 37.4678C62.4541 53.2865 74.8051 65.6374 90.6237 69.5425C94.3296 70.4574 94.3296 75.7257 90.6237 76.6406C74.8051 80.5457 62.4541 92.8966 58.549 108.715C57.6342 112.421 52.3658 112.421 51.451 108.715C47.5459 92.8966 35.1949 80.5457 19.3763 76.6406C15.6704 75.7257 15.6704 70.4574 19.3763 69.5425C35.1949 65.6374 47.5459 53.2865 51.451 37.4678Z" fill="#F7F0E7"/>
                <path d="M90.8706 12.6258C91.4195 10.4022 94.5805 10.4022 95.1294 12.6258C97.4725 22.1169 104.883 29.5275 114.374 31.8706C116.598 32.4195 116.598 35.5805 114.374 36.1294C104.883 38.4725 97.4725 45.8831 95.1294 55.3742C94.5805 57.5978 91.4195 57.5978 90.8706 55.3742C88.5275 45.8831 81.1169 38.4725 71.6258 36.1294C69.4022 35.5805 69.4022 32.4195 71.6258 31.8706C81.1169 29.5275 88.5275 22.1169 90.8706 12.6258Z" fill="#F7F0E7"/>
              </svg>
            </div>
            <div class="image-box empty selected"></div>
          </section>
          <section class="area">
            <section class="text-edit">
              <section id="top-text-options" class="text-input-options">
                <section class="text-input">
                  <label class="label">Top Text</label>
                  <div class="text-field-wrapper">
                    <textarea class="text-field" maxLength="30" placeholder="Enter text here" required></textarea>
                    <svg class="clear-icon" viewBox="0 0 128 128">
                      <path fill-rule="evenodd" clip-rule="evenodd" d="M93.8672 26.2666C96.013 26.2667 97.9587 26.9882 99.4854 28.5146C101.012 30.0413 101.733 31.9878 101.733 34.1338C101.733 36.2797 101.012 38.2263 99.4854 39.7529L75.2383 64L99.4854 88.2471C101.012 89.7738 101.733 91.7211 101.733 93.8672C101.733 96.0132 101.012 97.9587 99.4854 99.4854C97.9587 101.012 96.0132 101.733 93.8672 101.733C91.7211 101.733 89.7738 101.012 88.2471 99.4854L64 75.2383L39.7529 99.4854C38.2263 101.012 36.2797 101.733 34.1338 101.733C31.9878 101.733 30.0413 101.012 28.5146 99.4854C26.9881 97.9587 26.2667 96.0131 26.2666 93.8672C26.2666 91.7211 26.9879 89.7738 28.5146 88.2471L52.7617 64L28.5146 39.7529C26.9881 38.2263 26.2667 36.2796 26.2666 34.1338C26.2667 31.9878 26.988 30.0413 28.5146 28.5146C30.0413 26.988 31.9878 26.2667 34.1338 26.2666C36.2796 26.2667 38.2263 26.9881 39.7529 28.5146L64 52.7617L88.2471 28.5146C89.7738 26.9879 91.7211 26.2666 93.8672 26.2666Z"/>
                    </svg>
                  </div>
                </section>
                <div class="font-options">
                  <div class="font-colors">
                    <div class="color-option white selected"></div>
                    <div class="color-option black"></div>
                  </div>
                  <div class="select-wrapper">
                    <select class="font-family-dropdown baloo-2">
                      <option value="baloo-2">Baloo 2</option>
                      <option value="bevan">Bevan</option>
                    </select>
                    <svg class="dropdown-arrow" viewBox="0 0 128 128" fill="none">
                      <path d="M69.4829 82.8396C66.4025 85.7388 61.5975 85.7388 58.5171 82.8396L27.6897 53.8256C22.4141 48.8604 25.9279 40 33.1726 40L94.8274 40C102.072 40 105.586 48.8604 100.31 53.8256L69.4829 82.8396Z" fill="#F7F0E7"/>
                    </svg>
                  </div>
                </div>
              </section>
              <section id="bottom-text-options" class="text-input-options">
                <section class="text-input">
                  <label class="label">Bottom Text</label>
                  <div class="text-field-wrapper">
                    <textarea class="text-field" maxLength="30" placeholder="Enter text here" required></textarea>
                    <svg class="clear-icon" viewBox="0 0 128 128">
                      <path fill-rule="evenodd" clip-rule="evenodd" d="M93.8672 26.2666C96.013 26.2667 97.9587 26.9882 99.4854 28.5146C101.012 30.0413 101.733 31.9878 101.733 34.1338C101.733 36.2797 101.012 38.2263 99.4854 39.7529L75.2383 64L99.4854 88.2471C101.012 89.7738 101.733 91.7211 101.733 93.8672C101.733 96.0132 101.012 97.9587 99.4854 99.4854C97.9587 101.012 96.0132 101.733 93.8672 101.733C91.7211 101.733 89.7738 101.012 88.2471 99.4854L64 75.2383L39.7529 99.4854C38.2263 101.012 36.2797 101.733 34.1338 101.733C31.9878 101.733 30.0413 101.012 28.5146 99.4854C26.9881 97.9587 26.2667 96.0131 26.2666 93.8672C26.2666 91.7211 26.9879 89.7738 28.5146 88.2471L52.7617 64L28.5146 39.7529C26.9881 38.2263 26.2667 36.2796 26.2666 34.1338C26.2667 31.9878 26.988 30.0413 28.5146 28.5146C30.0413 26.988 31.9878 26.2667 34.1338 26.2666C36.2796 26.2667 38.2263 26.9881 39.7529 28.5146L64 52.7617L88.2471 28.5146C89.7738 26.9879 91.7211 26.2666 93.8672 26.2666Z"/>
                    </svg>
                  </div>
                </section>
                <div class="font-options">
                  <div class="font-colors">
                    <div class="color-option white selected"></div>
                    <div class="color-option black"></div>
                  </div>
                  <div class="select-wrapper">
                    <select class="font-family-dropdown baloo-2">
                      <option value="baloo-2">Baloo 2</option>
                      <option value="bevan">Bevan</option>
                    </select>
                    <svg class="dropdown-arrow" viewBox="0 0 128 128" fill="none">
                      <path d="M69.4829 82.8396C66.4025 85.7388 61.5975 85.7388 58.5171 82.8396L27.6897 53.8256C22.4141 48.8604 25.9279 40 33.1726 40L94.8274 40C102.072 40 105.586 48.8604 100.31 53.8256L69.4829 82.8396Z" fill="#F7F0E7"/>
                    </svg>
                  </div>
                </div>
              </section>
            </section>
            <div class="billboard-preview empty">
              <span class="billboard-text top-text baloo-2 white">The quick brown fox jumps over the lazy dog</span>
              <span class="billboard-text bottom-text bevan white">The quick brown fox jumps over the lazy dog</span>
            </div>
          </section>
        </section>
        <span class="save-billboard-btn">SAVE CHANGES</span>
      </section>
      <section class="ai-create">
        <section class="prompt-area">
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
            <div class="suggestion" data-value="pineapple collage">
              <svg class="icon" viewBox="0 0 128 128">
                <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z"/>
                <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z"/>
              </svg>
              <span class="text">pineapple collage</span>
            </div>
            <div class="suggestion" data-value="pixel art pig throwing oranges at chickens">
              <svg class="icon" viewBox="0 0 128 128">
                <path d="M54.9929 25.7105C56.0859 21.2833 62.3796 21.2833 63.4725 25.7105C68.1378 44.6081 82.8929 59.3629 101.79 64.028C106.218 65.121 106.218 71.4148 101.79 72.5077C82.8929 77.1728 68.1378 91.9277 63.4725 110.825C62.3796 115.252 56.0859 115.252 54.9929 110.825C50.3276 91.9277 35.5726 77.1728 16.675 72.5077C12.2477 71.4148 12.2477 65.121 16.675 64.028C35.5726 59.3629 50.3276 44.6081 54.9929 25.7105Z"/>
                <path d="M101.606 6.9514C102.048 5.15944 104.596 5.15944 105.038 6.9514C106.927 14.6004 112.899 20.5726 120.548 22.4609C122.34 22.9032 122.34 25.4507 120.548 25.8931C112.899 27.7814 106.927 33.7536 105.038 41.4026C104.596 43.1945 102.048 43.1945 101.606 41.4026C99.7176 33.7536 93.7453 27.7814 86.0963 25.8931C84.3043 25.4507 84.3043 22.9032 86.0963 22.4609C93.7453 20.5726 99.7176 14.6004 101.606 6.9514Z"/>
              </svg>
              <span class="text">pixel art pig throwing oranges at chickens</span>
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

const SUGGESTION_CLASS = "suggestion";
const IMAGE_BOX_CLASS = "image-box";
const EMPTY_BILLBOARD_PREVIEW_BACKGROUND = "#EFE1D0";

const billboardGenerationUi = {
	main: undefined,
	backBtn: undefined,
	billboardEdit: {
		main: undefined,
		emptyBox: undefined,
		imageBoxParent: undefined,
		topTextOptions: {
			main: undefined,
			field: undefined,
			colorOptions: {
				white: undefined,
				black: undefined
			},
			fontSelector: undefined
		},
		bottomTextOptions: {
			main: undefined,
			field: undefined,
			colorOptions: {
				white: undefined,
				black: undefined
			},
			fontSelector: undefined
		},
		billboardPreview: undefined,
		topTextPreview: undefined,
		bottomTextPreview: undefined
	},
	aiCreate: {
		main: undefined,
		promptField: undefined,
		createAiBtn: undefined,
		aiPreview: undefined,
		generatingText: undefined,
	}
}

// Attributes
let defaultImage;
let generateTimeout;
let textInterval;

let dotCount = 0;
let generateTextInterval;
const BASE_TEXT = "Loading";
const MAX_DOT_COUNT = 3;

let inputManager;
let player;
let toggleInput = false;

const imageBoxes = [];
const imageLinks = [];
let activeBillboardImage = undefined;
let selectedBox;
let topTextData = {
	text: "",
	color: "white",
	font: "baloo-2"
}
let bottomTextData = {
	text: "",
	color: "white",
	font: "baloo-2"
}

let cachedData = {
	topText: undefined,
	bottomText: undefined,
	selectedPreview: "empty",
	activeImage: undefined
}

let buttonClickAudio;
let openUiAudio;
let closeAudio;

let billboard;
// Called only once when the behavior is instantiated
this.init = function (_game) {
	inputManager = _game.inputManager;
	player = _game.player;

	defaultImage = this.attributes.defaultImage;
	generateTimeout = this.attributes.generateTimeout * 1000;
	textInterval = this.attributes.textInterval;
}

// Called when the behavior is added to the target
this.onAdded = function () {
	drawUI();
	setEventListeners();
	loadAudio();
}

// Called when the behavior is removed from the target
this.onRemoved = function () {
	detachUI();
	removeEventListeners();
}

//#region Events
function setEventListeners() {
	EventBus.instance.subscribe("toggle-billboard-generation", onToggleBillboardGeneration);
	EventBus.instance.subscribe("billboard:addImageToSelection", onAddImageToSelection);
}

function removeEventListeners() {
	EventBus.instance.unsubscribe("toggle-billboard-generation", onToggleBillboardGeneration);
	EventBus.instance.unsubscribe("billboard:addImageToSelection", onAddImageToSelection);
}

function onToggleBillboardGeneration(event, data) {
	const { toggle, billboard: _billboard } = data;
	billboard = _billboard;
	toggleBillboardGenerationModal(toggle);
}
//#endregion

//#region UI
function drawUI() {
	const element = document.createElement("div")
	element.id = "ui-billboard-generation";
	element.classList.add("hud");
	element.classList.add("modal");
	element.innerHTML = billboardGenerationHtml;

	billboardGenerationUi.main = element.querySelector("#billboard-generation");
	billboardGenerationUi.backBtn = billboardGenerationUi.main.querySelector(".back-btn");

	// MAIN: Billboard Edit
	billboardGenerationUi.billboardEdit.main = billboardGenerationUi.main.querySelector(".billboard-edit");
	billboardGenerationUi.billboardEdit.imageBoxParent = billboardGenerationUi.billboardEdit.main.querySelector(".image-list");
	billboardGenerationUi.billboardEdit.billboardPreview = billboardGenerationUi.billboardEdit.main.querySelector(".billboard-preview");
	billboardGenerationUi.billboardEdit.billboardPreview.style.backgroundImage = `url(${defaultImage})`;

	// Click Empty Box
	billboardGenerationUi.billboardEdit.emptyBox = billboardGenerationUi.billboardEdit.main.querySelector(".image-box.empty");
	billboardGenerationUi.billboardEdit.emptyBox.style.backgroundImage = `url(${defaultImage})`;
	billboardGenerationUi.billboardEdit.emptyBox.addEventListener("click", () => {
		buttonClickAudio?.stop();
		buttonClickAudio?.play();
		deselectAllImageBoxes();
		billboardGenerationUi.billboardEdit.emptyBox.classList.add("selected");
		// billboardGenerationUi.billboardEdit.billboardPreview.style.backgroundColor = EMPTY_BILLBOARD_PREVIEW_BACKGROUND;
		billboardGenerationUi.billboardEdit.billboardPreview.style.backgroundImage = `url(${defaultImage})`;
		activeBillboardImage = undefined;
		selectedBox = "empty";
	});

	// Create with AI Box
	billboardGenerationUi.billboardEdit.main.querySelector(".image-box.ai").addEventListener("click", () => {
		buttonClickAudio?.stop();
		buttonClickAudio?.play();
		switchPanel("ai-create");
		callFtueEvent('click-create-ai');
	});

	// Text Fields
	// Top Text
	billboardGenerationUi.billboardEdit.topTextOptions.main = billboardGenerationUi.billboardEdit.main.querySelector("#top-text-options");
	billboardGenerationUi.billboardEdit.topTextOptions.field = billboardGenerationUi.billboardEdit.topTextOptions.main.querySelector(".text-field");
	billboardGenerationUi.billboardEdit.topTextOptions.colorOptions.white = billboardGenerationUi.billboardEdit.topTextOptions.main.querySelector(".color-option.white");
	billboardGenerationUi.billboardEdit.topTextOptions.colorOptions.black = billboardGenerationUi.billboardEdit.topTextOptions.main.querySelector(".color-option.black");
	billboardGenerationUi.billboardEdit.topTextOptions.fontSelector = billboardGenerationUi.billboardEdit.topTextOptions.main.querySelector(".font-family-dropdown");
	billboardGenerationUi.billboardEdit.topTextPreview = billboardGenerationUi.billboardEdit.billboardPreview.querySelector(".billboard-text.top-text");
	billboardGenerationUi.billboardEdit.topTextPreview.textContent = "";

	// Field
	billboardGenerationUi.billboardEdit.topTextOptions.field.addEventListener("input", () => {
		topTextData.text = billboardGenerationUi.billboardEdit.topTextOptions.field.value;
		processTextData("top");
	});

	billboardGenerationUi.billboardEdit.topTextOptions.field.addEventListener('paste', (e) => {
		e.preventDefault(); // Stop default paste behavior

		const input = billboardGenerationUi.billboardEdit.topTextOptions.field;

		const pastedText = (e.clipboardData || window.clipboardData).getData('text');
		const truncated = pastedText.slice(0, 30);

		// Insert truncated text at cursor position
		const start = input.selectionStart;
		const end = input.selectionEnd;
		const currentValue = input.value;

		input.value = currentValue.slice(0, start) + truncated + currentValue.slice(end);

		// Move cursor to end of inserted text
		const newCursorPos = start + truncated.length;
		input.setSelectionRange(newCursorPos, newCursorPos);

		topTextData.text = input.value;
		processTextData("top");
	});


	billboardGenerationUi.billboardEdit.topTextOptions.main.querySelector(".clear-icon").addEventListener("click", () => {
		topTextData.text = "";
		billboardGenerationUi.billboardEdit.topTextOptions.field.value = "";
		processTextData("top");
	})

	// Color Options
	billboardGenerationUi.billboardEdit.topTextOptions.colorOptions.white.addEventListener("click", () => {
		topTextData.color = "white";
		selectColorOption("top", topTextData.color);
		processTextData("top");
	});

	billboardGenerationUi.billboardEdit.topTextOptions.colorOptions.black.addEventListener("click", () => {
		topTextData.color = "black";
		selectColorOption("top", topTextData.color);
		processTextData("top");
	});

	// Dropdown
	billboardGenerationUi.billboardEdit.topTextOptions.fontSelector.addEventListener("change", () => {
		const newValue = billboardGenerationUi.billboardEdit.topTextOptions.fontSelector.value;
		topTextData.font = newValue;
		selectFontOption("top", topTextData.font);
		processTextData("top");
	});

	// Bottom Text
	billboardGenerationUi.billboardEdit.bottomTextOptions.main = billboardGenerationUi.billboardEdit.main.querySelector("#bottom-text-options");
	billboardGenerationUi.billboardEdit.bottomTextOptions.field = billboardGenerationUi.billboardEdit.bottomTextOptions.main.querySelector(".text-field");
	billboardGenerationUi.billboardEdit.bottomTextOptions.colorOptions.white = billboardGenerationUi.billboardEdit.bottomTextOptions.main.querySelector(".color-option.white");
	billboardGenerationUi.billboardEdit.bottomTextOptions.colorOptions.black = billboardGenerationUi.billboardEdit.bottomTextOptions.main.querySelector(".color-option.black");
	billboardGenerationUi.billboardEdit.bottomTextOptions.fontSelector = billboardGenerationUi.billboardEdit.bottomTextOptions.main.querySelector(".font-family-dropdown");
	billboardGenerationUi.billboardEdit.bottomTextPreview = billboardGenerationUi.billboardEdit.billboardPreview.querySelector(".billboard-text.bottom-text");
	billboardGenerationUi.billboardEdit.bottomTextPreview.textContent = "";

	// Field
	billboardGenerationUi.billboardEdit.bottomTextOptions.field.addEventListener("input", () => {
		bottomTextData.text = billboardGenerationUi.billboardEdit.bottomTextOptions.field.value;
		processTextData("bottom");
	});

	billboardGenerationUi.billboardEdit.bottomTextOptions.field.addEventListener('paste', (e) => {
		e.preventDefault(); // Stop default paste behavior

		const input = billboardGenerationUi.billboardEdit.bottomTextOptions.field;

		const pastedText = (e.clipboardData || window.clipboardData).getData('text');
		const truncated = pastedText.slice(0, 30);

		// Insert truncated text at cursor position
		const start = input.selectionStart;
		const end = input.selectionEnd;
		const currentValue = input.value;

		input.value = currentValue.slice(0, start) + truncated + currentValue.slice(end);

		// Move cursor to end of inserted text
		const newCursorPos = start + truncated.length;
		input.setSelectionRange(newCursorPos, newCursorPos);

		bottomTextData.text = input.value;
		processTextData("bottom");
	});

	billboardGenerationUi.billboardEdit.bottomTextOptions.main.querySelector(".clear-icon").addEventListener("click", () => {
		bottomTextData.text = "";
		billboardGenerationUi.billboardEdit.bottomTextOptions.field.value = "";
		processTextData("bottom");
	});

	// Color Options
	billboardGenerationUi.billboardEdit.bottomTextOptions.colorOptions.white.addEventListener("click", () => {
		bottomTextData.color = "white";
		selectColorOption("bottom", bottomTextData.color);
		processTextData("bottom");
	});

	billboardGenerationUi.billboardEdit.bottomTextOptions.colorOptions.black.addEventListener("click", () => {
		bottomTextData.color = "black";
		selectColorOption("bottom", bottomTextData.color);
		processTextData("bottom");
	});

	// Dropdown
	billboardGenerationUi.billboardEdit.bottomTextOptions.fontSelector.addEventListener("change", () => {
		const newValue = billboardGenerationUi.billboardEdit.bottomTextOptions.fontSelector.value;
		bottomTextData.font = newValue;
		selectFontOption("bottom", bottomTextData.font);
		processTextData("bottom");
	});

	// Save Billboard Button
	billboardGenerationUi.billboardEdit.main.querySelector(".save-billboard-btn").addEventListener("click", () => {
		buttonClickAudio?.stop();
		buttonClickAudio?.play();
		toggleBillboardGenerationModal(false);
		billboard?.dispatchEvent({ type: 'billboard:changeImage', image: activeBillboardImage, topText: topTextData, bottomText: bottomTextData });
		callFtueEvent('close');
	});

	// MAIN: AI Create Billboard
	billboardGenerationUi.aiCreate.main = billboardGenerationUi.main.querySelector(".ai-create");
	billboardGenerationUi.aiCreate.promptField = billboardGenerationUi.aiCreate.main.querySelector(".prompt-field");
	billboardGenerationUi.aiCreate.aiPreview = billboardGenerationUi.aiCreate.main.querySelector(".ai-preview");
	billboardGenerationUi.aiCreate.generatingText = billboardGenerationUi.aiCreate.aiPreview.querySelector(".loading-text");
	billboardGenerationUi.aiCreate.createAiBtn = billboardGenerationUi.aiCreate.main.querySelector(".create-ai-btn");
	billboardGenerationUi.aiCreate.main.querySelectorAll(".suggestion").forEach(element => {
		element.addEventListener('click', () => {
			buttonClickAudio?.stop();
			buttonClickAudio?.play();
			billboardGenerationUi.aiCreate.promptField.value = element.getAttribute("data-value");
		});
	})

	billboardGenerationUi.aiCreate.main.querySelector('.clear-icon').addEventListener('click', () => {
		buttonClickAudio?.stop();
		buttonClickAudio?.play();
		billboardGenerationUi.aiCreate.promptField.value = "";
	});



	billboardGenerationUi.aiCreate.createAiBtn.addEventListener("click", () => {
		if (billboardGenerationUi.aiCreate.createAiBtn.classList.contains("disabled"))
			return;

		tryGenerateImage();
	});

	// Register to Hover UI
	billboardGenerationUi.main.addEventListener("pointerenter", () => {
		globalThis.hoverUi = billboardGenerationUi.main.id;
	});
	billboardGenerationUi.main.addEventListener("pointerleave", () => {
		globalThis.hoverUi = undefined;
	})

	// Close Button
	billboardGenerationUi.main.querySelector(".close-btn").addEventListener("click", () => {
		buttonClickAudio?.stop();
		buttonClickAudio?.play();
		// EventBus.instance.send("toggle-change-confirmation", {
		// 	toggle: true,
		// 	confirmationData: {
		// 		onConfirm: undefined,
		// 		onCancel: () => {
		// 			toggleBillboardGenerationModal(false);
		// 			resetToCachedData();
		// 			callFtueEvent('close');
		// 		}
		// 	}
		// })

		toggleBillboardGenerationModal(false);
		resetToCachedData();
		callFtueEvent('close');
	});

	// Back Button
	billboardGenerationUi.backBtn.addEventListener("click", () => {
		buttonClickAudio?.stop();
		buttonClickAudio?.play();
		switchPanel("billboard-edit");
	});

	// Append UI to Container
	globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

	toggleBillboardGenerationModal(false, false);
	toggleInput = true;

	const style = document.createElement("style");
	style.id = "billboard-generation-style";
	style.textContent = billboardGenerationStyle;
	document.head.appendChild(style);
}

function switchPanel(newActivePanel) {
	switch (newActivePanel) {
		case "billboard-edit":
			billboardGenerationUi.billboardEdit.main.style.display = "flex";
			billboardGenerationUi.aiCreate.main.style.display = "none";
			billboardGenerationUi.backBtn.style.display = "none";
			break;
		case "ai-create":
			billboardGenerationUi.billboardEdit.main.style.display = "none";
			billboardGenerationUi.aiCreate.main.style.display = "flex";
			billboardGenerationUi.backBtn.style.display = "flex";
			break;
	}
}

function resetToCachedData() {
	// Set Text
	topTextData = cachedData.topText,
		bottomTextData = cachedData.bottomText;

	billboardGenerationUi.billboardEdit.topTextOptions.field.value = topTextData.text;
	billboardGenerationUi.billboardEdit.bottomTextOptions.field.value = bottomTextData.text;

	selectColorOption("top", topTextData.color);
	selectColorOption("bottom", bottomTextData.color);

	selectFontOption("top", topTextData.font, true);
	selectFontOption("bottom", bottomTextData.font, true);

	processTextData("top");
	processTextData("bottom");

	// Set Selected Preview
	if (cachedData.selectedPreview) {
		const isDetachedNode = typeof cachedData.selectedPreview !== "string" && !cachedData.selectedPreview?.isConnected;

		if (isDetachedNode)
			cachedData.selectedPreview = "empty";

		const isEmptyBox = typeof cachedData.selectedPreview === "string" && cachedData.selectedPreview === "empty";

		deselectAllImageBoxes();
		if (isEmptyBox) {
			activeBillboardImage = undefined;
			billboardGenerationUi.billboardEdit.emptyBox.classList.add("selected");
			billboardGenerationUi.billboardEdit.billboardPreview.style.backgroundImage = `url(${defaultImage})`;
			selectedBox = "empty";
		} else {
			activeBillboardImage = cachedData.activeImage;
			cachedData.selectedPreview.classList.add("selected");
			billboardGenerationUi.billboardEdit.billboardPreview.style.backgroundImage = `url(${activeBillboardImage})`;
			selectedBox = cachedData.selectedPreview;
		}
	}
}

function processTextData(textType) {
	let textData;
	let textPreview;

	switch (textType) {
		case "top":
			textData = topTextData;
			textPreview = billboardGenerationUi.billboardEdit.topTextPreview;
			break;
		case "bottom":
			textData = bottomTextData;
			textPreview = billboardGenerationUi.billboardEdit.bottomTextPreview;
			break;
	}

	const fontClass = textPreview.classList.item(2);
	const colorClass = textPreview.classList.item(3);

	textPreview.textContent = textData.text;
	textPreview.classList.replace(fontClass, textData.font);
	textPreview.classList.replace(colorClass, textData.color);
}

function getTextOptions(textType) {
	switch (textType) {
		case "top":
			return billboardGenerationUi.billboardEdit.topTextOptions;
		case "bottom":
			return billboardGenerationUi.billboardEdit.bottomTextOptions;
	}
}

function selectColorOption(textType, color) {
	let textOptions = getTextOptions(textType);

	switch (color) {
		case "white":
			textOptions.colorOptions.white.classList.add("selected");
			textOptions.colorOptions.black.classList.remove("selected");
			break;
		case "black":
			textOptions.colorOptions.black.classList.add("selected");
			textOptions.colorOptions.white.classList.remove("selected");
			break;
	}
}

function selectFontOption(textType, font, change = false) {
	let textOptions = getTextOptions(textType);

	const fontClass = textOptions.fontSelector.classList.item(1);
	textOptions.fontSelector.classList.replace(fontClass, font);

	if (change) {
		textOptions.fontSelector.value = font;
		textOptions.fontSelector.dispatchEvent(new Event('change'));
	}
}

async function tryGenerateImage() {
	buttonClickAudio?.stop();
	buttonClickAudio?.play();
	let prompt = billboardGenerationUi.aiCreate.promptField.value;
	if (!prompt)
		return;

	prompt = `${prompt}. [Game Illustration] Image size: 1456px x 816px`;

	setLoading(true);
	const image = await generateImage(prompt)
	setLoading(false);

	if (image) {
		appendNewImageBox(image, true);
		switchPanel("billboard-edit");
	} else {
		EventBus.instance.send("toggle-system-modal", {
			toggle: true,
			toggleBlurred: true,
			header: "Failed to Generate Image",
			mainInfo: "Image generation failed.",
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
		billboardGenerationUi.aiCreate.createAiBtn.classList.add("disabled");
		billboardGenerationUi.aiCreate.aiPreview.classList.add("loading");
		activateGeneratingInterval();
	} else {
		billboardGenerationUi.aiCreate.createAiBtn.classList.remove("disabled");
		billboardGenerationUi.aiCreate.aiPreview.classList.remove("loading");
		deactiveGeneratingInterval();
	}
}

function activateGeneratingInterval() {
	dotCount = 0;
	generateTextInterval = setInterval(() => {
		const dots = ".".repeat(dotCount);
		billboardGenerationUi.aiCreate.generatingText.textContent = `${BASE_TEXT}${dots}`;
		dotCount = (dotCount + 1) % (MAX_DOT_COUNT + 1);
	}, textInterval);
}

function deactiveGeneratingInterval() {
	if (!generateTextInterval)
		return;

	billboardGenerationUi.aiCreate.generatingText.textContent = `${BASE_TEXT}`;
	clearInterval(generateTextInterval);
}

function onAddImageToSelection(event, data) {
	const { image, textData } = data;

	// Append Existing Image
	if (image && !imageLinks.includes(image)) {
		appendNewImageBox(image, true);
	}

	// Overwrite Text Data
	if (textData) {
		topTextData = textData.topText,
			bottomTextData = textData.bottomText;

		billboardGenerationUi.billboardEdit.topTextOptions.field.value = topTextData.text;
		billboardGenerationUi.billboardEdit.bottomTextOptions.field.value = bottomTextData.text;

		selectColorOption("top", topTextData.color);
		selectColorOption("bottom", bottomTextData.color);

		selectFontOption("top", topTextData.font, true);
		selectFontOption("bottom", bottomTextData.font, true);

		processTextData("top");
		processTextData("bottom");
	}
}

function deselectAllImageBoxes() {
	billboardGenerationUi.billboardEdit.emptyBox.classList.remove("selected");
	for (let i = 0; i < imageBoxes.length; i++) {
		imageBoxes[i].box.classList.remove("selected");
	}
}

function appendNewImageBox(backgroundLink, isSelected = false) {
	const newImageBox = document.createElement("div");
	newImageBox.classList.add("image-box");
	newImageBox.style.backgroundImage = `url(${backgroundLink})`;
	billboardGenerationUi.billboardEdit.imageBoxParent.appendChild(newImageBox);

	if (isSelected) {
		deselectAllImageBoxes();
		newImageBox.classList.add("selected");
		selectedBox = newImageBox;
		billboardGenerationUi.billboardEdit.billboardPreview.style.backgroundImage = `url(${backgroundLink})`;
		activeBillboardImage = backgroundLink;
	}

	const onImageBoxClicked = (event) => {
		buttonClickAudio?.stop();
		buttonClickAudio?.play();
		deselectAllImageBoxes();
		newImageBox.classList.add("selected");
		selectedBox = newImageBox;
		billboardGenerationUi.billboardEdit.billboardPreview.style.backgroundImage = `url(${backgroundLink})`;
		activeBillboardImage = backgroundLink;
	}

	newImageBox.addEventListener("click", onImageBoxClicked);
	if (imageBoxes.length >= 4) {
		const firstBox = imageBoxes[0];
		firstBox.box.removeEventListener("click", firstBox.onClick);
		billboardGenerationUi.billboardEdit.imageBoxParent.removeChild(firstBox.box);
		imageBoxes[0] = null;
		imageBoxes.shift();

    imageLinks.shift();
	}
	imageBoxes.push({ box: newImageBox, onClick: onImageBoxClicked });
  imageLinks.push(backgroundLink);
}

function clearImageBoxes() {
	for (let i = 0; i < imageBoxes.length; i++) {
		const imageBox = imageBoxes[i];
		imageBox.box.removeEventListener("click", imageBox.onClick);
		billboardGenerationUi.billboardEdit.imageBoxParent.removeChild(imageBox.box);
	}

	imageBoxes.length = 0;
}

function clearPromptField() {
	billboardGenerationUi.aiCreate.promptField.value = "";
}

function toggleBillboardGenerationModal(toggle, playAudio = true) {
	billboardGenerationUi.main.style.display = toggle ? "flex" : "none";

	if (toggle) {
		clearPromptField();
		switchPanel("billboard-edit");
		cachedData.topText = structuredClone(topTextData);
		cachedData.bottomText = structuredClone(bottomTextData);
		cachedData.activeImage = activeBillboardImage;
		cachedData.selectedPreview = selectedBox;

		if (toggleInput) {
			inputManager.pause();
			globalThis.canInteract = false;
			globalThis.blockHotbarKeys = true;
			globalThis.blockItem = true;
			EventBus.instance.send("touchControls:disable");
		}
		callFtueEvent('open');

	} else {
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
	const styleTag = document.querySelector("#billboard-generation-style");
	if (styleTag)
		styleTag.remove();
}
//#endregion

function callFtueEvent(eventName) {
	if (globalThis.ftueProgress[0] > 0 || globalThis.ftueProgress[1] !== 1) return;

	switch (eventName) {
		case 'open':
			const createUIButton = billboardGenerationUi.billboardEdit.main.querySelector(".image-box.ai");
			EventBus.instance.send("toggle-ripple", { toggle: true, parent: createUIButton });
			break;
		case 'click-create-ai':
			EventBus.instance.send("toggle-ripple", { toggle: false });
			break;
		case 'close':
		default:
			EventBus.instance.send('ftue.billboardGenerationDone');
			EventBus.instance.send("toggle-ripple", { toggle: false });
			break;
	}


}
async function loadAudio() {
	const [
		buttonClick,
		openUi,
		close
	] = await Promise.all([
		globalThis.loadSound("SFX_BUTTON_CLICK_BILLBOARD_GENERATION", "UI_2_3", "sfx", false),
		globalThis.loadSound("SFX_OPEN_UI_BILLBOARD_GENERATION", "UI_2_4", "sfx", false),
		globalThis.loadSound("SFX_CLOSE_UI_BILLBOARD_GENERATION", "UI_1_2", "sfx", false),
	]);

	buttonClickAudio = buttonClick;
	openUiAudio = openUi;
	closeAudio = close;
}

async function generateImage(prompt) {
	return new Promise((resolve, reject) => {
		player.userData.sendWsMessage("api:aiBillboard:create", { prompt: prompt, timeout: generateTimeout }, (response) => {
			if (!response.success)
				resolve(undefined);

			resolve(response.data);
		});
	});
}