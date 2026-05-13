/*
 * STEM-MULTIPLAYER-WIDGET
 * Combined multiplayer chat + player list in one HUD (tabs: Chat | Players).
 *
 * attributes = {
 *   positionX: number, // 0–100, horizontal %
 *   positionY: number, // 0–100, vertical %
 *   isDarkMode: boolean,      // default true
 *   startExpanded: boolean,   // panel visible on load (default false)
 *   chatTitle: string,        // unused in tabs UI; welcome/system messages
 *   welcomeMessage: string,
 *   numberOfPlayers / maxNumberOfPlayers / maxPlayers — max in Players tab title (default 6)
 *   panelToggleKey: string, optional — e.g. "T", "KeyT", "Digit1", "Space", "Slash". Empty / omit = no hotkey (FAB + `/` for chat still work).
 *   speakKey / pushToTalkKey: string, optional — push-to-talk hotkey for built-in voice chat (default "V")
 * }
 */

// --- Shared HUD fallbacks (other stems may define these) ---
if (typeof globalThis.userModel === "undefined") globalThis.userModel = null;

if (!document.documentElement.style.getPropertyValue("--default-font-family")) {
  document.documentElement.style.setProperty("--default-font-family", "Lexend", "important");
  if (!document.querySelector("#font-link")) {
    const link = document.createElement("link");
    link.id = "font-link";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700&display=swap";
    document.head.appendChild(link);
  }
}

const DESIGN_CONFIG = {
  dark: {
    systemMessageColor: "#CA5649",
    ownNameColor: "#2CC1FE",
    otherPlayerNameColor: "#FFFFFF",
    messageTextColor: "#FFFFFF",
    headerTextColor: "#F7F0E7",
    timestampColor: "#ADA9A7",
    inputTextColor: "#F7F0E7",
    inputPlaceholderColor: "rgba(255, 255, 255, 0.5)",
    chatBubbleTextColor: "#F7F0E7",
    chatBubbleBg: "#1F1714",
    chatBubbleBorder: "rgba(247, 240, 231, 0.3)",
    emojiPickerBg: "rgba(31, 23, 20, 0.95)",
    emojiPickerBorder: "rgba(247, 240, 231, 0.12)",
    profanityErrorBg: "#4E50587A",
    chatInputContainerBg: "rgba(0, 0, 0, 0.1)",
    chatInputContainerBorder: "rgba(20, 20, 20, 0.3)",
    chatInputContainerDisabledBg: "rgba(0, 0, 0, 0.3)",
    profanityErrorBorder: "rgba(10, 8, 7, 0.3)",
    headerTextShadow: "0 0 2px #0A0807",
    timestampTextShadow: "0 0 2px #0A0807",
    profanityErrorTextShadow: "0 0 2px #0A0807",
    emojiIconFill: "#F7F0E7",
    sendIconFill: "#F7F0E7",
    rowBorderColor: "rgba(200,200,200,0.3)",
    panelBorder: "rgba(247, 240, 231, 0.12)",
    panelBg: "rgba(31, 23, 20, 0.88)",
    fabBg: "rgba(31, 23, 20, 0.9)",
    fabIcon: "#F7F0E7",
    tabInactive: "rgba(247, 240, 231, 0.65)",
    emojiIconSvg: `<svg class="mpw-emoji-icon" width="28" height="28" viewBox="0 0 55 55" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M27.5625 0.374969C42.4742 0.374969 54.5625 12.4633 54.5625 27.375C54.5625 42.2867 42.4742 54.375 27.5625 54.375C12.6508 54.375 0.5625 42.2867 0.5625 27.375C0.562516 12.4633 12.6508 0.374969 27.5625 0.374969ZM37.7764 35.9687C36.9948 35.5043 36.0912 35.5809 35.417 35.9316L35.2764 36.0107C35.2181 36.0461 35.1547 36.0831 35.0859 36.122C32.8515 37.3117 30.2344 37.6005 27.2812 37.6191C24.3273 37.6004 21.7093 37.3123 19.4746 36.122L19.2871 36.0117L19.1455 35.9326C18.4713 35.5816 17.5678 35.5043 16.7861 35.9687L16.6201 36.0771C15.6819 36.7459 15.2337 38.2266 16.1992 39.33C19.4882 42.5706 23.7083 43.5051 27.2812 43.5C30.8541 43.5051 35.0741 42.5708 37.9492 39.7675C39.2684 38.2956 38.9311 36.9296 38.1123 36.2119ZM16.9102 15.6797C14.5441 15.6797 13.1602 17.9401 13.1602 19.9922V25.6172C13.1602 27.6692 14.544 29.9297 16.9102 29.9297C19.2763 29.9297 20.6602 27.6692 20.6602 25.6172V19.9922C20.6601 17.9401 19.2763 15.6797 16.9102 15.6797ZM37.7227 15.6797C35.3566 15.6797 33.9727 17.9401 33.9727 19.9922V25.6172C33.9727 27.6692 35.3565 29.9297 37.7227 29.9297C40.0888 29.9297 41.4727 27.6692 41.4727 25.6172V19.9922C41.4726 17.9401 40.0888 15.6797 37.7227 15.6797Z" fill="#F7F0E7"/></svg>`,
    sendIconSvg: `<svg class="mpw-send-icon" width="32" height="33" viewBox="0 0 32 33" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M5.62572 6.01701C5.78611 5.87767 5.9842 5.78901 6.19497 5.76223C6.40573 5.73545 6.6197 5.77176 6.80984 5.86657L26.1512 15.5378C26.33 15.6269 26.4804 15.7642 26.5856 15.934C26.6907 16.1039 26.7464 16.2998 26.7464 16.4996C26.7464 16.6994 26.6907 16.8952 26.5856 17.0651C26.4804 17.235 26.33 17.3722 26.1512 17.4613L6.80984 27.1326C6.61972 27.2277 6.40565 27.2643 6.19472 27.2377C5.9838 27.2112 5.78549 27.1226 5.6249 26.9833C5.46431 26.844 5.34866 26.6602 5.29257 26.4551C5.23648 26.25 5.24248 26.0329 5.30981 25.8313L8.06273 17.5742H13.8512C14.1361 17.5742 14.4095 17.4609 14.611 17.2594C14.8125 17.0579 14.9257 16.7846 14.9257 16.4996C14.9257 16.2146 14.8125 15.9412 14.611 15.7397C14.4095 15.5382 14.1361 15.425 13.8512 15.425H8.06273L5.30873 7.16789C5.24175 6.96631 5.23601 6.7494 5.29224 6.54456C5.34847 6.33972 5.46521 6.15614 5.62572 6.01701Z" fill="#F7F0E7"/></svg>`,
    messageFabSvg: `<svg width="56" height="56" viewBox="0 0 57 56" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="0.5" width="56" height="56" rx="8" fill="#1F1714" fill-opacity="0.9"/><path d="M35.7783 14.2637C37.1241 14.2637 38.2279 14.2618 39.0977 14.3787C39.9944 14.4993 40.7816 14.7614 41.4112 15.391C42.0407 16.0206 42.3029 16.8078 42.4235 17.7045C42.5404 18.5743 42.5385 19.6781 42.5385 21.0239V29.7578C42.5385 31.1036 42.5404 32.2077 42.4235 33.0775C42.3029 33.9741 42.0407 34.7612 41.4112 35.3907C40.7816 36.0203 39.9944 36.2827 39.0977 36.4033C38.2279 36.5202 37.1241 36.518 35.7783 36.518H31.4112C31.1363 36.518 30.8685 36.6053 30.6461 36.767L24.2295 41.4335C23.1933 42.1871 21.7399 41.4469 21.7399 40.1658V36.518H21.2217C19.8759 36.518 18.772 36.5202 17.9023 36.4033C17.0056 36.2827 16.2183 36.0202 15.5887 35.3907C14.9592 34.7612 14.6971 33.9741 14.5765 33.0775C14.4595 32.2077 14.4614 31.1036 14.4614 29.7578V21.0239C14.4614 19.6781 14.4596 18.5743 14.5765 17.7045C14.697 16.8078 14.9592 16.0206 15.5887 15.391C16.2183 14.7614 17.0055 14.4993 17.9023 14.3787C18.7721 14.2618 19.8758 14.2637 21.2217 14.2637H35.7783ZM21.2217 16.1387C19.8228 16.1387 18.8677 16.1407 18.1519 16.2369C17.4631 16.3296 17.1376 16.4936 16.9144 16.7167C16.6913 16.9398 16.5273 17.2654 16.4347 17.9542C16.3385 18.67 16.3364 19.625 16.3364 21.0239V29.7578C16.3364 31.1566 16.3385 32.1117 16.4347 32.8275C16.5273 33.5162 16.6913 33.8419 16.9144 34.065C17.1375 34.2881 17.4632 34.4521 18.1519 34.5447C18.8677 34.641 19.8228 34.643 21.2217 34.643H21.9495C22.8692 34.6431 23.6148 35.3888 23.6149 36.3084V39.5621L29.5435 35.2503C30.0862 34.8558 30.74 34.643 31.4112 34.643H35.7783C37.1772 34.643 38.1322 34.641 38.848 34.5447C39.5367 34.4521 39.8624 34.2881 40.0855 34.065C40.3086 33.8419 40.4726 33.5162 40.5652 32.8275C40.6615 32.1117 40.6635 31.1566 40.6635 29.7578V21.0239C40.6635 19.6251 40.6615 18.67 40.5652 17.9542C40.4726 17.2654 40.3086 16.9398 40.0855 16.7167C39.8624 16.4935 39.5367 16.3296 38.848 16.2369C38.1322 16.1407 37.1772 16.1387 35.7783 16.1387H21.2217Z" fill="#F7F0E7"/></svg>`,
  },
  light: {
    systemMessageColor: "#CA5649",
    ownNameColor: "#239ACB",
    otherPlayerNameColor: "#787386",
    messageTextColor: "#161519",
    headerTextColor: "#161519",
    timestampColor: "#787386",
    inputTextColor: "#161519",
    inputPlaceholderColor: "rgba(22, 21, 25, 0.5)",
    chatBubbleTextColor: "#161519",
    chatBubbleBg: "#F8F6FE",
    chatBubbleBorder: "rgba(120, 115, 134, 0.3)",
    emojiPickerBg: "#F8F6FE",
    emojiPickerBorder: "rgba(120, 115, 134, 0.2)",
    profanityErrorBg: "#F4DDDB",
    chatInputContainerBg: "#F8F6FE",
    chatInputContainerBorder: "rgba(120, 115, 134, 0.2)",
    chatInputContainerDisabledBg: "rgba(248, 246, 254, 0.6)",
    profanityErrorBorder: "rgba(202, 86, 73, 0.3)",
    headerTextShadow: "0 0 2px rgba(255, 255, 255, 0.8)",
    timestampTextShadow: "0 0 2px rgba(255, 255, 255, 0.8)",
    profanityErrorTextShadow: "0 0 2px rgba(202, 86, 73, 0.5)",
    emojiIconFill: "#161519",
    sendIconFill: "#161519",
    rowBorderColor: "rgba(120, 115, 134, 0.3)",
    panelBorder: "rgba(120, 115, 134, 0.2)",
    panelBg: "rgba(248, 246, 254, 0.92)",
    fabBg: "rgba(248, 246, 254, 0.9)",
    fabIcon: "#161519",
    tabInactive: "rgba(22, 21, 25, 0.55)",
    emojiIconSvg: `<svg class="mpw-emoji-icon" width="28" height="28" viewBox="0 0 55 55" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M27.5625 0.374969C42.4742 0.374969 54.5625 12.4633 54.5625 27.375C54.5625 42.2867 42.4742 54.375 27.5625 54.375C12.6508 54.375 0.5625 42.2867 0.5625 27.375C0.562516 12.4633 12.6508 0.374969 27.5625 0.374969ZM37.7764 35.9687C36.9948 35.5043 36.0912 35.5809 35.417 35.9316L35.2764 36.0107C35.2181 36.0461 35.1547 36.0831 35.0859 36.122C32.8515 37.3117 30.2344 37.6005 27.2812 37.6191C24.3273 37.6004 21.7093 37.3123 19.4746 36.122L19.2871 36.0117L19.1455 35.9326C18.4713 35.5816 17.5678 35.5043 16.7861 35.9687L16.6201 36.0771C15.6819 36.7459 15.2337 38.2266 16.1992 39.33C19.4882 42.5706 23.7083 43.5051 27.2812 43.5C30.8541 43.5051 35.0741 42.5708 37.9492 39.7675C39.2684 38.2956 38.9311 36.9296 38.1123 36.2119ZM16.9102 15.6797C14.5441 15.6797 13.1602 17.9401 13.1602 19.9922V25.6172C13.1602 27.6692 14.544 29.9297 16.9102 29.9297C19.2763 29.9297 20.6602 27.6692 20.6602 25.6172V19.9922C20.6601 17.9401 19.2763 15.6797 16.9102 15.6797ZM37.7227 15.6797C35.3566 15.6797 33.9727 17.9401 33.9727 19.9922V25.6172C33.9727 27.6692 35.3565 29.9297 37.7227 29.9297C40.0888 29.9297 41.4727 27.6692 41.4727 25.6172V19.9922C41.4726 17.9401 40.0888 15.6797 37.7227 15.6797Z" fill="#161519"/></svg>`,
    sendIconSvg: `<svg class="mpw-send-icon" width="32" height="33" viewBox="0 0 32 33" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M5.62572 6.01701C5.78611 5.87767 5.9842 5.78901 6.19497 5.76223C6.40573 5.73545 6.6197 5.77176 6.80984 5.86657L26.1512 15.5378C26.33 15.6269 26.4804 15.7642 26.5856 15.934C26.6907 16.1039 26.7464 16.2998 26.7464 16.4996C26.7464 16.6994 26.6907 16.8952 26.5856 17.0651C26.4804 17.235 26.33 17.3722 26.1512 17.4613L6.80984 27.1326C6.61972 27.2277 6.40565 27.2643 6.19472 27.2377C5.9838 27.2112 5.78549 27.1226 5.6249 26.9833C5.46431 26.844 5.34866 26.6602 5.29257 26.4551C5.23648 26.25 5.24248 26.0329 5.30981 25.8313L8.06273 17.5742H13.8512C14.1361 17.5742 14.4095 17.4609 14.611 17.2594C14.8125 17.0579 14.9257 16.7846 14.9257 16.4996C14.9257 16.2146 14.8125 15.9412 14.611 15.7397C14.4095 15.5382 14.1361 15.425 13.8512 15.425H8.06273L5.30873 7.16789C5.24175 6.96631 5.23601 6.7494 5.29224 6.54456C5.34847 6.33972 5.46521 6.15614 5.62572 6.01701Z" fill="#161519"/></svg>`,
    messageFabSvg: `<svg width="56" height="56" viewBox="0 0 57 56" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="0.5" width="56" height="56" rx="8" fill="#F8F6FE" fill-opacity="0.9"/><path d="M35.7783 14.2637C37.1241 14.2637 38.2279 14.2618 39.0977 14.3787C39.9944 14.4993 40.7816 14.7614 41.4112 15.391C42.0407 16.0206 42.3029 16.8078 42.4235 17.7045C42.5404 18.5743 42.5385 19.6781 42.5385 21.0239V29.7578C42.5385 31.1036 42.5404 32.2077 42.4235 33.0775C42.3029 33.9741 42.0407 34.7612 41.4112 35.3907C40.7816 36.0203 39.9944 36.2827 39.0977 36.4033C38.2279 36.5202 37.1241 36.518 35.7783 36.518H31.4112C31.1363 36.518 30.8685 36.6053 30.6461 36.767L24.2295 41.4335C23.1933 42.1871 21.7399 41.4469 21.7399 40.1658V36.518H21.2217C19.8759 36.518 18.772 36.5202 17.9023 36.4033C17.0056 36.2827 16.2183 36.0202 15.5887 35.3907C14.9592 34.7612 14.6971 33.9741 14.5765 33.0775C14.4595 32.2077 14.4614 31.1036 14.4614 29.7578V21.0239C14.4614 19.6781 14.4596 18.5743 14.5765 17.7045C14.697 16.8078 14.9592 16.0206 15.5887 15.391C16.2183 14.7614 17.0055 14.4993 17.9023 14.3787C18.7721 14.2618 19.8758 14.2637 21.2217 14.2637H35.7783ZM21.2217 16.1387C19.8228 16.1387 18.8677 16.1407 18.1519 16.2369C17.4631 16.3296 17.1376 16.4936 16.9144 16.7167C16.6913 16.9398 16.5273 17.2654 16.4347 17.9542C16.3385 18.67 16.3364 19.625 16.3364 21.0239V29.7578C16.3364 31.1566 16.3385 32.1117 16.4347 32.8275C16.5273 33.5162 16.6913 33.8419 16.9144 34.065C17.1375 34.2881 17.4632 34.4521 18.1519 34.5447C18.8677 34.641 19.8228 34.643 21.2217 34.643H21.9495C22.8692 34.6431 23.6148 35.3888 23.6149 36.3084V39.5621L29.5435 35.2503C30.0862 34.8558 30.74 34.643 31.4112 34.643H35.7783C37.1772 34.643 38.1322 34.641 38.848 34.5447C39.5367 34.4521 39.8624 34.2881 40.0855 34.065C40.3086 33.8419 40.4726 33.5162 40.5652 32.8275C40.6615 32.1117 40.6635 31.1566 40.6635 29.7578V21.0239C40.6635 19.6251 40.6615 18.67 40.5652 17.9542C40.4726 17.2654 40.3086 16.9398 40.0855 16.7167C39.8624 16.4935 39.5367 16.3296 38.848 16.2369C38.1322 16.1407 37.1772 16.1387 35.7783 16.1387H21.2217Z" fill="#161519"/></svg>`,
  },
};

