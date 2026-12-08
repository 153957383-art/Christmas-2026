console.log("upload.js loaded ✅");

window.addEventListener("load", () => {

    const uploadBtn =
    document.getElementById("uploadBtn");

    const uploadModal =
    document.getElementById("uploadModal");

    const closeUpload =
    document.getElementById("closeUpload");

    uploadBtn.addEventListener(
        "click",

        () => {

            uploadModal.style.display =
            "flex";

        }
    );

    closeUpload.addEventListener(
        "click",

        () => {

            uploadModal.style.display =
            "none";

        }
    );

});