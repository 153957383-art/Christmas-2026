import {
    signInWithPopup,
    signOut,
    onAuthStateChanged,
    browserSessionPersistence,
    setPersistence
}
from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    auth,
    provider,
    db
}
from "./firebase.js";

import {
    doc,
    getDoc
}
from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

/* Elements */

const loginBtn =
document.getElementById(
    "googleLogin"
);

const logoutBtn =
document.getElementById(
    "logoutBtn"
);

const loginScreen =
document.getElementById(
    "loginScreen"
);

const logoutScreen =
document.getElementById(
    "logoutScreen"
);

const logoutAvatar =
document.getElementById(
    "logoutAvatar"
);

const logoutWho =
document.getElementById(
    "logoutWho"
);

const logoutCancel =
document.getElementById(
    "logoutCancel"
);

const logoutConfirm =
document.getElementById(
    "logoutConfirm"
);

const authBtn =
document.getElementById(
    "authBtn"
);

/* 登录状态只保留到浏览器关闭（会话级），
   重新打开页面就是游客，需要主动点登录 */
setPersistence(
    auth,
    browserSessionPersistence
).catch(
    (error)=>{

        console.error(
            error
        );

    }
);

/* ---------- 邀请码解锁 ---------- */

const inviteScreen =
document.getElementById(
    "inviteScreen"
);

const inviteInput =
document.getElementById(
    "inviteInput"
);

const inviteErr =
document.getElementById(
    "inviteErr"
);

const inviteConfirm =
document.getElementById(
    "inviteConfirm"
);

const inviteCancel =
document.getElementById(
    "inviteCancel"
);

const UNLOCK_PREFIX =
"aurora:unlocked-";

let pendingCode =
"";

let pendingEmail =
"";

function showInviteScreen(code, email) {

    pendingCode =
    String(
        code ||
        ""
    ).trim();

    pendingEmail =
    String(
        email ||
        ""
    ).toLowerCase();

    if(inviteErr){

        inviteErr.hidden =
        true;
    }

    if(inviteInput){

        inviteInput.value =
        "";

        inviteInput.focus();
    }

    if(inviteScreen){

        inviteScreen.style.display =
        "flex";
    }

    window.__invitePending =
    true;
}

/* 调试/测试钩子：手动打开邀请码框（等效 checkInvite 通过后的状态） */
window.__showInvite =
showInviteScreen;

function closeInviteScreen() {

    if(inviteScreen){

        inviteScreen.style.display =
        "none";
    }

    window.__invitePending =
    false;
}

if(inviteConfirm){

    inviteConfirm.addEventListener(

        "click",

        ()=>{

            const v =
            inviteInput
            ? inviteInput.value.trim()
            : "";

            if(!v){

                return;
            }

            if(
                v ===
                pendingCode
            ){

                try{

                    localStorage.setItem(
                        UNLOCK_PREFIX +
                        pendingEmail,

                        "1"
                    );

                }
                catch(e){

                    /* 隐私模式下忽略，本会话仍放行 */

                }

                closeInviteScreen();

                document.body.classList.add(
                    "is-admin"
                );

                const t =
                document.getElementById(
                    "toast"
                );

                if(t){

                    t.textContent =
                    "已解锁 ✦ 现在可以上传和管理了";

                    t.hidden =
                    false;

                    t.classList.remove(
                        "out"
                    );

                    setTimeout(
                        ()=>{

                            t.classList.add(
                                "out"
                            );

                            setTimeout(
                                ()=>(
                                    t.hidden =
                                    true
                                ),

                                320
                            );

                        },

                        2200
                    );

                }

            }else{

                if(inviteErr){

                    inviteErr.hidden =
                    false;
                }

                if(inviteInput){

                    inviteInput.select();
                }

            }

        }

    );

}

if(inviteCancel){

    inviteCancel.addEventListener(

        "click",

        async ()=>{

            closeInviteScreen();

            try{

                await signOut(
                    auth
                );

            }
            catch(error){

                console.error(
                    error
                );

            }

        }

    );

}

/** 登录后检查邀请码：设置了码、且本机没解锁过 → 弹输入框 */
async function checkInvite(user) {

    const email =
    String(
        user &&
        user.email ||
        ""
    ).toLowerCase();

    if(!email){

        return true;
    }

    try{

        if(
            localStorage.getItem(
                UNLOCK_PREFIX +
                email
            ) ===
            "1"
        ){

            return true;
        }

    }
    catch(e){

        /* 读不了就继续走云端判断 */
    }

    let code =
    "";

    try{

        if(
            typeof window.__inviteCode ===
            "string"
        ){

            /* 测试钩子 */
            code =
            window.__inviteCode;

        }else{

            const snap =

            await getDoc(

                doc(
                    db,

                    "settings",

                    "main"
                )

            );

            code =
            snap.exists()
            ? String(
                snap.data().inviteCode ||
                ""
            )
            : "";

        }

    }
    catch(error){

        /* 云端读不到（离线等）当没设码 */
        console.warn(
            "[auth] 邀请码读取失败，跳过验证：",
            error
        );

        return true;
    }

    code =
    code.trim();

    if(!code){

        return true;
    }

    showInviteScreen(
        code,
        email
    );

    return false;
}

