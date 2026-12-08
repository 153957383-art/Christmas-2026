/* =========================================================
   settings.js
   站点设置：树色 / 背景主题 / 名字 / 副标题 / 情书
   存储：localStorage（本机立即生效）+ Firestore settings/main（两端共享，可选）
   ========================================================= */

import { db } from "./firebase.js";

const KEY = "aurora:settings:v1";

export const DEFAULT_SETTINGS = {
  her: "",
  sub: "Merry Christmas, my love",
  inviteCode: "",
  giftLetterTitle: "For You",
  giftLetterTo: "To my love",
  giftLetterBody: `圣诞快乐 ✦

这棵树下的每一颗星光，都是我想对你说的悄悄话。
拆开这封信的时候，就把今天当作我们共同的节日。

Merry Christmas, my dear.`,
  giftLetterSign: "— yours, always",
  letterTo: "To my love",
  letter: `这一年，我们把很多普通的日子过成了想反复回看的片段。

第一次一起看雪，你把冰凉的手塞进我口袋；
夏天海边的风很大，你笑得比落日还亮。

这棵树上的每一张照片，都是我想留住的一秒。

Merry Christmas, my love.`,
  letterSign: "— yours, always",
  treeColor: "green",
  theme: "aurora",
  tracks: [
    { title: "Winter Light", src: "assets/music/winter-light.mp3" },
    { title: "Snowfall", src: "assets/music/snowfall.mp3" },
    { title: "Christmas Waltz", src: "assets/music/christmas-waltz.mp3" },
  ],
};

function readLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

export const settings = Object.assign({}, DEFAULT_SETTINGS, readLocal());

const listeners = new Set();

export function onSettingsChange(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function emit() {
  listeners.forEach((cb) => {
    try {
      cb(settings);
    } catch (e) {
      console.error(e);
    }
  });
  document.dispatchEvent(new CustomEvent("aurora:settings", { detail: settings }));
}

function writeLocal() {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch (e) {
    /* 隐私模式下忽略 */
  }
}

/* ---------- Firestore 同步（可选，失败不影响本地） ---------- */

async function pullRemote() {
  try {
    const { doc, getDoc } = await import(
      "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js"
    );
    const snap = await getDoc(doc(db, "settings", "main"));
    if (snap.exists()) {
      Object.assign(settings, snap.data());
      writeLocal();
      emit();
    }
  } catch (e) {
    console.info("[settings] 云端设置读取跳过：", e?.code || e?.message);
  }
}

export async function pushRemote() {
  try {
    const { doc, setDoc, serverTimestamp } = await import(
      "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js"
    );
    await setDoc(
      doc(db, "settings", "main"),
      {
        her: settings.her,
        sub: settings.sub,
        inviteCode: settings.inviteCode || "",
        giftLetterTitle: settings.giftLetterTitle || "For You",
        giftLetterTo: settings.giftLetterTo || "To my love",
        giftLetterBody: settings.giftLetterBody || "",
        giftLetterSign: settings.giftLetterSign || "— yours, always",
        letterTo: settings.letterTo,
        letter: settings.letter,
        letterSign: settings.letterSign,
        treeColor: settings.treeColor,
        theme: settings.theme,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (e) {
    console.info("[settings] 云端保存跳过：", e?.code || e?.message);
  }
}

/** 合并更新设置：本地立即生效 + 广播 + 云端同步 */
export function updateSettings(patch) {
  Object.assign(settings, patch);
  writeLocal();
  emit();
  pushRemote();
}

/* ---------- 面板 ---------- */

export function initSettings() {
  const panel = document.getElementById("settingsModal");
  const openBtn = document.getElementById("settingsBtn");
  const closeA = document.getElementById("closeSettings");
  const closeB = document.getElementById("closeSettingsBtn");
  const saveBtn = document.getElementById("saveSettings");

  const fTree = document.getElementById("treeColor");
  const fTheme = document.getElementById("backgroundTheme");
  const fHer = document.getElementById("herName");
  const fSub = document.getElementById("subText");
  const fInvite = document.getElementById("inviteCode");
  const fLetter = document.getElementById("letterBody");

  function fill() {
    if (fTree) fTree.value = settings.treeColor || "green";
    if (fTheme) fTheme.value = settings.theme || "aurora";
    if (fHer) fHer.value = settings.her || "";
    if (fSub) fSub.value = settings.sub || "";
    if (fInvite) fInvite.value = settings.inviteCode || "";
    if (fLetter) fLetter.value = settings.letter || "";
  }

  function open() {
    fill();
    if (panel) panel.style.display = "flex";
    // 通知音乐模块刷新「我的音乐」管理列表
    document.dispatchEvent(new CustomEvent("aurora:settings-open"));
  }

  function close() {
    if (panel) panel.style.display = "none";
  }

  if (openBtn) openBtn.addEventListener("click", open);
  if (closeA) closeA.addEventListener("click", close);
  if (closeB) closeB.addEventListener("click", close);
  panel?.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", close));

  // 下拉选择即时预览
  fTree?.addEventListener("change", () => {
    settings.treeColor = fTree.value;
    emit();
  });
  fTheme?.addEventListener("change", () => {
    settings.theme = fTheme.value;
    emit();
  });

  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      settings.treeColor = fTree ? fTree.value : settings.treeColor;
      settings.theme = fTheme ? fTheme.value : settings.theme;
      settings.her = fHer ? fHer.value.trim() : settings.her;
      settings.sub = fSub ? fSub.value.trim() : settings.sub;
      settings.inviteCode = fInvite ? fInvite.value.trim() : settings.inviteCode;
      settings.letter = fLetter ? fLetter.value : settings.letter;
      settings.letterTo = settings.her ? `To ${settings.her}` : "To my love";

      writeLocal();
      emit();
      pushRemote();
      close();

      const t = document.getElementById("toast");
      if (t) {
        t.textContent = "Settings saved ✦";
        t.hidden = false;
        t.classList.remove("out");
        setTimeout(() => {
          t.classList.add("out");
          setTimeout(() => (t.hidden = true), 320);
        }, 2000);
      }
    });
  }

  fill();
  pullRemote();
  return { open, close };
}
