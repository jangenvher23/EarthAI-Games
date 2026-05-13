// Session stem: minimal handler for "toggle-session-modal". Use so duplicate-session and
// disconnect modals from Stem-GenericLogin and Stem-WebSocketClient actually show.
// Optional: if your game already has a handler for toggle-session-modal, don't add this.

let containerEl;
let overlayEl;
let modalEl;
let headerEl;
let mainInfoEl;
let subInfoEl;
let confirmBtn;
let cancelBtn;
let onConfirm;
let onCancel;

const ROOT_ID = "stem-session-modal-root";

this.init = function () {};

this.onAdded = function () {
  drawUI();
  EventBus.instance.subscribe("toggle-session-modal", onToggleSessionModal);
};

this.onRemoved = function () {
  EventBus.instance.unsubscribe("toggle-session-modal", onToggleSessionModal);
  if (containerEl && containerEl.parentNode) {
    containerEl.parentNode.removeChild(containerEl);
  }
};

function drawUI() {
  containerEl = document.createElement("div");
  containerEl.id = ROOT_ID;
  containerEl.style.cssText = "position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;pointer-events:none";
  containerEl.innerHTML = [
    "<div id=\"stem-session-modal-overlay\" style=\"position:absolute;inset:0;background:rgba(0,0,0,0.5);pointer-events:auto\"></div>",
    "<div id=\"stem-session-modal-box\" style=\"position:relative;display:flex;flex-direction:column;align-items:center;max-width:90%;width:480px;max-height:80vh;padding:24px;background:#2a2520;color:#e8e0d8;border-radius:16px;box-shadow:0 8px 32px rgba(0,0,0,0.4);pointer-events:auto;font-family:system-ui,sans-serif\">",
    "  <div id=\"stem-session-modal-header\" style=\"font-size:22px;font-weight:700;margin-bottom:16px;text-align:center\"></div>",
    "  <div id=\"stem-session-modal-main\" style=\"font-size:16px;line-height:1.4;margin-bottom:24px;text-align:center\"></div>",
    "  <div id=\"stem-session-modal-sub\" style=\"font-size:14px;color:#aaa;margin-bottom:24px;text-align:center;display:none\"></div>",
    "  <div style=\"display:flex;gap:12px;width:100%\">",
    "    <button id=\"stem-session-modal-cancel\" style=\"flex:1;padding:12px 20px;font-size:16px;cursor:pointer;border-radius:12px;border:none;background:#5c524e;color:#fff;display:none\">Back</button>",
    "    <button id=\"stem-session-modal-confirm\" style=\"flex:1;padding:12px 20px;font-size:16px;cursor:pointer;border-radius:12px;border:none;background:#358747;color:#fff\">OK</button>",
    "  </div>",
    "</div>"
  ].join("");

  overlayEl = containerEl.querySelector("#stem-session-modal-overlay");
  modalEl = containerEl.querySelector("#stem-session-modal-box");
  headerEl = containerEl.querySelector("#stem-session-modal-header");
  mainInfoEl = containerEl.querySelector("#stem-session-modal-main");
  subInfoEl = containerEl.querySelector("#stem-session-modal-sub");
  confirmBtn = containerEl.querySelector("#stem-session-modal-confirm");
  cancelBtn = containerEl.querySelector("#stem-session-modal-cancel");

  confirmBtn.addEventListener("click", function () {
    if (onConfirm) {
      onConfirm();
      onConfirm = null;
      onCancel = null;
    }
    setVisible(false);
  });

  cancelBtn.addEventListener("click", function () {
    if (onCancel) {
      onCancel();
      onConfirm = null;
      onCancel = null;
    }
    setVisible(false);
  });

  const wrapper = document.getElementById("wrapper") || document.body;
  wrapper.appendChild(containerEl);
}

function setVisible(show) {
  if (!containerEl) return;
  containerEl.style.display = show ? "flex" : "none";
}

function onToggleSessionModal(event, data) {
  const d = data || {};
  const toggle = !!d.toggle;
  setVisible(toggle);
  if (!toggle) return;

  headerEl.textContent = d.header || "";
  mainInfoEl.textContent = d.mainInfo || "";
  if (d.subInfo) {
    subInfoEl.textContent = d.subInfo;
    subInfoEl.style.display = "block";
  } else {
    subInfoEl.style.display = "none";
  }

  const confirm = d.confirmData;
  const cancel = d.cancelData;
  onConfirm = confirm && typeof confirm.action === "function" ? confirm.action : null;
  onCancel = cancel && typeof cancel.action === "function" ? cancel.action : null;
  confirmBtn.textContent = (confirm && confirm.text) ? confirm.text : "OK";
  if (cancel && cancel.text) {
    cancelBtn.textContent = cancel.text;
    cancelBtn.style.display = "block";
  } else {
    cancelBtn.style.display = "none";
  }
}
