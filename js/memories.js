import { db }
from "./firebase.js";

import {
    collection,
    query,
    orderBy,
    onSnapshot
}
from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const memoryContent =
document.getElementById(
    "memoryContent"
);

const memoriesQuery =
query(
    collection(db,"memories"),
    orderBy("createdAt","desc")
);

onSnapshot(

    memoriesQuery,

    (snapshot)=>{

        memoryContent.innerHTML = "";

        if(snapshot.empty){

            memoryContent.innerHTML =
            "<p>No memories yet ❤️</p>";

            return;

        }

        snapshot.forEach((doc)=>{

            const memory =
            doc.data();

            const card =
            document.createElement("div");

            card.className =
            "memory-card";

            card.innerHTML = `

                <img
                src="${memory.imageUrl}"
                alt="memory">

                <h3>
                    ${memory.title || "Untitled"}
                </h3>

                <p>
                    ${memory.message || ""}
                </p>

            `;

            memoryContent.appendChild(
                card
            );

        });

    }

);