const appScreen =
document.getElementById(
    "app"
);

const adminPanel =
document.getElementById(
    "adminPanel"
);

/* Login */

if(loginBtn){

    loginBtn.addEventListener(

        "click",

        async ()=>{

            try{

                const result =

                await signInWithPopup(
                    auth,
                    provider
                );

                console.log(
                    "LOGIN SUCCESS ✅",
                    result.user.email
                );

            }

            catch(error){

                console.error(
                    error
                );

            }

        }

    );

}

/* 退出登录界面 */

function openLogoutScreen(user){

    if(!logoutScreen){
        return;
    }

    if(logoutAvatar){

        logoutAvatar.src =
        (
            user &&
            user.photoURL
        ) ||
        "";

        logoutAvatar.style.display =
        (
            user &&
            user.photoURL
        )
        ? "block"
        : "none";
    }

    if(logoutWho){

        logoutWho.textContent =
        "当前账号：" +
        (
            (
                user &&
                (
                    user.displayName ||
                    user.email
                )
            ) ||
            "Google 账号"
        );
    }

    logoutScreen.style.display =
    "flex";
}

function closeLogoutScreen(){

    if(logoutScreen){

        logoutScreen.style.display =
        "none";
    }
}

if(logoutScreen){

    logoutScreen.querySelectorAll(
        "[data-close]"
    ).forEach(
        (el)=>{

            el.addEventListener(
                "click",
                closeLogoutScreen
            );

        }
    );

}

if(logoutCancel){

    logoutCancel.addEventListener(
        "click",
        closeLogoutScreen
    );

}

if(logoutConfirm){

    logoutConfirm.addEventListener(
        "click",

        async ()=>{

            try{

                await signOut(
                    auth
                );

                closeLogoutScreen();

            }
            catch(error){

                console.error(
                    error
                );

            }

        }
    );

}

/* 右上角常显按钮：未登录 → 打开登录框；已登录 → 打开退出确认界面 */

if(authBtn){

    authBtn.addEventListener(

        "click",

        ()=>{

            if(auth.currentUser){

                openLogoutScreen(
                    auth.currentUser
                );

            }else{

                if(loginScreen){

                    loginScreen.style.display =
                    "flex";
                }

            }

        }

    );

}

/* Logout：管理菜单里的按钮改为打开确认界面 */

if(logoutBtn){

    logoutBtn.addEventListener(

        "click",

        ()=>{

            openLogoutScreen(
                auth.currentUser ||
                null
            );

        }

    );

}

/* Auth State */

onAuthStateChanged(

    auth,

    (user)=>{

        console.log(
            "AUTH STATE CHANGED ✅"
        );

        if(user){

            /* 登录成功后先验证邀请码，通过才写 is-admin 解锁上传 */
            document.body.classList.remove("is-admin");

            checkInvite(
                user
            ).then(
                (ok)=>{

                    if(ok){

                        document.body.classList.add(
                            "is-admin"
                        );

                    }

                }
            );

            /* 右上角按钮显示为“退出”状态 */
            if(authBtn){

                const label =
                user.displayName ||
                (
                    user.email
                    ? user.email.split("@")[0]
                    : "已登录"
                );

                authBtn.textContent = "";

                if(user.photoURL){

                    const avatar =
                    document.createElement(
                        "img"
                    );

                    avatar.src =
                    user.photoURL;

                    avatar.alt = "";

                    avatar.className =
                    "auth-avatar";

                    authBtn.appendChild(
                        avatar
                    );

                }

                authBtn.appendChild(
                    document.createTextNode(
                        "退出 · " + label
                    )
                );

                authBtn.classList.add(
                    "signed-in"
                );

                authBtn.title =
                "点击退出登录";

            }

            /* 网站正常显示 */

            appScreen.style.display =
            "block";

            /* 登录框隐藏 */

            loginScreen.style.display =
            "none";

            /* 管理菜单默认隐藏 */

            adminPanel.style.display =
            "none";

            console.log(

                "USER:",

                user.displayName

            );

        }

        else{

            /* 未登录时
               允许看树
               不允许管理 */

            document.body.classList.remove("is-admin");

            closeInviteScreen();

            /* 右上角按钮恢复为“登录” */
            if(authBtn){

                authBtn.textContent =
                "🔒 登录";

                authBtn.classList.remove(
                    "signed-in"
                );

                authBtn.title =
                "登录后可以上传照片和音乐";

            }

            closeLogoutScreen();

            appScreen.style.display =
            "block";

            loginScreen.style.display =
            "none";

            adminPanel.style.display =
            "none";

            console.log(
                "Guest Mode"
            );

        }

    }

);