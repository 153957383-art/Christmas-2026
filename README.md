# Christmas-2026
2026的圣诞节
# Aurora Noël · Christmas

送给她的小世界：极光天空 + 3D 粒子圣诞树 + 照片回忆 + 情书 + 音乐。
纯静态前端，Firebase 提供登录 / 数据库 / 图片存储，直接托管在 GitHub Pages 即可。

---

## 0. 本次修复 / 新增

- **树底礼物盒 + 信封情书**：圣诞树成树后，树底会出现 3 个 3D 礼物盒（红线小狗贴纸、绿库洛米贴纸、金色 Hello Kitty 贴纸 + 悬浮爱心）。点普通盒子会弹开盒盖（自动合上），点**金色盒子**会弹出一个红色信封——信封表面写着标题（默认 For You），点一下信封翻盖展开信纸，看到信的内容。标题和信的正文都需要登录（并通过邀请码解锁）后才能修改，改完所有设备同步生效。
- **登录门控**：未登录只能看树、看照片、听音乐；上传照片、上传/删除音乐、改设置、改信封标题和信的内容都要先登录（右上角「🔒 登录」按钮，或双击空白处弹登录框）。登录状态只在当前浏览器会话有效，关掉浏览器就退出。
- **邀请码解锁**：Google 登录后还需要输入邀请码才能真正解锁上传与管理。邀请码在「设置 → 邀请码」里设置（留空 = 不限制），设置一次永久生效（存 Firestore settings/main）。输过一次码的设备会记住，不用每次输；换新设备需要重新输码。
- **音乐跨设备同步**：登录后上传的歌曲会同步到 Firebase Storage + Firestore（`music/` 路径 + `music` 集合），换手机、换电脑打开页面会自动把云端曲目下载回来（本地 IndexedDB 做缓存，离线也能播）。删除歌曲会同时删掉云端记录和文件。
- **散开 / 成树自由切换**：底部 dock 新增「✨ 散开」按钮，成树后点它，树会散回满屏星尘；散开状态下按钮变成「🎄 汇聚」，点它（或点击屏幕任意处）重新聚成树，可以反复切换。散开时相框不可点，镜头自动拉远。
- **画面不显示、树不旋转**：`three-tree.js` 的动画循环里少了 `composer.render()`，场景虽然每帧都在计算，但从来没有画到画布上；已补上，`controls.update(dt)` 也改成按真实时间推进，掉帧时不减速。
- **开场改成分散的星尘**：进入页面时一万多颗粒子散开成一片缓缓旋转的星云，镜头略远；点击鼠标 / 轻触屏幕 / 按任意键之后，粒子按各自的节奏错峰收拢、旋进成圣诞树，树体、树顶星、照片相框依次浮现，镜头同步推近，完成后再开始自动旋转。
- **BGM 支持自己上传 + 自动播放**：播放器右下角「＋ 导入本地音乐」，可点选也可以把文件直接拖进播放器，支持多选；歌曲存在浏览器的 IndexedDB 里，刷新、关掉再打开都还在。**进入页面会尝试自动播放**；如果浏览器拦截了自动播放，你第一次点击屏幕（正好也是让星尘聚成树的那一下）音乐就会响起来，不用再去点播放器。
- **删除照片**：登录后点开树上的相框，弹窗左下角出现「🗑 删除这张照片」，确认后从 Firestore 和 Storage 一起删掉，树上的相框随即消失。
- **树色与背景主题大幅区分**：树色（绿/蓝/粉/紫/金）现在会真正改变针叶、螺旋粒子、彩灯、树顶星、树根光晕和树身光锥的颜色；背景三主题——极光（绿色光幕）、银河（极光隐去、星空变亮）、落雪（冷色调 + 大雪纷飞）一眼就能分辨。
- **照片弹窗拍立得化**：白边相纸 + 两条胶带 + 随机小倾角 + 弹簧式甩出动画，日期、手写体标题、留言和装饰贴纸都印在相纸上，左右切换时会重新「甩」一次。
- **背景烟花**：独立 2D 画布在天空随机绽放圣诞色烟花（金/红/绿/白/蓝），不挡任何按钮，切到后台自动暂停。
- **文案**：左上角品牌字改为「圣诞快乐」，设置里的「她叫什么」改为「名字」。
- **网易云加密格式提示**：上传 `.ncm` 文件会提示先转换，详见第 5 节「网易云的歌怎么办」。
- **顺带修掉的小问题**：右下角登录热区不再盖住底部按钮（手机上 Music 点不动的问题）；装饰图标兼容 `decorationType` 字段；`pauseAutoRotate()` 改成按时长暂停并自动恢复；内置曲目 404 时会自动从歌单里剔除；歌单删除按钮改为常显的圆形按钮（手机上也能点到）。
- **相框不显示照片**：照片是当 WebGL 纹理用的，要求 Storage 响应带 CORS 头，否则贴不上去 → **需要你执行一次 `cors.json` 配置**（见第 3.1 节，Cloud Shell 两条命令）。同时改好了三件事：图片比例和相框不一致时按 cover 裁剪（不再拉扁）；照片加载失败时框内显示装饰图标而不是玻璃空框；控制台会直接告诉你失败原因（CORS 被拦 / 403 权限 / 图片损坏）。

