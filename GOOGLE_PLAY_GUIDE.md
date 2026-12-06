# 汪汪數獨（Woofdoku）Google Play 上架完整指南

本專案已完整封裝為 **React + Vite + Capacitor Android 原生專案**（套件名稱 `com.woofdoku.app`，`targetSdkVersion = 35` 符合 Google Play 最新規範）。

---

## 一、 先在電腦本機試玩與開發

```bash
npm install
npm run dev
```
打開瀏覽器前往 `http://localhost:5173` 即可即時預覽完整遊戲體驗（建議在瀏覽器開發者工具切換成手機版面檢視）。

---

## 二、 產出 Google Play 所需的 `.aab`（Android App Bundle）

您有 **兩種方式** 產出正式簽署的 `.aab` 檔案：

### 方式 A：免裝 Android Studio — 使用 GitHub Actions 雲端自動打包（最簡單）
專案已內建 `.github/workflows/android-release.yml`：
1. 將本專案推送到您的 GitHub 私人儲存庫（Private Repo）。
2. 先建立一次發布簽署金鑰（`release.keystore`），可透過任一台有 JDK 的環境執行：
   ```bash
   keytool -genkey -v -keystore release.keystore -alias woofdoku -keyalg RSA -keysize 2048 -validity 10000
   ```
3. 將 `release.keystore` 轉成 Base64 字串，並在 GitHub Repo 的 **Settings → Secrets and variables → Actions** 新增 4 個 Secret：
   - `ANDROID_KEYSTORE_BASE64`
   - `ANDROID_KEYSTORE_PASSWORD`
   - `ANDROID_KEY_ALIAS`（例如 `woofdoku`）
   - `ANDROID_KEY_PASSWORD`
4. 到 GitHub 的 **Actions → Build Android Release (AAB & APK) → Run workflow**，約 3 分鐘後即可直接下載簽署好的 `app-release.aab` 與 `app-release.apk`！

### 方式 B：在本機使用 Android Studio 打包
1. 安裝 [Android Studio](https://developer.android.com/studio)（會自動安裝 JDK 21 與 Android SDK 35）。
2. 執行同步指令並開啟專案：
   ```bash
   npm run cap:sync
   npm run cap:open
   ```
3. 在 Android Studio 上方選單點選 **Build → Generate Signed App Bundle / APK → Android App Bundle**，建立或選擇 `.jks / .keystore` 金鑰（**務必妥善備份金鑰與密碼，遺失將無法更新 App！**），選擇 `release` 建置即可取得 `android/app/release/app-release.aab`。

> 若想改用命令列打包：將 `android/keystore.properties.example` 複製為 `android/keystore.properties` 並填入資訊後，在 `android/` 目錄執行 `./gradlew bundleRelease`。

---

## 三、 Google Play Console 上架檢核清單

1. **開發者帳號**：註冊 [Google Play Console](https://play.google.com/console)（一次性費用 USD $25）。
2. **建立應用程式**：
   - 名稱：`汪汪數獨 Woofdoku - 狗狗邏輯益智`
   - 類別：遊戲 → 益智（Puzzle）
   - 免費 / 付費：免費
3. **商店資訊文案與圖檔**（皆已為您準備就緒）：
   - 繁中 / 英文商店介紹：見 `docs/google-play/store-listing.md`
   - 高解析度圖示（512×512 PNG）：`docs/google-play/play-store-icon-512.png`
   - 置頂宣傳圖片（1024×500 PNG）：`docs/google-play/feature-graphic-1024x500.png`
   - 手機螢幕截圖：使用瀏覽器手機模式（如 1080×1920）截取首頁、遊戲盤面、每日挑戰與狗狗小屋共 4 張即可！
4. **隱私權政策網址（必填）**：
   - 專案已提供 `docs/google-play/privacy-policy.html`（請先將其中的聯絡信箱改為您的實際信箱）。
   - 可直接啟用 GitHub Pages 免費託管，將產生的 `https://<您的帳號>.github.io/<repo>/privacy-policy.html` 貼到 Play Console。
5. **資料安全性表單（Data Safety）**：
   - 「您的應用程式是否會收集或分享任何必要使用者資料類型？」→ 選 **否（No）**（因本 App 為純離線本機儲存，不收集個人資料）。
6. **內容分級（Content Rating）**：
   - 填寫 IARC 問卷（無暴力、無賭博、無社交互動），會自動取得普遍級（3+ / Everyone）。
7. **封閉測試（個人開發者帳號必填）**：
   - 2023 年底後新註冊的個人 Google Play 帳號，上架正式版前需先邀請至少 **12 位測試人員連續參與 14 天封閉測試**，通過後即可提交正式版審核。

---

## 四、 若未來想加入 AdMob 廣告或內購

可安裝官方 Capacitor 外掛：
- 廣告：`@capacitor-community/admob`（例如看獎勵廣告免費復活愛心或領取骨頭餅乾）
- 內購：`@revenuecat/purchases-capacitor`（例如付費去廣告或解鎖限定狗狗禮包）
- 記得在加入後更新 `privacy-policy.html` 與 Play Console 的「資料安全性」及「廣告聲明」。
