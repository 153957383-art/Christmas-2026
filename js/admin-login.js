const adminTrigger =
document.getElementById(
    "adminTrigger"
);

const loginScreen =
document.getElementById(
    "loginScreen"
);

let loginVisible =
false;

adminTrigger.addEventListener(

    "dblclick",

    ()=>{

        loginVisible =
        !loginVisible;

        loginScreen.style.display =

        loginVisible

        ? "flex"

        : "none";

    }

);

document.addEventListener(

    "keydown",

    (e)=>{

        if(
            e.key === "Escape"
        ){

            loginScreen.style.display =
            "none";

            loginVisible =
            false;

        }

    }

);