---

## 1. 目录结构

```
Christmas/
├─ index.html              页面骨架（保留原项目全部 id）
├─ css/
│  └─ style.css            全部样式（含移动端断点）
├─ js/
│  ├─ main.js              ★ 唯一入口：串起所有模块
│  ├─ firebase.js          你的 Firebase 配置（未改动）
│  ├─ auth.js              Google 登录 / 登出（未改动）
│  ├─ admin.js             双击空白处开管理菜单（未改动）
│  ├─ admin-login.js       双击右下角热区开登录框（未改动）
│  ├─ tree.js              memories 数据流（onSnapshot → window.memoryObjects）
│  ├─ memories.js          旧版卡片列表（保留但未加载）
│  ├─ upload.js            旧版上传逻辑（保留但未加载）
│  ├─ upload-memory.js     增强版上传：压缩 + 进度条 + 预览
│  ├─ three-tree.js        3D 世界：极光/树/相框/Gallery/礼物盒
│  ├─ gift-letter.js       礼物盒信封 → 信纸 → 编辑三态弹窗
│  ├─ aurora.js            极光天空 + 银河 + 流星 shader
│  ├─ snow.js              飘雪
│  ├─ particles.js         空气尘埃粒子
│  ├─ music.js             音乐播放器
│  ├─ countdown.js         圣诞倒计时
│  ├─ letter.js            情书弹层
│  ├─ settings.js          设置（树色/主题/她的名字/情书正文）
│  └─ ui.js                弹层与 toast 小工具
└─ assets/
   ├─ images/              预留
   ├─ icons/               预留
   ├─ gifts/               礼物盒贴纸（puppy/kitty/kuromi）
   └─ music/               放 mp3 的地方（见第 5 节）
```

---

## 2. 部署到 GitHub Pages

1. 把整个 `Christmas` 文件夹内容推到仓库根目录（`index.html` 必须在根）。
2. 仓库 **Settings → Pages → Source** 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)`。
3. 等一两分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。

因为用的是 ES Module（`type="module"`），**必须通过 http(s) 访问**，双击本地文件打开会因跨域失败。
本地预览：在该目录执行 `python3 -m http.server 8000`，然后开 `http://localhost:8000`。

---

## 3. Firebase

配置写在 `js/firebase.js` 里（你的真实项目 `christmas-trees-dcd68`，未改动）。
如果需要把新域名加白名单，去 **Firebase 控制台 → Authentication → Settings → Authorized domains** 添加
`<用户名>.github.io`。

用到的服务与集合：

| 服务 | 用途 |
| --- | --- |
| Authentication | Google 登录 |
| Firestore `memories` | 每条回忆：`title / message / decorationType / imageUrl / createdAt` |
| Firestore `settings/main` | 可选，保存树色与主题（读不到就只用本地缓存） |
| Storage `photos/` | 照片文件 |

**这套字段结构没有改动**，`tree.js` 仍然是 `onSnapshot` 监听 `memories` 并写入 `window.memoryObjects`，
3D 层只是消费这个数组，所以老数据可以直接继续用。