let isDarkMode = true;
let design = DESIGN_CONFIG.dark;
let chatTitle = "Chat";
let welcomeMessage = "Hey! We have some upcoming updates for you this week!";
let numberOfPlayers = 6;
let positionXPercent = 50;
let positionYPercent = 50;
let startExpanded = false;

const MESSAGE_COOLDOWN = 10000;
const MESSAGE_CONFIRMATION_DELAY = 500;
// --- Voice chat constants (integrated from Stem-VoiceChat) ---
const VOICE_SIGNALING_KEY = "StemVoIP_v1";
const VOICE_MAX_PEERS = 12;
const VOICE_ICE_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];
const VOICE_PTT_RELEASE_GRACE_MS = 320;
const VOICE_ICE_FLUSH_MS = 140;
const VOICE_MIC_ICON_OFF = '<svg width="50" height="50" viewBox="0 0 3.5 3.5" xmlns="http://www.w3.org/2000/svg"><path d="M2.112 1.599V.704c0-.271-.182-.472-.442-.472a.437.437 0 0 0-.444.456v.023Zm.784 1.348a.11.11 0 0 0 .158 0 .11.11 0 0 0 0-.16L.605.338a.115.115 0 0 0-.161 0 .115.115 0 0 0 0 .16Zm-1.91.1a.115.115 0 0 0-.111.111c0 .059.053.11.111.11h1.367a.113.113 0 0 0 .111-.11.115.115 0 0 0-.111-.111H1.78v-.321a.97.97 0 0 0 .482-.17l-.157-.157a.8.8 0 0 1-.435.124c-.46 0-.781-.328-.781-.775v-.34c0-.069-.044-.111-.108-.111s-.107.043-.107.111v.34c0 .536.351.93.885.977v.321Zm1.678-1.638c0-.069-.043-.111-.107-.111-.065 0-.108.043-.108.111v.34a1 1 0 0 1-.018.17l.179.177q.053-.16.054-.347Zm-.792.757-.646-.646v.23c0 .27.182.472.444.472a.4.4 0 0 0 .202-.056"/></svg>';
const VOICE_MIC_ICON_ON = '<svg width="50" height="50" viewBox="0 0 3.5 3.5" xmlns="http://www.w3.org/2000/svg"><path d="M2.194 1.75V.704c0-.271-.183-.472-.444-.472s-.444.201-.444.472V1.75c0 .27.183.472.444.472s.444-.202.444-.472M1.066 3.046a.114.114 0 0 0-.11.111c0 .059.051.11.11.11h1.368c.059 0 .11-.051.11-.11a.113.113 0 0 0-.11-.111H1.86v-.321c.533-.047.886-.441.886-.977v-.344a.11.11 0 0 0-.108-.107.11.11 0 0 0-.107.107v.344c0 .447-.322.775-.781.775s-.781-.328-.781-.775v-.344c0-.057-.05-.107-.107-.107s-.108.05-.108.107v.344c0 .536.353.93.885.977v.321Z"/></svg>';
const VOICE_AUDIO_ICON_OFF = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve" width="50" height="50"><path d="M45.313 46.875c-.469 0-.781-.156-1.094-.469L3.594 5.781c-.625-.625-.625-1.563 0-2.188s1.563-.625 2.188 0l40.625 40.625c.625.625.625 1.563 0 2.188-.313.313-.625.469-1.094.469"/><path d="M42.188 44.375V4.688c0-.625-.313-1.094-.781-1.406s-1.094-.313-1.563 0L21.406 14.063h-9.531zM8.125 14.688c-.156.313-.313.625-.313.938v18.75c0 .938.625 1.563 1.563 1.563h12.031L39.844 46.72c.156 0 .313.156.313.156z"/></svg>';
const VOICE_AUDIO_ICON_ON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" xml:space="preserve" width="50" height="50"><path d="M31.875 4.531c-.469-.313-1.094-.156-1.563.156L15.156 15.625H4.688c-.938 0-1.563.625-1.563 1.563v15.625c0 .938.625 1.563 1.563 1.563h10.469L30.313 45.47c.313.156.625.313.938.313s.469 0 .781-.156c.469-.313.781-.781.781-1.406V5.938c0-.625-.313-1.25-.938-1.406m10.469 9.999c-.625-.625-1.563-.625-2.188 0s-.625 1.563 0 2.188C42.5 18.906 43.75 21.875 43.75 25s-1.25 6.094-3.594 8.281c-.625.625-.625 1.563 0 2.188.313.313.781.469 1.094.469s.781-.156 1.094-.469c2.969-2.813 4.531-6.406 4.531-10.469s-1.563-7.656-4.531-10.469"/><path d="M38.594 19.844c-.625-.625-1.563-.625-2.188.156-.625.625-.469 1.563.156 2.188.781.781 1.25 1.875 1.25 2.969s-.469 2.188-1.25 2.969a1.674 1.674 0 0 0-.156 2.188c.313.313.781.469 1.094.469s.781-.156 1.094-.469c1.563-1.406 2.344-3.281 2.344-5.156s-.938-4.063-2.344-5.313"/></svg>';

