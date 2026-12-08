import { db }
from "./firebase.js";

import {
    collection,
    onSnapshot
}
from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const treeDecorations =
document.getElementById(
    "treeDecorations"
);

const memoryContent =
document.getElementById(
    "memoryContent"
);

const memoryModal =
document.getElementById(
    "memoryModal"
);

const closeMemory =
document.getElementById(
    "closeMemory"
);

/* 给 Three.js 使用 */

window.memoryObjects = [];

onSnapshot(

    collection(
        db,
        "memories"
    ),

    (snapshot)=>{

        treeDecorations.innerHTML = "";

        window.memoryObjects = [];

        if(snapshot.empty){

            treeDecorations.innerHTML = `
                <p>No Memories Yet ❤️</p>
            `;

            return;

        }

        snapshot.forEach((doc)=>{

            const memory = {

                id: doc.id,

                ...doc.data()

            };

            /* Three.js 数据源 */

            window.memoryObjects.push(
                memory
            );

            /* 旧 Emoji 树备用 */

            const ornament =
            document.createElement(
                "div"
            );

            ornament.className =
            "ornament";

            switch(
                memory.decorationType
            ){

                case "heart":

                    ornament.innerHTML =
                    "❤️";

                    break;

                case "gift":

                    ornament.innerHTML =
                    "🎁";

                    break;

                case "bow":

                    ornament.innerHTML =
                    "🎀";

                    break;

                default:

                    ornament.innerHTML =
                    "🔔";

            }

            ornament.addEventListener(

                "click",

                ()=>{

                    memoryContent.innerHTML = `

                    <div class="memory-card">

                        <img
                        src="${memory.imageUrl}"
                        alt="Memory">

                        <h2>
                            ${memory.title || "Untitled"}
                        </h2>

                        <p>
                            ${memory.message || ""}
                        </p>

                    </div>

                    `;

                    memoryModal.style.display =
                    "flex";

                }

            );

            treeDecorations.appendChild(
                ornament
            );

        });

        console.log(
            "Memory Objects:",
            window.memoryObjects.length
        );

    }

);

/* Close Button */

closeMemory.addEventListener(

    "click",

    ()=>{

        memoryModal.style.display =
        "none";

    }

);

/* Click Outside */

window.addEventListener(

    "click",

    (e)=>{

        if(
            e.target === memoryModal
        ){

            memoryModal.style.display =
            "none";

        }

    }

);