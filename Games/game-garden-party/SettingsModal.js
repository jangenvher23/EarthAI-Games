const settingsPanelSVG = `
<svg width="824" height="576" viewBox="0 0 824 576" fill="none" xmlns="http://www.w3.org/2000/svg">
<g filter="url(#filter0_d_1443_16668)">
<rect x="2" width="820" height="1220" rx="20" fill="#291F1B"/>
</g>
<defs>
<filter id="filter0_d_1443_16668" x="0" y="0" width="824" height="576" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
<feFlood flood-opacity="0" result="BackgroundImageFix"/>
<feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
<feMorphology radius="2" operator="dilate" in="SourceAlpha" result="effect1_dropShadow_1443_16668"/>
<feOffset dy="4"/>
<feComposite in2="hardAlpha" operator="out"/>
<feColorMatrix type="matrix" values="0 0 0 0 0.121569 0 0 0 0 0.0901961 0 0 0 0 0.0784314 0 0 0 0.25 0"/>
<feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_1443_16668"/>
<feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_1443_16668" result="shape"/>
</filter>
</defs>
</svg>
`;

const toggleSwitchSVG = `
<svg width="200" height="56" viewBox="0 0 200 56" fill="none" xmlns="http://www.w3.org/2000/svg">
<g opacity="0.8">
<mask id="path-1-inside-1_1443_16729" fill="white">
<path d="M0 20C0 8.95431 8.95431 0 20 0H180C191.046 0 200 8.95431 200 20V36C200 47.0457 191.046 56 180 56H20C8.95431 56 0 47.0457 0 36V20Z"/>
</mask>
<path d="M0 20C0 8.95431 8.95431 0 20 0H180C191.046 0 200 8.95431 200 20V36C200 47.0457 191.046 56 180 56H20C8.95431 56 0 47.0457 0 36V20Z" fill="#14100E"/>
<path d="M20 0V2H180V0V-2H20V0ZM200 20H198V36H200H202V20H200ZM180 56V54H20V56V58H180V56ZM0 36H2V20H0H-2V36H0ZM20 56V54C10.0589 54 2 45.9411 2 36H0H-2C-2 48.1503 7.84974 58 20 58V56ZM200 36H198C198 45.9411 189.941 54 180 54V56V58C192.15 58 202 48.1503 202 36H200ZM180 0V2C189.941 2 198 10.0589 198 20H200H202C202 7.84974 192.15 -2 180 -2V0ZM20 0V-2C7.84974 -2 -2 7.84974 -2 20H0H2C2 10.0589 10.0589 2 20 2V0Z" fill="#14100E" mask="url(#path-1-inside-1_1443_16729)"/>
</g>
</svg>`;


const copyIconSVG = `
<svg width="84" height="84" viewBox="0 0 84 84" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M63.9287 30.8926C65.21 30.8926 66.4793 31.1427 67.6641 31.6289C68.8489 32.1151 69.9272 32.8282 70.8359 33.7285C72.6716 35.5472 73.7061 38.0185 73.7061 40.5986V63.7148C73.7061 64.992 73.4519 66.2566 72.959 67.4355C72.4661 68.6143 71.7447 69.6846 70.8359 70.585C69.0009 72.4029 66.5158 73.4209 63.9287 73.4209H40.5957C38.0086 73.4209 35.5235 72.4029 33.6885 70.585C31.8528 68.7663 30.8184 66.295 30.8184 63.7148V40.5986C30.8184 38.0185 31.8528 35.5472 33.6885 33.7285C35.5235 31.9106 38.0086 30.8926 40.5957 30.8926H63.9287ZM46.6455 10.5791C53.8311 10.5794 59.663 16.3309 59.6631 23.4951V25.4219C59.6631 26.8098 59.1069 28.1376 58.1221 29.1133C57.1379 30.0883 55.8067 30.6328 54.4229 30.6328C53.0391 30.6328 51.7078 30.0882 50.7236 29.1133C49.7388 28.1376 49.1817 26.8098 49.1816 25.4219V23.4951C49.1815 22.1194 48.0787 21 46.6445 21H23.3125C21.8783 21 20.7755 22.1194 20.7754 23.4951V46.6123C20.7755 47.988 21.8783 49.1074 23.3125 49.1074H25.2568C26.6407 49.1075 27.9719 49.6519 28.9561 50.627C29.9406 51.6026 30.497 52.9297 30.4971 54.3174C30.4971 55.7053 29.9408 57.0331 28.9561 58.0088C27.9719 58.9838 26.6407 59.5283 25.2568 59.5283H23.3125C16.1266 59.5283 10.2941 53.7767 10.2939 46.6123V23.4951C10.2941 16.3307 16.1267 10.5791 23.3125 10.5791H46.6455Z" fill="#F7F0E7" stroke="#286535" stroke-width="4"/>
</svg>
`;