// --- Core runtime state ---
let player;
let multiplayerState;
let playerLoggedIn = false;
let game;
let scene;
let camera;
let inputManager;
let chatListenerToken = null;
let pendingMessages = new Map();
let chatMessages = [];
let unreadMessageCount = 0;
let lastMessageTime = 0;
let isPanelOpen = false;
let activeTab = "chat";
let previousPlayers = new Set();

/** Set in this.init — used by readPercentAttr for % layout like health/hotbar. */
let behaviorSelf = null;

// --- UI element refs ---
const ui = {
  root: null,
  fab: null,
  panel: null,
  closeButton: null,
  badge: null,
  messagesContainer: null,
  input: null,
  voiceMicButton: null,
  voiceAudioButton: null,
  sendButton: null,
  emojiButton: null,
  emojiPicker: null,
  inputContainer: null,
  playersContainer: null,
  playersTitle: null,
  tabPlayersLabel: null,
  tabChat: null,
  tabPlayers: null,
  tabButtons: null,
};

// --- Attribute readers ---
function readPercentAttr(key, defaultValue) {
  const raw = behaviorSelf && behaviorSelf.attributes && behaviorSelf.attributes[key];
  const n = raw != null ? Number(raw) : NaN;
  if (!Number.isFinite(n)) return defaultValue;
  return Math.max(0, Math.min(100, n));
}

/** Max players for "Players (n/m)" — matches Stem editor keys (label "max players" → maxNumberOfPlayers, etc.). */
const PLAYER_CAP_ATTR_KEYS = [
  "numberOfPlayers",
  "maxNumberOfPlayers",
  "maxPlayers",
  "playerCap",
  "max_player_count",
];

function syncNumberOfPlayersCap() {
  const a = behaviorSelf && behaviorSelf.attributes;
  if (!a) return;
  const parseCap = (value) => {
    const asNumber = Number(value);
    if (Number.isFinite(asNumber) && asNumber >= 1) return Math.floor(asNumber);
    const match = String(value).match(/[0-9]+/);
    if (!match) return null;
    const parsed = Number(match[0]);
    return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : null;
  };
  for (let i = 0; i < PLAYER_CAP_ATTR_KEYS.length; i++) {
    const key = PLAYER_CAP_ATTR_KEYS[i];
    const raw = a[key];
    if (raw != null && raw !== "") {
      const n = parseCap(raw);
      if (n != null) {
        numberOfPlayers = Math.min(999, n);
        return;
      }
    }
  }
  const keys = Object.keys(a);
  for (let i = 0; i < keys.length; i++) {
    const norm = String(keys[i])
      .toLowerCase()
      .replace(/[\s_-]/g, "");
    if (
      norm === "maxnumberofplayers" ||
      norm === "numberofplayers" ||
      norm === "maxplayers" ||
      norm === "playercap" ||
      norm.includes("numberofplayers") ||
      norm.includes("maxplayers") ||
      (norm.includes("player") && (norm.includes("count") || norm.includes("cap")))
    ) {
      const n = parseCap(a[keys[i]]);
      if (n != null) {
        numberOfPlayers = Math.min(999, n);
        return;
      }
    }
  }
}

// --- HUD positioning ---
function applyHudPosition() {
  if (!ui.root) return;
  const x = readPercentAttr("positionX", positionXPercent);
  const y = readPercentAttr("positionY", positionYPercent);
  ui.root.style.left = x + "%";
  ui.root.style.top = y + "%";
  ui.root.style.transform = "translate(-50%, -50%)";
}

// --- Panel toggle hotkey (same pattern as minimap mapToggleKey / Stem-VoiceChat speakKey) ---

// --- Hotkey + voice runtime state ---
let widgetPanelToggleKeyCode = null;
let widgetPanelToggleKeyListenerBound = false;
let voiceSpeakKeyCode = "KeyV";
let voiceMicEnabled = true;
let voiceOutputEnabled = true;
let voiceKeyDownSpeaking = false;
let voicePttReleaseTimer = null;
let voiceLocalStream = null;
let voiceLocalStreamPromise = null;
let voicePlayerDataToken = null;
let voicePlayerAddedToken = null;
let voicePlayerRemovedToken = null;
const voicePeers = new Map();
const voicePendingIce = new Map();
const voiceRemoteAudio = new Map();

// --- Voice chat key parsing + button state ---

function readPanelToggleKeyAttr(attr, key, defaultValue) {
  const raw = attr && attr[key];
  if (raw == null || String(raw).trim() === "") return defaultValue;
  return String(raw).trim();
}

function normalizePanelToggleKeyCode(raw) {
  const value = String(raw).trim();
  const lower = value.toLowerCase();
  const keyMatch = lower.match(/^key([a-z])$/);
  if (keyMatch) return "Key" + keyMatch[1].toUpperCase();
  const digitMatch = lower.match(/^digit([0-9])$/);
  if (digitMatch) return "Digit" + digitMatch[1];
  if (lower === "space" || lower === "spacebar") return "Space";
  const arrowMatch = lower.match(/^arrow(up|down|left|right)$/);
  if (arrowMatch) return "Arrow" + arrowMatch[1][0].toUpperCase() + arrowMatch[1].slice(1);
  if (value.length === 1) {
    const upper = value.toUpperCase();
    if (/[A-Z]/.test(upper)) return "Key" + upper;
    if (/[0-9]/.test(value)) return "Digit" + value;
    const punctuationCodeMap = {
      "`": "Backquote",
      "-": "Minus",
      "=": "Equal",
      "[": "BracketLeft",
      "]": "BracketRight",
      "\\": "Backslash",
      ";": "Semicolon",
      "'": "Quote",
      ",": "Comma",
      ".": "Period",
      "/": "Slash",
    };
    if (punctuationCodeMap[value]) return punctuationCodeMap[value];
  }
  return value;
}

function shouldHandleWidgetPanelToggleKey() {
  const active = typeof document !== "undefined" ? document.activeElement : null;
  if (!active) return true;
  const tag = active.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return false;
  if (active.isContentEditable) return false;
  return true;
}

function onWidgetPanelToggleKeyDown(ev) {
  if (!ev || !widgetPanelToggleKeyCode || ev.code !== widgetPanelToggleKeyCode) return;
  if (!shouldHandleWidgetPanelToggleKey()) return;
  if (ev.repeat) return;
  if (typeof ev.preventDefault === "function") ev.preventDefault();
  if (typeof ev.stopPropagation === "function") ev.stopPropagation();
  togglePanel();
  if (EventBus.instance && EventBus.instance.send) {
    EventBus.instance.send("secondary-btns.update-icons", { button: "serverList", active: isPanelOpen });
  }
}

function syncWidgetPanelToggleKeyFromAttributes() {
  const attr =
    behaviorSelf && behaviorSelf.attributes && typeof behaviorSelf.attributes === "object"
      ? behaviorSelf.attributes
      : {};
  const raw = readPanelToggleKeyAttr(attr, "panelToggleKey", "");
  if (!raw || String(raw).trim() === "") {
    widgetPanelToggleKeyCode = null;
  } else {
    widgetPanelToggleKeyCode = normalizePanelToggleKeyCode(raw);
  }
}

function unbindWidgetPanelToggleKeyListener() {
  if (!widgetPanelToggleKeyListenerBound || typeof window === "undefined") return;
  window.removeEventListener("keydown", onWidgetPanelToggleKeyDown, true);
  widgetPanelToggleKeyListenerBound = false;
}

function bindWidgetPanelToggleKeyListener() {
  if (typeof window === "undefined") return;
  if (!widgetPanelToggleKeyCode) return;
  if (widgetPanelToggleKeyListenerBound) return;
  window.addEventListener("keydown", onWidgetPanelToggleKeyDown, true);
  widgetPanelToggleKeyListenerBound = true;
}

function applyWidgetPanelToggleKeyBinding() {
  unbindWidgetPanelToggleKeyListener();
  syncWidgetPanelToggleKeyFromAttributes();
  bindWidgetPanelToggleKeyListener();
}

function normalizeVoiceSpeakKeyCode(raw) {
  const value = String(raw || "").trim();
  if (!value) return "KeyV";
  if (value.startsWith("Key") || value.startsWith("Digit") || value === "Space" || value.startsWith("Arrow")) return value;
  if (value.length === 1) {
    const upper = value.toUpperCase();
    if (/[A-Z]/.test(upper)) return "Key" + upper;
    if (/[0-9]/.test(value)) return "Digit" + value;
  }
  if (value.toLowerCase() === "space") return "Space";
  return value;
}

function syncVoiceSpeakKeyFromAttributes() {
  const a = behaviorSelf && behaviorSelf.attributes ? behaviorSelf.attributes : {};
  voiceSpeakKeyCode = normalizeVoiceSpeakKeyCode(a.pushToTalkKey || a.speakKey || "V");
}

function voiceCanUsePushToTalk() {
  const active = document.activeElement;
  if (!active) return true;
  const tag = active.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return false;
  if (active.isContentEditable) return false;
  return true;
}

function voiceIsSpeaking() {
  return voiceMicEnabled || voiceKeyDownSpeaking;
}

function updateVoiceButtons() {
  if (ui.voiceMicButton) ui.voiceMicButton.innerHTML = voiceIsSpeaking() ? VOICE_MIC_ICON_ON : VOICE_MIC_ICON_OFF;
  if (ui.voiceAudioButton) ui.voiceAudioButton.innerHTML = voiceOutputEnabled ? VOICE_AUDIO_ICON_ON : VOICE_AUDIO_ICON_OFF;
}

function applyVoiceOutputState() {
  voiceRemoteAudio.forEach((audio) => {
    if (audio) audio.muted = !voiceOutputEnabled;
  });
}

function updateVoiceMicState() {
  if (voicePttReleaseTimer) {
    clearTimeout(voicePttReleaseTimer);
    voicePttReleaseTimer = null;
  }
  if (!voiceIsSpeaking()) {
    updateVoiceButtons();
    voicePttReleaseTimer = setTimeout(() => {
      if (!voiceIsSpeaking() && voiceLocalStream) {
        voiceLocalStream.getAudioTracks().forEach((track) => {
          track.enabled = false;
        });
      }
      voicePttReleaseTimer = null;
    }, VOICE_PTT_RELEASE_GRACE_MS);
    return;
  }
  if (voiceLocalStream) {
    voiceLocalStream.getAudioTracks().forEach((track) => {
      track.enabled = true;
    });
  }
  updateVoiceButtons();
}

