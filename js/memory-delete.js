/* =========================================================
   memory-delete.js
   照片删除：登录后，查看照片的弹窗右下角会出现「删除」
   - 删 Firestore 里的这条回忆（树上的相框随之消失）
   - 顺手删 Storage photos/ 里的原图（能解析到 URL 就删，删不掉不阻塞）
   ========================================================= */

import { auth, db, storage } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { doc, deleteDoc } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { ref, deleteObject } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";
import { toast } from "./ui.js";

let signedIn = false;
let currentMem = null;
let busy = false;

onAuthStateChanged(auth, (user) => {
  signedIn = !!user;
  syncButton();
});

/* 当前打开的照片：由 main.js 每次 renderMemory 时更新 */
export function setCurrentMemory(mem) {
  currentMem = mem || null;
  syncButton();
}

function ensureButton() {
  let btn = document.getElementById("deleteMemory");
  if (btn) return btn;

  const card = document.querySelector("#memoryModal .photo-card");
  if (!card) return null;

  btn = document.createElement("button");
  btn.id = "deleteMemory";
  btn.type = "button";
  btn.className = "photo-delete";
  btn.textContent = "🗑 删除这张照片";
  btn.setAttribute("aria-label", "删除这张照片");
  card.appendChild(btn);

  btn.addEventListener("click", () => {
    if (!currentMem || busy) return;
    const ok = window.confirm(
      `确定删除「${currentMem.title || "这张照片"}」吗？\n树上的相框会一起消失，这个操作不能撤销。`
    );
    if (ok) doDelete(currentMem);
  });

  return btn;
}

function syncButton() {
  const btn = ensureButton();
  if (!btn) return;
  const show = signedIn && !!currentMem;
  btn.style.display = show ? "flex" : "none";
}

async function doDelete(mem) {
  busy = true;
  const btn = document.getElementById("deleteMemory");
  if (btn) {
    btn.textContent = "删除中…";
    btn.disabled = true;
  }

  try {
    // 1) 删 Firestore 文档：onSnapshot 会把树上的相框自动摘掉
    await deleteDoc(doc(db, "memories", mem.id));

    // 2) 尽力删原图：从下载 URL 反推 storage 引用，删不掉不报错
    try {
      if (mem.imageUrl && String(mem.imageUrl).includes("firebasestorage")) {
        await deleteObject(ref(storage, String(mem.imageUrl)));
      }
    } catch (e) {
      console.info("[memory-delete] 原图清理跳过：", e?.code || e?.message);
    }

    toast("已删除 ✦");
    document.getElementById("memoryModal").style.display = "none";
  } catch (err) {
    console.error("[memory-delete] 删除失败：", err);
    toast(err?.code === "permission-denied" ? "没有删除权限，需要先登录" : "删除失败，再试一次");
  } finally {
    busy = false;
    if (btn) {
      btn.textContent = "🗑 删除这张照片";
      btn.disabled = false;
    }
  }
}