const shareIconSVG = `
<svg width="72" height="72" viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
<g clip-path="url(#clip0_5136_27554)">
<path d="M43.6626 13.2649C43.6041 7.94945 47.8766 3.58629 53.1966 3.52938C58.5167 3.4725 62.8837 7.74246 62.9423 13.0576C63.0005 18.3732 58.7284 22.7362 53.4083 22.7931C50.8233 22.8208 48.4646 21.8277 46.7133 20.1876L46.1652 19.6745L24.1541 32.6899L24.4328 33.4668C24.7847 34.4482 24.982 35.5044 24.9941 36.6077C25.0047 37.5674 24.874 38.4943 24.6227 39.3697L24.4052 40.1291L25.0946 40.5168L45.7827 52.1561L46.4447 52.5282L46.9811 51.9909C48.7032 50.2669 51.073 49.1916 53.6988 49.1634C59.019 49.1066 63.3861 53.3766 63.4445 58.6916C63.5029 64.0071 59.2302 68.3695 53.91 68.4263C48.5901 68.4831 44.2228 64.2133 44.1643 58.898C44.1586 58.3763 44.1946 57.8643 44.2689 57.3658L44.3707 56.685L43.7706 56.3467L22.3188 44.2786L21.7421 43.9547L21.2184 44.3563C19.6206 45.5821 17.6283 46.32 15.4601 46.3432C10.1402 46.4001 5.77313 42.1299 5.71439 36.8149C5.65589 31.4995 9.92828 27.1364 15.2484 27.0794C17.2965 27.0575 19.2008 27.676 20.7743 28.7482L21.3 29.1067L43.9743 15.699L43.8401 15.0069C43.7303 14.4432 43.6692 13.8609 43.6626 13.2649Z" fill="#F7F0E7" stroke="#286535" stroke-width="2"/>
<path d="M40.4466 13.1682C40.4466 5.88799 46.3568 -0.0223131 53.6371 -0.0223502C60.9171 -0.0222474 66.828 5.8877 66.8277 13.1681C66.8278 20.4482 60.9173 26.3586 53.6372 26.3587C50.7977 26.3587 48.1664 25.4573 46.0128 23.9283L28.3371 34.1333C28.4635 34.8658 28.5305 35.6186 28.5305 36.3863C28.5305 36.991 28.4857 37.5861 28.4065 38.1696L45.905 48.2708C48.0781 46.6951 50.7496 45.7637 53.6364 45.7635C60.9167 45.7637 66.8273 51.6745 66.8274 58.9549C66.827 66.2346 60.9166 72.1448 53.6364 72.1446C46.3565 72.1444 40.4458 66.234 40.4459 58.9541C40.4459 58.8497 40.4506 58.7458 40.453 58.6422L21.8101 47.879C19.8975 48.9586 17.69 49.5768 15.34 49.5769C8.05992 49.5769 2.14964 43.6665 2.14951 36.3864C2.14951 29.1062 8.05978 23.1959 15.34 23.1958C17.5484 23.1959 19.6312 23.7415 21.4616 24.7032L40.4601 13.7344C40.4521 13.5466 40.4467 13.3579 40.4466 13.1682ZM53.637 3.00091C48.0263 3.00084 43.4708 7.55694 43.4707 13.1678C43.4707 13.7965 43.5275 14.4116 43.6368 15.0081L43.7005 15.3548L21.4088 28.2249L21.148 28.0428C19.5011 26.8934 17.4992 26.2191 15.3399 26.2191C9.72893 26.2191 5.17275 30.7756 5.17276 36.3865C5.17293 41.9973 9.72882 46.5528 15.3397 46.5528C17.6259 46.5528 19.7355 45.7968 21.4344 44.5213L21.6991 44.3234L21.9851 44.4887L43.3545 56.826L43.6523 56.998L43.5983 57.3381C43.5141 57.8639 43.4706 58.4043 43.4705 58.9546C43.4707 64.5654 48.0266 69.1209 53.6374 69.1208C59.2482 69.1208 63.8037 64.5648 63.8036 58.9539C63.8036 53.3433 59.2477 48.7878 53.6367 48.7876C50.8675 48.7878 48.3556 49.8972 46.5205 51.6964L46.2499 51.962L45.9204 51.7722L25.3114 39.8732L24.9697 39.6758L25.0826 39.2971C25.358 38.3754 25.5059 37.3981 25.5059 36.3859C25.5059 35.2222 25.3104 34.1047 24.9504 33.0643L24.8154 32.6743L46.3358 20.2495L46.6065 20.5093C48.4336 22.2595 50.9104 23.3345 53.6368 23.3346C59.2477 23.3346 63.8041 18.7791 63.8044 13.168C63.8042 7.55723 59.2479 3.00102 53.637 3.00091Z" fill="#1A7498" stroke="#1A7498"/>
</g>
<defs>
<clipPath id="clip0_5136_27554">
<rect width="72" height="72" fill="white"/>
</clipPath>
</defs>
</svg>

`;