async function ensureVoiceLocalStream() {
  if (voiceLocalStream) return voiceLocalStream;
  if (voiceLocalStreamPromise) return voiceLocalStreamPromise;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
  voiceLocalStreamPromise = navigator.mediaDevices
    .getUserMedia({
      audio: {
        channelCount: 1,
        sampleRate: 48000,
        sampleSize: 16,
        echoCancellation: true,
        noiseSuppression: false,
        autoGainControl: false,
      },
      video: false,
    })
    .then((stream) => {
      voiceLocalStream = stream;
      voiceLocalStream.getAudioTracks().forEach((track) => {
        track.enabled = voiceIsSpeaking();
      });
      return voiceLocalStream;
    })
    .finally(() => {
      voiceLocalStreamPromise = null;
    });
  return voiceLocalStreamPromise;
}

// --- Voice chat signaling + peer lifecycle ---

function getLocalSessionId() {
  if (multiplayerState && multiplayerState.player && multiplayerState.player.sessionId != null)
    return String(multiplayerState.player.sessionId);
  return null;
}

function getPeerSessionId(mpPlayer) {
  if (!mpPlayer) return null;
  if (mpPlayer.sessionId != null) return String(mpPlayer.sessionId);
  return null;
}

function voiceSendSignal(payload) {
  if (!multiplayerState || typeof multiplayerState.setPlayerData !== "function") return;
  multiplayerState.setPlayerData(VOICE_SIGNALING_KEY, JSON.stringify(payload));
}

function flushVoiceIce(peerSid) {
  const peer = voicePeers.get(peerSid);
  if (!peer || peer.iceQueue.length === 0) return;
  const mySid = getLocalSessionId();
  if (!mySid) return;
  const batch = peer.iceQueue.splice(0, peer.iceQueue.length);
  voiceSendSignal({ to: peerSid, from: mySid, t: "ice", ice: batch });
  peer.iceTimer = null;
}

function queueVoiceIce(peerSid, candidate) {
  const peer = voicePeers.get(peerSid);
  if (!peer) return;
  peer.iceQueue.push(candidate);
  if (peer.iceTimer) clearTimeout(peer.iceTimer);
  peer.iceTimer = setTimeout(() => flushVoiceIce(peerSid), VOICE_ICE_FLUSH_MS);
}

function removeVoiceRemoteAudio(peerSid) {
  const audio = voiceRemoteAudio.get(peerSid);
  if (!audio) return;
  audio.pause();
  audio.removeAttribute("src");
  if (audio.parentNode) audio.parentNode.removeChild(audio);
  voiceRemoteAudio.delete(peerSid);
}

function attachVoiceRemoteAudio(peerSid, stream) {
  removeVoiceRemoteAudio(peerSid);
  const audio = document.createElement("audio");
  audio.autoplay = true;
  audio.playsInline = true;
  audio.setAttribute("playsinline", "");
  audio.volume = 1;
  audio.muted = !voiceOutputEnabled;
  audio.srcObject = stream;
  audio.style.display = "none";
  document.body.appendChild(audio);
  voiceRemoteAudio.set(peerSid, audio);
  audio.play().catch(() => {});
}

function closeVoicePeer(peerSid) {
  const peer = voicePeers.get(peerSid);
  if (peer) {
    if (peer.iceTimer) clearTimeout(peer.iceTimer);
    try {
      peer.pc.close();
    } catch (_err) {}
    voicePeers.delete(peerSid);
  }
  removeVoiceRemoteAudio(peerSid);
}

async function applyPendingVoiceIce(peerSid) {
  const peer = voicePeers.get(peerSid);
  if (!peer || !peer.pc) return;
  const queue = voicePendingIce.get(peerSid);
  if (!queue || queue.length === 0) return;
  voicePendingIce.delete(peerSid);
  for (let i = 0; i < queue.length; i++) {
    try {
      await peer.pc.addIceCandidate(queue[i]);
    } catch (_err) {}
  }
}

async function onVoiceOffer(fromSid, sdp) {
  const mySid = getLocalSessionId();
  if (!mySid || String(fromSid) === String(mySid)) return;
  let peer = voicePeers.get(fromSid);
  if (!peer) {
    await connectVoiceToPeer(fromSid, false);
    peer = voicePeers.get(fromSid);
  }
  if (!peer) return;
  await peer.pc.setRemoteDescription(new RTCSessionDescription({ type: "offer", sdp: sdp }));
  await applyPendingVoiceIce(fromSid);
  const answer = await peer.pc.createAnswer();
  await peer.pc.setLocalDescription(answer);
  flushVoiceIce(fromSid);
  voiceSendSignal({ to: fromSid, from: mySid, t: "answer", sdp: answer.sdp });
}

async function onVoiceAnswer(fromSid, sdp) {
  const peer = voicePeers.get(fromSid);
  if (!peer) return;
  await peer.pc.setRemoteDescription(new RTCSessionDescription({ type: "answer", sdp: sdp }));
  await applyPendingVoiceIce(fromSid);
}

async function onVoiceIce(fromSid, candidates) {
  if (!Array.isArray(candidates) || candidates.length === 0) return;
  const peer = voicePeers.get(fromSid);
  if (!peer || !peer.pc || !peer.pc.remoteDescription) {
    const queue = voicePendingIce.get(fromSid) || [];
    queue.push(...candidates);
    voicePendingIce.set(fromSid, queue);
    return;
  }
  for (let i = 0; i < candidates.length; i++) {
    try {
      await peer.pc.addIceCandidate(candidates[i]);
    } catch (_err) {}
  }
}

async function connectVoiceToPeer(peerSid, initiatesOffer) {
  const mySid = getLocalSessionId();
  const remoteSid = String(peerSid);
  if (!mySid || remoteSid === String(mySid)) return;
  if (voicePeers.has(remoteSid)) return;
  if (voicePeers.size >= VOICE_MAX_PEERS) return;

  const stream = await ensureVoiceLocalStream();
  const pc = new RTCPeerConnection({ iceServers: VOICE_ICE_SERVERS });
  const peer = { pc: pc, iceQueue: [], iceTimer: null };
  voicePeers.set(remoteSid, peer);

  pc.onicecandidate = (event) => {
    if (!event.candidate) return;
    queueVoiceIce(remoteSid, event.candidate.toJSON());
  };
  pc.ontrack = (event) => {
    if (event.streams && event.streams[0]) attachVoiceRemoteAudio(remoteSid, event.streams[0]);
  };
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === "failed" || pc.connectionState === "closed") closeVoicePeer(remoteSid);
  };

  if (stream) {
    stream.getAudioTracks().forEach((track) => {
      pc.addTrack(track, stream);
    });
  }

  if (!initiatesOffer) return;
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  flushVoiceIce(remoteSid);
  voiceSendSignal({ to: remoteSid, from: mySid, t: "offer", sdp: offer.sdp });
}

function shouldInitiateVoice(peerSid) {
  const mySid = getLocalSessionId();
  if (!mySid) return false;
  return String(mySid).localeCompare(String(peerSid)) < 0;
}

async function connectVoiceToKnownPlayer(mpPlayer) {
  if (!player || !mpPlayer || mpPlayer.uuid === player.uuid) return;
  const peerSid = getPeerSessionId(mpPlayer);
  if (!peerSid) return;
  if (shouldInitiateVoice(peerSid)) await connectVoiceToPeer(peerSid, true);
}

function syncVoicePeers() {
  if (!multiplayerState || !multiplayerState.players) return;
  multiplayerState.players.forEach((mpPlayer) => {
    connectVoiceToKnownPlayer(mpPlayer);
  });
}

function onVoicePlayerDataChanged(mpPlayer, key) {
  if (key !== VOICE_SIGNALING_KEY || !player || !mpPlayer || mpPlayer.uuid === player.uuid) return;
  const raw = mpPlayer.data && mpPlayer.data.get ? mpPlayer.data.get(VOICE_SIGNALING_KEY) : null;
  if (!raw || typeof raw !== "string") return;
  let msg = null;
  try {
    msg = JSON.parse(raw);
  } catch (_err) {
    return;
  }
  const mySid = getLocalSessionId();
  if (!mySid || String(msg.to) !== String(mySid)) return;
  const fromSid = msg.from != null ? String(msg.from) : "";
  if (!fromSid || fromSid === String(mySid)) return;
  if (msg.t === "offer" && msg.sdp) onVoiceOffer(fromSid, msg.sdp);
  else if (msg.t === "answer" && msg.sdp) onVoiceAnswer(fromSid, msg.sdp);
  else if (msg.t === "ice" && Array.isArray(msg.ice)) onVoiceIce(fromSid, msg.ice);
}

function onVoicePlayerAdded(mpPlayer) {
  connectVoiceToKnownPlayer(mpPlayer);
}

function onVoicePlayerRemoved(mpPlayer) {
  const sid = getPeerSessionId(mpPlayer);
  if (sid) closeVoicePeer(String(sid));
}

// --- Voice chat start/stop + push-to-talk input ---

function cleanupVoiceChat() {
  voicePeers.forEach((_value, sid) => closeVoicePeer(sid));
  voicePeers.clear();
  voicePendingIce.clear();
  if (voiceLocalStream) {
    voiceLocalStream.getTracks().forEach((track) => track.stop());
    voiceLocalStream = null;
  }
  voiceLocalStreamPromise = null;
}

function startVoiceChat() {
  if (!multiplayerState) return;
  if (typeof multiplayerState.addOnPlayerDataChangedListener === "function")
    voicePlayerDataToken = multiplayerState.addOnPlayerDataChangedListener(onVoicePlayerDataChanged);
  if (typeof multiplayerState.addOnPlayerAddedListener === "function")
    voicePlayerAddedToken = multiplayerState.addOnPlayerAddedListener(onVoicePlayerAdded);
  if (typeof multiplayerState.addOnPlayerRemovedListener === "function")
    voicePlayerRemovedToken = multiplayerState.addOnPlayerRemovedListener(onVoicePlayerRemoved);
  ensureVoiceLocalStream().finally(syncVoicePeers);
}

function stopVoiceChat() {
  if (multiplayerState && voicePlayerDataToken != null && typeof multiplayerState.removeOnPlayerDataChangedListener === "function")
    multiplayerState.removeOnPlayerDataChangedListener(voicePlayerDataToken);
  if (multiplayerState && voicePlayerAddedToken != null && typeof multiplayerState.removeOnPlayerAddedListener === "function")
    multiplayerState.removeOnPlayerAddedListener(voicePlayerAddedToken);
  if (multiplayerState && voicePlayerRemovedToken != null && typeof multiplayerState.removeOnPlayerRemovedListener === "function")
    multiplayerState.removeOnPlayerRemovedListener(voicePlayerRemovedToken);
  voicePlayerDataToken = null;
  voicePlayerAddedToken = null;
  voicePlayerRemovedToken = null;
  cleanupVoiceChat();
}

