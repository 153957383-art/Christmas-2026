const adminPanel =
document.getElementById(
    "adminPanel"
);

let adminVisible =
false;

let hideTimer =
null;

/* 自动隐藏 */

function startAutoHide(){

    clearTimeout(
        hideTimer
    );

    hideTimer = setTimeout(

        ()=>{

            adminVisible =
            false;

            adminPanel.style.display =
            "none";

        },

        5000

    );

}

/* 显示菜单 */

function showAdminPanel(){

    /* 未登录：双击空白直接引导去登录，不弹管理菜单 */
    if(!document.body.classList.contains("is-admin")){

        /* 已登录 Google 但还没输邀请码：把邀请码框拉出来 */
        if(window.__invitePending){

            const inviteScreen =
            document.getElementById(
                "inviteScreen"
            );

            if(inviteScreen){

                inviteScreen.style.display =
                "flex";
            }

            return;
        }

        const loginScreen =
        document.getElementById(
            "loginScreen"
        );

        if(loginScreen){

            loginScreen.style.display =
            "flex";
        }

        return;
    }

    adminVisible = true;

    adminPanel.style.display =
    "flex";

    startAutoHide();

}

/* 隐藏菜单 */

function hideAdminPanel(){

    adminVisible = false;

    adminPanel.style.display =
    "none";

    clearTimeout(
        hideTimer
    );

}

/* 双击空白区域 */

document.addEventListener(

    "dblclick",

    (e)=>{

        const isButton =
        e.target.closest(
            "button"
        );

        if(isButton){

            return;

        }

        if(adminVisible){

            hideAdminPanel();

        }else{

            showAdminPanel();

        }

    }

);

/* 菜单内任何操作 */

adminPanel.addEventListener(

    "click",

    ()=>{

        startAutoHide();

    }

);

/* 鼠标移动到菜单 */

adminPanel.addEventListener(

    "mouseenter",

    ()=>{

        startAutoHide();

    }

);

/* 点击空白关闭 */

document.addEventListener(

    "click",

    (e)=>{

        if(

            adminVisible &&

            !adminPanel.contains(
                e.target
            )

        ){

            hideAdminPanel();

        }

    }

);