const settingsStyle = `
    #ui-settings {
      display: flex;
      position: absolute;
      justify-content: center;
      align-items: center;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      width: 820px;
      height: 940px;
    }
    
    .settings {
      display: flex;
      flex-direction: column;
      height: 100%;
      width: 100%;
      font-family: var(--default-font-family);
      box-sizing: border-box;
      font-size: var(--default-font-size);
      pointer-events: all;
      background-image: url('data:image/svg+xml;base64,${btoa(settingsPanelSVG)}');
      background-size: cover;
      background-position: center;
      background-repeat: no-repeat;
      border-radius: 20px;
      
      .header {
        position: relative;
        display: flex;
        flex-direction: row;
        justify-content: center;
        align-items: center;
        height: 96px;
        width: 100%;
        padding: 20px 16px 20px 20px;
        box-sizing: border-box;
        
        .text {
          font-size: 36px;
          font-weight: 700;
          font-family: var(--default-font-family);
          color: white;
          line-height: 100%;
          text-align: center;
          -webkit-text-stroke: 5px #342013;
          paint-order: stroke fill;
          margin-top: 21px;
        }
        
        .close-btn {
          position: absolute;
          display: flex;
          justify-content: center;
          align-items: center;
          right: 42px;
          top: 31px;
          height: 48px;
          width: 48px;
          background: var(--red-gradient);
          cursor: pointer;
          border: 2px solid var(--Red-600, #A2453A);
          border-radius: 16px;
          box-shadow: var(--button-shadows-red);
          color: var(--brown-100);
          z-index: 1;
          padding: 6px;
          box-sizing: border-box;
          box-shadow: var(--button-shadows-red);
          border-bottom: none;
        }
        
        .close-btn > .icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
        }
      }
      
      .body {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        padding: 16px 42px 42px 42px;
        box-sizing: border-box;
        color: var(--brown-100);
        font-weight: 700;
        line-height: 100%;
        -webkit-text-stroke: 5px #342013;
        paint-order: stroke fill;
        font-size: 36px;
        position: relative;
      }
      
      .scrollable-content {
        flex: 1;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        row-gap: 7px;
        padding: 0 0 20px 0;
        box-sizing: border-box;
        max-height: calc(100% - 220px);
      }
        
        .separator-line {
          width: 100%;
          height: 0.5px;
          background: #ADA9A7;
          margin-bottom: 20px;
        }
        
        .settings-option {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          width: 100%;
          border-radius: 20px;
          padding: 12px 0;
          box-sizing: border-box;
        }
        
        .toggle-option {
          flex-direction: row;
          height: 124px;
          justify-content: flex-start;
          column-gap: 12px;
        }
        
        .customize-option {
          height: 98px;
        }
        
        .button-option {
          height: 96px;
        }
        
        .bottom-buttons-container {
          position: absolute;
          bottom: 20px;
          left: 42px;
          right: 42px;
          display: flex;
          flex-direction: column;
          row-gap: 0px;
          background: #291F1B;
          border-radius: 0 0 20px 20px;
          padding: 10px 0 0 0;
          color: var(--brown-100);
          font-weight: 700;
          line-height: 100%;
          -webkit-text-stroke: 5px #342013;
          paint-order: stroke fill;
          font-size: 36px;
        }
        
        .bottom-buttons-container .separator-line {
          margin-bottom: 1px;
        }
        
        .erth-option {
          height: 186px;
        }
        
        .toggle-info {
          display: flex;
          flex-direction: column;
          line-height: 100%;
          row-gap: 4px;
          height: 100%;
          flex-grow: 1;
          
          .toggle-name {
            font-weight: 700;
            font-size: 32px;
            font-family: var(--default-font-family);
            -webkit-text-stroke: 5px #342013;
            paint-order: stroke fill;
          }
          
          .toggle-description {
            font-weight: 400;
            font-size: 28px;
            font-family: var(--default-font-family);
            color: #ADA9A7;
            letter-spacing: 1px;
            -webkit-text-stroke: 3px #342013;
            paint-order: stroke fill;
          }
        }
        
        .settings-button {
          display: flex;
          justify-content: center;
          align-items: center;
          border-radius: 24px;
          font-family: var(--default-font-family);
          width: 100%;
          height: 100%;
          font-size: 36px;
          box-sizing: border-box;
        }
        
        .toggle-button {
          width: 200px;
          height: 56px;
          border-radius: 16px;
          font-size: 32px;
          position: relative;
          overflow: hidden;
          background: #14100E;
          border: 2px solid #14100E;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .toggle-switch {
          position: relative;
          width: 200px;
          height: 56px;
          background: #14100E;
          border: 2px solid #14100E;
          border-radius: 16px;
          cursor: pointer;
          overflow: hidden;
          box-shadow: inset 0px 2px 4px rgba(0, 0, 0, 0.3);
        }
        
        .toggle-slider {
          position: absolute;
          left: 2px;
          width: 96px;
          height: 50px;
          background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
          border: 2px solid #358747;
          border-radius: 12px;
          transition: transform 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 24px;
          color: #F7F0E7;
          -webkit-text-stroke: 2px #286535;
          box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.3), inset 0px 1px 2px rgba(255, 255, 255, 0.2);
        }
        
        .toggle-switch.off .toggle-slider {
          transform: translateX(0px);
          background: linear-gradient(0deg, #79342C 0%, #A2453A 30%, #CA5649 75%);
          border: 2px solid #A2453A;
          -webkit-text-stroke: 2px #79342C;
        }
        
        .toggle-switch.on .toggle-slider {
          transform: translateX(96px);
        }
        
        .toggle-switch.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .green-btn {
          background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
          border: 4px solid var(--Shops-Green-600, #358747);
          border-bottom: none;
          box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
          -webkit-text-stroke: 5px #286535;
        }
        
        .red-btn {
          background: linear-gradient(0deg, #79342C 0%, #A2453A 30%, #CA5649 75%);
          border: 4px solid #A2453A;
          border-bottom: none;
          box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #79342C inset;
          -webkit-text-stroke: 5px #79342C;
        }

        .share-btn {
          background: linear-gradient(0deg, #1A7498 0%, #239ACB 30%, #2CC1FE 75%);
          border: 4px solid #239ACB;
          border-bottom: none;
          box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #1A7498;
          -webkit-text-stroke: 5px #1A7498;
          height: 96px;
          width: 100%;
        }
        
        .blue-btn {
          background: linear-gradient(0deg, #1A7498 0%, #239ACB 30%, #2CC1FE 75%);
          border: 4px solid #239ACB;
          border-bottom: none;
          box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #1A7498;
          -webkit-text-stroke: 5px #1A7498;
        }

        .share-btn.disabled {
          background: linear-gradient(0deg, #0F4A5F 0%, #1A5F7A 30%, #1F7A9A 75%);
          border: 4px solid #1A5F7A;
          border-bottom: none;
          box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #0F4A5F;
          -webkit-text-stroke: 5px #0F4A5F;
          opacity: 0.7;
          cursor: not-allowed;
        }

        .public-indicator {
          background: linear-gradient(0deg, #FFC222 0%, #FFDA7A 60%, #FFE7A7 90%);
          border: 2px solid #997414;
          box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #FFC222 inset;
          -webkit-text-stroke: 5px #664E0E;
          border-radius: 40px;
          width: 110px;
          height: 40px;
        }

         .private-indicator {
           background: linear-gradient(0deg, #533674 0%, #6E489A 30%, #8A5AC1 75%);
           border: 2px solid #533674;
           box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #533674 inset;
           -webkit-text-stroke: 5px #37244D;
           border-radius: 40px;
           width: 110px;
           height: 40px;
         }

         .instance-info {
           display: flex;
           flex-direction: row;
           align-items: center;
           justify-content: flex-start;
           padding: 20px 0;
           gap: 20px;
           margin-left: 0;
           margin-right: auto;
           width: fit-content;
         }

         .instance-name {
           font-size: 40px;
           font-weight: bold;
           font-family: var(--default-font-family);
           color: #ADA9A7;
           -webkit-text-stroke: 5px #342013;
           text-align: left;
         }

         .instance-indicator {
           padding: 8px 16px;
           border-radius: 40px;
           font-weight: bold;
           font-size: 20px;
           color: white;
           text-align: center;
           display: flex;
           align-items: center;
           justify-content: center;
           font-family: var(--default-font-family);
         }

         .code-section {
           display: flex;
           flex-direction: row;
           align-items: center;
           justify-content: center;
           gap: 12px;
           width: 100%;
         }

         .code-label {
           font-size: 36px;
           font-weight: 700;
           color: white;
           -webkit-text-stroke: 5px #342013;
           paint-order: stroke fill;
           font-family: var(--default-font-family);
           white-space: nowrap;
         }

         .code-input {
           width: 203px;
           height: 64px;
           font-weight: 400;
           font-size: 40px;
           padding: 10px;
           border-radius: 8px;
           box-sizing: border-box;
           font-family: var(--default-font-family);
           background: #F7F0E71A;
           color: var(--brown-100);
           border: 2px solid transparent;
           transition: border-color 0.3s ease;
           outline: none;
           text-align: center;
           flex-shrink: 0;
         }

         .code-input:focus {
           border-color: #42A959;
         }

         .code-copy-btn, .code-share-btn {
           display: flex;
           justify-content: center;
           align-items: center;
           height: 96px;
           width: 180px;
           border-radius: 24px;
           cursor: pointer;
           box-sizing: border-box;
           flex-shrink: 0;
         }

         .code-copy-btn {
           background: linear-gradient(0deg, #286535 0%, #358747 30%, #42A959 75%);
           border: 4px solid var(--Shops-Green-600, #358747);
           border-bottom: none;
           box-shadow: 0px 6px 0px 0px #1F171440, 0px -8px 0px 0px #286535 inset;
         }

         .code-share-btn {
           background: linear-gradient(0deg, #1A7498 0%, #239ACB 30%, #2CC1FE 75%);
           border: 4px solid #239ACB;
           border-bottom: none;
           box-shadow: 0px 6px 0px rgba(31, 23, 20, 0.25), inset 0px -8px 0px #1A7498;
         }

         .code-copy-btn > .icon, .code-share-btn > .icon {
           display: flex;
           align-items: center;
           justify-content: center;
         }

         .code-copy-btn > .icon svg {
           width: 72px;
           height: 72px;
         }

         .code-share-btn > .icon svg {
           width: 72px;
           height: 72px;
         }

        }
      
      .btn {
        cursor: pointer;
      }
      
      .disabled-btn {
        opacity: 50%;
      }
    }
`;