function onVoicePushToTalkKeyDown(event) {
  if (event.code !== voiceSpeakKeyCode) return;
  if (!voiceCanUsePushToTalk()) return;
  if (event.repeat) return;
  voiceKeyDownSpeaking = true;
  ensureVoiceLocalStream().then(() => updateVoiceMicState());
}

function onVoicePushToTalkKeyUp(event) {
  if (event.code !== voiceSpeakKeyCode) return;
  voiceKeyDownSpeaking = false;
  updateVoiceMicState();
}

function bindVoicePushToTalkInput() {
  window.addEventListener("keydown", onVoicePushToTalkKeyDown, true);
  window.addEventListener("keyup", onVoicePushToTalkKeyUp, true);
}

function unbindVoicePushToTalkInput() {
  window.removeEventListener("keydown", onVoicePushToTalkKeyDown, true);
  window.removeEventListener("keyup", onVoicePushToTalkKeyUp, true);
}

function onVoiceMicToggleClick() {
  voiceMicEnabled = !voiceMicEnabled;
  if (!voiceMicEnabled && !voiceKeyDownSpeaking && voiceLocalStream) {
    voiceLocalStream.getAudioTracks().forEach((track) => {
      track.enabled = false;
    });
  }
  if (voiceMicEnabled) ensureVoiceLocalStream().then(() => updateVoiceMicState());
  else updateVoiceMicState();
}

function onVoiceAudioToggleClick() {
  voiceOutputEnabled = !voiceOutputEnabled;
  applyVoiceOutputState();
  updateVoiceButtons();
}

// --- Widget HTML/CSS generation ---
function generateWidgetStyle() {
  const d = design;
  return `
#mp-widget-root {
  position: fixed;
  z-index: 90;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  pointer-events: none;
  transform: translate(-50%, -50%);
  width: 39px;
  height: 39px;
}
#mp-widget-root * { box-sizing: border-box; }
.mpw-fab {
  pointer-events: auto;
  width: 39px;
  height: 39px;
  padding: 0;
  border: none;
  cursor: pointer;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  top: 0;
  left: 0;
  flex-shrink: 0;
}
.mpw-fab svg { display: block; width: 39px; height: 39px; }
.mpw-notification-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  background: white;
  color: black;
  border-radius: 50%;
  min-width: 15px;
  height: 15px;
  padding: 0 3px;
  display: none;
  justify-content: center;
  align-items: center;
  font-family: var(--default-font-family);
  font-size: 9.12px;
  font-weight: bold;
  pointer-events: none;
  box-shadow: 0 0 4px rgba(0,0,0,0.35);
}
.mpw-notification-badge.flash {
  animation: mpw-gentle-flash 1.2s ease-in-out infinite;
}
@keyframes mpw-gentle-flash {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.08); }
}
.mpw-fab.shake { animation: mpw-shake 0.5s ease-in-out; }
@keyframes mpw-shake {
  0%, 100% { transform: translateX(0); }
  20%, 40%, 60%, 80% { transform: translateX(-2px); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(2px); }
}
.mpw-panel {
  pointer-events: auto;
  position: absolute;
  top: 0;
  left: 0;
  width: 320px;
  max-width: 94vw;
  height: 266px;
  max-height: min(266px, 38.5vh);
  display: none;
  flex-direction: column;
  background: ${d.panelBg};
  border: 1px solid ${d.panelBorder};
  border-radius: 10px;
  box-shadow: 0 8px 28px rgba(0,0,0,0.35);
  overflow: visible;
}
.mpw-panel.open { display: flex; }
.mpw-close-btn {
  position: absolute;
  top: -9px;
  right: -9px;
  width: 22px;
  height: 22px;
  border: 2px solid ${d.panelBorder};
  border-radius: 50%;
  background: ${d.panelBg};
  color: ${d.headerTextColor};
  font-family: var(--default-font-family);
  font-size: 14.82px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 3;
  box-shadow: 0 4px 10px rgba(0,0,0,0.35);
}
.mpw-tabs {
  display: flex;
  align-items: stretch;
  flex-shrink: 0;
  padding-right: 18px;
  border-bottom: 1px solid ${d.panelBorder};
  background: rgba(0,0,0,0.12);
}
.mpw-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 6px;
  border: none;
  background: transparent;
  cursor: pointer;
  font-family: var(--default-font-family);
  font-size: 12px;
  font-weight: 600;
  color: ${d.tabInactive};
}
.mpw-tab.active { color: ${d.headerTextColor}; text-shadow: ${d.headerTextShadow}; }
.mpw-tab .mpw-tab-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: transparent;
  flex-shrink: 0;
}
.mpw-tab.active .mpw-tab-dot { background: #fff; box-shadow: 0 0 6px rgba(255,255,255,0.5); }
.mpw-tab-sep {
  width: 1px;
  align-self: stretch;
  background: ${d.panelBorder};
  margin: 6px 0;
}
.mpw-tab-panels { flex: 1; min-height: 0; display: flex; flex-direction: column; position: relative; }
.mpw-tab-panels {
  border-radius: 0 0 10px 10px;
  overflow: hidden;
}
.mpw-tab-content { flex: 1; min-height: 0; display: none; flex-direction: column; position: relative; }
.mpw-tab-content.active { display: flex; }
.mpw-messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 6px 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  scroll-behavior: smooth;
  background: linear-gradient(180deg, rgba(255,255,255,0.02) 0%, transparent 48%);
}
.mpw-chat-message {
  font-family: var(--default-font-family);
  font-size: 11.97px;
  color: ${d.messageTextColor};
  line-height: 1.35;
  word-wrap: break-word;
}
.mpw-chat-message strong { color: ${d.ownNameColor}; font-weight: bold; margin-right: 6px; }
.mpw-chat-message.system-message strong { color: ${d.systemMessageColor} !important; }
.mpw-chat-message span { font-weight: normal; color: ${d.messageTextColor}; }
.mpw-timestamp {
  font-size: 8.78px;
  color: ${d.timestampColor};
  opacity: 0.75;
  margin-left: 8px;
  text-shadow: ${d.timestampTextShadow};
}
.mpw-chat-input-container {
  flex-shrink: 0;
  display: flex;
  gap: 4px;
  align-items: center;
  height: 34px;
  padding: 4px 7px;
  background: ${d.chatInputContainerBg};
  border-top: 1px solid ${d.chatInputContainerBorder};
}
.mpw-chat-input-container.disabled {
  opacity: 0.6;
  pointer-events: none;
  background: ${d.chatInputContainerDisabledBg};
}
.mpw-chat-input {
  flex: 1;
  background: transparent;
  border: none;
  font-family: var(--default-font-family);
  font-size: 10.25px;
  color: ${d.inputTextColor};
  outline: none;
  min-width: 0;
}
.mpw-chat-input::placeholder { color: ${d.inputPlaceholderColor}; }
.mpw-emoji-btn svg, .mpw-send-btn svg, .mpw-voice-btn svg { width: 20px; height: 20px; }
.mpw-send-btn svg { width: 22px; height: 22px; }
.mpw-emoji-btn, .mpw-send-btn, .mpw-voice-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
}
.mpw-voice-btn {
  color: ${d.headerTextColor};
}
.mpw-voice-btn svg,
.mpw-voice-btn svg path {
  fill: currentColor !important;
}
.mpw-emoji-btn:hover, .mpw-send-btn:hover, .mpw-voice-btn:hover { background: rgba(247,240,231,0.06); }
.mpw-emoji-picker {
  position: absolute;
  bottom: 36px;
  left: 6px;
  right: 6px;
  background: ${d.emojiPickerBg};
  border: 1px solid ${d.emojiPickerBorder};
  border-radius: 8px;
  display: none;
  flex-direction: column;
  max-height: 84px;
  z-index: 5;
  overflow: hidden;
}
.mpw-emoji-picker.open { display: flex; }
.mpw-emoji-grid { display: flex; flex-wrap: wrap; gap: 3px; padding: 6px; overflow-y: auto; font-size: 11.4px; }
.mpw-emoji-grid span { cursor: pointer; padding: 3px; border-radius: 4px; flex: 0 0 calc(12.5% - 3px); text-align: center; }
.mpw-emoji-grid span:hover { background: rgba(247,240,231,0.06); }
.mpw-players-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 10px 6px;
  font-family: var(--default-font-family);
  font-size: 12.77px;
  font-weight: bold;
  color: ${d.headerTextColor};
  flex-shrink: 0;
}
.mpw-coin-icon { width: 15px; height: 15px; margin-right: 7px; }
.mpw-players-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0 0 8px;
}
.mpw-player-row {
  display: grid;
  grid-template-columns: minmax(0,1fr) 77px;
  gap: 6px;
  padding: 6px 10px;
  font-family: var(--default-font-family);
  font-size: 11.17px;
  color: ${d.headerTextColor};
  border-bottom: 1px solid ${d.rowBorderColor};
}
.mpw-player-row .name-col { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mpw-player-row .coins-col { text-align: right; }
.chat-bubble {
  position: fixed;
  font-family: var(--default-font-family);
  font-size: 15.96px;
  color: ${d.chatBubbleTextColor};
  background: ${d.chatBubbleBg};
  border: 1px solid ${d.chatBubbleBorder};
  border-radius: 12px;
  padding: 8px 12px;
  max-width: 200px;
  word-wrap: break-word;
  z-index: 90;
  pointer-events: none;
  box-shadow: 0 2px 8px rgba(0,0,0,0.3);
  opacity: 0;
  transform: translateY(10px);
  transition: opacity 0.3s ease, transform 0.3s ease;
  text-align: center;
  line-height: 1.3;
  white-space: pre-wrap;
}
.chat-bubble.show { opacity: 0.85; transform: translateY(0); }
.profanity-error {
  position: absolute;
  bottom: 39px;
  left: 8px;
  right: 8px;
  background: ${d.profanityErrorBg};
  color: ${d.systemMessageColor};
  padding: 6px 8px;
  border-radius: 6px;
  font-family: var(--default-font-family);
  font-size: 10.37px;
  text-align: center;
  z-index: 10;
  border: 1px solid ${d.profanityErrorBorder};
  text-shadow: ${d.profanityErrorTextShadow};
  animation: mpw-prof-fade 3s ease-in-out;
}
@keyframes mpw-prof-fade {
  0% { opacity: 0; transform: translateY(8px); }
  20% { opacity: 1; transform: translateY(0); }
  80% { opacity: 1; }
  100% { opacity: 0; transform: translateY(-8px); }
}
`;
}

