export type Language = 'zh-TW' | 'en';

export const translations: Record<Language, Record<string, string>> = {
  'zh-TW': {
    appName: '汪汪數獨',
    appSubtitle: 'Woofdoku',
    tagline: '幫每隻狗狗找到專屬的舒適領地',

    // Navigation tabs
    'nav.home': '首頁',
    'nav.levels': '關卡',
    'nav.daily': '每日',
    'nav.kennel': '狗屋',

    // Home
    'home.continueLevel': '繼續第 {level} 關',
    'home.startJourney': '開始第 1 關',
    'home.dailyChallenge': '每日汪汪挑戰',
    'home.dailyDone': '今日已完成！',
    'home.dailyPlay': '立即挑戰',
    'home.quickPlay': '自由無限模式',
    'home.quickPlayDesc': '自選盤面大小，無限隨機唯一解題目',
    'home.streak': '連續天數',
    'home.cleared': '已通關數',
    'home.bones': '骨頭餅乾',
    'home.howToPlay': '玩法教學',

    // Difficulty tiers
    'tier.puppy': '幼犬入門',
    'tier.shiba': '柴柴散步',
    'tier.corgi': '柯基奔跑',
    'tier.husky': '哈士奇探險',
    'tier.master': '牧羊犬大師',

    // Game HUD & Controls
    'game.level': '第 {level} 關',
    'game.dailyTitle': '每日挑戰',
    'game.freePlay': '自由模式 {size}×{size}',
    'game.dogsRemaining': '剩餘狗狗',
    'game.undo': '復原',
    'game.hint': '提示',
    'game.reset': '重來',
    'game.autoX': '自動標記',
    'game.tapModeCycle': '點擊循環',
    'game.tapModeX': '標記排除',
    'game.tapModeDog': '放置狗狗',
    'game.relaxedBadge': '輕鬆模式',
    'game.dragTip': '提示：按住滑動可連續標記排除格',

    // Conflicts
    'conflict.row': '同一橫列只能有 1 隻狗狗喔！',
    'conflict.col': '同一直行只能有 1 隻狗狗喔！',
    'conflict.region': '每個顏色區域只能有 1 隻狗狗喔！',
    'conflict.touch': '狗狗需要個人空間，不能相鄰或斜角碰面喔！',
    'conflict.wrong': '這格不是狗狗的位置！扣 1 顆愛心',

    // Smart Hints
    'hint.removeWrong': '這隻狗狗放錯位置囉，先把它移開吧！',
    'hint.regionSingle': '這個顏色區域只剩下最後 1 個安全空格，快放上狗狗吧！',
    'hint.rowSingle': '第 {row} 橫列只剩下 1 個合法空位可以放狗狗！',
    'hint.colSingle': '第 {col} 直行只剩下 1 個合法空位可以放狗狗！',
    'hint.regionLineRow': '發亮區域的所有空位都在第 {row} 列，所以同列其他格可以打叉排除！',
    'hint.regionLineCol': '發亮區域的所有空位都在第 {col} 行，所以同行其他格可以打叉排除！',
    'hint.deduction': '經過純邏輯推演，這隻狗狗一定住在這個位置！',

    // Win / Game Over modals
    'win.title': '太棒了！汪汪！',
    'win.subtitle': '每隻狗狗都找到舒適的專屬領地了',
    'win.time': '通關時間',
    'win.reward': '獲得獎勵',
    'win.mistakes': '失誤次數',
    'win.nextLevel': '下一關',
    'win.newPuzzle': '再來一局',
    'win.backHome': '返回首頁',
    'win.allCleared': '恭喜制霸全部關卡！',

    'lose.title': '愛心用完囉',
    'lose.subtitle': '別氣餒，慢慢邏輯推演一定能解開！',
    'lose.revive': '恢復愛心繼續（-10 🦴）',
    'lose.retry': '重新挑戰本關',
    'lose.notEnoughBones': '骨頭餅乾不足',

    // Daily calendar
    'daily.title': '每日汪汪挑戰',
    'daily.subtitle': '每天一題專屬邏輯謎題，維持連勝紀錄',
    'daily.streakLabel': '目前連勝',
    'daily.days': '天',
    'daily.totalDone': '累計完成',
    'daily.today': '今日挑戰',
    'daily.playSelected': '挑戰 {date}',
    'daily.completedTag': '已完成',
    'daily.rewardNote': '完成每日挑戰可獲得 40 🦴 骨頭獎勵',

    // Kennel (Shop & Collection)
    'kennel.title': '狗狗小屋',
    'kennel.subtitle': '用骨頭餅乾解鎖可愛狗狗與療癒主題',
    'kennel.dogsTab': '狗狗夥伴',
    'kennel.themesTab': '盤面主題',
    'kennel.equipped': '使用中',
    'kennel.equip': '換上牠',
    'kennel.applyTheme': '套用主題',
    'kennel.unlock': '解鎖',
    'kennel.locked': '未解鎖',
    'kennel.needMoreBones': '還差 {amount} 🦴',

    // Settings & Tutorial
    'settings.title': '遊戲設定',
    'settings.sound': '可愛音效',
    'settings.soundDesc': '放狗狗與標記時的溫柔音效',
    'settings.haptics': '震動回饋',
    'settings.hapticsDesc': '手機觸碰時的細微手感震動',
    'settings.autoX': '自動標記排除格',
    'settings.autoXDesc': '放上狗狗後，自動將行列、同區與周圍 8 格標記排除',
    'settings.markStyle': '排除標記樣式',
    'settings.markX': '經典叉號 ✕',
    'settings.markPaw': '可愛腳印 🐾',
    'settings.relaxedMode': '輕鬆無愛心模式',
    'settings.relaxedModeDesc': '關閉 3 顆愛心限制，改為僅提示規則衝突',
    'settings.language': '介面語言',
    'settings.showTutorial': '重看玩法教學',
    'settings.close': '完成',

    // Tutorial steps
    'tutorial.title': '怎麼玩汪汪數獨？',
    'tutorial.step1Title': '1. 每列、每行、每色區各 1 隻狗',
    'tutorial.step1Desc': '每一條橫列、每一條直行，以及每一個彩色區塊，都必須剛剛好放下 1 隻狗狗。',
    'tutorial.step2Title': '2. 狗狗絕對不能碰面',
    'tutorial.step2Desc': '任何兩隻狗狗都不能上下左右相鄰，連「斜對角」也絕對不能碰到喔！',
    'tutorial.step3Title': '3. 單擊排除、雙擊放狗',
    'tutorial.step3Desc': '點 1 下標記排除（✕ 或腳印），點 2 下放上狗狗！按住滑動還能一次排除多格。',
    'tutorial.start': '懂了，開始解謎！',
    'tutorial.next': '下一步',
    'tutorial.prev': '上一步',

    // Levels screen
    'levels.title': '冒險關卡',
    'levels.progress': '已完成 {done} / {total} 關',
  },

  en: {
    appName: 'Woofdoku',
    appSubtitle: 'Cozy Dog Logic Puzzle',
    tagline: 'Find every pup their own cozy spot',

    'nav.home': 'Home',
    'nav.levels': 'Levels',
    'nav.daily': 'Daily',
    'nav.kennel': 'Kennel',

    'home.continueLevel': 'Continue Level {level}',
    'home.startJourney': 'Start Level 1',
    'home.dailyChallenge': 'Daily Woof Challenge',
    'home.dailyDone': 'Completed Today!',
    'home.dailyPlay': 'Play Today',
    'home.quickPlay': 'Endless Free Play',
    'home.quickPlayDesc': 'Choose any grid size for infinite unique-solution boards',
    'home.streak': 'Day Streak',
    'home.cleared': 'Cleared',
    'home.bones': 'Bone Treats',
    'home.howToPlay': 'How to Play',

    'tier.puppy': 'Puppy Intro',
    'tier.shiba': 'Shiba Stroll',
    'tier.corgi': 'Corgi Dash',
    'tier.husky': 'Husky Trail',
    'tier.master': 'Shepherd Master',

    'game.level': 'Level {level}',
    'game.dailyTitle': 'Daily Challenge',
    'game.freePlay': 'Free Play {size}×{size}',
    'game.dogsRemaining': 'Pups Left',
    'game.undo': 'Undo',
    'game.hint': 'Hint',
    'game.reset': 'Reset',
    'game.autoX': 'Auto-X',
    'game.tapModeCycle': 'Cycle Tap',
    'game.tapModeX': 'Mark X',
    'game.tapModeDog': 'Place Pup',
    'game.relaxedBadge': 'Relaxed',
    'game.dragTip': 'Tip: Drag across empty tiles to batch-mark exclusions',

    'conflict.row': 'Only 1 dog allowed per row!',
    'conflict.col': 'Only 1 dog allowed per column!',
    'conflict.region': 'Only 1 dog allowed per colored region!',
    'conflict.touch': 'Dogs need personal space — no touching, not even diagonally!',
    'conflict.wrong': 'Not a dog spot! -1 heart',

    'hint.removeWrong': 'This pup is in the wrong spot — remove it first!',
    'hint.regionSingle': 'Only 1 valid tile remains in this colored region!',
    'hint.rowSingle': 'Row {row} only has 1 valid tile left for a dog!',
    'hint.colSingle': 'Column {col} only has 1 valid tile left for a dog!',
    'hint.regionLineRow': 'All candidates for the highlighted region lie in Row {row}, so other tiles in that row can be ruled out!',
    'hint.regionLineCol': 'All candidates for the highlighted region lie in Column {col}, so other tiles in that column can be ruled out!',
    'hint.deduction': 'Pure logical deduction guarantees a dog lives right here!',

    'win.title': 'Pawsome! Woof!',
    'win.subtitle': 'Every pup found their cozy territory',
    'win.time': 'Time',
    'win.reward': 'Reward',
    'win.mistakes': 'Mistakes',
    'win.nextLevel': 'Next Level',
    'win.newPuzzle': 'New Puzzle',
    'win.backHome': 'Back Home',
    'win.allCleared': 'All Levels Conquered!',

    'lose.title': 'Out of Hearts',
    'lose.subtitle': 'Take a deep breath — pure logic will crack it!',
    'lose.revive': 'Refill Hearts (-10 🦴)',
    'lose.retry': 'Retry Level',
    'lose.notEnoughBones': 'Not enough bones',

    'daily.title': 'Daily Challenge',
    'daily.subtitle': 'A fresh logic puzzle every day to grow your streak',
    'daily.streakLabel': 'Current Streak',
    'daily.days': 'days',
    'daily.totalDone': 'Total Solved',
    'daily.today': "Today's Puzzle",
    'daily.playSelected': 'Play {date}',
    'daily.completedTag': 'Solved',
    'daily.rewardNote': 'Earn 40 🦴 bonus treats for every daily solve',

    'kennel.title': 'Dog Kennel',
    'kennel.subtitle': 'Spend bone treats to unlock pups & cozy board themes',
    'kennel.dogsTab': 'Dog Breeds',
    'kennel.themesTab': 'Themes',
    'kennel.equipped': 'Active',
    'kennel.equip': 'Select',
    'kennel.applyTheme': 'Apply',
    'kennel.unlock': 'Unlock',
    'kennel.locked': 'Locked',
    'kennel.needMoreBones': 'Need {amount} more 🦴',

    'settings.title': 'Settings',
    'settings.sound': 'Cozy Sound Effects',
    'settings.soundDesc': 'Gentle pops, barks, and chimes',
    'settings.haptics': 'Haptic Feedback',
    'settings.hapticsDesc': 'Subtle tactile vibration on mobile',
    'settings.autoX': 'Auto-Mark Exclusions',
    'settings.autoXDesc': 'Automatically cross out ruled-out tiles after placing a pup',
    'settings.markStyle': 'Exclusion Mark Style',
    'settings.markX': 'Classic X',
    'settings.markPaw': 'Cute Paw 🐾',
    'settings.relaxedMode': 'Relaxed Mode (No Hearts)',
    'settings.relaxedModeDesc': 'Disable 3-heart penalties and highlight rule conflicts only',
    'settings.language': 'Language',
    'settings.showTutorial': 'Replay Tutorial',
    'settings.close': 'Done',

    'tutorial.title': 'How to Play Woofdoku',
    'tutorial.step1Title': '1. One Dog Per Row, Column & Region',
    'tutorial.step1Desc': 'Place exactly 1 dog in every row, every column, and every color-coded region.',
    'tutorial.step2Title': '2. No Touching — Not Even Diagonally',
    'tutorial.step2Desc': 'Pups love personal space! Two dogs can never touch orthogonally or diagonally.',
    'tutorial.step3Title': '3. Tap to Mark, Double-Tap to Place',
    'tutorial.step3Desc': 'Tap once to mark an exclusion (× or paw), tap again to place a dog. Drag across tiles to batch-mark!',
    'tutorial.start': "Got it, Let's Play!",
    'tutorial.next': 'Next',
    'tutorial.prev': 'Back',

    'levels.title': 'Adventure Levels',
    'levels.progress': '{done} / {total} Cleared',
  },
};

export function formatMessage(
  lang: Language,
  key: string,
  params?: Record<string, string | number>
): string {
  const dict = translations[lang] ?? translations['zh-TW'];
  let text = dict[key] ?? translations.en[key] ?? key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return text;
}
