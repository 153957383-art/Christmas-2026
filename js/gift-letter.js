/* =========================================================
   gift-letter.js
   树底信使礼物盒 → 信封 → 展开信纸 → 编辑（需登录+邀请码解锁）
   标题与内容存独立字段 giftLetterTitle / giftLetterBody（localStorage + Firestore settings/main）
   与底部 💌 Letter 的信（letter / letterTo / letterSign，在 Settings 里改）互不影响
   ========================================================= */

import { settings, updateSettings } from "./settings.js";
import { $ } from "./ui.js";

let modal, envelope, envelopeFace, letterCard, editor, titleEl, toEl, bodyEl, signEl;
let editorTitle, editorBody;
let openedAt = 0;

export function initGiftLetter() {
  modal = $("#giftLetterModal");
  envelope = $("#giftEnvelope");
  envelopeFace = $("#giftEnvFace");
  letterCard = $("#giftLetterCard");
  editor = $("#giftLetterEditor");
  titleEl = $("#giftEnvTitle");
  toEl = $("#giftLetterTo");
  bodyEl = $("#giftLetterText");
  signEl = $("#giftLetterSign");
  editorTitle = $("#giftTitleInput");
  editorBody = $("#giftBodyInput");

  if (!modal) return;

  /* 打开瞬间手机 tap 会补发一个合成 click，
     落在 backdrop 上会把刚打开的信封又关掉 → 加时间锁 */

  $("#closeGiftEnvelope")?.addEventListener("click", closeAll);
  $("#closeGiftLetter")?.addEventListener("click", closeAll);
  $("#closeGiftEditor")?.addEventListener("click", closeAll);
  modal.querySelectorAll(".modal-backdrop").forEach((el) =>
    el.addEventListener("click", (e) => {
      if (performance.now() - openedAt < 350) return;
      if (e.target === el) closeAll();
    })
  );

  // 点信封 → 展开信纸
  envelopeFace?.addEventListener("click", openLetterCard);

  // 编辑按钮：未登录/未解锁 → 引导登录
  $("#giftEnvEdit")?.addEventListener("click", () => {
    if (gateToEdit()) openEditor();
  });
  $("#giftLetterEdit")?.addEventListener("click", () => {
    if (gateToEdit()) openEditor();
  });

  $("#giftEditCancel")?.addEventListener("click", () => {
    editor.style.display = "none";
    letterCard.style.display = "flex";
  });

  $("#giftEditSave")?.addEventListener("click", saveLetter);
}

/** 登录 + 邀请码解锁才能编辑；不满足则弹登录/邀请码框 */
function gateToEdit() {
  if (document.body.classList.contains("is-admin")) return true;
  if (window.__invitePending) {
    const inv = document.getElementById("inviteScreen");
    if (inv) inv.style.display = "flex";
  } else {
    const login = document.getElementById("loginScreen");
    if (login) login.style.display = "flex";
  }
  return false;
}

function closeAll() {
  if (!modal) return;
  modal.style.display = "none";
  envelope.style.display = "flex";
  letterCard.style.display = "none";
  editor.style.display = "none";
}

function renderLetter() {
  const title = (settings.giftLetterTitle || "For You").trim();
  const to = (settings.giftLetterTo || "To my love").trim();
  const body = settings.giftLetterBody || "";
  const sign = (settings.giftLetterSign || "— yours, always").trim();

  if (titleEl) titleEl.textContent = title || "For You";
  if (toEl) toEl.textContent = to || "To my love";
  if (bodyEl) {
    bodyEl.innerHTML = "";
    body.split(/\n{2,}/).forEach((para) => {
      const p = document.createElement("p");
      p.textContent = para.trim();
      bodyEl.appendChild(p);
    });
  }
  if (signEl) signEl.textContent = sign;
}

/** 从树底礼物盒打开（main.js 的 onGiftSelect 调用） */
export function openGiftLetterModal() {
  if (!modal) return;
  renderLetter();
  // 每次打开都从信封开始
  envelope.classList.remove("opened");
  envelope.style.display = "flex";
  letterCard.style.display = "none";
  editor.style.display = "none";
  modal.style.display = "flex";
  openedAt = performance.now();
}

function openLetterCard() {
  if (!letterCard) return;
  envelope.classList.add("opened");
  // 翻盖动画结束后切换到信纸
  setTimeout(() => {
    envelope.style.display = "none";
    letterCard.style.display = "flex";
  }, 380);
}

function openEditor() {
  if (!editor) return;
  if (editorTitle) editorTitle.value = (settings.giftLetterTitle || "For You").trim();
  if (editorBody) editorBody.value = settings.giftLetterBody || "";
  envelope.style.display = "none";
  letterCard.style.display = "none";
  editor.style.display = "flex";
}

function saveLetter() {
  const title = editorTitle ? editorTitle.value.trim() : "";
  const body = editorBody ? editorBody.value : "";

  /* 只写礼盒信的独立字段，不影响 💌 Letter（那封在 Settings 里改） */
  updateSettings({
    giftLetterTitle: title || "For You",
    giftLetterBody: body,
  });

  renderLetter();
  editor.style.display = "none";
  letterCard.style.display = "flex";

  const t = document.getElementById("toast");
  if (t) {
    t.textContent = "信已保存 ✦";
    t.hidden = false;
    t.classList.remove("out");
    setTimeout(() => {
      t.classList.add("out");
      setTimeout(() => (t.hidden = true), 320);
    }, 2000);
  }
}

/* 方便调试/测试 */
window.openGiftLetter = openGiftLetterModal;