function generateWidgetHtml() {
  return `
<div id="mp-widget-root">
  <button type="button" id="mpw-fab" class="mpw-fab" aria-label="Toggle multiplayer chat and player list">
    ${design.messageFabSvg}
    <span id="mpw-notification-badge" class="mpw-notification-badge"></span>
  </button>
  <div id="mpw-panel" class="mpw-panel">
    <button type="button" id="mpw-close" class="mpw-close-btn" aria-label="Close panel">✕</button>
    <div class="mpw-tabs" role="tablist">
      <button type="button" class="mpw-tab active" data-mpw-tab="chat" role="tab" aria-selected="true">
        <span class="mpw-tab-dot"></span> Chat
      </button>
      <div class="mpw-tab-sep" aria-hidden="true"></div>
      <button type="button" class="mpw-tab" data-mpw-tab="players" role="tab" aria-selected="false">
        <span class="mpw-tab-dot"></span> <span id="mpw-tab-players-label">Players (0/${numberOfPlayers})</span>
      </button>
    </div>
    <div class="mpw-tab-panels">
      <div id="mpw-tab-chat" class="mpw-tab-content active" role="tabpanel">
        <div id="mpw-messages" class="mpw-messages"></div>
        <div class="mpw-chat-input-container">
          <input type="text" id="mpw-input" class="mpw-chat-input" placeholder="To chat click here or press '/' key" maxlength="140" />
          <button type="button" id="mpw-voice-mic-button" class="mpw-voice-btn" aria-label="Toggle microphone"></button>
          <button type="button" id="mpw-voice-audio-button" class="mpw-voice-btn" aria-label="Toggle audio output"></button>
          <button type="button" id="mpw-emoji-button" class="mpw-emoji-btn">${design.emojiIconSvg}</button>
          <button type="button" id="mpw-send-button" class="mpw-send-btn">${design.sendIconSvg}</button>
        </div>
        <div id="mpw-emoji-picker" class="mpw-emoji-picker" role="menu" aria-hidden="true">
          <div class="mpw-emoji-grid"></div>
        </div>
      </div>
      <div id="mpw-tab-players" class="mpw-tab-content" role="tabpanel">
        <div id="mpw-players-list" class="mpw-players-list"></div>
      </div>
    </div>
  </div>
</div>`;
}

// --- Emoji picker data + manager ---
const MPW_FALLBACK_EMOJIS = [
          // Smileys & Emotion
          '😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇',
          '🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚',
          '😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🤩',
          '🥳','😏','😒','😞','😔','😟','😕','🙁','☹️','😣',
          '😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬',
          '🤯','😳','🥵','🥶','😱','😨','😰','😥','😓','🤗',
          '🤔','🤭','🤫','🤥','😶','😐','😑','😬','🙄','😯',
          '😦','😧','😮','😲','🥱','😴','🤤','😪','😵','🤐',
          '🥴','🤢','🤮','🤧','😷','🤒','🤕','🤑','🤠','😈',

          // Hands
          '👋','🤚','🖐️','✋','🖖','👌','🤌','🤏','✌️','🤞',
          '🤟','🤘','👈','👉','👆','🖕','👇','☝️','👍','👎',
          '✊','👊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏',

          // People & Body
          '👶','🧒','👦','👧','🧑','👨','👩','🧓','👴','👵',
          '🙍','🙎','🙅','🙆','💁','🙋','🧏','🙇','🤦','🤷',

          // Animals & Nature
          '🐵','🐒','🦍','🐶','🐕','🐩','🐺','🦊','🐱','🐈',
          '🦁','🐯','🐅','🐆','🐴','🐎','🦄','🦓','🐮','🐂',
          '🐃','🐄','🐷','🐖','🐗','🐽','🐏','🐑','🐐','🐪',
          '🐫','🦙','🦒','🐘','🦏','🦛','🐭','🐁','🐀','🐹',
          '🐰','🐇','🐿️','🦔','🦇','🐻','🐨','🐼','🦥','🦦',

          // Food & Drink
          '🍏','🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐',
          '🍈','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🍆','🥑',
          '🥦','🥬','🥒','🌶️','🫑','🌽','🥕','🫒','🧄','🧅',
          '🥔','🍠','🥐','🥯','🍞','🥖','🥨','🧀','🥚','🍳',

          // Activities
          '⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱',
          '🪀','🏓','🏸','🏒','🏑','🥍','🏏','🎿','⛷️','🏂',

          // Travel & Places
          '🚗','🚕','🚙','🚌','🚎','🏎️','🚓','🚑','🚒','🚐',
          '🛻','🚚','🚛','🚜','🏍️','🛵','🚲','🛴','🛹','🛼',

          // Objects
          '💎','🔪','🏺','📿','💈','🚪','🪑','🚽','🚿','🛁',
          '🛎️','🧸','🪆','🛍️','🛒','🎈','🎏','🎀','🎁','🎫',

          // Symbols
          '❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔',
          '❣️','💕','💞','💓','💗','💖','💘','💝','💟','☮️',
          '✝️','☪️','🕉️','☸️','✡️','🔯','🕎','☯️','☦️','🛐'
        ];

class EmojiManager {
  constructor() {
    this.emojiCache = null;
    this.isLoading = false;
    this.fallbackEmojis = this.getFallbackEmojis();
  }
  async loadEmojis() {
    if (this.emojiCache) return this.emojiCache;
    if (this.isLoading) return this.fallbackEmojis;
    this.isLoading = true;
    try {
      return this.fallbackEmojis;
    } finally {
      this.isLoading = false;
    }
  }
  getFallbackEmojis() {
    return MPW_FALLBACK_EMOJIS;
  }
}

const emojiManager = new EmojiManager();

// --- World-space chat bubble system ---
class ChatBubbleManager {
  constructor() {
    this.activeBubbles = new Map();
    this.updateLoopRunning = false;
  }
  showChatBubble(playerName, message, playerObject) {
    this.removeChatBubble(playerName);
    const bubbleElement = document.createElement("div");
    bubbleElement.className = "chat-bubble";
    bubbleElement.textContent = message.length > 100 ? message.substring(0, 97) + "..." : message;
    document.body.appendChild(bubbleElement);
    this.activeBubbles.set(playerName, { element: bubbleElement, playerObject, playerName });
    setTimeout(() => bubbleElement.classList.add("show"), 100);
    setTimeout(() => this.removeChatBubble(playerName), 10000);
    if (!this.updateLoopRunning) this.startUpdateLoop();
  }
  removeChatBubble(playerName) {
    const bubbleData = this.activeBubbles.get(playerName);
    if (bubbleData) {
      bubbleData.element.classList.remove("show");
      setTimeout(() => bubbleData.element.remove(), 300);
      this.activeBubbles.delete(playerName);
    }
    if (this.activeBubbles.size === 0) this.updateLoopRunning = false;
  }
  updateBubblePositions() {
    if (this.activeBubbles.size === 0 || !camera) return;
    for (const [, bubbleData] of this.activeBubbles) {
      try {
        const playerObject = bubbleData.playerObject;
        if (!playerObject) continue;
        const worldPosition = new THREE.Vector3();
        playerObject.getWorldPosition(worldPosition);
        worldPosition.y += 2.5;
        const cameraDirection = new THREE.Vector3();
        camera.getWorldDirection(cameraDirection);
        const playerDirection = worldPosition.clone().sub(camera.position).normalize();
        if (cameraDirection.dot(playerDirection) < 0) {
          bubbleData.element.style.display = "none";
          continue;
        }
        const screenPosition = worldPosition.clone().project(camera);
        const distance = camera.position.distanceTo(worldPosition);
        const scale = Math.max(0.3, Math.min(1.0, 1 - (distance - 2) / 48));
        const x = (screenPosition.x * 0.5 + 0.5) * window.innerWidth;
        const y = (1 - (screenPosition.y * 0.5 + 0.5)) * window.innerHeight;
        bubbleData.element.style.display = "block";
        bubbleData.element.style.left = x + "px";
        bubbleData.element.style.top = y + "px";
        bubbleData.element.style.transform = `translate(-50%, -100%) translateY(-10px) scale(${scale})`;
        bubbleData.element.style.transformOrigin = "center bottom";
      } catch (e) {
        console.error("MPW chat bubble:", e);
      }
    }
  }
  startUpdateLoop() {
    this.updateLoopRunning = true;
    const update = () => {
      if (this.updateLoopRunning) {
        this.updateBubblePositions();
        requestAnimationFrame(update);
      }
    };
    update();
  }
  cleanup() {
    this.activeBubbles.forEach((b) => b.element.remove());
    this.activeBubbles.clear();
    this.updateLoopRunning = false;
  }
}

let chatBubbleManager = new ChatBubbleManager();

// --- Chat message rendering helpers ---