参考安全规则（登录用户可读写，其他人只读）：

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /memories/{doc} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /settings/{doc} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

Storage 规则同理：`photos/` 允许登录用户写入、所有人读取。

### 3.1 让相框显示照片（必须做一次）

3D 相框要把照片当作 **WebGL 纹理**贴上去，这比 `<img>` 严格：图片响应必须带 `Access-Control-Allow-Origin`，
否则浏览器会拒绝把像素交给显卡，相框里就是空的。Firebase Storage 的桶默认**不带**这个响应头，所以要加一条 CORS 配置（只影响读取，不涉及权限数据）。

不用装任何工具，用浏览器里的 Cloud Shell：

1. 打开 <https://console.cloud.google.com/cloudshell>（项目选 `christmas-trees-dcd68`）。
2. 把仓库里的 `cors.json` 传上去，或直接在终端粘贴下面这段（效果一样）：

```
echo '[{"origin":["*"],"method":["GET","HEAD"],"maxAgeSeconds":3600}]' > cors.json
gsutil cors set cors.json gs://christmas-trees-dcd68.firebasestorage.app
gsutil cors get gs://christmas-trees-dcd68.firebasestorage.app
```

3. 最后一条能打印出刚写入的规则就成功了。回到网页**强制刷新**（Cmd/Ctrl + Shift + R），相框里就该出现照片。

也可以在自己电脑上用 `gcloud storage buckets update gs://christmas-trees-dcd68.firebasestorage.app --cors-file=cors.json`。

配置成功之前，相框不会再是空玻璃：会显示该回忆的装饰图标（🎁🎀🔔❤️）作为占位。
控制台（F12）会明确告诉你属于哪种情况：

- `被 CORS 拦住了` → 就是上面这条配置没做。
- `服务器返回 403` → Storage 规则里 `photos/` 没有 `allow read: if true;`。
- `图能下载但 WebGL 用不了` → 图片本身损坏或格式浏览器解不了，重新上传一张即可。

---

## 4. 怎么用（你自己操作的部分）

- **开场**：进入页面先是一片散开的星尘，点击鼠标 / 轻触屏幕 / 按任意键，粒子汇聚成树。
- **登录**：双击页面**右下角**（约 112×72 的隐形热区）→ 弹出登录框 → Google 登录。
- **管理菜单**：登录后双击页面**空白处** → 出现 `Settings / Add Memory / Logout`，5 秒无操作自动收起。
- **添加回忆**：`Add Memory` → 选照片（会自动压缩到最长边 1600）、填标题和留言、选装饰（❤️🎁🎀🔔）→ 上传。
  上传完成会出现在树上，位置由数量自动排布（黄金角螺旋，不会重叠）。
- **看照片**：点树上的相框 → 拍立得弹出大图 + 留言 + 日期，左右键或箭头切上一条/下一条。
- **删除照片**：登录后打开照片，弹窗左下角「🗑 删除这张照片」→ 确认后照片和树上的相框一起删除。
- **Gallery**：底部 `📷 Gallery`，照片从树上飞出来围成一圈；点 `🎄 Tree` 回树。
- **Letter**：底部 `💌 Letter` 打开情书，正文可在设置里改。
- **树底礼物盒**：成树后树底有 3 个礼物盒，点红色/绿色盒子会弹开盒盖（几秒后自动合上）；点**金色盒子**弹出一个红色信封——信封表面写着标题，点一下信封翻盖展开信纸看内容。信封和信纸左下角有「✎ 改标题 / 改这封信」，只有登录 + 输对邀请码的人才能编辑，保存后云端同步（她那边也会看到新内容）。
- **Music**：底部 `♪ Music` 开播放器，可拖动进度、调音量、切歌；点「＋ 导入本地音乐」上传自己的歌，上传过的歌在设置面板「我的音乐」里也能逐条删除。
- **设置**：管理菜单里 `Settings`，可改树色（绿/蓝/粉/紫/金）、背景主题（极光/银河/雪夜）、名字、副标题、情书正文。

---

## 5. 音乐

有两种让站点有歌的方式。