const settingsHtml = `
    <div id="settings" class="settings">
      <section class="header">
        <span class="text">Settings</span>
        <div class="close-btn btn">
          <svg class="icon" viewBox="0 0 128 128" fill="none">
            <path d="M94.4467 22.2797C97.3357 22.4056 100.109 23.4816 102.314 25.6859L102.531 25.9086C104.732 28.226 105.733 31.1354 105.733 34.1342C105.733 37.2298 104.666 40.2297 102.314 42.5814L80.8949 63.9994L102.314 85.4193C104.666 87.7715 105.733 90.7721 105.733 93.8676C105.733 96.9634 104.666 99.9621 102.314 102.314C99.9621 104.666 96.9634 105.733 93.8676 105.733C90.7721 105.733 87.7715 104.666 85.4193 102.314L63.9994 80.8949L42.5814 102.314C40.2297 104.666 37.2298 105.733 34.1342 105.733C31.1354 105.733 28.226 104.732 25.9086 102.531L25.6859 102.314C23.3346 99.9623 22.2671 96.9634 22.267 93.8676L22.2797 93.2885C22.4054 90.3996 23.4807 87.6246 25.6859 85.4193L47.1039 63.9994L25.6859 42.5814C23.3343 40.2297 22.2671 37.2298 22.267 34.1342C22.267 31.0387 23.3337 28.0382 25.6859 25.6859C28.0382 23.3337 31.0387 22.267 34.1342 22.267L34.7133 22.2797C37.6022 22.4056 40.3767 23.4813 42.5814 25.6859L63.9994 47.1039L85.4193 25.6859C87.7715 23.3338 90.7722 22.267 93.8676 22.267L94.4467 22.2797Z" fill="#F7F0E7" stroke="#79342C" stroke-width="8"/>
          </svg>
        </div>
      </section>
      
      <section class="body">
      <div class="separator-line"></div>


          <div class="settings-container">
            <section class="settings-option toggle-option">
              <div class="toggle-info">
                <span class="toggle-name">Music</span>
                <span class="toggle-description">Toggle your background music</span>
              </div>
              <div id="audio-toggle-btn" class="toggle-switch on btn">
                <div class="toggle-slider">ON</div>
              </div>
            </section>

            <section class="settings-option toggle-option">
              <div class="toggle-info">
                <span class="toggle-name">SFX</span>
                <span class="toggle-description">Toggle your sound effects</span>
              </div>
              <div id="sfx-toggle-btn" class="toggle-switch on btn">
                <div class="toggle-slider">ON</div>
              </div>
            </section>


            <section class="settings-option toggle-option">
              <div class="toggle-info">
                <span class="toggle-name">Receive Gifts</span>
                <span class="toggle-description">Players can send you gift requests!</span>
              </div>
              <div id="gifts-toggle-btn" class="toggle-switch off btn">
                <div class="toggle-slider">OFF</div>
              </div>
            </section>

            <div class="separator-line"></div>
          </div>

          <section class="settings-option toggle-option">
            <div class="toggle-info">
              <span class="toggle-name">Make Cooperative</span>
              <span class="toggle-description">Players plant and harvest anywhere</span>
            </div>
            <div id="cooperative-toggle-btn" class="toggle-switch off btn disabled">
              <div class="toggle-slider">OFF</div>
            </div>
          </section>
          
          <section class="settings-option instance-info">
            <div class="instance-indicator" id="instance-indicator">
            </div>
            <div class="instance-name" id="instance-name-text">
            </div>
          </section>


      </section>
       <div class="bottom-buttons-container">
          <section class="settings-option">
            <div class="code-section">
              <span class="code-label">CODE</span>
              <input type="text" class="code-input" id="settings-invite-code-input" readonly>
              <span id="settings-copy-code-btn" class="code-copy-btn btn">
                <span class="icon">${copyIconSVG}</span>
              </span>
              <span id="settings-share-code-btn" class="code-share-btn btn">
                <span class="icon">${shareIconSVG}</span>
              </span>
            </div>
          </section>
          <section class="settings-option button-option">
            <span id="join-instance-btn" class="settings-button btn blue-btn">GO TO A GARDEN</span>
          </section>
          <section class="settings-option button-option">
            <span id="quit-game-btn" class="settings-button btn red-btn">QUIT GAME</span>
          </section>
        </div>
    </div>     
`;

let game;
let player;
let inputManager;
let toggleInput = false;
let isSettingsOpen = false;
let buttonClickAudio;
let openUiAudio;
let closeAudio;
let receiveGiftsEnabled = true;
let isPrivateInstance = false;
let privateInstanceName = "PRIVATE GARDEN";
let roomOwnerId = null;

const settingsUi = {
    main: undefined,
    audioToggleBtn: undefined,
    sfxToggleBtn: undefined,
    giftsToggleBtn: undefined,
    cooperativeToggleBtn: undefined
}

this.init = function(_game) {
	game = _game;
	player = _game.player;
	inputManager = _game.inputManager;
	
	getReceiveGiftsPref();
	globalThis.toggleReceiveGifts = toggleReceiveGifts;
	globalThis.getReceiveGifts = getReceiveGifts;
}
// Called when the behavior is added to the target
this.onAdded = function() {
    drawUI();
    setEventListeners();
    loadAudio();
    
    // Sync gift preference with multiplayer state (check from start)
    if (game && game.multiplayerState) {
        game.multiplayerState.setPlayerData("receiveGiftsEnabled", receiveGiftsEnabled.toString());
        // Listen for cooperative mode changes from other players (ownerrr of room)
        game.multiplayerState.addOnPlayerDataChangedListener(onCooperativeModeChanged);
    }
}

// Called when the behavior is removed from the target
this.onRemoved = function() {
    detachUI();
    removeEventListeners();
}

//#region Events
function setEventListeners() {
    EventBus.instance.subscribe("toggle-settings", onToggleSettingsEvent);
}

function removeEventListeners() {
    EventBus.instance.unsubscribe("toggle-settings", onToggleSettingsEvent);
    if (game && game.multiplayerState) {
      game.multiplayerState.removeOnPlayerDataChangedListener(onCooperativeModeChanged);
  }
}