function escapeHtml(unsafe) {
  return String(unsafe)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function scrollToBottom() {
  if (!ui.messagesContainer) return;
  ui.messagesContainer.scrollTo({ top: ui.messagesContainer.scrollHeight, behavior: "smooth" });
}

function findPlayerObjectById(senderId) {
  if (!multiplayerState?.players || !scene) return null;
  if (multiplayerState.player && multiplayerState.player.sessionId === senderId) {
    return player || null;
  }
  let targetPlayer = null;
  multiplayerState.players.forEach((pl, uuid) => {
    if (pl.sessionId === senderId) {
      const playerObj = scene.getObjectByProperty("uuid", uuid);
      if (playerObj) targetPlayer = playerObj;
    }
  });
  return targetPlayer;
}

function getPlayerNameById(senderId) {
  if (!multiplayerState?.players) return null;
  if (multiplayerState.player && multiplayerState.player.sessionId === senderId) {
    return globalThis.userModel?.name || "You";
  }
  let playerName = null;
  multiplayerState.players.forEach((pl) => {
    if (pl.sessionId === senderId) playerName = pl.data?.get("PlayerName") || "Guest";
  });
  return playerName;
}

function onChatMessageReceived(messageId, senderId, message, filtered, timestamp) {
  const playerObject = findPlayerObjectById(senderId);
  const playerName = getPlayerNameById(senderId) || "Guest";
  const isOwnMessage = multiplayerState.player && multiplayerState.player.sessionId === senderId;

  if (filtered) {
    pendingMessages.delete(messageId);
    if (playerObject) chatBubbleManager.removeChatBubble(playerName);
  } else {
    pendingMessages.set(messageId, { messageId, senderId, message, timestamp, playerName, playerObject, isOwnMessage });
    setTimeout(() => {
      if (pendingMessages.has(messageId)) {
        const pendingMsg = pendingMessages.get(messageId);
        if (pendingMsg.playerObject) {
          chatBubbleManager.showChatBubble(pendingMsg.playerName, pendingMsg.message, pendingMsg.playerObject);
        }
        pendingMessages.delete(messageId);
      }
    }, MESSAGE_CONFIRMATION_DELAY);
  }

  addChatMessage({
    messageId,
    playerName,
    message,
    filtered,
    timestamp,
    senderId,
    isOwnMessage,
  });
}

function addChatMessage(messageData) {
  if (!ui.messagesContainer) return;
  if (messageData.messageId) {
    const existing = chatMessages.find((m) => m.messageId === messageData.messageId);
    if (existing) {
      updateExistingMessage(existing, messageData);
      return;
    }
  }

  const el = document.createElement("div");
  el.classList.add("mpw-chat-message");
  if (messageData.system) el.classList.add("system-message");
  if (messageData.messageId) el.setAttribute("data-message-id", messageData.messageId);

  const displayName = messageData.isOwnMessage ? "You" : messageData.playerName;
  const now = new Date(messageData.timestamp || Date.now());
  const ts = now.toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit" });
  let content = messageData.message;
  let style = "";
  if (messageData.filtered) {
    content = "[Message filtered]";
    style = `color: ${design.systemMessageColor}; font-style: italic;`;
  }
  const nameColor = messageData.isOwnMessage ? design.ownNameColor : design.otherPlayerNameColor;
  el.innerHTML = `<strong style="color:${nameColor};">${escapeHtml(displayName)}: </strong><span style="${style}">${escapeHtml(content)}</span><span class="mpw-timestamp">${ts}</span>`;

  ui.messagesContainer.appendChild(el);
  scrollToBottom();
  chatMessages.push(messageData);
  if (chatMessages.length > 140) chatMessages.shift();

  if (!isPanelOpen && !messageData.isOwnMessage && !messageData.system) incrementNotificationCounter();
  if (messageData.filtered && messageData.isOwnMessage) showProfanityError();
}

function updateExistingMessage(existingMessage, newMessageData) {
  if (!ui.messagesContainer) return;
  const messageElement = ui.messagesContainer.querySelector(`[data-message-id="${existingMessage.messageId}"]`);
  if (!messageElement) return;
  Object.assign(existingMessage, newMessageData);
  const displayName = existingMessage.isOwnMessage ? "You" : existingMessage.playerName;
  const now = new Date(existingMessage.timestamp);
  const ts = now.toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit" });
  let content = existingMessage.message;
  let style = "";
  if (existingMessage.filtered) {
    content = "[Message filtered]";
    style = `color: ${design.systemMessageColor}; font-style: italic;`;
  }
  const nameColor = existingMessage.isOwnMessage ? design.ownNameColor : design.otherPlayerNameColor;
  messageElement.innerHTML = `<strong style="color:${nameColor};">${escapeHtml(displayName)}: </strong><span style="${style}">${escapeHtml(content)}</span><span class="mpw-timestamp">${ts}</span>`;
  if (existingMessage.filtered && existingMessage.isOwnMessage) showProfanityError();
}

function addSystemMessage(message, showDotErth) {
  const messageData = {
    playerName: "System",
    message,
    filtered: false,
    timestamp: Date.now(),
    isOwnMessage: false,
    system: true,
  };
  if (!ui.messagesContainer) return;
  const el = document.createElement("div");
  el.classList.add("mpw-chat-message", "system-message");
  if (showDotErth) {
    el.innerHTML = `<strong>Erth.AI: </strong><span style="color: ${design.systemMessageColor};">${escapeHtml(message)}</span>`;
  } else {
    el.innerHTML = `<span style="color: ${design.systemMessageColor};">${escapeHtml(message)}</span>`;
  }
  ui.messagesContainer.appendChild(el);
  scrollToBottom();
  if (!isPanelOpen) incrementNotificationCounter();
}

function incrementNotificationCounter() {
  unreadMessageCount++;
  updateNotificationBadge();
  if (ui.fab) {
    ui.fab.classList.remove("shake");
    void ui.fab.offsetWidth;
    ui.fab.classList.add("shake");
    setTimeout(() => ui.fab && ui.fab.classList.remove("shake"), 500);
  }
}

function clearNotificationCounter() {
  unreadMessageCount = 0;
  updateNotificationBadge();
}

function updateNotificationBadge() {
  if (!ui.badge) return;
  if (unreadMessageCount > 0) {
    ui.badge.textContent = unreadMessageCount > 99 ? "99+" : String(unreadMessageCount);
    ui.badge.style.display = "flex";
    ui.badge.classList.add("flash");
  } else {
    ui.badge.style.display = "none";
    ui.badge.classList.remove("flash");
  }
}

function showProfanityError() {
  const panel = ui.panel;
  if (!panel) return;
  const old = panel.querySelector(".profanity-error");
  if (old) old.remove();
  const errorElement = document.createElement("div");
  errorElement.className = "profanity-error";
  errorElement.textContent = "Message Failed Automod";
  panel.appendChild(errorElement);
  setTimeout(() => errorElement.remove(), 3000);
}

function disableChatInput() {
  if (!ui.inputContainer || !ui.input) return;
  ui.inputContainer.classList.add("disabled");
  ui.input.disabled = true;
  ui.emojiButton.disabled = true;
  ui.sendButton.disabled = true;
  ui.input.placeholder = "Chat cooldown... 10s remaining";
}

function enableChatInput() {
  if (!ui.inputContainer || !ui.input) return;
  ui.inputContainer.classList.remove("disabled");
  ui.input.disabled = false;
  ui.emojiButton.disabled = false;
  ui.sendButton.disabled = false;
  ui.input.placeholder = "To chat click here or press / key";
}

function startCooldownTimer() {
  let secondsRemaining = 10;
  const tick = setInterval(() => {
    secondsRemaining--;
    if (secondsRemaining > 0) ui.input.placeholder = `Chat cooldown... ${secondsRemaining}s remaining`;
    else {
      clearInterval(tick);
      enableChatInput();
    }
  }, 1000);
}

function sendMessage() {
  const message = ui.input.value.trim();
  if (!message || !multiplayerState) return;
  const now = Date.now();
  if (now - lastMessageTime < MESSAGE_COOLDOWN) return;
  lastMessageTime = now;
  disableChatInput();
  startCooldownTimer();
  multiplayerState.sendChatMessage(message);
  ui.input.value = "";
}

// --- Players tab rendering ---
function formatCoin(amount) {
  if (!amount) return "0";
  if (amount >= 1_000_000_000) return (amount / 1_000_000_000).toFixed(2) + "B";
  if (amount >= 1_000_000) return (amount / 1_000_000).toFixed(2) + "M";
  if (amount >= 1_000) return (amount / 1_000).toFixed(2) + "K";
  return String(amount);
}

function parseCoinNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function readPlayerDataValue(mpPlayer, keys) {
  if (!mpPlayer || !mpPlayer.data || typeof mpPlayer.data.get !== "function") return undefined;
  for (let i = 0; i < keys.length; i++) {
    const v = mpPlayer.data.get(keys[i]);
    if (v != null && v !== "") return v;
  }
  if (typeof mpPlayer.data.forEach === "function") {
    const wanted = keys.map((k) => String(k).toLowerCase());
    let found;
    mpPlayer.data.forEach((value, key) => {
      if (found != null) return;
      if (wanted.indexOf(String(key).toLowerCase()) >= 0) found = value;
    });
    return found;
  }
  return undefined;
}

function getLocalPlayerCoins() {
  const user = globalThis.userModel || globalThis.sessionUser || globalThis.loginUserData || {};
  return parseCoinNumber(user.playcoins ?? user.PlayCoins ?? user.coins ?? user.currency ?? 0);
}

function getRemotePlayerCoins(mpPlayer) {
  const raw = readPlayerDataValue(mpPlayer, ["PlayCoins", "playcoins", "Coins", "coins", "Currency", "currency"]);
  if (raw != null && raw !== "") return parseCoinNumber(raw);
  return parseCoinNumber(mpPlayer?.playcoins ?? mpPlayer?.coins ?? 0);
}

function renderPlayers(players) {
  if (!ui.playersContainer) return;
  ui.playersContainer.innerHTML = "";
  players.forEach((p) => {
    const row = document.createElement("div");
    row.className = "mpw-player-row";
    const nameCol = document.createElement("div");
    nameCol.className = "name-col";
    nameCol.textContent = p.name;
    const coinsCol = document.createElement("div");
    coinsCol.className = "coins-col";
    coinsCol.textContent = p.coins;
    row.appendChild(nameCol);
    row.appendChild(coinsCol);
    ui.playersContainer.appendChild(row);
  });
  if (ui.playersTitle) ui.playersTitle.textContent = "Players";
}

function refreshPlayers() {
  if (!multiplayerState?.players) return;
  if (!playerLoggedIn) {
    renderPlayers([]);
    return;
  }
  const players = [];
  const currentPlayers = new Set();
  const myName = globalThis.userModel?.name || "me";
  players.push({ name: myName, coins: formatCoin(getLocalPlayerCoins()) });
  currentPlayers.add(myName);

  multiplayerState.players.forEach((p) => {
    const playerName = p?.data?.get("PlayerName") || p?.name || "Guest";
    const playerCoins = getRemotePlayerCoins(p);
    if (playerName !== "Guest") {
      players.push({ name: playerName, coins: formatCoin(playerCoins) });
      currentPlayers.add(playerName);
    }
  });

  if (previousPlayers.size > 0) {
    currentPlayers.forEach((playerName) => {
      if (!previousPlayers.has(playerName) && playerName !== myName) {
        EventBus.instance.send("player.joined", { playerName });
      }
    });
    previousPlayers.forEach((playerName) => {
      if (!currentPlayers.has(playerName) && playerName !== myName) {
        EventBus.instance.send("player.left", { playerName });
      }
    });
  }
  previousPlayers = currentPlayers;
  renderPlayers(players);
}

function updatePlayerCount() {
  if (!playerLoggedIn) {
    if (ui.playersTitle) ui.playersTitle.textContent = "Players";
    if (ui.tabPlayersLabel) ui.tabPlayersLabel.textContent = `Players (0/${numberOfPlayers})`;
    return;
  }
  let loggedInPlayerCount = 1;
  if (multiplayerState?.players) {
    multiplayerState.players.forEach((p) => {
      const playerName = p?.data?.get("PlayerName") || p?.name || "Guest";
      if (playerName !== "Guest") loggedInPlayerCount++;
    });
  }
  if (ui.playersTitle) ui.playersTitle.textContent = "Players";
  if (ui.tabPlayersLabel) ui.tabPlayersLabel.textContent = `Players (${loggedInPlayerCount}/${numberOfPlayers})`;
}

// --- Panel/tab state ---
function setActiveTab(tab) {
  activeTab = tab;
  if (ui.tabChat) ui.tabChat.classList.toggle("active", tab === "chat");
  if (ui.tabPlayers) ui.tabPlayers.classList.toggle("active", tab === "players");
  document.querySelectorAll(".mpw-tab").forEach((btn) => {
    const t = btn.getAttribute("data-mpw-tab");
    const on = t === tab;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-selected", on ? "true" : "false");
  });
}


function togglePanel() {
  if (!ui.panel) return;
  isPanelOpen = !isPanelOpen;
  ui.panel.classList.toggle("open", isPanelOpen);
  ui.panel.style.display = isPanelOpen ? "flex" : "none";
  if (ui.fab) ui.fab.style.display = isPanelOpen ? "none" : "flex";
  if (isPanelOpen) {
    clearNotificationCounter();
    setTimeout(() => {
      if (activeTab === "chat" && ui.input) ui.input.focus();
    }, 50);
  } else {
    if (ui.emojiPicker) {
      ui.emojiPicker.classList.remove("open");
      ui.emojiPicker.setAttribute("aria-hidden", "true");
    }
  }
}

// --- Event bus handlers ---
function onLogin() {
  playerLoggedIn = true;
  if (ui.root || !multiplayerState || !behaviorSelf) return;
  behaviorSelf.onAdded();
}

function onPlayerJoined(_event, data) {
  if (data && data.playerName) addSystemMessage(`${data.playerName} joined the server.`, false);
}

function onPlayerLeft(_event, data) {
  if (data && data.playerName) addSystemMessage(`${data.playerName} left the server.`, false);
}

function onServerListToggle() {
  togglePanel();
  if (EventBus.instance.send) {
    EventBus.instance.send("secondary-btns.update-icons", { button: "serverList", active: isPanelOpen });
  }
}

// --- DOM/event listener lifecycle ---
let refreshIntervalId = null;
let slashKeyHandler = null;
let docClickEmojiClose = null;
let rootPointerBubbleShieldHandler = null;
let eventListenersBound = false;

function setEventListeners() {
  if (eventListenersBound) return;
  EventBus.instance.subscribe("login.success", onLogin);
  EventBus.instance.subscribe("player.joined", onPlayerJoined);
  EventBus.instance.subscribe("player.left", onPlayerLeft);
  EventBus.instance.subscribe("toggle-serverList", onServerListToggle);
  if (multiplayerState) {
    chatListenerToken = multiplayerState.addOnChatMessageReceivedListener(onChatMessageReceived);
  }
  eventListenersBound = true;
}

function removeEventListeners() {
  if (!eventListenersBound) return;
  EventBus.instance.unsubscribe("login.success", onLogin);
  EventBus.instance.unsubscribe("player.joined", onPlayerJoined);
  EventBus.instance.unsubscribe("player.left", onPlayerLeft);
  EventBus.instance.unsubscribe("toggle-serverList", onServerListToggle);
  if (multiplayerState && chatListenerToken) {
    multiplayerState.removeOnChatMessageReceivedListener(chatListenerToken);
    chatListenerToken = null;
  }
  eventListenersBound = false;
}

async function initEmojiPicker() {
  const grid = ui.emojiPicker && ui.emojiPicker.querySelector(".mpw-emoji-grid");
  if (!grid) return;
  const emojis = await emojiManager.loadEmojis();
  grid.innerHTML = "";
  emojis.forEach((emoji) => {
    const span = document.createElement("span");
    span.textContent = emoji;
    grid.appendChild(span);
  });
}

// --- Engine lifecycle ---
this.init = function (_game) {
  behaviorSelf = this;
  player = _game.player;
  multiplayerState = _game.multiplayerState;
  game = _game;
  scene = _game.scene;
  camera = _game.camera;
  inputManager = _game.inputManager;

  startExpanded = !!this.attributes.startExpanded;
  isDarkMode = this.attributes.isDarkMode !== false;
  design = isDarkMode ? DESIGN_CONFIG.dark : DESIGN_CONFIG.light;
  chatTitle = this.attributes.chatTitle || chatTitle;
  welcomeMessage = this.attributes.welcomeMessage || welcomeMessage;
  numberOfPlayers = 6;
  syncNumberOfPlayersCap();
  syncVoiceSpeakKeyFromAttributes();
  voiceMicEnabled = true;
  voiceOutputEnabled = true;
  voiceKeyDownSpeaking = false;

  positionXPercent = readPercentAttr("positionX", 50);
  positionYPercent = readPercentAttr("positionY", 50);
};

this.onAdded = function () {
  setEventListeners();
  if (!multiplayerState || !playerLoggedIn) return;
  if (ui.root) return;

  const styleEl = document.createElement("style");
  styleEl.id = "stem-mp-widget-style";
  styleEl.textContent = generateWidgetStyle();
  document.head.appendChild(styleEl);

  const wrap = document.createElement("div");
  wrap.innerHTML = generateWidgetHtml();
  const root = wrap.firstElementChild;
  document.body.appendChild(root);

  ui.root = root;
  ui.fab = root.querySelector("#mpw-fab");
  ui.panel = root.querySelector("#mpw-panel");
  ui.closeButton = root.querySelector("#mpw-close");
  ui.badge = root.querySelector("#mpw-notification-badge");
  ui.messagesContainer = root.querySelector("#mpw-messages");
  ui.input = root.querySelector("#mpw-input");
  ui.voiceMicButton = root.querySelector("#mpw-voice-mic-button");
  ui.voiceAudioButton = root.querySelector("#mpw-voice-audio-button");
  ui.sendButton = root.querySelector("#mpw-send-button");
  ui.emojiButton = root.querySelector("#mpw-emoji-button");
  ui.emojiPicker = root.querySelector("#mpw-emoji-picker");
  ui.inputContainer = root.querySelector(".mpw-chat-input-container");
  ui.playersContainer = root.querySelector("#mpw-players-list");
  ui.playersTitle = root.querySelector("#mpw-players-title");
  ui.tabPlayersLabel = root.querySelector("#mpw-tab-players-label");
  ui.tabChat = root.querySelector("#mpw-tab-chat");
  ui.tabPlayers = root.querySelector("#mpw-tab-players");

  applyHudPosition();
  ui.root.style.display = "flex";
  ui.root.style.flexDirection = "column";
  ui.root.style.alignItems = "flex-start";
  ui.panel.style.display = "none";

  // Let inner controls receive clicks first, then stop bubbling to game-layer listeners.
  rootPointerBubbleShieldHandler = function (ev) {
    if (!ev || typeof ev.stopPropagation !== "function") return;
    ev.stopPropagation();
  };
  root.addEventListener("pointerdown", rootPointerBubbleShieldHandler, false);
  root.addEventListener("mousedown", rootPointerBubbleShieldHandler, false);
  root.addEventListener("touchstart", rootPointerBubbleShieldHandler, false);
  root.addEventListener("click", rootPointerBubbleShieldHandler, false);

  ui.fab.addEventListener("click", () => togglePanel());
  if (ui.closeButton) {
    ui.closeButton.addEventListener("click", () => {
      if (isPanelOpen) togglePanel();
    });
  }

  root.querySelectorAll(".mpw-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveTab(btn.getAttribute("data-mpw-tab"));
    });
  });

  ui.emojiButton.addEventListener("click", (ev) => {
    ev.stopPropagation();
    const open = !ui.emojiPicker.classList.contains("open");
    ui.emojiPicker.classList.toggle("open", open);
    ui.emojiPicker.setAttribute("aria-hidden", open ? "false" : "true");
  });
  if (ui.voiceMicButton) ui.voiceMicButton.addEventListener("click", onVoiceMicToggleClick);
  if (ui.voiceAudioButton) ui.voiceAudioButton.addEventListener("click", onVoiceAudioToggleClick);

  ui.emojiPicker.addEventListener("click", (ev) => {
    ev.stopPropagation();
    if (ev.target === ui.emojiPicker) return;
    const emoji = (ev.target.textContent || "").trim();
    if (!emoji) return;
    const cur = ui.input.value;
    const pos = ui.input.selectionStart;
    ui.input.value = cur.substring(0, pos) + emoji + cur.substring(pos);
    ui.input.setSelectionRange(pos + emoji.length, pos + emoji.length);
    ui.emojiPicker.classList.remove("open");
    ui.input.focus();
  });

  docClickEmojiClose = function (ev) {
    if (!ui.emojiPicker || ev.target === ui.emojiButton) return;
    if (!ui.emojiPicker.contains(ev.target)) {
      ui.emojiPicker.classList.remove("open");
      ui.emojiPicker.setAttribute("aria-hidden", "true");
    }
  };
  document.addEventListener("click", docClickEmojiClose);

  ui.sendButton.addEventListener("click", sendMessage);
  ui.input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendMessage();
  });

  slashKeyHandler = function (e) {
    if (e.key !== "/" || document.activeElement === ui.input) return;
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (!isPanelOpen) togglePanel();
    setActiveTab("chat");
    e.preventDefault();
    setTimeout(() => ui.input && ui.input.focus(), 0);
  };
  window.addEventListener("keydown", slashKeyHandler);

  applyWidgetPanelToggleKeyBinding();
  bindVoicePushToTalkInput();
  startVoiceChat();
  updateVoiceButtons();

  if (startExpanded) {
    isPanelOpen = true;
    ui.panel.classList.add("open");
    ui.panel.style.display = "flex";
    if (ui.fab) ui.fab.style.display = "none";
  }

  setTimeout(initEmojiPicker, 300);
  addSystemMessage(welcomeMessage, true);
  syncNumberOfPlayersCap();
  refreshPlayers();
  updatePlayerCount();
  refreshIntervalId = setInterval(() => {
    refreshPlayers();
    updatePlayerCount();
  }, 3000);
};