**方式一：在页面里自己上传（推荐）**

点底部 `♪ Music` 打开播放器 → 点「＋ 导入本地音乐」→ 选文件（可多选），或者直接把音频文件拖进播放器。

- 支持的格式：mp3 / m4a / aac / wav / ogg / flac。
- 上传后会立刻开始播放，并出现在歌单顶部，带「本地」标记，点圆形 × 可以删除（设置面板「我的音乐」里也能删）。
- 文件保存在浏览器的 **IndexedDB** 里（库名 `aurora-music`），刷新页面、关掉浏览器再打开都还在，不需要联网。
- **登录后上传会同步到云端**：文件上传到 Storage 的 `music/` 目录，Firestore 的 `music` 集合记一条记录，歌单标记变成「☁ 云端」。换设备打开页面，会自动把云端歌曲下载回本机（本地缓存，离线也能播）；删除歌曲时云端记录和文件会一起删掉。
- 云端同步失败（网络不通等）不影响使用，歌曲只保存在本机，下次再传一次即可。
- 进入页面会**自动尝试播放**；被浏览器拦截时，你第一次点击屏幕（星尘聚成树那一下）音乐会自动跟上。
- 浏览器隐私模式 / 清理站点数据会清空。

**网易云的歌怎么办**

网易云下载的 `.ncm`（以及缓存目录里的 `.uc!`）是加密格式，浏览器放不了，上传时页面会直接提示你。两步转成 mp3：

1. 找一个 NCM 转换工具（搜索「ncm 转 mp3」，挑开源/口碑好的即可；macOS 也可以用 Homebrew 里的开源工具）。
2. 转出来的 mp3 再拖进播放器即可。

**方式二：把 mp3 放进站点（所有人打开都能听）**

1. 把文件放进 `assets/music/`（文件夹现在只有 `.gitkeep`）。
2. 打开 `js/settings.js`，改 `tracks` 数组里的 `src` 和 `title`：

```js
tracks: [
  { title: "Winter Light", src: "assets/music/winter-light.mp3" },
  { title: "Snowfall", src: "assets/music/snowfall.mp3" },
  { title: "Christmas Waltz", src: "assets/music/christmas-waltz.mp3" },
],
```

`assets/music/` 里没有对应文件时，启动会自动 HEAD 探测一次，把 404 的曲目从歌单里剔掉，所以不放歌也不会一直报错。

浏览器策略要求用户先操作一下页面才能出声：页面会自动尝试播放，被拦的话第一次点击屏幕（聚树那一下）就开始播。

## 6. 视觉与性能说明

- 树上粒子数量按设备自适应：桌面 4000 螺旋 + 9000 针叶，手机 1500 + 4200；彩灯 180 颗。
- 相框浮在锥面外 0.85~1.0 个单位，背对镜头的会自动淡出，避免看到"薄片"。
- 手机端（≤720px）专门适配过：隐藏品牌字、压缩倒计时、dock 只留图标；相框放大到 0.8 倍并带**隐形点击热区**（比相框大 75%），手指一点就能点开，不用瞄得很准；手指落在相框附近时树会自动停转一下方便点按；拍立得弹窗、删除按钮、设置面板的「我的音乐」都会自动收紧到屏幕内，无横向滚动；烟花在手机上粒子更少、间隔更长，不和 3D 树抢性能。
- 想换风格就改 `css/style.css` 顶部的 CSS 变量：`--gold`（金）、`--aurora`（极光绿）、`--violet`（紫）。

---

## 7. 已知边界

- 3D 相框点击用的是射线拾取，若你的照片特别多（>40 条），建议在设置里加大相框间距或分批展示。
- `settings/main` 的云端同步是"尽力而为"：Firestore 规则不允许时静默失败，本地缓存照常工作。
- 礼物盒的「信封标题」和「信的内容」保存在 Firestore `settings/main`（`giftLetterTitle` / `letter` 字段），改完后她刷新页面或重新点开礼物盒就会看到新内容。
- 上传的歌会同步到 Storage `music/` + Firestore `music` 集合，换设备自动下载回来；离线时也能播本地缓存。

---

Made with care. Merry Christmas. ✦