async function onToggleSettingsEvent(event, data) {
    const { toggle } = data;
    await toggleSettings(toggle);
}
//#endregion

//#region UI
function drawUI() {
    const element = document.createElement("div")
    element.id = "ui-settings";
    element.classList.add("hud");
    element.classList.add("modal");
    element.innerHTML = settingsHtml;

    settingsUi.main = element.querySelector("#settings");

    settingsUi.main.addEventListener("pointerenter", () => {
      globalThis.hoverUi = settingsUi.main.id;
    });
    settingsUi.main.addEventListener("pointerleave", () => {
      globalThis.hoverUi = undefined;
    })

    // Close btn
    settingsUi.main.querySelector(".close-btn").addEventListener("click", () => {
        if (!globalThis.getMute()) {
            buttonClickAudio?.stop();
            buttonClickAudio?.play();
        }
        toggleSettings(false);
    });

    // Audio Toggle
    settingsUi.audioToggleBtn = settingsUi.main.querySelector("#audio-toggle-btn");
    settingsUi.audioToggleBtn.addEventListener("click", toggleAudioMute);

    settingsUi.sfxToggleBtn = settingsUi.main.querySelector("#sfx-toggle-btn");
    settingsUi.sfxToggleBtn.addEventListener("click", toggleSFXMute);

    setAudioToggleBtnState(globalThis.getMute());

    // Gifts Toggle
    settingsUi.giftsToggleBtn = settingsUi.main.querySelector("#gifts-toggle-btn");
    settingsUi.giftsToggleBtn.addEventListener("click", toggleGifts);
    
    setGiftsToggleBtnState(globalThis.getReceiveGifts());

    // Instance Info Setup
    const instanceNameText = settingsUi.main.querySelector("#instance-name-text");
    const instanceIndicator = settingsUi.main.querySelector("#instance-indicator");
    
    instanceNameText.textContent = isPrivateInstance ? privateInstanceName : "Public Garden";
    instanceIndicator.textContent = isPrivateInstance ? "PRIVATE" : "PUBLIC";
    instanceIndicator.className = `instance-indicator ${isPrivateInstance ? 'private-indicator' : 'public-indicator'}`;

    // Cooperative Toggle
    settingsUi.cooperativeToggleBtn = settingsUi.main.querySelector("#cooperative-toggle-btn");
    settingsUi.cooperativeToggleBtn.addEventListener("click", toggleCooperative);

   // Join Button
    settingsUi.main.querySelector("#join-instance-btn").addEventListener("click", joinNewInstance);

    // Quit Game Button
    settingsUi.main.querySelector("#quit-game-btn").addEventListener("click", quitGame);
    
    // Copy Code Button
    const copyCodeBtn = settingsUi.main.querySelector("#settings-copy-code-btn");
    copyCodeBtn.addEventListener("click", copyInviteCode);
    
    // Share Code Button
    const shareCodeBtn = settingsUi.main.querySelector("#settings-share-code-btn");
    shareCodeBtn.addEventListener("click", shareInviteCode);
    
    // Append UI to Container
    globalThis.registerHudElement(element.id, element, { isHorizontalCentered: true, isVerticalCentered: true });

    toggleSettings(false, true);
    toggleInput = true;

    const style = document.createElement("style");
    style.id = "settings-style";
    style.textContent = settingsStyle;
    document.head.appendChild(style);
    
    // Fetch initial instance info after UI is drawn
    fetchAndUpdateInstanceInfo();
}

async function toggleSettings(toggle, onlyUi = false) {
    EventBus.instance.send("secondary-btns.update-icons", { button: "settings", active: toggle });
    if (onlyUi) {
        settingsUi.main.style.display = toggle ? "flex" : "none";
        return;
    }

    if (toggle) {
        // Fetch instance info FIRSTTTT!
        await fetchAndUpdateInstanceInfo();
        
        // Now show the modal with gardn info
        settingsUi.main.style.display = "flex";
        EventBus.instance.send("toggle-blurred-overlay", { toggle: true, number: 1 });
        document.body.style.overflow = 'hidden';
        
        if (toggleInput) {
          globalThis.isSettingsOpen = true;
          inputManager.pause();
          globalThis.blockHotbarKeys = true;
          globalThis.blockItem = true;
          EventBus.instance.send("touchControls:disable");
          globalThis.canInteract = false;
		  EventBus.instance.send("display-shop", { toggle: false, canInteract: false });
        }
        if (!globalThis.getMute()) {
            openUiAudio?.stop();
            openUiAudio?.play();
        }
    } else {
        settingsUi.main.style.display = "none";
        EventBus.instance.send("toggle-blurred-overlay", { toggle: false, number: 1 });
        document.body.style.overflow = '';
        
        if (toggleInput) {
          globalThis.isSettingsOpen = false;
          inputManager.resume();
          globalThis.blockHotbarKeys = false;
          globalThis.blockItem = false;
          EventBus.instance.send("touchControls:enable");
          globalThis.canInteract = true;
        }
        if (!globalThis.getMute()) {
            closeAudio?.stop();
            closeAudio?.play();
        }
    }
}

function toggleAudioMute(event) {
    const mute = globalThis.toggleAudioMute();
    setAudioToggleBtnState(mute);
    if (mute) {
        stopAllAudio();
    } else {
        if (buttonClickAudio) {
            buttonClickAudio.stop();
        }
    }
}

function setAudioToggleBtnState(mute) {
    const toggleSwitch = settingsUi.audioToggleBtn;
    const slider = toggleSwitch.querySelector('.toggle-slider');
    
    if (mute) {
        toggleSwitch.classList.remove("on");
        toggleSwitch.classList.add("off");
        slider.textContent = "OFF";
    } else {
        toggleSwitch.classList.remove("off");
        toggleSwitch.classList.add("on");
        slider.textContent = "ON";
    }
}

function toggleSFXMute(event) {
  //const mute = globalThis.toggleAudioMute();
  // setAudioToggleBtnState(mute);
  // if (mute) {
  //     stopAllAudio();
  // } else {
  //     if (buttonClickAudio) {
  //         buttonClickAudio.stop();
  //     }
  // }
}

function toggleGifts(event) {
    if (!globalThis.getMute()) {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
    }
    
    const enabled = globalThis.toggleReceiveGifts();
    setGiftsToggleBtnState(enabled);
    
    if (game && game.multiplayerState) {
        game.multiplayerState.setPlayerData("receiveGiftsEnabled", enabled.toString());
    }
}

// Uppdate loader text
function updateLoaderText(text) {
    const loader = document.getElementById("account-switch-loader");
    if (loader) {
        const loaderText = loader.querySelector('.loader-text');
        if (loaderText) {
            loaderText.textContent = text;
        }
    }
}