this.onAttributesUpdated = function () {
  behaviorSelf = this;
  isDarkMode = this.attributes.isDarkMode !== false;
  design = isDarkMode ? DESIGN_CONFIG.dark : DESIGN_CONFIG.light;
  const st = document.getElementById("stem-mp-widget-style");
  if (st) st.textContent = generateWidgetStyle();
  applyHudPosition();
  numberOfPlayers = 6;
  syncNumberOfPlayersCap();
  refreshPlayers();
  updatePlayerCount();
  welcomeMessage = this.attributes.welcomeMessage || welcomeMessage;
  if (ui.fab) {
    ui.fab.innerHTML = design.messageFabSvg + '<span id="mpw-notification-badge" class="mpw-notification-badge"></span>';
    ui.badge = ui.fab.querySelector("#mpw-notification-badge");
    updateNotificationBadge();
  }
  if (ui.emojiButton) ui.emojiButton.innerHTML = design.emojiIconSvg;
  if (ui.sendButton) ui.sendButton.innerHTML = design.sendIconSvg;
  syncVoiceSpeakKeyFromAttributes();
  updateVoiceButtons();
  applyWidgetPanelToggleKeyBinding();
};

this.onRemoved = function () {
  if (refreshIntervalId) {
    clearInterval(refreshIntervalId);
    refreshIntervalId = null;
  }
  unbindWidgetPanelToggleKeyListener();
  unbindVoicePushToTalkInput();
  stopVoiceChat();
  if (slashKeyHandler) window.removeEventListener("keydown", slashKeyHandler);
  if (docClickEmojiClose) document.removeEventListener("click", docClickEmojiClose);
  if (ui.root && rootPointerBubbleShieldHandler) {
    ui.root.removeEventListener("pointerdown", rootPointerBubbleShieldHandler, false);
    ui.root.removeEventListener("mousedown", rootPointerBubbleShieldHandler, false);
    ui.root.removeEventListener("touchstart", rootPointerBubbleShieldHandler, false);
    ui.root.removeEventListener("click", rootPointerBubbleShieldHandler, false);
  }
  const st = document.getElementById("stem-mp-widget-style");
  if (st) st.remove();
  if (ui.root) ui.root.remove();
  chatBubbleManager.cleanup();
  removeEventListeners();
  Object.keys(ui).forEach((k) => {
    ui[k] = null;
  });
};
