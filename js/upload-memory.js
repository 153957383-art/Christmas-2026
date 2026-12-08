import { storage, db } from "./firebase.js";

import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

import {
  collection,
  addDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

/* =========================================================
   字段与原来完全一致：
   { title, message, decorationType, imageUrl, createdAt }
   图片仍然存在 Storage 的 photos/ 目录下
   ========================================================= */

const fileInput = document.getElementById("memoryImage");
const submitBtn = document.getElementById("submitMemory");
const preview = document.getElementById("preview");
const dzInner = document.getElementById("dzInner");
const progressBox = document.getElementById("uploadProgress");
const modal = document.getElementById("uploadModal");

let pickedFile = null;
let busy = false;

/* ---------- 提示 ---------- */

function toast(msg, ms = 2600) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  el.classList.remove("out");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => {
    el.classList.add("out");
    setTimeout(() => (el.hidden = true), 320);
  }, ms);
}

/* ---------- 进度 ---------- */

function setProgress(pct) {
  if (!progressBox) return;
  progressBox.hidden = false;
  const bar = progressBox.firstElementChild;
  if (bar) bar.style.width = `${Math.round(pct * 100)}%`;
}

function resetProgress() {
  if (!progressBox) return;
  progressBox.hidden = true;
  const bar = progressBox.firstElementChild;
  if (bar) bar.style.width = "0%";
}

/* ---------- 压缩：最长边 1600，jpeg 0.86 ---------- */

function compressImage(file, maxSide = 1600, quality = 0.86) {
  return new Promise((resolve) => {
    if (!file.type.startsWith("image/")) return resolve(file);

    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(url);

      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);

      canvas.toBlob(
        (blob) => resolve(blob || file),
        "image/jpeg",
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };

    img.src = url;
  });
}

/* ---------- 预览 ---------- */

fileInput?.addEventListener("change", () => {
  const file = fileInput.files && fileInput.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast("只能上传图片哦");
    fileInput.value = "";
    return;
  }

  pickedFile = file;

  if (preview) {
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
  }
  if (dzInner) dzInner.style.display = "none";
});

/* ---------- 关闭时重置 ---------- */

function resetForm() {
  pickedFile = null;
  busy = false;
  if (fileInput) fileInput.value = "";
  if (preview) {
    preview.hidden = true;
    preview.removeAttribute("src");
  }
  if (dzInner) dzInner.style.display = "";
  resetProgress();
  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.textContent = "挂到树上";
  }
}

document.getElementById("closeUpload")?.addEventListener("click", resetForm);
document.getElementById("closeUploadBtn")?.addEventListener("click", resetForm);

modal?.querySelectorAll("[data-close]").forEach((el) =>
  el.addEventListener("click", resetForm)
);

/* ---------- 提交 ---------- */

submitBtn?.addEventListener("click", async () => {
  if (busy) return;

  const file = pickedFile || (fileInput?.files && fileInput.files[0]);

  const title = document.getElementById("memoryTitle")?.value.trim() || "";
  const message = document.getElementById("memoryMessage")?.value.trim() || "";
  const type = document.getElementById("memoryType")?.value || "heart";

  if (!file) {
    toast("Please select image");
    return;
  }

  busy = true;
  submitBtn.disabled = true;
  submitBtn.textContent = "上传中…";

  try {
    // 1. 压缩
    const blob = await compressImage(file);

    // 2. 上传到 Storage：photos/{timestamp}-{rand}.jpg
    const name = `photos/${Date.now()}-${Math.floor(Math.random() * 1e6)}.jpg`;
    const storageRef = ref(storage, name);

    const task = uploadBytesResumable(storageRef, blob, { contentType: "image/jpeg" });

    await new Promise((resolve, reject) => {
      task.on(
        "state_changed",
        (snap) => {
          const pct = snap.totalBytes ? snap.bytesTransferred / snap.totalBytes : 0;
          setProgress(pct);
        },
        reject,
        resolve
      );
    });

    // 3. 取下载链接
    const imageUrl = await getDownloadURL(storageRef);

    // 4. 写入 Firestore（字段与原来一致）
    await addDoc(collection(db, "memories"), {
      title,
      message,
      decorationType: type,
      imageUrl,
      createdAt: serverTimestamp(),
    });

    toast("Memory Uploaded ❤️");
    modal.style.display = "none";
    resetForm();
  } catch (error) {
    console.error(error);
    const code = error && (error.code || error.message);
    toast(code ? `Upload failed · ${code}` : "Upload Failed ❌", 4000);
    busy = false;
    submitBtn.disabled = false;
    submitBtn.textContent = "挂到树上";
  }
});