// Reload field system for coop mode
async function reloadFieldSystemForCooperativeMode() {
    try {
        console.log('>>>[SettingsModal] Reloading field system for cooperative mode...');
        updateLoaderText("Initializing Cooperative Garden...");

        EventBus.instance.send("account:switch:cleanup:plants");
        EventBus.instance.send("account:switch:cleanup:pets");
        EventBus.instance.send("account:switch:cleanup:eggs");
        EventBus.instance.send("account:switch:cleanup:field");
        await new Promise(resolve => setTimeout(resolve, 300));

        EventBus.instance.send('field:reassign-after-reconnect');
        await new Promise(resolve => setTimeout(resolve, 200));
        
        EventBus.instance.send("account:switch:reload-objects");
        await new Promise(resolve => setTimeout(resolve, 300));
        
        console.log('>>>[SettingsModal] Field system reloaded for cooperative mode');
    } catch (error) {
        console.error('>>>[SettingsModal] Error reloading field system:', error);
        throw error;
    }
}

// S et cooperative mode
async function setCooperativeMode(enabled) {
    const inviteCode = await game.multiplayerState.getInviteCode();
    return new Promise((resolve) => {
        game.player.userData.sendWsMessage("api:instance:setCooperativeMode", {
            inviteCode: inviteCode,
            enabled: enabled
        }, (response) => {
            resolve(response);
        });
    });
}

async function toggleCooperative(event) {
    // Check if toggle is disabled (not owner)
    if (settingsUi.cooperativeToggleBtn?.classList.contains("disabled")) {
        return;
    }
    
    if (!globalThis.getMute()) {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
    }
    
    const toggleSwitch = settingsUi.cooperativeToggleBtn;
    const slider = toggleSwitch.querySelector('.toggle-slider');
    const isCurrentlyOn = toggleSwitch.classList.contains("on");
    
    // Cannot toggle off if already on
    if (isCurrentlyOn) {
        return;
    }
    
    // Show loader
    if (globalThis.showAccountSwitchLoader) {
        globalThis.showAccountSwitchLoader();
        updateLoaderText("Initializing Cooperative Garden...");
    }
    
    // Prev toggle during initialization
    toggleSwitch.style.opacity = '0.5';
    toggleSwitch.style.pointerEvents = 'none';
    
    try {
        const result = await setCooperativeMode(true);
        
        if (result.success) {
            
            // Update UI
            toggleSwitch.classList.remove("off");
            toggleSwitch.classList.add("on");
            slider.textContent = "ON";
            
            // Disable toggle (cannot turn off)
            toggleSwitch.classList.add("disabled");
            toggleSwitch.style.cursor = "not-allowed";
            
            // Broadcast to other players that coop mode is enabled
            if (game && game.multiplayerState) {
                const broadcastData = {
                    enabled: true,
                    timestamp: Date.now()
                };
                game.multiplayerState.setPlayerData('CoopModeEnabled', JSON.stringify(broadcastData));
                console.log('>>>[SettingsModal] Broadcasted coop mode enabled to other players');
            }
            
            // Reload field system
            await reloadFieldSystemForCooperativeMode();
            
            // Hide loader ----COMPLETEE
            if (globalThis.hideAccountSwitchLoader) {
                globalThis.hideAccountSwitchLoader();
            }
            
            // EventBus.instance.send("show-announcement-notif", {
            //     id: "cooperative-enabled",
            //     notif: "Cooperative mode enabled! All players can now garden together.",
            //     type: "success",
            //     isStackable: false
            // });
        } else {
            if (globalThis.hideAccountSwitchLoader) {
                globalThis.hideAccountSwitchLoader();
            }
            
            // Revert UI
            toggleSwitch.classList.remove("on");
            toggleSwitch.classList.add("off");
            slider.textContent = "OFF";
            
            EventBus.instance.send("show-announcement-notif", {
                id: "cooperative-error",
                notif: "Failed to enable cooperative mode.",
                type: "error",
                isStackable: false
            });
        }
    } catch (error) {
        console.error('>>>[SettingsModal] Error toggling cooperative mode:', error);
        if (globalThis.hideAccountSwitchLoader) {
            globalThis.hideAccountSwitchLoader();
        }
        toggleSwitch.classList.remove("on");
        toggleSwitch.classList.add("off");
        slider.textContent = "OFF";
        
        EventBus.instance.send("show-announcement-notif", {
            id: "cooperative-error",
            notif: "Error enabling cooperative mode. Please try again.",
            type: "error",
            isStackable: false
        });
    } finally {
        // Restore toggle state
        if (!toggleSwitch.classList.contains("disabled")) {
            toggleSwitch.style.opacity = '1';
            toggleSwitch.style.pointerEvents = 'auto';
        }
    }
}

function setCooperativeToggleBtnState(enabled) {
    if (!settingsUi.cooperativeToggleBtn) return;
    
    const toggleSwitch = settingsUi.cooperativeToggleBtn;
    const slider = toggleSwitch.querySelector('.toggle-slider');
    
    if (enabled) {
        toggleSwitch.classList.remove("off");
        toggleSwitch.classList.add("on");
        slider.textContent = "ON";
    } else {
        toggleSwitch.classList.remove("on");
        toggleSwitch.classList.add("off");
        slider.textContent = "OFF";
    }
}

function quitGame(event) {
    if (!globalThis.getMute()) {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
    }
    
    // Show confirmation modal dont logout asap
    EventBus.instance.send("toggle-system-modal", {
        toggle: true,
        toggleBlurred: true,
        header: "QUIT GAME?",
        mainInfo: "Are you sure you want to quit the game?",
        subInfo: null,
        fromSettings: true,
        confirmData: {
            text: "Return to Game",
            action: () => {
              if (!globalThis.getMute()) {
                buttonClickAudio?.stop();
                buttonClickAudio?.play();
              }
                // Just close the confirmation modal, stay in settings
                EventBus.instance.send("toggle-system-modal", {
                    toggle: false,
                    toggleBlurred: true
                });
            }
        },
        cancelData: {
            text: "Quit",
            action: () => {
              if (!globalThis.getMute()) {
                buttonClickAudio?.stop();
                buttonClickAudio?.play();
              }
                // Suppress disconnection modal during intentional quit
                globalThis.suppressSystemModal = true;
                
                EventBus.instance.send("toggle-system-modal", {
                    toggle: false,
                    toggleBlurred: false
                });
                
                toggleSettings(false);
                setTimeout(() => {
                  EventBus.instance.send("toggle-blurred-overlay", { toggle: true, number: 2 });
                  globalThis.canInteract = false;
                  globalThis.blockHotbarKeys = true;
                  globalThis.blockItem = true;
                  inputManager.pause();
                  EventBus.instance.send("touchControls:disable");
                }, 500);
                showLogoutLoader();
                
                // Take and save final snapshot before logout
                takeAndSaveFinalSnapshot(() => {
                    performLogout();
                });
            }
        }
    });
}

function takeAndSaveFinalSnapshot(callback) {
    if (!globalThis.userModel || !game?.player?.userData?.sendWsMessage) {
        callback();
        return;
    }
    globalThis.snapshotGardenView(true);
    setTimeout(() => {
        callback();
    }, 2000);
}

function performLogout() {
    // Logout the player from session manager
    if (globalThis.userModel && player && player.userData && player.userData.sendWsMessage) {
        player.userData.sendWsMessage("api:user:logout", {}, null, globalThis.userModel._id);
    }
    
    // Refresh the game after a short delay
    setTimeout(() => {
        hideLogoutLoader();
        window.location.reload();
    }, 3000);
}

function showLogoutLoader() {
    
    const loader = document.createElement("div");
    loader.id = "logout-loader";
    loader.innerHTML = `
        <div class="loader-container">
            <div class="loader-spinner"></div>
            <div class="loader-text">Quitting game...</div>
        </div>
    `;
    
    const style = document.createElement("style");
    style.id = "logout-loader-style";
    style.textContent = `
        #logout-loader {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
            pointer-events: none;
        }
        
        .loader-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 20px;
        }
        
        .loader-spinner {
            width: 60px;
            height: 60px;
            border: 4px solid rgba(255, 255, 255, 0.3);
            border-top: 4px solid #42A959;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        
        .loader-text {
            color: white;
            font-family: var(--default-font-family);
            font-size: 24px;
            font-weight: 700;
            text-align: center;
            -webkit-text-stroke: 2px #342013;
            paint-order: stroke fill;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(loader);
}

function hideLogoutLoader() {
    const loader = document.getElementById("logout-loader");
    const style = document.getElementById("logout-loader-style");
    
    if (loader) loader.remove();
    if (style) style.remove();
}

// Listen for cooperative mode changes from other players (owner enabling it)
async function onCooperativeModeChanged(_player, _key) {
    // Ignore own changes
    if (game && game.multiplayerState && game.multiplayerState.player === _player) {
        return;
    }
    if (_key !== 'CoopModeEnabled') {
        return;
    }
    
    const value = _player.data.get(_key);
    if (!value) {
        return;
    }
    
    try {
        const changeData = JSON.parse(value);
        const { enabled, timestamp } = changeData;
        
        if (!enabled) {
            return;
        }
        
        // Ignore if this is an old message (older than 15 seconds)
        const messageAge = Date.now() - timestamp;
        if (messageAge > 15000) {
            return;
        }
        
        console.log('>>>[SettingsModal] Received coop mode enabled broadcast, reloading field system...');
        
        // Update UI to show coop mode is enabled
        if (settingsUi.cooperativeToggleBtn) {
            const toggleSwitch = settingsUi.cooperativeToggleBtn;
            const slider = toggleSwitch.querySelector('.toggle-slider');
            
            toggleSwitch.classList.remove("off");
            toggleSwitch.classList.add("on");
            toggleSwitch.classList.add("disabled");
            toggleSwitch.style.cursor = "not-allowed";
            slider.textContent = "ON";
        }
        
        // Reload field system for cooperative mode
        await reloadFieldSystemForCooperativeMode();
        const ownerName = _player.data?.get("PlayerName") || _player.name || "Owner";
        EventBus.instance.send("show-announcement-notif", {
            id: `settings-cooperative-enabled`,
            notif: `${ownerName} activated cooperative mode.`,
            type: "update",
            isStackable: true
        });
        
        console.log('>>>[SettingsModal] Field system reloaded after coop mode enabled by owner');
    } catch (error) {
        console.error('>>>[SettingsModal] Error handling cooperative mode change:', error);
    }
}

function detachUI() {
    const styleTag = document.querySelector("#settings-style");
    if (styleTag)
        styleTag.remove();
}
//#endregion

//added to make sure all audio are completely off
function stopAllAudio() {
    const sounds = [buttonClickAudio, openUiAudio, closeAudio];
    for (const sound of sounds) {
        if (sound && sound.audio) {
            try {
                sound.stop();
                sound.audio.pause();
                sound.audio.currentTime = 0;
            } catch (e) {}
        }
    }
}

async function loadAudio() {
  const [
        buttonClick,
        openUi,
        close
    ] = await Promise.all([
        globalThis.loadSound("SFX_BUTTON_CLICK_SETTINGS", "UI_2_3", "sfx", false),
        globalThis.loadSound("SFX_OPEN_UI_SETTINGS", "UI_2_4", "sfx", false),
        globalThis.loadSound("SFX_CLOSE_UI_SETTINGS", "UI_1_2", "sfx", false),
    ]);

  buttonClickAudio = buttonClick;
  openUiAudio = openUi;
  closeAudio = close;
}

// Gift allow stat checking
function getReceiveGiftsPref() {
    const storedGifts = localStorage.getItem('receiveGiftsEnabled') ?? "true";
    receiveGiftsEnabled = storedGifts === 'true';
}

function getReceiveGifts() {
    return receiveGiftsEnabled;
}

function toggleReceiveGifts() {
    receiveGiftsEnabled = !receiveGiftsEnabled;
    localStorage.setItem('receiveGiftsEnabled', receiveGiftsEnabled.toString());
    return receiveGiftsEnabled;
}

function setGiftsToggleBtnState(enabled) {
    const toggleSwitch = settingsUi.giftsToggleBtn;
    const slider = toggleSwitch.querySelector('.toggle-slider');
    
    if (enabled) {
        toggleSwitch.classList.remove("off");
        toggleSwitch.classList.add("on");
        slider.textContent = "ON";
    } else {
        toggleSwitch.classList.remove("on");
        toggleSwitch.classList.add("off");
        slider.textContent = "OFF";
    }
}

function copyInviteCode(event) {
    if (!globalThis.getMute()) {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
    }
    
    const codeInput = settingsUi.main?.querySelector("#settings-invite-code-input");
    if (!codeInput || !codeInput.value) {
        console.log(">>>COPY CODE FAILED: No invite code available");
        return;
    }
    
    navigator.clipboard.writeText(codeInput.value).then(() => {
    }).catch(err => {
        console.error("Failed to copy invite code:", err);
    });
}

function shareInviteCode(event) {
    if (!globalThis.getMute()) {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
    }
    
    const codeInput = settingsUi.main?.querySelector("#settings-invite-code-input");
    if (!codeInput || !codeInput.value) {
        console.log(">>>SHARE CODE FAILED: No invite code available");
        return;
    }
    
    if (navigator.share) {
        navigator.share({
            title: 'Garden Party Invite',
            text: '🌱 Come join my garden party! Let\'s grow some amazing plants together!',
            url: codeInput.value
        }).catch(err => {
            console.error("Failed to share invite code:", err);
        });
    }
}

function shareInviteLink(event) {
    if (!globalThis.getMute()) {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
    }
    if (!game || !game.multiplayerState) {
        return;
    }
    
    try {
        const inviteCode = game.multiplayerState.getInviteCode();
        
        if (!inviteCode) {
            console.log(">>>GENERATE INVITE LINK FAILED: No invite code received from multiplayer state");
            return;
        }
        EventBus.instance.send("toggle-settings", { toggle: false });
        globalThis.showInviteLinkModal(inviteCode);
        
    } catch (error) {
        console.log(">>>ERROR GENERATING INVITE LINK:", error);
    }
}

function joinNewInstance(event) {
    if (!globalThis.getMute()) {
        buttonClickAudio?.stop();
        buttonClickAudio?.play();
    }
    
    // Show join new instance modal
    EventBus.instance.send("toggle-settings", { toggle: false });
    //globalThis.showJoinNewInstanceModal();
    globalThis.showNewInstanceModal();
}


async function fetchAndUpdateInstanceInfo() {
  if (!game || !game.multiplayerState) {
      return;
  }
  
  try {
      const inviteCode = await game.multiplayerState.getInviteCode();
      if (!inviteCode) {
          console.log(">>>[SettingsModal] No invite code available");
          isPrivateInstance = false;
          privateInstanceName = "PRIVATE GARDEN";
          roomOwnerId = null;
          updateInstanceInfoUI(null, false, null);
          return;
      }
      
      const roomInfo = await game.multiplayerState.getRoomInfo(inviteCode);
      console.log('>>>[SettingsModal] Room info:', roomInfo);
      
      isPrivateInstance = roomInfo?.isPrivate || false;
      privateInstanceName = roomInfo?.name || "PRIVATE GARDEN";
      roomOwnerId = roomInfo?.ownerId || null;
      
      updateInstanceInfoUI(inviteCode, isPrivateInstance, privateInstanceName);
      
      // Update cooperative toggle state based on ownership
      if (settingsUi.main && isPrivateInstance) {
          const cooperativeToggleSection = settingsUi.main.querySelector("#cooperative-toggle-btn")?.closest(".settings-option");
          
          if (cooperativeToggleSection) {
              // Check if current player === owner
              let isOwner = false;
              let isCooperativeEnabled = false;
              
              try {
                  // Get owner userId
                  const ownerResponse = await new Promise((resolve) => {
                      game.player.userData.sendWsMessage("api:instance:getOwner", {
                          inviteCode: inviteCode
                      }, (response) => {
                          resolve(response);
                      });
                  });
                  
                  const currentUserId = globalThis.userModel?._id;
                  const ownerUserId = ownerResponse?.data?.ownerUserId;
                  isOwner = currentUserId === ownerUserId;
                  
                  const coopResponse = await new Promise((resolve) => {
                      game.player.userData.sendWsMessage("api:instance:getCooperativeAccount", {
                          inviteCode: inviteCode
                      }, (response) => {
                          resolve(response);
                      });
                  });
                  
                  isCooperativeEnabled = coopResponse?.data?.isEnabled || false;
                  
                  if (settingsUi.cooperativeToggleBtn) {
                      if (isOwner && !isCooperativeEnabled) {
                          // Owner can enable
                          settingsUi.cooperativeToggleBtn.classList.remove("disabled");
                          settingsUi.cooperativeToggleBtn.style.cursor = "pointer";
                          setCooperativeToggleBtnState(false);
                      } else if (isCooperativeEnabled) {
                          // Already enabled - show as ON and disabled
                          settingsUi.cooperativeToggleBtn.classList.add("disabled");
                          settingsUi.cooperativeToggleBtn.style.cursor = "not-allowed";
                          setCooperativeToggleBtnState(true);
                      } else {
                          // Not owner or already enabled
                          settingsUi.cooperativeToggleBtn.classList.add("disabled");
                          settingsUi.cooperativeToggleBtn.style.cursor = "not-allowed";
                          setCooperativeToggleBtnState(false);
                      }
                  }
              } catch (error) {
                  console.error('>>>[SettingsModal] Error checking owner/cooperative status:', error);
                  // Default to disabled on error
                  if (settingsUi.cooperativeToggleBtn) {
                      settingsUi.cooperativeToggleBtn.classList.add("disabled");
                      settingsUi.cooperativeToggleBtn.style.cursor = "not-allowed";
                  }
              }
          }
      }
  } catch (error) {
      console.log(">>>[SettingsModal] Error fetching room info:", error);
      isPrivateInstance = false;
      roomOwnerId = null;
      updateInstanceInfoUI(null, false, null);
      
      if (settingsUi.main) {
          const cooperativeToggleSection = settingsUi.main.querySelector("#cooperative-toggle-btn")?.closest(".settings-option");
          const modalContainer = document.getElementById("ui-settings");
          
          if (cooperativeToggleSection && modalContainer) {
              cooperativeToggleSection.style.display = 'none';
              modalContainer.style.height = '789px';
          }
      }
  }
}

function updateInstanceInfoUI(inviteCode, isPrivate, instanceName) {
    if (!settingsUi.main) {
        return;
    }
    
    const instanceNameText = settingsUi.main.querySelector("#instance-name-text");
    const instanceIndicator = settingsUi.main.querySelector("#instance-indicator");
    const codeInput = settingsUi.main.querySelector("#settings-invite-code-input");
    const cooperativeToggleSection = settingsUi.main.querySelector("#cooperative-toggle-btn")?.closest(".settings-option");
    const modalContainer = document.getElementById("ui-settings");
    
    if (instanceNameText && instanceIndicator) {
        instanceNameText.textContent = isPrivate ? (instanceName || "PRIVATE GARDEN") : "Public Garden";
        instanceIndicator.textContent = isPrivate ? "PRIVATE" : "PUBLIC";
        instanceIndicator.className = `instance-indicator ${isPrivate ? 'private-indicator' : 'public-indicator'}`;
    }
    
    if (codeInput) {
        codeInput.value = inviteCode || "";
    }
    
    if (cooperativeToggleSection && modalContainer) {
        if (!isPrivate) {
            cooperativeToggleSection.style.display = 'none';
            modalContainer.style.height = '940px';
        } else {
            cooperativeToggleSection.style.display = 'flex';
            modalContainer.style.height = '1080px';
        }
    }
}
