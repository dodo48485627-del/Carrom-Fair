(function () {
  'use strict';

  var SETTINGS_KEY = 'horizonarena_settings';
  var WIN_STREAK_KEY = 'carrom_online_winstreak_v1';
  var TOKENS_KEY = 'carrom_tokens_v1';
  var OFFLINE_REWARDS_KEY = 'cf_offline_rewards_v1';
  var CLAIMED_IDS_KEY = 'cf_claimed_reward_ids_v1';
  var LAST_BOT_REWARD_GEMS = 2;

  function $(id) { return document.getElementById(id); }
  function lang() { try { return (window.I18N && I18N.get()) || 'en'; } catch (_) { return 'en'; } }
  function readJson(k, def) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? def : v; } catch (_) { return def; } }

  function getSettings() {
    var s = readJson(SETTINGS_KEY, {});
    return { sound: s.sound !== false, music: s.music !== false, vibration: s.vibration !== false };
  }
  function saveSettings(next) {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch (_) {}
  }

  function showToast(msg) {
    var t = $('toast');
    if (!t) return;
    t.textContent = String(msg || '');
    t.classList.add('on');
    clearTimeout(t._cfTm);
    t._cfTm = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }

  function copyText(text, okMsg) {
    var val = String(text || '');
    if (!val) return;
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = val;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        ta.setSelectionRange(0, val.length);
        var ok = document.execCommand && document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(ok ? (okMsg || val) : val);
      } catch (_) {
        showToast(val);
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(function () { showToast(okMsg || val); }, fallback);
    } else {
      fallback();
    }
  }

  /* =====================================================================
     TRANSLATIONS (en / bn / hi / ar)
     ===================================================================== */
  var TR = {
    en: {
      lb_title: 'Global Leaderboard',
      lb_signin_msg: 'Sign in with Google to view global rankings and save your progress to the cloud.',
      lb_signin_btn: 'Sign in with Google',
      lb_empty: 'No ranked players yet. Win matches to claim #1!',
      online_disabled: '1v1 online player matches are turned off. Play vs Bot or Pass & Play!',
      lb_wins: 'Wins',
      lb_lvl: 'Lv.',
      lb_you: 'You',
      mc_title: 'Choose Match Mode',
      mc_fee: 'Entry Fee',
      mc_prize: 'Win Prize',
      mc_quick: 'Play Online (Quick Match 1v1)',
      mc_bot: 'Play vs Bot',
      mc_friends: 'Play with Friends (Room Code)',
      mc_offline: 'Offline Pass & Play',
      mc_no_coins: 'Not enough coins for this table!',
      bot_title: 'Bot',
      bot_gm: 'Bot',
      bot_gm_elo: '',
      bot_gm_desc: 'Play a friendly practice match against the bot.',
      bot_play_btn: 'Play vs Bot',
      bot_tag: 'Bot',
      bot_thinking: '',
      bot_cover: '',
      bot_queen: 'Checking angle...',
      bot_rebound: 'Checking angle...',
      shot_multi: 'Multi Shot!',
      shot_combo: 'Combo Shot!',
      shot_nice: 'Nice Shot!',
      shot_cut: 'Sharp Cut!',
      shot_rebound: 'Rebound Shot!',
      fr_title: 'Play with Friends',
      fr_create: 'Create Private Room',
      fr_join: 'Join Room',
      fr_code_ph: '6-CHAR CODE',
      fr_bad_code: 'Enter a valid 6-character room code.',
      wait_search: 'Searching for opponent...',
      wait_room: 'Share this code with your friend',
      wait_copy: 'Copy Code',
      wait_copied: 'Room code copied!',
      wait_cancel: 'Cancel',
      you_lbl: 'You',
      opp_lbl: 'Opponent',
      your_turn: 'Your Turn',
      opp_turn: "Opponent's Turn",
      timeout_turn: 'Time out! Turn over',
      opp_left: 'Opponent left — You win!',
      rematch: 'Rematch',
      rematch_wait: 'Waiting...',
      rematch_req: 'Opponent wants a rematch!',
      net_live: 'LIVE 1v1',
      g_signing: 'Signing in with Google...',
      g_fail: 'Google sign-in was cancelled or failed.',
      g_signed_out: 'Signed out successfully.',
      auth_req_online: 'Sign in with Google first to play online!',
      copy_game_link: 'Copy Game Link',
      copy_invite_link: 'Copy Invite Link',
      link_copied: 'Game link copied!',
      em_nice: 'Nice!',
      em_close: 'Close!',
      em_gg: 'GG!',
      dl_game: 'Download HTML Game',
      dl_btn: 'Download',
      dl_toast: 'Downloading standalone HTML game...',
      pwa_install_lbl: 'Install App',
      pwa_install_btn: 'Install',
      pwa_upd_lbl: 'Game Updates',
      pwa_upd_btn: 'Check',
      pwa_upd_checking: 'Checking for updates...',
      pwa_upd_latest: 'You are on the latest version!',
      pwa_upd_ready: 'Update found! Tap Update Now.',
      rew_synced: 'Offline rewards synced: {parts}',
      rew_saved_offline: 'Saved offline — will sync when online!',
      off_play_title: 'Offline Play',
      off_play_sub: 'Play against Bot or Pass & Play with no internet required.'
    },
    bn: {
      lb_title: 'গ্লোবাল লিডারবোর্ড',
      lb_signin_msg: 'লিডারবোর্ড দেখতে ও আপনার গেম প্রগ্রেস ক্লাউডে সেভ করতে Google দিয়ে সাইন-ইন করুন।',
      lb_signin_btn: 'Google দিয়ে সাইন-ইন করুন',
      lb_empty: 'এখনো কোনো র‍্যাংকড খেলোয়াড় নেই। ম্যাচ জিতে ১ম স্থান নিন!',
      online_disabled: '১v১ অনলাইন প্লেয়ার ম্যাচ বন্ধ করা হয়েছে। বট বা পাস ও প্লে খেলুন!',
      lb_wins: 'জয়',
      lb_lvl: 'লেভেল',
      lb_you: 'আপনি',
      mc_title: 'ম্যাচ মোড বাছাই করুন',
      mc_fee: 'এন্ট্রি ফি',
      mc_prize: 'জয়ের পুরস্কার',
      mc_quick: 'অনলাইন খেলুন (১ বনাম ১)',
      mc_bot: 'বটের সাথে খেলুন',
      mc_friends: 'বন্ধুর সাথে খেলুন (রুম কোড)',
      mc_offline: 'অফলাইন পাস ও প্লে',
      mc_no_coins: 'এই টেবিলের জন্য পর্যাপ্ত কয়েন নেই!',
      bot_title: 'বট',
      bot_gm: 'বট',
      bot_gm_elo: '',
      bot_gm_desc: 'বটের সাথে একটি প্র্যাকটিস ম্যাচ খেলুন।',
      bot_play_btn: 'বটের সাথে খেলুন',
      bot_tag: 'বট',
      bot_thinking: '',
      bot_cover: '',
      bot_queen: 'এঙ্গেল মেলাচ্ছে...',
      bot_rebound: 'এঙ্গেল মেলাচ্ছে...',
      shot_multi: 'মাল্টি শট!',
      shot_combo: 'কম্বো শট!',
      shot_nice: 'দারুণ শট!',
      shot_cut: 'চমৎকার কাট!',
      shot_rebound: 'রিবাউন্ড শট!',
      fr_title: 'বন্ধুর সাথে খেলুন',
      fr_create: 'প্রাইভেট রুম তৈরি করুন',
      fr_join: 'রুমে যোগ দিন',
      fr_code_ph: '৬ অক্ষরের কোড',
      fr_bad_code: 'সঠিক ৬ অক্ষরের রুম কোড লিখুন।',
      wait_search: 'প্রতিপক্ষ খোঁজা হচ্ছে...',
      wait_room: 'বন্ধুকে এই রুম কোডটি শেয়ার করুন',
      wait_copy: 'কোড কপি করুন',
      wait_copied: 'রুম কোড কপি হয়েছে!',
      wait_cancel: 'বাতিল',
      you_lbl: 'আপনি',
      opp_lbl: 'প্রতিপক্ষ',
      your_turn: 'আপনার পালা',
      opp_turn: 'প্রতিপক্ষের পালা',
      timeout_turn: 'সময় শেষ! পালা বদল',
      opp_left: 'প্রতিপক্ষ চলে গেছে — আপনি জিতেছেন!',
      rematch: 'রি-ম্যাচ',
      rematch_wait: 'অপেক্ষা হচ্ছে...',
      rematch_req: 'প্রতিপক্ষ রি-ম্যাচ খেলতে চায়!',
      net_live: 'লাইভ ১v১',
      g_signing: 'Google-এ সাইন-ইন হচ্ছে...',
      g_fail: 'Google সাইন-ইন বাতিল বা ব্যর্থ হয়েছে।',
      g_signed_out: 'সফলভাবে লগআউট হয়েছে।',
      auth_req_online: 'অনলাইনে খেলতে প্রথমে Google দিয়ে সাইন-ইন করুন!',
      copy_game_link: 'গেম লিংক কপি করুন',
      copy_invite_link: 'ইনভাইট লিংক কপি করুন',
      link_copied: 'গেমের লিংক কপি হয়েছে!',
      em_nice: 'দারুণ!',
      em_close: 'একটুর জন্য!',
      em_gg: 'ভালো খেলেছ!',
      dl_game: 'HTML গেম ডাউনলোড',
      dl_btn: 'ডাউনলোড',
      dl_toast: 'সম্পূর্ণ HTML গেম ডাউনলোড হচ্ছে...',
      pwa_install_lbl: 'অ্যাপ ইনস্টল করুন',
      pwa_install_btn: 'ইনস্টল',
      pwa_upd_lbl: 'গেম আপডেট',
      pwa_upd_btn: 'চেক করুন',
      pwa_upd_checking: 'আপডেট চেক করা হচ্ছে...',
      pwa_upd_latest: 'আপনার গেমটি সর্বশেষ ভার্সনে আছে!',
      pwa_upd_ready: 'নতুন আপডেট পাওয়া গেছে!',
      rew_synced: 'অফলাইন পুরস্কার অ্যাকাউন্টে যোগ হয়েছে: {parts}',
      rew_saved_offline: 'অফলাইনে সেভ হয়েছে — নেট এলেই অ্যাকাউন্টে যোগ হবে!',
      off_play_title: 'অফলাইন খেলা',
      off_play_sub: 'ইন্টারনেট ছাড়াই বট বা পাস ও প্লে ম্যাচ খেলুন।'
    },
    hi: {
      lb_title: 'ग्लोबल लीडरबोर्ड',
      lb_signin_msg: 'लीडरबोर्ड देखने और प्रोग्रेस क्लाउड में सेव करने के लिए Google से साइन-इन करें।',
      lb_signin_btn: 'Google से साइन-इन करें',
      lb_empty: 'अभी कोई रैंकिंग नहीं है। मैच जीतकर पहला स्थान पाएं!',
      online_disabled: '1v1 ऑनलाइन प्लेयर मैच बंद कर दिए गए हैं। बॉट या पास एंड प्ले खेलें!',
      lb_wins: 'जीत',
      lb_lvl: 'लेवल',
      lb_you: 'आप',
      mc_title: 'मैच मोड चुनें',
      mc_fee: 'एंट्री फीस',
      mc_prize: 'जीत का इनाम',
      mc_quick: 'ऑनलाइन खेलें (1v1 मैच)',
      mc_bot: 'बॉट के साथ खेलें',
      mc_friends: 'दोस्तों के साथ खेलें (रूम कोड)',
      mc_offline: 'ऑफ़लाइन पास एंड प्ले',
      mc_no_coins: 'इस टेबल के लिए पर्याप्त कॉइन नहीं हैं!',
      bot_title: 'बॉट',
      bot_gm: 'बॉट',
      bot_gm_elo: '',
      bot_gm_desc: 'बॉट के साथ एक दोस्ताना मैच खेलें।',
      bot_play_btn: 'बॉट के साथ खेलें',
      bot_tag: 'बॉट',
      bot_thinking: '',
      bot_cover: '',
      bot_queen: 'एंगल सेट कर रहा है...',
      bot_rebound: 'एंगल सेट कर रहा है...',
      shot_multi: 'मल्टी शॉट!',
      shot_combo: 'कॉम्बो शॉट!',
      shot_nice: 'शानदार शॉट!',
      shot_cut: 'कट शॉट!',
      shot_rebound: 'रिबाउंड शॉट!',
      fr_title: 'दोस्तों के साथ खेलें',
      fr_create: 'प्राइवेट रूम बनाएँ',
      fr_join: 'रूम में जुड़ें',
      fr_code_ph: '6-अक्षर कोड',
      fr_bad_code: 'सही 6-अक्षर का रूम कोड डालें।',
      wait_search: 'प्रतिद्वंदी खोजा जा रहा है...',
      wait_room: 'यह रूम कोड अपने दोस्त को भेजें',
      wait_copy: 'कोड कॉपी करें',
      wait_copied: 'रूम कोड कॉपी हो गया!',
      wait_cancel: 'रद्द करें',
      you_lbl: 'आप',
      opp_lbl: 'विपक्षी',
      your_turn: 'आपकी बारी',
      opp_turn: 'विपक्षी की बारी',
      timeout_turn: 'समय समाप्त! बारी बदली',
      opp_left: 'विपक्षी बाहर गया — आप जीत गए!',
      rematch: 'रीमैच',
      rematch_wait: 'प्रतीक्षा...',
      rematch_req: 'विपक्षी रीमैच चाहता है!',
      net_live: 'लाइव 1v1',
      g_signing: 'Google से साइन-इन हो रहा है...',
      g_fail: 'Google साइन-इन रद्द या विफल हुआ।',
      g_signed_out: 'लॉग आउट हो गया।',
      auth_req_online: 'ऑनलाइन खेलने के लिए पहले Google से साइन-इन करें!',
      copy_game_link: 'गेम लिंक कॉपी करें',
      copy_invite_link: 'इनवाइट लिंक कॉपी करें',
      link_copied: 'गेम लिंक कॉपी हो गया!',
      em_nice: 'बढ़िया!',
      em_close: 'करीब था!',
      em_gg: 'अच्छा खेले!',
      dl_game: 'HTML गेम डाउनलोड करें',
      dl_btn: 'डाउनलोड',
      dl_toast: 'HTML गेम डाउनलोड हो रहा है...',
      pwa_install_lbl: 'ऐप इंस्टॉल करें',
      pwa_install_btn: 'इंस्टॉल',
      pwa_upd_lbl: 'गेम अपडेट',
      pwa_upd_btn: 'चेक करें',
      pwa_upd_checking: 'अपडेट चेक हो रहा है...',
      pwa_upd_latest: 'आपका गेम लेटेस्ट वर्जन पर है!',
      pwa_upd_ready: 'नया अपडेट उपलब्ध है!',
      rew_synced: 'ऑफ़लाइन रिवॉर्ड सिंक हो गए: {parts}',
      rew_saved_offline: 'ऑफ़लाइन सेव हो गया — इंटरनेट आते ही सिंक होगा!',
      off_play_title: 'ऑफ़लाइन खेलें',
      off_play_sub: 'बिना इंटरनेट के बॉट या पास एंड प्ले खेलें।'
    },
    ar: {
      lb_title: 'لوحة المتصدرين',
      lb_signin_msg: 'سجّل الدخول بحساب Google لعرض التصنيف العالمي وحفظ تقدمك.',
      lb_signin_btn: 'تسجيل الدخول عبر Google',
      lb_empty: 'لا يوجد متصدرون بعد. اربح المباريات لتتصدر القائمة!',
      online_disabled: 'تم إيقاف المباريات المباشرة 1 ضد 1. العب ضد البوت أو محلياً!',
      lb_wins: 'فوز',
      lb_lvl: 'مستوى',
      lb_you: 'أنت',
      mc_title: 'اختر وضع اللعب',
      mc_fee: 'رسوم الدخول',
      mc_prize: 'جائزة الفوز',
      mc_quick: 'العب أونلاين (1 ضد 1)',
      mc_bot: 'العب ضد البوت',
      mc_friends: 'العب مع الأصدقاء (رمز الغرفة)',
      mc_offline: 'لعب محلي (جهاز واحد)',
      mc_no_coins: 'لا توجد عملات كافية لهذه الطاولة!',
      bot_title: 'البوت',
      bot_gm: 'البوت',
      bot_gm_elo: '',
      bot_gm_desc: 'العب مباراة تدريبية مع البوت.',
      bot_play_btn: 'العب مع البوت',
      bot_tag: 'البوت',
      bot_thinking: '',
      bot_cover: '',
      bot_queen: 'يضبط الزاوية...',
      bot_rebound: 'يضبط الزاوية...',
      shot_multi: 'ضربة متعددة!',
      shot_combo: 'ضربة كومبو!',
      shot_nice: 'ضربة رائعة!',
      shot_cut: 'ضربة زاوية!',
      shot_rebound: 'ضربة ارتدادية!',
      fr_title: 'العب مع الأصدقاء',
      fr_create: 'إنشاء غرفة خاصة',
      fr_join: 'انضم لغرفة',
      fr_code_ph: 'رمز من 6 أحرف',
      fr_bad_code: 'أدخل رمز غرفة صحيح من 6 أحرف.',
      wait_search: 'جاري البحث عن خصم...',
      wait_room: 'شارك هذا الرمز مع صديقك',
      wait_copy: 'نسخ الرمز',
      wait_copied: 'تم نسخ الرمز!',
      wait_cancel: 'إلغاء',
      you_lbl: 'أنت',
      opp_lbl: 'الخصم',
      your_turn: 'دورك',
      opp_turn: 'دور الخصم',
      timeout_turn: 'انتهى الوقت! تبديل الدور',
      opp_left: 'غادر الخصم — أنت الفائز!',
      rematch: 'إعادة المباراة',
      rematch_wait: 'جاري الانتظار...',
      rematch_req: 'الخصم يطلب إعادة المباراة!',
      net_live: 'مباشر 1v1',
      g_signing: 'جاري تسجيل الدخول عبر Google...',
      g_fail: 'تم إلغاء أو فشل تسجيل الدخول.',
      g_signed_out: 'تم تسجيل الخروج.',
      auth_req_online: 'سجّل الدخول بحساب Google أولاً للعب أونلاين!',
      copy_game_link: 'نسخ رابط اللعبة',
      copy_invite_link: 'نسخ رابط الدعوة',
      link_copied: 'تم نسخ رابط اللعبة!',
      em_nice: 'رائع!',
      em_close: 'قريب!',
      em_gg: 'لعب جميل!',
      dl_game: 'تحميل اللعبة كملف HTML',
      dl_btn: 'تحميل',
      dl_toast: 'جاري تحميل ملف اللعبة HTML...',
      pwa_install_lbl: 'تثبيت التطبيق',
      pwa_install_btn: 'تثبيت',
      pwa_upd_lbl: 'تحديثات اللعبة',
      pwa_upd_btn: 'فحص',
      pwa_upd_checking: 'جاري فحص التحديثات...',
      pwa_upd_latest: 'أنت تستخدم أحدث إصدار بالفعل!',
      pwa_upd_ready: 'يتوفر تحديث جديد!',
      rew_synced: 'تمت مزامنة المكافآت المحلية: {parts}',
      rew_saved_offline: 'تم الحفظ محليًا — ستتم المزامنة عند توفر الإنترنت!',
      off_play_title: 'اللعب دون إنترنت',
      off_play_sub: 'العب ضد البوت أو محليًا بدون إنترنت.'
    }
  };
  function tt(k) { var l = lang(); return (TR[l] && TR[l][k]) || TR.en[k] || k; }

  /* =====================================================================
     #3A: CLOUD SAVE, GOOGLE AUTH BRIDGE & LEADERBOARD MODAL
     ===================================================================== */
  var authState = { signedIn: false, user: null };
  window.authState = authState;
  var pendingGoogleLogin = false;
  var applyingCloudState = false;
  var internalRewardGrantDepth = 0;
  var lastCloudSaveSnapshot = null;
  var sessionSalt = Math.random().toString(36).slice(2, 8);
  var rewardSeq = 0;

  function isDeviceOnline() {
    return typeof navigator === 'undefined' || navigator.onLine !== false;
  }

  function postParent(msg) {
    if (window.parent && window.parent !== window) {
      try {
        var origin = (window.location.origin && window.location.origin !== 'null') ? window.location.origin : '*';
        window.parent.postMessage(msg, origin);
      } catch (_) {}
    }
  }

  function getClaimedRewardIdSet() {
    var list = readJson(CLAIMED_IDS_KEY, []);
    var map = {};
    if (Array.isArray(list)) {
      for (var i = 0; i < list.length; i++) {
        if (typeof list[i] === 'string' && list[i]) map[list[i]] = true;
      }
    }
    return map;
  }

  function markRewardsClaimed(ids) {
    if (!Array.isArray(ids) || !ids.length) return;
    var done = {};
    for (var i = 0; i < ids.length; i++) {
      if (typeof ids[i] === 'string' && ids[i]) done[ids[i]] = true;
    }
    var queue = getPendingOfflineRewards().filter(function (r) { return r && !done[r.rewardId]; });
    try { localStorage.setItem(OFFLINE_REWARDS_KEY, JSON.stringify(queue)); } catch (_) {}

    var prev = readJson(CLAIMED_IDS_KEY, []);
    var next = Array.isArray(prev) ? prev.slice() : [];
    for (var j = 0; j < ids.length; j++) {
      var id = ids[j];
      if (typeof id === 'string' && id && next.indexOf(id) < 0) next.push(id);
    }
    if (next.length > 200) next = next.slice(next.length - 200);
    try { localStorage.setItem(CLAIMED_IDS_KEY, JSON.stringify(next)); } catch (_) {}
  }

  function getPendingOfflineRewards() {
    var list = readJson(OFFLINE_REWARDS_KEY, []);
    if (!Array.isArray(list)) return [];
    var claimed = getClaimedRewardIdSet();
    var seen = {};
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || typeof r !== 'object' || typeof r.rewardId !== 'string') continue;
      if (claimed[r.rewardId] || seen[r.rewardId]) continue;
      seen[r.rewardId] = true;
      out.push(r);
    }
    return out;
  }

  function makeRewardId(prefix) {
    rewardSeq += 1;
    var cleanPrefix = String(prefix || 'rw').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12) || 'rw';
    var raw = cleanPrefix + '_' + Date.now().toString(36) + '_' + sessionSalt + '_' + rewardSeq;
    return raw.slice(0, 64);
  }

  function enqueueOfflineReward(rec) {
    if (!rec || typeof rec.rewardId !== 'string') return false;
    var id = rec.rewardId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
    if (id.length < 4) return false;
    var claimed = getClaimedRewardIdSet();
    if (claimed[id]) return false;

    var list = getPendingOfflineRewards();
    for (var i = 0; i < list.length; i++) {
      if (list[i].rewardId === id) return false;
    }

    var item = {
      rewardId: id,
      source: rec.source || 'reward',
      coins: Math.max(0, Math.round(Number(rec.coins) || 0)),
      gems: Math.max(0, Math.round(Number(rec.gems) || 0)),
      xp: Math.max(0, Math.round(Number(rec.xp) || 0)),
      wins: rec.wins ? 1 : 0,
      matchesPlayed: rec.matchesPlayed ? 1 : 0,
      earnedAt: Math.round(Number(rec.earnedAt) || Date.now())
    };
    if (!item.coins && !item.gems && !item.xp && !item.wins && !item.matchesPlayed) return false;

    list.push(item);
    if (list.length > 80) list = list.slice(list.length - 80);
    try { localStorage.setItem(OFFLINE_REWARDS_KEY, JSON.stringify(list)); } catch (_) {}
    return true;
  }

  function sumPendingOfflineDeltas() {
    var list = getPendingOfflineRewards();
    var out = { count: list.length, coins: 0, gems: 0, xp: 0, wins: 0, matchesPlayed: 0 };
    for (var i = 0; i < list.length; i++) {
      out.coins += Math.max(0, Math.round(Number(list[i].coins) || 0));
      out.gems += Math.max(0, Math.round(Number(list[i].gems) || 0));
      out.xp += Math.max(0, Math.round(Number(list[i].xp) || 0));
      out.wins += Math.max(0, Math.round(Number(list[i].wins) || 0));
      out.matchesPlayed += Math.max(0, Math.round(Number(list[i].matchesPlayed) || 0));
    }
    return out;
  }

  function flushPendingOfflineRewards() {
    if (!authState.signedIn || !isDeviceOnline()) return;
    var pending = getPendingOfflineRewards();
    if (!pending.length) return;
    postParent({
      type: 'cf:offline_rewards_flush',
      rewards: pending,
      localState: collectState()
    });
  }

  function collectState() {
    var wallet = (window.GameHome && GameHome.data) || readJson('horizonarena_wallet', {});
    var prof = (window.GameProfile && GameProfile.get && GameProfile.get()) || readJson('carrom_profile_v2', {});
    var settings = getSettings();
    var curAcc = (window.GameAccounts && GameAccounts.current && GameAccounts.current()) || null;
    var boxes = (window.EventBoxes && EventBoxes.state && EventBoxes.state()) || (curAcc && curAcc.boxes) || [];
    var pieces = (window.EventBoxes && EventBoxes.pieces && EventBoxes.pieces()) || (curAcc && curAcc.pieces) || {};
    var tokens = (window.GameTokens && GameTokens.get) ? GameTokens.get() : (Number(localStorage.getItem(TOKENS_KEY)) || 0);
    var ws = (window.GameXP && GameXP.winStreak) ? GameXP.winStreak() : (Number(localStorage.getItem(WIN_STREAK_KEY)) || 0);

    var recentMatches = [];
    if (curAcc && Array.isArray(curAcc.matches)) {
      recentMatches = curAcc.matches.slice(-15).map(function (m) {
        return {
          mode: String(m.mode || 'carrom'),
          won: Boolean(m.won),
          score: Math.round(Number(m.score) || 0),
          t: Math.round(Number(m.t) || Date.now())
        };
      });
    }

    var avIdx = Math.max(0, Math.round(Number(prof.av) || 0));
    var frIdx = Math.max(0, Math.round(Number(prof.fr) || 0));
    var uid = (authState.user && authState.user.uid) || String(prof.id || 'local');
    var name = String(prof.name || (authState.user && authState.user.displayName) || ('Guest_' + (prof.id || 'Player'))).slice(0, 48);

    return {
      uid: uid,
      displayName: name,
      photoURL: window.GameGooglePhoto || (authState.user && authState.user.photoURL) || '',
      avatarId: 'av' + avIdx,
      frameId: 'fr' + frIdx,
      coins: Math.max(0, Math.round(Number(wallet.coins) || 0)),
      gems: Math.max(0, Math.round(Number(wallet.gems) || 0)),
      xp: Math.max(0, Math.round(Number(prof.xp) || 0)),
      level: Math.max(1, Math.min(200, Math.round(Number(wallet.level || prof.lv) || 1))),
      matchesPlayed: Math.max(0, Math.round(Number(prof.p) || 0)),
      wins: Math.max(0, Math.round(Number(prof.w) || 0)),
      winStreak: Math.max(0, Math.round(Number(ws || prof.cs) || 0)),
      bestStreak: Math.max(0, Math.round(Number(prof.bs) || 0)),
      coinsEarned: Math.max(0, Math.round(Number(prof.coins) || 0)),
      tokens: Math.max(0, Math.round(tokens)),
      lang: lang(),
      equippedStriker: String(prof.stx || 'Blaze').slice(0, 64),
      powerIndex: Math.max(0, Math.round(Number(prof.pw) || 0)),
      puckIndex: Math.max(0, Math.round(Number(prof.mn) || 0)),
      trailIndex: (prof.tr === undefined || prof.tr === null) ? 1 : Math.max(0, Math.round(Number(prof.tr) || 0)),
      unlockedStrikers: Array.isArray(prof.unl) ? prof.unl.slice(0, 40) : [],
      strikerLevels: prof.stl && typeof prof.stl === 'object' ? prof.stl : {},
      pieceCounts: pieces && typeof pieces === 'object' ? pieces : {},
      boxes: Array.isArray(boxes) ? boxes.slice(0, 5) : [],
      recentMatches: recentMatches,
      settings: settings,
      botBrain: sanitizeBrain(botBrainState)
    };
  }

  var syncDebounceTimer = 0;
  function syncToCloud(immediate) {
    if (!authState.signedIn || applyingCloudState) return;
    var pending = getPendingOfflineRewards();
    var hasPending = pending.length > 0;
    if (!isDeviceOnline()) {
      // Do NOT send wallet overwrites while offline — atomic rewards queue in cf_offline_rewards_v1
      return;
    }
    if (hasPending) {
      flushPendingOfflineRewards();
      return;
    }
    if (!immediate) {
      clearTimeout(syncDebounceTimer);
      syncDebounceTimer = setTimeout(function () {
        if (!authState.signedIn || applyingCloudState || !isDeviceOnline()) return;
        postParent({
          type: 'cf:sync_state',
          state: collectState(),
          immediate: false,
          hasPendingRewards: false
        });
      }, 120);
      return;
    }
    clearTimeout(syncDebounceTimer);
    postParent({
      type: 'cf:sync_state',
      state: collectState(),
      immediate: true,
      hasPendingRewards: false
    });
  }

  function xpNeedForLv(lv) {
    return 100 + Math.max(0, lv - 1) * 50;
  }

  function getProfileAvatars() {
    if (!window.GameProfile || !GameProfile.avatars) return [];
    return typeof GameProfile.avatars === 'function' ? GameProfile.avatars() : (Array.isArray(GameProfile.avatars) ? GameProfile.avatars : []);
  }

  function applyCloudStateToGame(user, cloudSave) {
    if (!cloudSave) return;
    lastCloudSaveSnapshot = cloudSave;
    applyingCloudState = true;
    try {
      if (cloudSave.botBrain) {
        var mergedCloudBrain = mergeBrains(botBrainState, sanitizeBrain(cloudSave.botBrain));
        if (mergedCloudBrain) {
          botBrainState = mergedCloudBrain;
          saveBrainLocal(botBrainState);
        }
      }

      var deltas = sumPendingOfflineDeltas();
      var baseCoins = Number(cloudSave.coins != null ? cloudSave.coins : 5000);
      var baseGems = Number(cloudSave.gems != null ? cloudSave.gems : 20);
      var baseLv = Number(cloudSave.level || 1);
      var baseXp = Number(cloudSave.xp || 0);
      var dispLv = Math.max(1, Math.min(200, baseLv));
      var dispXp = Math.max(0, baseXp + deltas.xp);
      while (dispLv < 200 && dispXp >= xpNeedForLv(dispLv)) {
        dispXp -= xpNeedForLv(dispLv);
        dispLv += 1;
      }

      var cloudPhoto = (cloudSave.photoURL && /^https:\/\//i.test(cloudSave.photoURL)) ? cloudSave.photoURL : ((user && user.photoURL) || '');
      if (cloudPhoto) {
        window.GameGooglePhoto = cloudPhoto;
        try { localStorage.setItem('cf_google_photo', cloudPhoto); } catch (_) {}
      }

      var avIdx = Number(String(cloudSave.avatarId || 'av0').replace(/\D/g, '')) || 0;
      var frIdx = Number(String(cloudSave.frameId || 'fr0').replace(/\D/g, '')) || 0;
      var avList = getProfileAvatars();
      var avSrc = avList[avIdx] || avList[0] || '';
      var wallet = {
        coins: Math.max(0, baseCoins + deltas.coins),
        gems: Math.max(0, baseGems + deltas.gems),
        level: dispLv,
        avatar: avSrc
      };
      var prof = {
        id: user ? user.uid : cloudSave.uid,
        name: cloudSave.displayName || (user && user.displayName) || 'Player',
        created: Date.now(),
        xp: dispXp,
        lv: dispLv,
        p: Math.max(0, Number(cloudSave.matchesPlayed || 0) + deltas.matchesPlayed),
        w: Math.max(0, Number(cloudSave.wins || 0) + deltas.wins),
        cs: Number(cloudSave.winStreak || 0),
        bs: Number(cloudSave.bestStreak || 0),
        coins: Math.max(0, Number(cloudSave.coinsEarned || 0) + deltas.coins),
        av: avIdx,
        fr: frIdx,
        st: 0,
        mn: Number(cloudSave.puckIndex || 0),
        unl: Array.isArray(cloudSave.unlockedStrikers) ? cloudSave.unlockedStrikers : [],
        stx: cloudSave.equippedStriker || 'Blaze',
        stl: cloudSave.strikerLevels || {},
        pw: Number(cloudSave.powerIndex || 0),
        tr: cloudSave.trailIndex != null ? Number(cloudSave.trailIndex) : 1
      };

      try { localStorage.setItem('horizonarena_wallet', JSON.stringify(wallet)); } catch (_) {}
      try { localStorage.setItem('carrom_profile_v2', JSON.stringify(prof)); } catch (_) {}
      if (cloudSave.settings) saveSettings(cloudSave.settings);
      try { localStorage.setItem(TOKENS_KEY, String(cloudSave.tokens || 0)); } catch (_) {}
      try { localStorage.setItem(WIN_STREAK_KEY, String(cloudSave.winStreak || 0)); } catch (_) {}
      if (cloudSave.lang && window.I18N && I18N.set) {
        try { I18N.set(cloudSave.lang); } catch (_) {}
      }

      var accId = 'g_' + (user ? user.uid : cloudSave.uid);
      try {
        localStorage.setItem('carrom_boxes_v1_' + accId, JSON.stringify(Array.isArray(cloudSave.boxes) ? cloudSave.boxes : []));
        localStorage.setItem('carrom_pieces_v1_' + accId, JSON.stringify(cloudSave.pieceCounts || {}));
      } catch (_) {}

      if (window.GameHome && GameHome.load) GameHome.load(wallet);
      if (window.GameProfile && GameProfile.load) GameProfile.load(prof);
      if (window.EventBoxes && EventBoxes.reload) EventBoxes.reload();

      var accObj = {
        id: accId,
        type: 'google',
        username: cloudSave.displayName || (user && user.displayName) || 'Google Player',
        created: Date.now(),
        lastLogin: Date.now(),
        updated: Date.now(),
        wallet: wallet,
        profile: prof,
        settings: getSettings(),
        lang: cloudSave.lang || lang(),
        boxes: Array.isArray(cloudSave.boxes) ? cloudSave.boxes : [],
        pieces: cloudSave.pieceCounts || {},
        matches: Array.isArray(cloudSave.recentMatches) ? cloudSave.recentMatches : [],
        tutPending: false
      };

      if (window.GameAccounts && typeof GameAccounts.syncExternal === 'function') {
        GameAccounts.syncExternal(accObj);
      }

      if (window.GameAccounts && GameAccounts.enter) {
        var loginVisible = document.body.classList.contains('show-login') || !document.body.classList.contains('show-home');
        if (loginVisible) {
          GameAccounts.enter('google', { acc: accObj, auto: true }).then(function () {
            applyingCloudState = true;
            try {
              document.body.classList.remove('show-login');
              var lgEl = $('login');
              if (lgEl) lgEl.setAttribute('aria-hidden', 'true');
              document.body.classList.add('show-home');
              var hmEl = $('home');
              if (hmEl) hmEl.setAttribute('aria-hidden', 'false');
              if (window.GameHome && GameHome.load) GameHome.load(wallet);
              if (window.GameProfile && GameProfile.load) GameProfile.load(prof);
              if ($('stAccL') && accObj.username) $('stAccL').textContent = accObj.username;
            } finally {
              applyingCloudState = false;
            }
          });
        }
      }
    } finally {
      applyingCloudState = false;
    }

    if (authState.signedIn && isDeviceOnline()) {
      var cb = cloudSave.botBrain ? sanitizeBrain(cloudSave.botBrain) : null;
      var needBrainPush = !cb || (botBrainState.locked && !cb.locked) || botBrainState.shotsObserved > cb.shotsObserved;
      if (needBrainPush && botBrainState.shotsObserved > 0) {
        setTimeout(function () { syncToCloud(false); }, 350);
      }
    }
  }

  function startGoogleSignIn() {
    if (pendingGoogleLogin) return;
    pendingGoogleLogin = true;
    var cn = $('connecting'), cnTxt = $('cnTxt');
    if (cn && cnTxt) {
      cnTxt.textContent = tt('g_signing');
      cn.classList.add('on');
      cn.setAttribute('aria-hidden', 'false');
    }
    postParent({
      type: 'cf:auth_google',
      localState: collectState(),
      pendingRewards: getPendingOfflineRewards()
    });
  }

  function wrapWalletRewardHooks() {
    if (!window.GameHome || GameHome._cfRewardWrapped) return;
    GameHome._cfRewardWrapped = true;
    var origAddCoins = GameHome.addCoins;
    var origAddGems = GameHome.addGems;

    if (typeof origAddCoins === 'function') {
      GameHome.addCoins = function (n) {
        var amt = Number(n) || 0;
        var res = origAddCoins.apply(this, arguments);
        if (amt > 0 && !applyingCloudState && internalRewardGrantDepth === 0 && (!isDeviceOnline() || !authState.signedIn)) {
          enqueueOfflineReward({
            rewardId: makeRewardId('coins'),
            source: 'reward',
            coins: Math.round(amt),
            gems: 0,
            xp: 0,
            wins: 0,
            matchesPlayed: 0,
            earnedAt: Date.now()
          });
        }
        return res;
      };
    }

    if (typeof origAddGems === 'function') {
      GameHome.addGems = function (n) {
        var amt = Number(n) || 0;
        var res = origAddGems.apply(this, arguments);
        if (amt > 0 && !applyingCloudState && internalRewardGrantDepth === 0 && (!isDeviceOnline() || !authState.signedIn)) {
          enqueueOfflineReward({
            rewardId: makeRewardId('gems'),
            source: 'reward',
            coins: 0,
            gems: Math.round(amt),
            xp: 0,
            wins: 0,
            matchesPlayed: 0,
            earnedAt: Date.now()
          });
        }
        return res;
      };
    }
  }

  function wireAuthAndSync() {
    wrapWalletRewardHooks();

    var gBtn = $('googleBtn');
    if (gBtn) {
      gBtn.onclick = startGoogleSignIn;
    }

    var stAcc = $('stAcc');
    if (stAcc) {
      var origClick = stAcc.onclick;
      stAcc.onclick = function () {
        if (authState.signedIn) {
          syncToCloud(true);
          authState.signedIn = false;
          authState.user = null;
          lastCloudSaveSnapshot = null;
          window.GameGooglePhoto = '';
          try { localStorage.removeItem('cf_google_photo'); } catch (_) {}
          postParent({ type: 'cf:auth_logout' });
          showToast(tt('g_signed_out'));
        }
        if (typeof origClick === 'function') origClick.call(stAcc);
      };
    }

    var watchKeys = { horizonarena_wallet: 1, carrom_profile_v2: 1, horizonarena_settings: 1, horizonarena_lang: 1, carrom_tokens_v1: 1, carrom_online_winstreak_v1: 1 };
    var origSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k) {
      origSetItem.apply(this, arguments);
      if (watchKeys[k] || String(k).indexOf('carrom_boxes_v1_') === 0 || String(k).indexOf('carrom_pieces_v1_') === 0) {
        syncToCloud(false);
      }
    };
    document.addEventListener('profilechange', function () {
      syncToCloud(false);
    });
    document.addEventListener('profileuserchange', function () {
      if (window.GameAccounts && GameAccounts.flush) GameAccounts.flush();
      syncToCloud(true);
    });
    document.addEventListener('loadingDone', function () {
      if (authState.signedIn && lastCloudSaveSnapshot) {
        applyCloudStateToGame(authState.user, lastCloudSaveSnapshot);
      }
    });
    window.addEventListener('online', function () {
      setTimeout(flushPendingOfflineRewards, 250);
    });
  }

  /* Leaderboard Modal */
  var lbPop = null;
  function ensureLeaderboardModal() {
    if (lbPop) return lbPop;
    lbPop = document.createElement('div');
    lbPop.id = 'lbPop';
    lbPop.className = 'cf-pop';
    lbPop.setAttribute('aria-hidden', 'true');
    lbPop.innerHTML =
      '<div class="cf-card">' +
        '<button type="button" class="cf-x" id="lbClose" aria-label="Close">&#10005;</button>' +
        '<h3 class="cf-title" id="lbTitle"></h3>' +
        '<div class="cf-body" id="lbBody"></div>' +
      '</div>';
    document.body.appendChild(lbPop);
    lbPop.querySelector('#lbClose').onclick = function () { closeModal(lbPop); };
    lbPop.onclick = function (e) { if (e.target === lbPop) closeModal(lbPop); };
    return lbPop;
  }

  function openModal(el) { el.classList.add('on'); el.setAttribute('aria-hidden', 'false'); }
  function closeModal(el) { el.classList.remove('on'); el.setAttribute('aria-hidden', 'true'); }

  function renderLeaderboard(res) {
    ensureLeaderboardModal();
    lbPop.querySelector('#lbTitle').textContent = tt('lb_title');
    var body = lbPop.querySelector('#lbBody');
    body.innerHTML = '';

    if (res.requiresAuth) {
      var box = document.createElement('div');
      box.className = 'lb-empty';
      var p = document.createElement('p');
      p.textContent = tt('lb_signin_msg');
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cf-btn gd';
      b.textContent = tt('lb_signin_btn');
      b.onclick = function () {
        closeModal(lbPop);
        startGoogleSignIn();
      };
      box.appendChild(p);
      box.appendChild(b);
      body.appendChild(box);
      return;
    }

    var rows = Array.isArray(res.entries) ? res.entries : [];
    if (!rows.length) {
      var empty = document.createElement('div');
      empty.className = 'lb-empty';
      empty.textContent = tt('lb_empty');
      body.appendChild(empty);
      return;
    }

    var list = document.createElement('div');
    list.className = 'lb-list';
    rows.forEach(function (r, idx) {
      var row = document.createElement('div');
      row.className = 'lb-row' + (r.uid === res.myUid ? ' me' : '');

      var rk = document.createElement('div');
      rk.className = 'lb-rank';
      rk.textContent = idx === 0 ? '🥇' : (idx === 1 ? '🥈' : (idx === 2 ? '🥉' : String(idx + 1)));

      var avWrap = document.createElement('div');
      avWrap.className = 'lb-av';
      var avImg = document.createElement('img');
      var avIdx = Number(String(r.avatarId || 'av0').replace(/\D/g, '')) || 0;
      var gameAv = getProfileAvatars()[avIdx] || '';
      avImg.src = gameAv || ((r.photoURL && /^https:\/\//i.test(r.photoURL)) ? r.photoURL : '');
      avImg.alt = '';
      avWrap.appendChild(avImg);

      var info = document.createElement('div');
      info.className = 'lb-info';
      var nm = document.createElement('div');
      nm.className = 'lb-name';
      nm.textContent = r.displayName + (r.uid === res.myUid ? ' (' + tt('lb_you') + ')' : '');
      var st = document.createElement('div');
      st.className = 'lb-stat';
      st.textContent = tt('lb_lvl') + ' ' + r.level + '  •  ' + r.wins + ' ' + tt('lb_wins');
      info.appendChild(nm);
      info.appendChild(st);

      var badge = document.createElement('div');
      badge.className = 'lb-badge';
      badge.textContent = Number(r.wins || 0) + ' 🏆';

      row.appendChild(rk);
      row.appendChild(avWrap);
      row.appendChild(info);
      row.appendChild(badge);
      list.appendChild(row);
    });
    body.appendChild(list);
  }

  function wireLeaderboardButton() {
    document.addEventListener('homeextra:select', function (e) {
      if (e && e.detail && e.detail.id === 'leader') {
        ensureLeaderboardModal();
        lbPop.querySelector('#lbTitle').textContent = tt('lb_title');
        lbPop.querySelector('#lbBody').innerHTML = '<div class="mm-radar"></div>';
        openModal(lbPop);
        postParent({ type: 'cf:leaderboard_fetch' });
      }
    });
    if (window.HomeExtras) {
      var prev = HomeExtras.onSelect;
      HomeExtras.onSelect = function (id) {
        if (id === 'leader') return;
        if (typeof prev === 'function') prev(id);
      };
    }
  }

  /* =====================================================================
     #3B: MATCH MODE SELECTION (BOT & OFFLINE PASS & PLAY)
     ===================================================================== */
  var S = {
    active: false,
    mode: 'carrom',
    tier: 0,
    settledKey: '',
    matchCounter: 0,
    matchId: 0
  };

  var choicePop = null, botPop = null;
  var pendingChoice = { mode: 'carrom', tier: 0, data: null };

  /* =====================================================================
     HUMAN PLAYSTYLE LEARNING BRAIN (Observed once over 25 shots -> Locked)
     - Learns real human power, break power, cut affinity, cushion/bank rate,
       pot consistency, foul tendency, thinking time & aim speed.
     - Persists across all versions via localStorage + IndexedDB + Firestore.
     ===================================================================== */
  var BOT_BRAIN_LS_KEY = 'cf_bot_human_brain_v1';
  var BOT_BRAIN_IDB_KEY = 'botHumanBrain';
  var BOT_BRAIN_TARGET = 25;
  var DEFAULT_BRAIN = {
    v: 1,
    locked: false,
    shotsObserved: 0,
    avgPower: 580,
    powerSpread: 145,
    breakPower: 845,
    cutPref: 460,
    bankRate: 115,
    pocketRate: 640,
    foulRate: 45,
    aggression: 500,
    avgThinkMs: 1450,
    avgAimMs: 1180,
    updatedAtMs: 0
  };

  function clampIntBrain(val, min, max, fallback) {
    var num = Number(val);
    if (!isFinite(num)) return fallback;
    return Math.max(min, Math.min(max, Math.round(num)));
  }

  function sanitizeBrain(raw) {
    var src = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    var shots = clampIntBrain(src.shotsObserved, 0, BOT_BRAIN_TARGET, DEFAULT_BRAIN.shotsObserved);
    return {
      v: clampIntBrain(src.v, 1, 100, DEFAULT_BRAIN.v),
      locked: Boolean(src.locked) || shots >= BOT_BRAIN_TARGET,
      shotsObserved: shots,
      avgPower: clampIntBrain(src.avgPower, 150, 980, DEFAULT_BRAIN.avgPower),
      powerSpread: clampIntBrain(src.powerSpread, 30, 350, DEFAULT_BRAIN.powerSpread),
      breakPower: clampIntBrain(src.breakPower, 500, 980, DEFAULT_BRAIN.breakPower),
      cutPref: clampIntBrain(src.cutPref, 0, 1000, DEFAULT_BRAIN.cutPref),
      bankRate: clampIntBrain(src.bankRate, 0, 1000, DEFAULT_BRAIN.bankRate),
      pocketRate: clampIntBrain(src.pocketRate, 200, 900, DEFAULT_BRAIN.pocketRate),
      foulRate: clampIntBrain(src.foulRate, 0, 300, DEFAULT_BRAIN.foulRate),
      aggression: clampIntBrain(src.aggression, 100, 900, DEFAULT_BRAIN.aggression),
      avgThinkMs: clampIntBrain(src.avgThinkMs, 400, 8000, DEFAULT_BRAIN.avgThinkMs),
      avgAimMs: clampIntBrain(src.avgAimMs, 350, 5000, DEFAULT_BRAIN.avgAimMs),
      updatedAtMs: clampIntBrain(src.updatedAtMs, 0, 9999999999999, 0)
    };
  }

  function mergeBrains(a, b) {
    if (!a) return b ? sanitizeBrain(b) : null;
    if (!b) return sanitizeBrain(a);
    var ba = sanitizeBrain(a), bb = sanitizeBrain(b);
    if (ba.locked && !bb.locked) return ba;
    if (bb.locked && !ba.locked) return bb;
    if (ba.locked && bb.locked) return ba.updatedAtMs >= bb.updatedAtMs ? ba : bb;
    if (ba.shotsObserved !== bb.shotsObserved) {
      return ba.shotsObserved > bb.shotsObserved ? ba : bb;
    }
    return ba.updatedAtMs >= bb.updatedAtMs ? ba : bb;
  }

  var brainIdbPromise = null;
  function openBrainDb() {
    if (brainIdbPromise) return brainIdbPromise;
    brainIdbPromise = new Promise(function (resolve) {
      try {
        if (typeof indexedDB === 'undefined') { resolve(null); return; }
        var req = indexedDB.open('horizonarena_db', 1);
        req.onupgradeneeded = function () {
          var db = req.result;
          if (!db.objectStoreNames.contains('accounts')) db.createObjectStore('accounts', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
        };
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = req.onblocked = function () { resolve(null); };
      } catch (_) {
        resolve(null);
      }
    });
    return brainIdbPromise;
  }

  function saveBrainToIdb(brain) {
    openBrainDb().then(function (db) {
      if (!db) return;
      try {
        var tx = db.transaction('meta', 'readwrite');
        tx.objectStore('meta').put({ key: BOT_BRAIN_IDB_KEY, brain: sanitizeBrain(brain) });
      } catch (_) {}
    });
  }

  function saveBrainLocal(brain) {
    var clean = sanitizeBrain(brain);
    try { localStorage.setItem(BOT_BRAIN_LS_KEY, JSON.stringify(clean)); } catch (_) {}
    saveBrainToIdb(clean);
    return clean;
  }

  var botBrainState = sanitizeBrain(readJson(BOT_BRAIN_LS_KEY, DEFAULT_BRAIN));

  (function hydrateBrainFromIdb() {
    openBrainDb().then(function (db) {
      if (!db) return;
      try {
        var tx = db.transaction('meta', 'readonly');
        var rq = tx.objectStore('meta').get(BOT_BRAIN_IDB_KEY);
        tx.oncomplete = function () {
          var rec = rq && rq.result;
          if (rec && rec.brain) {
            var merged = mergeBrains(botBrainState, rec.brain);
            if (merged) {
              var changed = (merged.shotsObserved !== botBrainState.shotsObserved) || (merged.locked !== botBrainState.locked);
              botBrainState = merged;
              try { localStorage.setItem(BOT_BRAIN_LS_KEY, JSON.stringify(botBrainState)); } catch (_) {}
              if (changed && authState.signedIn && !applyingCloudState) {
                syncToCloud(false);
              }
            }
          } else if (botBrainState.shotsObserved > 0) {
            saveBrainToIdb(botBrainState);
          }
        };
      } catch (_) {}
    });
  })();

  function getEffectiveHumanProfile() {
    var b = sanitizeBrain(botBrainState);
    var w = Math.max(0, Math.min(1, b.shotsObserved / BOT_BRAIN_TARGET));
    function blend(obsVal, priorVal) {
      return priorVal + (obsVal - priorVal) * w;
    }
    return {
      locked: b.locked,
      shotsObserved: b.shotsObserved,
      avgPower: blend(b.avgPower / 1000, 0.58),
      powerSpread: blend(b.powerSpread / 1000, 0.145),
      breakPower: blend(b.breakPower / 1000, 0.845),
      cutPref: blend(b.cutPref / 1000, 0.46),
      bankRate: blend(b.bankRate / 1000, 0.115),
      pocketRate: blend(b.pocketRate / 1000, 0.64),
      foulRate: blend(b.foulRate / 1000, 0.045),
      aggression: blend(b.aggression / 1000, 0.50),
      avgThinkMs: blend(b.avgThinkMs, 1450),
      avgAimMs: blend(b.avgAimMs, 1180)
    };
  }

  function recordHumanShot(shot) {
    if (!shot || botBrainState.locked || botBrainState.shotsObserved >= BOT_BRAIN_TARGET) return false;
    var n = botBrainState.shotsObserved + 1;
    var alpha = Math.max(0.08, 1 / (n + 2));
    var pInt = clampIntBrain((Number(shot.power) || 0.58) * 1000, 150, 980, 580);
    var prevAvgP = botBrainState.avgPower;

    botBrainState.avgPower = clampIntBrain(prevAvgP + (pInt - prevAvgP) * alpha, 150, 980, 580);
    var dev = Math.abs(pInt - prevAvgP);
    botBrainState.powerSpread = clampIntBrain(
      botBrainState.powerSpread + (clampIntBrain(dev * 1.25, 30, 350, 145) - botBrainState.powerSpread) * alpha,
      30, 350, 145
    );
    if (shot.isBreak) {
      botBrainState.breakPower = clampIntBrain(botBrainState.breakPower + (pInt - botBrainState.breakPower) * 0.35, 500, 980, 845);
    }
    botBrainState.cutPref = clampIntBrain(
      botBrainState.cutPref + ((shot.isCut ? 1000 : 0) - botBrainState.cutPref) * alpha,
      0, 1000, 460
    );
    botBrainState.bankRate = clampIntBrain(
      botBrainState.bankRate + ((shot.usedBank ? 1000 : 0) - botBrainState.bankRate) * alpha,
      0, 1000, 115
    );
    botBrainState.pocketRate = clampIntBrain(
      botBrainState.pocketRate + ((shot.pocketed ? 900 : 200) - botBrainState.pocketRate) * alpha,
      200, 900, 640
    );
    botBrainState.foulRate = clampIntBrain(
      botBrainState.foulRate + ((shot.foul ? 300 : 0) - botBrainState.foulRate) * alpha,
      0, 300, 45
    );
    var aggrTarget = clampIntBrain(0.55 * pInt + 0.25 * botBrainState.cutPref + 0.20 * botBrainState.bankRate, 100, 900, 500);
    botBrainState.aggression = clampIntBrain(
      botBrainState.aggression + (aggrTarget - botBrainState.aggression) * alpha,
      100, 900, 500
    );
    if (shot.thinkMs > 0) {
      botBrainState.avgThinkMs = clampIntBrain(
        botBrainState.avgThinkMs + (clampIntBrain(shot.thinkMs, 400, 8000, 1450) - botBrainState.avgThinkMs) * alpha,
        400, 8000, 1450
      );
    }
    if (shot.aimMs > 0) {
      botBrainState.avgAimMs = clampIntBrain(
        botBrainState.avgAimMs + (clampIntBrain(shot.aimMs, 350, 5000, 1180) - botBrainState.avgAimMs) * alpha,
        350, 5000, 1180
      );
    }
    botBrainState.shotsObserved = n;
    var newlyLocked = n >= BOT_BRAIN_TARGET;
    botBrainState.locked = newlyLocked;
    botBrainState.updatedAtMs = Date.now();
    botBrainState = saveBrainLocal(botBrainState);
    if (authState.signedIn) syncToCloud(newlyLocked);
    return true;
  }

  window.CarromBotBrain = {
    get: function () { return sanitizeBrain(botBrainState); },
    effective: getEffectiveHumanProfile
  };

  /* =====================================================================
     #3D: ADAPTIVE HUMAN-STYLE CARROM BOT ENGINE
     - Exact non-mutating shadow physics simulator matching board physics
     - Async time-sliced planning (~8.5ms slices) => zero frame stutter
     - Guided by HumanBrain learned playstyle (shot 0..25 -> permanently locked)
     ===================================================================== */
  var BOT_CFG = {
    gm2000: {
      key: 'gm2000',
      labelKey: 'bot_gm',
      descKey: 'bot_gm_desc',
      icon: '🎯',
      avatarIdx: 8,
      rewardCoins: 300,
      rewardGems: LAST_BOT_REWARD_GEMS,
      rewardXp: 250
    }
  };

  var BOT = {
    active: false,
    level: 'gm2000',
    mode: 'carrom',
    tier: 0,
    runToken: 0,
    busy: false,
    timers: [],
    raf: 0
  };
  var lastBotPlan = null;

  function botCancelPending() {
    BOT.runToken++;
    BOT.busy = false;
    lastBotPlan = null;
    while (BOT.timers.length) clearTimeout(BOT.timers.pop());
    if (BOT.raf) { cancelAnimationFrame(BOT.raf); BOT.raf = 0; }
    if (window.GameAimUI && GameAimUI.demoStop) GameAimUI.demoStop();
  }

  function botStop() {
    botCancelPending();
    BOT.active = false;
    var m = $('offMatch');
    if (m) m.classList.remove('cf-bot');
  }

  function botTimer(fn, ms) {
    var id = setTimeout(function () {
      var idx = BOT.timers.indexOf(id);
      if (idx >= 0) BOT.timers.splice(idx, 1);
      fn();
    }, Math.max(0, ms | 0));
    BOT.timers.push(id);
    return id;
  }

  function botRand(min, max) {
    return min + Math.random() * (max - min);
  }

  function botGauss() {
    var u1 = Math.max(1e-7, Math.random());
    var u2 = Math.random();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  }

  function botPointSegDist(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay;
    var len2 = dx * dx + dy * dy;
    if (len2 < 1e-9) return { d: Math.hypot(px - ax, py - ay), t: 0 };
    var t = ((px - ax) * dx + (py - ay) * dy) / len2;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    return { d: Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), t: t };
  }

  function botIsBaselineClear(sx, sy, sr, coins) {
    for (var i = 0; i < coins.length; i++) {
      var c = coins[i];
      if (!c || !c.alive) continue;
      var minD = sr + (c.r || 0.028125) + 0.0055;
      var dx = sx - c.x, dy = sy - c.y;
      if (dx * dx + dy * dy < minD * minD) return false;
    }
    return true;
  }

  function botPathBlocked(ax, ay, bx, by, moveR, coins, skipSet, allowEndSkip) {
    var hits = 0;
    var closestGap = 1;
    for (var i = 0; i < coins.length; i++) {
      var c = coins[i];
      if (!c || !c.alive) continue;
      if (skipSet && skipSet.indexOf(c) >= 0) continue;
      var res = botPointSegDist(c.x, c.y, ax, ay, bx, by);
      if (res.t <= 0.02) continue;
      if (allowEndSkip && res.t >= 0.96) continue;
      var req = moveR + (c.r || 0.028125) - 0.0022;
      var gap = res.d - req;
      if (gap < closestGap) closestGap = gap;
      if (gap < 0) hits++;
    }
    return { hits: hits, gap: closestGap };
  }

  /* Read-only snapshot of current physics constants (never mutates original physics) */
  function botReadPhys() {
    var GP = window.GamePieces, GS = window.GameStriker;
    var cfg = (GP && GP.config) || {};
    var pockets = (window.GamePocketConfig && GamePocketConfig.centres) ||
      window.GamePocketCentres || [[0.0763, 0.0719], [0.9218, 0.0719], [0.0763, 0.9269], [0.9218, 0.9269]];
    return {
      SR: (GS && GS.tune && GS.tune.has('SR')) ? GS.tune.get('SR') : 0.0395,
      VMIN: (GS && GS.tune && GS.tune.has('VMIN')) ? GS.tune.get('VMIN') : 0.07,
      VMAX: (GS && GS.tune && GS.tune.has('VMAX')) ? GS.tune.get('VMAX') : 4.7,
      CURVE: (GS && GS.tune && GS.tune.has('CURVE')) ? GS.tune.get('CURVE') : 2,
      FRIC: (GS && GS.tune && GS.tune.has('FRIC')) ? GS.tune.get('FRIC') : 2.6,
      DECEL: (GS && GS.tune && GS.tune.has('DECEL')) ? GS.tune.get('DECEL') : 0.65,
      REST: (GS && GS.tune && GS.tune.has('REST')) ? GS.tune.get('REST') : 0.78,
      STOP: (GS && GS.tune && GS.tune.has('STOP')) ? GS.tune.get('STOP') : 0.03,
      H: (GS && GS.tune && GS.tune.has('H')) ? GS.tune.get('H') : (1 / 420),
      coinR: cfg.coinR != null ? cfg.coinR : 0.028125,
      queenR: cfg.queenR != null ? cfg.queenR : 0.0264,
      massCoin: cfg.massCoin != null ? cfg.massCoin : 5,
      massQueen: cfg.massQueen != null ? cfg.massQueen : 5,
      massStriker: cfg.massStriker != null ? cfg.massStriker : 18,
      eCoin: cfg.eCoin != null ? cfg.eCoin : 0.88,
      eStriker: cfg.eStriker != null ? cfg.eStriker : 0.90,
      eRail: cfg.eRail != null ? cfg.eRail : 0.82,
      rail: cfg.rail != null ? cfg.rail : 0.78,
      friction: cfg.friction != null ? cfg.friction : 0.5,
      drag: cfg.drag != null ? cfg.drag : 1.9,
      collFriction: cfg.collFriction != null ? cfg.collFriction : 0.05,
      cStop: cfg.stop != null ? cfg.stop : 0.03,
      restV: cfg.restV != null ? cfg.restV : 0.02,
      holeR: cfg.holeR != null ? cfg.holeR : 0.046,
      strikerHoleR: cfg.strikerHoleR != null ? cfg.strikerHoleR : 0.036,
      coinRim: cfg.coinRim != null ? cfg.coinRim : 0.002,
      coinFastShrink: cfg.coinFastShrink != null ? cfg.coinFastShrink : 0.35,
      strikerFastShrink: cfg.strikerFastShrink != null ? cfg.strikerFastShrink : 0.8,
      shrinkV0: cfg.shrinkV0 != null ? cfg.shrinkV0 : 1.2,
      shrinkV1: cfg.shrinkV1 != null ? cfg.shrinkV1 : 3.5,
      pockets: pockets
    };
  }

  /* Exact 1:1 non-mutating shadow physics rollout matching carrom-game.html */
  function botSimShot(snapCoins, sx, sy, ux, uy, power, P, hStep, ownKind) {
    var h = hStep || P.H;
    var sp0 = P.VMIN + (P.VMAX - P.VMIN) * Math.pow(Math.max(0.05, Math.min(1, power)), P.CURVE);
    var st = { x: sx, y: sy, vx: ux * sp0, vy: uy * sp0, r: P.SR, m: P.massStriker, st: true, alive: true };
    var cs = [];
    for (var i = 0; i < snapCoins.length; i++) {
      var sc = snapCoins[i];
      cs.push({
        id: sc.id, kind: sc.kind, x: sc.x, y: sc.y, vx: 0, vy: 0,
        r: sc.r, m: sc.m, alive: true, st: false
      });
    }

    var expFric = Math.exp(-P.FRIC * h);
    var expDrag = Math.exp(-P.drag * h);
    var expEase = Math.exp(-8 * h);
    var stStop04 = P.STOP * 0.4, stStop2 = P.STOP * 2, stStop05 = P.STOP * 0.5;
    var cStop04 = P.cStop * 0.4, cStop2 = P.cStop * 2, cStop05 = P.cStop * 0.5;
    var pockets = P.pockets;
    var shV0 = P.shrinkV0, shSpan = Math.max(0.01, P.shrinkV1 - P.shrinkV0);
    var eRail = P.eRail, eStRail = P.REST, eStriker = P.eStriker, eCoin = P.eCoin;
    var collF = P.collFriction, restV = P.restV;

    var pocketed = [];
    var strikerSunk = false;
    var firstHitKind = null;
    var ownPocketed = 0, oppPocketed = 0, queenPocketed = 0;
    var ownPoints = 0;
    var pocketCenterErr = 0;

    function holeCheck(o) {
      var sp = Math.hypot(o.vx, o.vy);
      var f = (sp - shV0) / shSpan;
      if (f < 0) f = 0; else if (f > 1) f = 1;
      var R = o.st
        ? P.strikerHoleR * (1 - P.strikerFastShrink * f)
        : P.holeR * (1 - P.coinFastShrink * f) + P.coinRim * (1 - f);
      var R2 = R * R;
      for (var k = 0; k < 4; k++) {
        var dx = o.x - pockets[k][0], dy = o.y - pockets[k][1];
        var d2 = dx * dx + dy * dy;
        if (d2 <= R2) return { idx: k, dist: Math.sqrt(d2), R: R };
      }
      return null;
    }

    function recordSink(c, hit) {
      c.alive = false;
      c.vx = 0; c.vy = 0;
      pocketed.push({ id: c.id, kind: c.kind, pocket: hit.idx, dist: hit.dist, ratio: hit.dist / Math.max(0.01, hit.R) });
      if (c.kind === 'queen') {
        queenPocketed++;
        ownPoints += 50;
        pocketCenterErr += hit.dist / Math.max(0.01, hit.R);
      } else if (c.kind === ownKind) {
        ownPocketed++;
        ownPoints += (c.kind === 'white' ? 20 : 10);
        pocketCenterErr += hit.dist / Math.max(0.01, hit.R);
      } else {
        oppPocketed++;
        ownPoints += (c.kind === 'white' ? 20 : 10);
      }
    }

    function collide(a, b) {
      var dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r, d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr) return;
      var d = Math.sqrt(d2);
      if (d < 1e-9) { dx = 1; dy = 0; d = 1e-9; }
      var nx = dx / d, ny = dy / d, ia = 1 / a.m, ib = 1 / b.m, s = ia + ib, pen = rr - d;
      a.x -= nx * pen * ia / s; a.y -= ny * pen * ia / s;
      b.x += nx * pen * ib / s; b.y += ny * pen * ib / s;
      var rvx = b.vx - a.vx, rvy = b.vy - a.vy, vn = rvx * nx + rvy * ny;
      if (vn >= 0) return;
      if (!firstHitKind && (a.st || b.st)) firstHitKind = a.st ? b.kind : a.kind;
      var e = (a.st || b.st) ? eStriker : eCoin;
      if (-vn < restV) e = 0;
      var jn = -(1 + e) * vn / s;
      a.vx -= jn * nx * ia; a.vy -= jn * ny * ia;
      b.vx += jn * nx * ib; b.vy += jn * ny * ib;
      var tx = -ny, ty = nx, vt = rvx * tx + rvy * ty;
      var jt = -vt / s, lim = collF * jn;
      if (jt < -lim) jt = -lim; else if (jt > lim) jt = lim;
      a.vx -= jt * tx * ia; a.vy -= jt * ty * ia;
      b.vx += jt * tx * ib; b.vy += jt * ty * ib;
    }

    function rail(c) {
      var e = c.st ? eStRail : eRail;
      var lx = 0.0324 + c.r, hx = 0.9676 - c.r, ly = 0.0384 + c.r, hy = 0.9640 - c.r;
      if (c.x < lx) { c.x = lx; if (c.vx < 0) c.vx *= -e; }
      else if (c.x > hx) { c.x = hx; if (c.vx > 0) c.vx *= -e; }
      if (c.y < ly) { c.y = ly; if (c.vy < 0) c.vy *= -e; }
      else if (c.y > hy) { c.y = hy; if (c.vy > 0) c.vy *= -e; }
    }

    var maxSteps = Math.round(5.6 / h);
    var list = [];
    for (var step = 0; step < maxSteps; step++) {
      if (!strikerSunk) {
        var ssp = Math.hypot(st.vx, st.vy);
        if (ssp > 0) {
          var sns = ssp * expFric - P.DECEL * h;
          if (sns < stStop04) sns = 0;
          else if (sns < stStop2) sns *= expEase;
          var sf = sns / ssp;
          st.vx *= sf; st.vy *= sf;
        }
        st.x += st.vx * h;
        st.y += st.vy * h;
      }

      list.length = 0;
      var anyMoving = !strikerSunk && (st.vx * st.vx + st.vy * st.vy >= stStop05 * stStop05);
      for (var ci = 0; ci < cs.length; ci++) {
        var c = cs[ci];
        if (!c.alive) continue;
        var csp = Math.hypot(c.vx, c.vy);
        if (csp > 0) {
          var cns = csp * expDrag - P.friction * h;
          if (cns < cStop04) cns = 0;
          else if (cns < cStop2) cns *= expEase;
          var cf = cns / csp;
          c.vx *= cf; c.vy *= cf;
          if (cns >= cStop05) anyMoving = true;
        }
        c.x += c.vx * h;
        c.y += c.vy * h;
        var ch = holeCheck(c);
        if (ch) { recordSink(c, ch); continue; }
        list.push(c);
      }

      var nCoins = list.length;
      if (!strikerSunk) {
        var shPre = holeCheck(st);
        if (!shPre) list.push(st);
      }

      for (var pass = 0; pass < 4; pass++) {
        for (var a = 0; a < list.length; a++) {
          for (var b = a + 1; b < list.length; b++) collide(list[a], list[b]);
        }
        for (var r = 0; r < list.length; r++) rail(list[r]);
      }

      for (var pi = 0; pi < nCoins; pi++) {
        var c2 = list[pi];
        var ch2 = holeCheck(c2);
        if (ch2) recordSink(c2, ch2);
      }
      if (!strikerSunk && holeCheck(st)) {
        strikerSunk = true;
        st.vx = 0; st.vy = 0;
      }

      if (!anyMoving) {
        var stillFast = !strikerSunk && (st.vx * st.vx + st.vy * st.vy >= stStop05 * stStop05);
        if (!stillFast) {
          for (var si = 0; si < cs.length; si++) {
            var cs2 = cs[si];
            if (cs2.alive && (cs2.vx * cs2.vx + cs2.vy * cs2.vy >= cStop05 * cStop05)) { stillFast = true; break; }
          }
        }
        if (!stillFast) break;
      }
    }

    return {
      pocketed: pocketed,
      ownPocketed: ownPocketed,
      oppPocketed: oppPocketed,
      queenPocketed: queenPocketed,
      ownPoints: ownPoints,
      strikerSunk: strikerSunk,
      firstHitKind: firstHitKind,
      pocketCenterErr: pocketCenterErr,
      finalCoins: cs
    };
  }

  /* 2-ply board evaluator for EITHER side ('top' = AI, 'bottom' = Human) */
  function botCountOpenShots(coins, targetKind, mode, P, sideY) {
    var X0 = 0.2315, X1 = 0.7655, SY = sideY != null ? sideY : 0.1668, SR = P.SR, pockets = P.pockets;
    var openCount = 0;
    var queenOpen = false;
    var bestProximity = 0;
    for (var i = 0; i < coins.length; i++) {
      var c = coins[i];
      if (!c.alive) continue;
      var isQ = (c.kind === 'queen' && mode !== 'disc');
      var isTarget = (mode === 'freestyle') ? (c.kind !== 'queen') : (c.kind === targetKind);
      if (!isTarget && !isQ) continue;
      var hitDist = SR + c.r;
      var coinOpen = false;
      for (var p = 0; p < 4; p++) {
        var pk = pockets[p];
        var dcx = pk[0] - c.x, dcy = pk[1] - c.y;
        var d2 = Math.hypot(dcx, dcy);
        if (d2 < 0.015) continue;
        if (isTarget) bestProximity = Math.max(bestProximity, Math.max(0, 0.72 - d2));
        if (coinOpen) continue;
        var dx = dcx / d2, dy = dcy / d2;
        var gx = c.x - dx * hitDist, gy = c.y - dy * hitDist;
        if (gx < 0.072 || gx > 0.928 || gy < 0.078 || gy > 0.924) continue;
        if (botPathBlocked(c.x, c.y, pk[0], pk[1], c.r, coins, [c], true).hits > 0) continue;
        for (var sv = 0; sv <= 5; sv++) {
          var sx = X0 + (sv / 5) * (X1 - X0);
          if (!botIsBaselineClear(sx, SY, SR, coins)) continue;
          var sgx = gx - sx, sgy = gy - SY, d1 = Math.hypot(sgx, sgy);
          if (d1 < 0.04) continue;
          var cosCut = (sgx * dx + sgy * dy) / d1;
          if (cosCut < 0.40) continue;
          if (botPathBlocked(sx, SY, gx, gy, SR, coins, [c], false).hits === 0) {
            coinOpen = true;
            break;
          }
        }
      }
      if (coinOpen) {
        if (isQ) queenOpen = true;
        else openCount++;
      }
    }
    return { openCount: openCount, queenOpen: queenOpen, bestProximity: bestProximity };
  }

  function botSolvePower(d1, d2, cosCut, isRebound, P) {
    var vArrive = 0.50;
    var vCoinNeed = vArrive + d2 * 1.48 + Math.sqrt(Math.max(0.01, d2)) * 0.42;
    var transfer = Math.max(0.28, 1.48 * cosCut);
    var vImpactNeed = vCoinNeed / transfer;
    var vLaunch = vImpactNeed + d1 * (P.FRIC * 0.84) + Math.sqrt(Math.max(0.01, d1)) * (P.DECEL * 0.56);
    if (isRebound) vLaunch = (vLaunch / Math.max(0.65, P.REST)) * 1.12;
    var norm = Math.max(0.04, Math.min(0.96, (vLaunch - P.VMIN) / Math.max(0.5, P.VMAX - P.VMIN)));
    return Math.max(0.24, Math.min(0.96, Math.pow(norm, 1 / Math.max(1, P.CURVE))));
  }

  /* Non-blocking, time-sliced 1,000,000-level planner (~8ms/slice => zero frame drops!) */
  function botPlanShotAsync(token, onReady) {
    var GP = window.GamePieces, GM = window.GameModes, R = window.GameRules;
    if (!GP || !Array.isArray(GP.coins)) { onReady(null); return; }
    var P = botReadPhys();
    var snapCoins = [];
    for (var i = 0; i < GP.coins.length; i++) {
      var gc = GP.coins[i];
      if (gc && gc.alive && gc.sinkT < 0) {
        snapCoins.push({
          id: i, kind: gc.kind, x: gc.x, y: gc.y,
          r: gc.r || (gc.kind === 'queen' ? P.queenR : P.coinR),
          m: gc.m || (gc.kind === 'queen' ? P.massQueen : P.massCoin),
          alive: true
        });
      }
    }
    if (!snapCoins.length) { onReady(null); return; }
    var hp = getEffectiveHumanProfile();

    var X0 = 0.2315, X1 = 0.7655, SY = 0.1668, OPP_SY = 0.8502, SR = P.SR, pockets = P.pockets;
    var mode = (GM && GM.mode) ? GM.mode() : (BOT.mode || 'carrom');
    var ownKind = (R && R.colors && R.colors.top) || 'black';
    var oppKind = ownKind === 'black' ? 'white' : 'black';
    var ruleSt = (R && R.state) ? R.state() : { queen: 'ON_BOARD', coverShot: false };
    var modeSnap = (GM && GM.snapshotState) ? GM.snapshotState() : { qSide: null, pend: null };

    var mustCover = false;
    if (mode === 'freestyle') {
      mustCover = Boolean(modeSnap.pend && modeSnap.pend.side === 'top');
    } else if (mode === 'carrom') {
      mustCover = Boolean(ruleSt.coverShot || ruleSt.queen === 'POCKETED_UNCOVERED');
    }

    var ownAlive = [], oppAlive = [], queenCoin = null;
    for (var j = 0; j < snapCoins.length; j++) {
      var cj = snapCoins[j];
      if (cj.kind === 'queen') queenCoin = cj;
      if (mode === 'freestyle') {
        if (cj.kind !== 'queen') ownAlive.push(cj);
      } else if (cj.kind === ownKind) {
        ownAlive.push(cj);
      } else if (cj.kind !== 'queen') {
        oppAlive.push(cj);
      }
    }

    var targets = ownAlive.slice();
    if (!mustCover && queenCoin && mode !== 'disc' && ownAlive.length > 0) {
      targets.push(queenCoin);
    }

    function scoreSim(sim, cand, doLookahead) {
      var sc = 0;
      if (sim.strikerSunk) return -16000;

      var goodPockets = (mode === 'freestyle')
        ? (sim.ownPocketed + sim.oppPocketed)
        : sim.ownPocketed;
      var badPockets = (mode === 'freestyle') ? 0 : sim.oppPocketed;
      if (mode !== 'freestyle' && badPockets > 0) return -18000;

      if (mustCover) {
        if (goodPockets >= 1) {
          sc += 7800 + goodPockets * 1100 - badPockets * 1200;
        } else {
          sc -= 3200;
        }
      } else {
        if (sim.queenPocketed > 0) {
          if (goodPockets >= 1) {
            // Queen + Cover in a SINGLE shot — ultimate Grandmaster play!
            sc += 7600 + goodPockets * 950 - badPockets * 1100;
          } else {
            var postQ = botCountOpenShots(sim.finalCoins, ownKind, mode, P, SY);
            if (postQ.openCount >= 1) {
              sc += 3400 + Math.min(3, postQ.openCount) * 240 - badPockets * 1300;
            } else if (ownAlive.length <= 2) {
              sc += 2100 - badPockets * 1300;
            } else {
              sc += 550 - badPockets * 1300;
            }
          }
        }
        if (goodPockets > 0 && sim.queenPocketed === 0) {
          if (mode === 'freestyle') {
            sc += 1500 + sim.ownPoints * 48 + goodPockets * 720;
          } else {
            sc += 1950 + (goodPockets - 1) * 1650 - badPockets * 1600;
            if (mode === 'carrom' && queenCoin && ownAlive.length === goodPockets) {
              sc -= 5200; // NEVER sink last own coin while Queen is on board
            }
          }
        } else if (goodPockets === 0 && sim.queenPocketed === 0) {
          sc -= badPockets * 3000;
          if (sim.firstHitKind === ownKind || (mode === 'freestyle' && sim.firstHitKind)) sc += 95;
          else if (sim.firstHitKind && sim.firstHitKind !== 'queen') sc -= 110;
        }
      }

      if (goodPockets > 0 || sim.queenPocketed > 0) {
        var totalSink = goodPockets + sim.queenPocketed;
        var avgRatio = sim.pocketCenterErr / Math.max(1, totalSink);
        sc += Math.max(0, (1 - avgRatio)) * 310;
        // Subtle human touch preference: controlled power over unnecessary blasting
        if (cand.power <= 0.72) sc += 28;
      }

      // 2-Ply Own + Opponent Minimax Positional Lookahead
      if (doLookahead) {
        var nextOwn = botCountOpenShots(sim.finalCoins, ownKind, mode, P, SY);
        var keptTurn = (goodPockets > 0 || (sim.queenPocketed > 0 && !mustCover)) && !sim.strikerSunk;
        if (keptTurn) {
          sc += nextOwn.openCount * 105 + nextOwn.bestProximity * 155;
          if (nextOwn.queenOpen && !mustCover && sim.queenPocketed === 0) sc += 65;
        } else {
          // Turn passes to Human — true 2-ply defensive minimax!
          var nextOpp = botCountOpenShots(sim.finalCoins, oppKind, mode, P, OPP_SY);
          sc += nextOwn.openCount * 95 + nextOwn.bestProximity * 120;
          sc -= nextOpp.openCount * 55 + nextOpp.bestProximity * 65;
          if (nextOpp.queenOpen && mode !== 'disc') sc -= 70;

          var sumDist = 0, aliveOwn = 0;
          for (var k = 0; k < sim.finalCoins.length; k++) {
            var fc = sim.finalCoins[k];
            if (!fc.alive) continue;
            if (mode === 'freestyle' ? fc.kind !== 'queen' : fc.kind === ownKind) {
              aliveOwn++;
              var md = 9;
              for (var p = 0; p < 4; p++) {
                var pd = Math.hypot(pockets[p][0] - fc.x, pockets[p][1] - fc.y);
                if (pd < md) md = pd;
              }
              sumDist += md;
            }
          }
          if (aliveOwn > 0) sc += Math.max(0, (0.62 - sumDist / aliveOwn)) * 180;
        }
      }

      if (!cand.isRebound && !cand.isBank && !cand.isCombo) {
        if (cand.cosCut != null && cand.cosCut >= 0.62 && cand.d2 != null && cand.d2 <= 0.48) {
          sc += 520;
        }
      } else {
        var trickPenalty = Math.round(480 - Math.min(220, hp.bankRate * 220));
        sc -= trickPenalty;
      }
      if (cand.isRebound) sc -= 60;
      if (cand.isBank) sc -= 60;
      if (cand.isCombo) sc -= 50;
      return sc;
    }

    var rawCandidates = [];
    function pushCand(v, sx, ux, uy, power, prio, kind, meta) {
      rawCandidates.push({
        v: v, sx: sx, sy: SY, ux: ux, uy: uy, power: power,
        prio: prio, kind: kind, isCover: mustCover,
        isRebound: !!(meta && meta.isRebound),
        isBank: !!(meta && meta.isBank),
        isCombo: !!(meta && meta.isCombo),
        isBreak: !!(meta && meta.isBreak),
        cosCut: (meta && meta.cosCut != null) ? meta.cosCut : 1,
        d1: (meta && meta.d1 != null) ? meta.d1 : 0.4,
        d2: (meta && meta.d2 != null) ? meta.d2 : 0.4
      });
    }

    // ---- FAMILY 1: 19-Piece Pro Opening Breaks ----
    var clustered = 0;
    for (var k = 0; k < snapCoins.length; k++) {
      if (Math.hypot(snapCoins[k].x - 0.5, snapCoins[k].y - 0.509) < 0.155) clustered++;
    }
    if (clustered >= 11 && snapCoins.length >= 12) {
      var brkBase = Math.max(0.58, Math.min(0.95, hp.breakPower));
      var breakSpots = [
        [0.10, 0.474, 0.480, Math.min(0.95, brkBase + 0.04)], [0.18, 0.482, 0.483, Math.min(0.95, brkBase + 0.02)],
        [0.26, 0.489, 0.485, Math.min(0.95, brkBase + 0.04)], [0.34, 0.494, 0.487, brkBase],
        [0.44, 0.498, 0.489, Math.max(0.55, brkBase - 0.03)], [0.56, 0.502, 0.489, Math.max(0.55, brkBase - 0.03)],
        [0.66, 0.506, 0.487, brkBase], [0.74, 0.511, 0.485, Math.min(0.95, brkBase + 0.04)],
        [0.82, 0.518, 0.483, Math.min(0.95, brkBase + 0.02)], [0.90, 0.526, 0.480, Math.min(0.95, brkBase + 0.04)],
        [0.22, 0.485, 0.484, Math.max(0.55, brkBase - 0.04)], [0.78, 0.515, 0.484, Math.max(0.55, brkBase - 0.04)]
      ];
      for (var bi = 0; bi < breakSpots.length; bi++) {
        var bs = breakSpots[bi];
        var bsx = X0 + bs[0] * (X1 - X0);
        if (!botIsBaselineClear(bsx, SY, SR, snapCoins)) continue;
        var bdx = bs[1] - bsx, bdy = bs[2] - SY, blen = Math.hypot(bdx, bdy) || 1;
        pushCand(bs[0], bsx, bdx / blen, bdy / blen, bs[3], 225, 'break', { isBreak: true, cosCut: 0.9, d1: blen, d2: 0.4 });
      }
    }

    // ---- FAMILY 2: Direct Cut Shots (All 4 Pockets — Forward + Back-Pocket + Thin Cuts) ----
    var minX = 0.0324 + SR + 0.002, maxX = 0.9676 - SR - 0.002;
    var minY = 0.0384 + SR + 0.002, maxY = 0.9640 - SR - 0.002;

    for (var ti = 0; ti < targets.length; ti++) {
      var c = targets[ti];
      var hitDist = SR + c.r;

      for (var pi = 0; pi < 4; pi++) {
        var pk = pockets[pi];
        var px = pk[0] + (0.5 - pk[0]) * 0.005;
        var py = pk[1] + (0.5 - pk[1]) * 0.005;
        var dcx = px - c.x, dcy = py - c.y;
        var d2 = Math.hypot(dcx, dcy);
        if (d2 < 0.015) continue;
        var dx = dcx / d2, dy = dcy / d2;

        var gx = c.x - dx * hitDist, gy = c.y - dy * hitDist;
        if (gx < minX || gx > maxX || gy < minY || gy > maxY) continue;

        var pBlock = botPathBlocked(c.x, c.y, px, py, c.r, snapCoins, [c], true);
        if (pBlock.hits > 0) continue;

        var vList = [];
        if (Math.abs(dy) > 0.04) {
          var idealX = gx + ((SY - gy) / dy) * dx;
          if (idealX >= X0 && idealX <= X1) vList.push((idealX - X0) / (X1 - X0));
        }
        for (var sv = 0; sv <= 20; sv++) vList.push(sv / 20);

        var bestForPair = [];
        for (var vi = 0; vi < vList.length; vi++) {
          var v = vList[vi];
          var sx = X0 + v * (X1 - X0);
          if (!botIsBaselineClear(sx, SY, SR, snapCoins)) continue;
          var sgx = gx - sx, sgy = gy - SY;
          var d1 = Math.hypot(sgx, sgy);
          if (d1 < 0.04) continue;
          var ux = sgx / d1, uy = sgy / d1;
          var cosCut = ux * dx + uy * dy;
          if (cosCut < 0.34) continue;
          var sBlock = botPathBlocked(sx, SY, gx, gy, SR, snapCoins, [c], false);
          if (sBlock.hits > 0) continue;

          // Subtle natural cut compensation (human intuition rather than robotic math)
          var cross = ux * dy - uy * dx;
          var throwComp = -cross * (1 - cosCut) * 0.012;
          var ang0 = Math.atan2(uy, ux) + throwComp;
          var cux = Math.cos(ang0), cuy = Math.sin(ang0);

          var pwr = botSolvePower(d1, d2, cosCut, false, P);
          var prio = 128 + cosCut * 80 - d2 * 34 - d1 * 18 + Math.min(0.05, Math.min(pBlock.gap, sBlock.gap)) * 185;
          if (cosCut < 0.72) prio += (hp.cutPref - 0.46) * 28;
          if (c.kind === 'queen') prio += 32;
          if (mode === 'freestyle' && c.kind === 'white') prio += 20;
          bestForPair.push({ v: v, sx: sx, ux: cux, uy: cuy, power: pwr, prio: prio, cosCut: cosCut, d1: d1, d2: d2 });
        }

        if (bestForPair.length) {
          bestForPair.sort(function (a, b) { return b.prio - a.prio; });
          var kept = 0, prevV = -9;
          for (var bp = 0; bp < bestForPair.length && kept < 3; bp++) {
            var item = bestForPair[bp];
            if (Math.abs(item.v - prevV) < 0.12 && kept > 0) continue;
            prevV = item.v;
            kept++;
            pushCand(item.v, item.sx, item.ux, item.uy, item.power, item.prio, c.kind, { cosCut: item.cosCut, d1: item.d1, d2: item.d2 });
            if (kept <= 2 && item.power < 0.80) {
              pushCand(item.v, item.sx, item.ux, item.uy, Math.min(0.92, item.power + 0.09), item.prio - 5, c.kind, { cosCut: item.cosCut, d1: item.d1, d2: item.d2 });
            }
          }
        }
      }
    }

    // ---- FAMILY 3: Restitution-Exact Striker Cushion-Rebound Shots ----
    var stWalls = [
      { type: 'y', pos: 0.9640 - SR }, // bottom rail
      { type: 'x', pos: 0.0324 + SR }, // left rail
      { type: 'x', pos: 0.9676 - SR }  // right rail
    ];
    for (var rti = 0; rti < targets.length; rti++) {
      var rc = targets[rti];
      var rHitDist = SR + rc.r;
      for (var rpi = 0; rpi < 4; rpi++) {
        var rpk = pockets[rpi];
        var rdcx = rpk[0] - rc.x, rdcy = rpk[1] - rc.y;
        var rd2 = Math.hypot(rdcx, rdcy);
        if (rd2 < 0.015 || rd2 > 0.72) continue;
        var rdx = rdcx / rd2, rdy = rdcy / rd2;
        var rgx = rc.x - rdx * rHitDist, rgy = rc.y - rdy * rHitDist;
        if (rgx < minX || rgx > maxX || rgy < minY || rgy > maxY) continue;
        if (botPathBlocked(rc.x, rc.y, rpk[0], rpk[1], rc.r, snapCoins, [rc], true).hits > 0) continue;

        for (var wi = 0; wi < stWalls.length; wi++) {
          var wl = stWalls[wi];
          var mgx = wl.type === 'x' ? (wl.pos + (wl.pos - rgx) / P.REST) : rgx;
          var mgy = wl.type === 'y' ? (wl.pos + (wl.pos - rgy) / P.REST) : rgy;

          var bestReb = null;
          for (var rsv = 0; rsv <= 14; rsv++) {
            var rv = rsv / 14;
            var rsx = X0 + rv * (X1 - X0);
            if (!botIsBaselineClear(rsx, SY, SR, snapCoins)) continue;
            var rvx = mgx - rsx, rvy = mgy - SY;
            var mLen = Math.hypot(rvx, rvy);
            if (mLen < 0.15 || mLen > 2.25) continue;
            var rux = rvx / mLen, ruy = rvy / mLen;
            var tB = wl.type === 'x'
              ? (Math.abs(rux) > 0.05 ? (wl.pos - rsx) / rvx : -1)
              : (Math.abs(ruy) > 0.05 ? (wl.pos - SY) / rvy : -1);
            if (tB <= 0.05 || tB >= 0.95) continue;
            var bx = rsx + rvx * tB, by = SY + rvy * tB;
            if (bx < minX - 0.01 || bx > maxX + 0.01 || by < minY - 0.01 || by > maxY + 0.01) continue;
            var nearPk = false;
            for (var np = 0; np < 4; np++) {
              if (Math.hypot(bx - pockets[np][0], by - pockets[np][1]) < P.holeR + 0.032) { nearPk = true; break; }
            }
            if (nearPk) continue;
            var pbx = rgx - bx, pby = rgy - by, pbLen = Math.hypot(pbx, pby);
            if (pbLen < 0.04) continue;
            var rCos = (pbx * rdx + pby * rdy) / pbLen;
            if (rCos < 0.54) continue;
            if (botPathBlocked(rsx, SY, bx, by, SR, snapCoins, [rc], false).hits > 0) continue;
            if (botPathBlocked(bx, by, rgx, rgy, SR, snapCoins, [rc], false).hits > 0) continue;

            var legDist = Math.hypot(bx - rsx, by - SY) + pbLen;
            var rPwr = botSolvePower(legDist, rd2, rCos, true, P);
            var rPrio = 98 + rCos * 58 - rd2 * 28 - legDist * 13;
            if (rc.y < 0.32) rPrio += 28; // Coins behind top baseline LOVE rebound shots!
            if (!bestReb || rPrio > bestReb.prio) {
              bestReb = { v: rv, sx: rsx, ux: rux, uy: ruy, power: rPwr, prio: rPrio, cosCut: rCos, d1: legDist, d2: rd2 };
            }
          }
          if (bestReb) {
            pushCand(bestReb.v, bestReb.sx, bestReb.ux, bestReb.uy, bestReb.power, bestReb.prio, rc.kind, {
              isRebound: true, cosCut: bestReb.cosCut, d1: bestReb.d1, d2: bestReb.d2
            });
          }
        }
      }
    }

    // ---- FAMILY 4: Coin Bank Shots (Coin bounces off Cushion -> Pocket!) ----
    for (var bti = 0; bti < targets.length; bti++) {
      var bc = targets[bti];
      var cWalls = [
        { type: 'x', pos: 0.0324 + bc.r },
        { type: 'x', pos: 0.9676 - bc.r },
        { type: 'y', pos: 0.9640 - bc.r },
        { type: 'y', pos: 0.0384 + bc.r }
      ];
      var bHitDist = SR + bc.r;
      for (var bpi = 0; bpi < 4; bpi++) {
        var bpk = pockets[bpi];
        for (var bwi = 0; bwi < cWalls.length; bwi++) {
          var cwl = cWalls[bwi];
          // Exact coin-rail restitution reflection
          var mpx = cwl.type === 'x' ? (cwl.pos + (cwl.pos - bpk[0]) / P.eRail) : bpk[0];
          var mpy = cwl.type === 'y' ? (cwl.pos + (cwl.pos - bpk[1]) / P.eRail) : bpk[1];
          var bvx = mpx - bc.x, bvy = mpy - bc.y;
          var bTot = Math.hypot(bvx, bvy);
          if (bTot < 0.14 || bTot > 1.35) continue;
          var tW = cwl.type === 'x'
            ? (Math.abs(bvx) > 0.05 ? (cwl.pos - bc.x) / bvx : -1)
            : (Math.abs(bvy) > 0.05 ? (cwl.pos - bc.y) / bvy : -1);
          if (tW <= 0.08 || tW >= 0.92) continue;
          var cbx = bc.x + bvx * tW, cby = bc.y + bvy * tW;
          if (cbx < 0.06 || cbx > 0.94 || cby < 0.06 || cby > 0.94) continue;
          // Reject bounces right inside a pocket mouth
          var bNearPk = false;
          for (var bnp = 0; bnp < 4; bnp++) {
            if (Math.hypot(cbx - pockets[bnp][0], cby - pockets[bnp][1]) < P.holeR + 0.035) { bNearPk = true; break; }
          }
          if (bNearPk) continue;
          if (botPathBlocked(bc.x, bc.y, cbx, cby, bc.r, snapCoins, [bc], false).hits > 0) continue;
          if (botPathBlocked(cbx, cby, bpk[0], bpk[1], bc.r, snapCoins, [bc], true).hits > 0) continue;

          var bdx = bvx / bTot, bdy = bvy / bTot;
          var bgx = bc.x - bdx * bHitDist, bgy = bc.y - bdy * bHitDist;
          if (bgx < minX || bgx > maxX || bgy < minY || bgy > maxY) continue;

          var bestBank = null;
          for (var bsv = 0; bsv <= 10; bsv++) {
            var bv = bsv / 10, bsx2 = X0 + bv * (X1 - X0);
            if (!botIsBaselineClear(bsx2, SY, SR, snapCoins)) continue;
            var sbx = bgx - bsx2, sby = bgy - SY, bd1 = Math.hypot(sbx, sby);
            if (bd1 < 0.04) continue;
            var bux = sbx / bd1, buy = sby / bd1;
            var bCos = bux * bdx + buy * bdy;
            if (bCos < 0.58) continue;
            if (botPathBlocked(bsx2, SY, bgx, bgy, SR, snapCoins, [bc], false).hits > 0) continue;
            var bankDist = Math.hypot(cbx - bc.x, cby - bc.y) + Math.hypot(bpk[0] - cbx, bpk[1] - cby);
            var bPwr = Math.min(0.95, botSolvePower(bd1, bankDist / Math.max(0.7, P.eRail), bCos, false, P));
            var bPrio = 92 + bCos * 50 - bankDist * 26 - bd1 * 15;
            if (!bestBank || bPrio > bestBank.prio) {
              bestBank = { v: bv, sx: bsx2, ux: bux, uy: buy, power: bPwr, prio: bPrio, cosCut: bCos, d1: bd1, d2: bankDist };
            }
          }
          if (bestBank) {
            pushCand(bestBank.v, bestBank.sx, bestBank.ux, bestBank.uy, bestBank.power, bestBank.prio, bc.kind, {
              isBank: true, cosCut: bestBank.cosCut, d1: bestBank.d1, d2: bestBank.d2
            });
          }
        }
      }
    }

    // ---- FAMILY 5: Combination / Plant / Kiss Shots (Coin A -> Coin B -> Pocket) ----
    for (var cbIdx = 0; cbIdx < targets.length; cbIdx++) {
      var cB = targets[cbIdx];
      for (var cpIdx = 0; cpIdx < 4; cpIdx++) {
        var cpk = pockets[cpIdx];
        var bdx2 = cpk[0] - cB.x, bdy2 = cpk[1] - cB.y, bd2 = Math.hypot(bdx2, bdy2);
        if (bd2 < 0.015 || bd2 > 0.48) continue;
        var bux2 = bdx2 / bd2, buy2 = bdy2 / bd2;
        if (botPathBlocked(cB.x, cB.y, cpk[0], cpk[1], cB.r, snapCoins, [cB], true).hits > 0) continue;

        for (var caIdx = 0; caIdx < snapCoins.length; caIdx++) {
          var cA = snapCoins[caIdx];
          if (cA === cB) continue;
          if (mode !== 'freestyle' && cA.kind !== ownKind && cA.kind !== 'queen') continue;
          var gBx = cB.x - bux2 * (cA.r + cB.r);
          var gBy = cB.y - buy2 * (cA.r + cB.r);
          var abx = gBx - cA.x, aby = gBy - cA.y, abD = Math.hypot(abx, aby);
          if (abD < 0.01 || abD > 0.34) continue;
          var abUx = abx / abD, abUy = aby / abD;
          if (abUx * bux2 + abUy * buy2 < 0.60) continue;

          var gAx = cA.x - abUx * (SR + cA.r), gAy = cA.y - abUy * (SR + cA.r);
          if (gAx < minX || gAx > maxX || gAy < minY || gAy > maxY) continue;
          for (var csv = 0; csv <= 8; csv++) {
            var cv = csv / 8, csx = X0 + cv * (X1 - X0);
            if (!botIsBaselineClear(csx, SY, SR, snapCoins)) continue;
            var sax = gAx - csx, say = gAy - SY, saD = Math.hypot(sax, say);
            if (saD < 0.05) continue;
            var sux = sax / saD, suy = say / saD;
            var cCut = sux * abUx + suy * abUy;
            if (cCut < 0.58) continue;
            if (botPathBlocked(csx, SY, gAx, gAy, SR, snapCoins, [cA, cB], false).hits > 0) continue;
            var cPwr = Math.min(0.93, botSolvePower(saD, abD + bd2, cCut, false, P) + 0.08);
            pushCand(cv, csx, sux, suy, cPwr, 90 + cCut * 42 - (abD + bd2) * 34, cB.kind, {
              isCombo: true, cosCut: cCut, d1: saD, d2: abD + bd2
            });
            break;
          }
        }
      }
    }

    // ---- FAMILY 6: Trapped / Corner / Cushion Stuck Coin Breakout & Escape Solver ----
    // When own coins are trapped against cushions or stuck in corners without direct pockets,
    // calculate a high-power breakout/escape shot to blast them free!
    for (var tbi = 0; tbi < targets.length; tbi++) {
      var tc = targets[tbi];
      var isStuck = tc.x < 0.10 || tc.x > 0.90 || tc.y < 0.10 || tc.y > 0.90;
      if (!isStuck) continue;
      for (var tsv = 0; tsv <= 10; tsv++) {
        var tv = tsv / 10, tsx = X0 + tv * (X1 - X0);
        if (!botIsBaselineClear(tsx, SY, SR, snapCoins)) continue;
        var tdx = tc.x - tsx, tdy = tc.y - SY, tdist = Math.hypot(tdx, tdy);
        if (tdist < 0.08 || tdist > 0.95) continue;
        var tux = tdx / tdist, tuy = tdy / tdist;
        if (botPathBlocked(tsx, SY, tc.x, tc.y, SR, snapCoins, [tc], false).hits > 0) continue;
        pushCand(tv, tsx, tux, tuy, 0.96, 88 - tdist * 10, tc.kind, {
          isBreak: true, cosCut: 0.95, d1: tdist, d2: 0.3
        });
      }
    }

    // ---- FAMILY 7: Smart Cluster-Open, Baseline-Free & Defensive Safety Shots ----
    var fbTargets = targets.length ? targets : snapCoins;
    for (var fi = 0; fi < Math.min(fbTargets.length, 6); fi++) {
      var fc = fbTargets[fi];
      var nearPk = pockets[0], minPd = 9;
      for (var fpi = 0; fpi < 4; fpi++) {
        var pd = Math.hypot(pockets[fpi][0] - fc.x, pockets[fpi][1] - fc.y);
        if (pd < minPd) { minPd = pd; nearPk = pockets[fpi]; }
      }
      var fdx = nearPk[0] - fc.x, fdy = nearPk[1] - fc.y, flen = Math.hypot(fdx, fdy) || 1;
      var fgx = fc.x - (fdx / flen) * (SR + fc.r) * 0.72;
      var fgy = fc.y - (fdy / flen) * (SR + fc.r) * 0.72;
      for (var fv = 0; fv <= 4; fv++) {
        var tv = 0.1 + fv * 0.2;
        var fsx = X0 + tv * (X1 - X0);
        if (!botIsBaselineClear(fsx, SY, SR, snapCoins)) continue;
        var vx = fgx - fsx, vy = fgy - SY, dist = Math.hypot(vx, vy);
        if (dist < 0.05) continue;
        pushCand(tv, fsx, vx / dist, vy / dist, Math.max(0.42, Math.min(0.74, 0.38 + dist * 0.44)), 38 - dist * 14, fc.kind, { cosCut: 0.7, d1: dist, d2: minPd });
      }
    }

    if (!rawCandidates.length) {
      var safeV = 0.5;
      for (var sv2 = 0; sv2 <= 20; sv2++) {
        var cv2 = sv2 / 20;
        if (botIsBaselineClear(X0 + cv2 * (X1 - X0), SY, SR, snapCoins)) { safeV = cv2; break; }
      }
      var ssx = X0 + safeV * (X1 - X0);
      var cdx = 0.5 - ssx, cdy = 0.52 - SY, clen = Math.hypot(cdx, cdy) || 1;
      onReady({
        v: safeV, sx: ssx, sy: SY, ux: cdx / clen, uy: cdy / clen, power: 0.52,
        kind: 'safe', isCover: false, isRebound: false, isBank: false, isCombo: false,
        difficulty: 'medium', altShots: []
      });
      return;
    }

    // ---- TIME-SLICED ASYNC PIPELINE (<= 9ms per slice => zero frame stutter!) ----
    rawCandidates.sort(function (a, b) { return b.prio - a.prio; });
    var screenCap = Math.min(rawCandidates.length, 108);
    var screened = [];
    var hFast = 1 / 200;
    var si = 0;

    var exactPool = [];
    var verifyCount = 0;
    var ei = 0;

    var best = null;
    var refineTasks = [];
    var refineIdx = 0;
    var grid = [];

    function runStage1Slice() {
      if (token !== BOT.runToken || !BOT.active) return;
      var t0 = performance.now();
      while (si < screenCap) {
        var cnd = rawCandidates[si++];
        var sim = botSimShot(snapCoins, cnd.sx, cnd.sy, cnd.ux, cnd.uy, cnd.power, P, hFast, ownKind);
        var sc = scoreSim(sim, cnd, false);
        screened.push({ cand: cnd, sim: sim, score: sc });
        if (performance.now() - t0 >= 8.5) {
          botTimer(runStage1Slice, 0);
          return;
        }
      }
      screened.sort(function (a, b) { return b.score - a.score; });
      verifyCount = Math.min(screened.length, 14);
      botTimer(runStage2Slice, 0);
    }

    function runStage2Slice() {
      if (token !== BOT.runToken || !BOT.active) return;
      var t0 = performance.now();
      while (ei < verifyCount) {
        var ec = screened[ei++].cand;
        var exactSim = botSimShot(snapCoins, ec.sx, ec.sy, ec.ux, ec.uy, ec.power, P, P.H, ownKind);
        var exactScore = scoreSim(exactSim, ec, true);
        exactPool.push({ cand: ec, sim: exactSim, score: exactScore });
        if (performance.now() - t0 >= 8.5) {
          botTimer(runStage2Slice, 0);
          return;
        }
      }
      exactPool.sort(function (a, b) { return b.score - a.score; });
      best = exactPool[0];

      // Build Stage 3: 3D Sweet-Spot Grid (angle × power × baseline v nudge at EXACT H = 1/420)
      var baseAng = Math.atan2(best.cand.uy, best.cand.ux);
      var angleOffsets = [-0.018, -0.009, 0, 0.009, 0.018];
      var powerOffsets = best.score > 1000 ? [-0.05, 0, 0.05] : [0];
      for (var ai = 0; ai < angleOffsets.length; ai++) {
        for (var pwi = 0; pwi < powerOffsets.length; pwi++) {
          if (ai === 2 && pwi === (powerOffsets.length === 3 ? 1 : 0)) {
            grid.push({ da: 0, dp: 0, dv: 0, cand: best.cand, sim: best.sim, score: best.score });
            continue;
          }
          var na = baseAng + angleOffsets[ai];
          var npw = Math.max(0.24, Math.min(0.97, best.cand.power + powerOffsets[pwi]));
          refineTasks.push({
            da: angleOffsets[ai], dp: powerOffsets[pwi], dv: 0,
            v: best.cand.v, sx: best.cand.sx, ux: Math.cos(na), uy: Math.sin(na), power: npw
          });
        }
      }

      // Also test ±0.015 baseline v micro-nudges aiming at the same projected contact distance
      if (!best.cand.isRebound && best.score > 1000) {
        var aimDist = Math.max(0.16, Math.min(0.75, best.cand.d1 || 0.35));
        var tx0 = best.cand.sx + best.cand.ux * aimDist;
        var ty0 = SY + best.cand.uy * aimDist;
        var dvList = [-0.016, 0.016];
        for (var dvi = 0; dvi < dvList.length; dvi++) {
          var nv = Math.max(0.02, Math.min(0.98, best.cand.v + dvList[dvi]));
          var nsx = X0 + nv * (X1 - X0);
          if (!botIsBaselineClear(nsx, SY, SR, snapCoins)) continue;
          var ndx = tx0 - nsx, ndy = ty0 - SY, ndl = Math.hypot(ndx, ndy) || 1;
          refineTasks.push({
            da: 0, dp: 0, dv: dvList[dvi],
            v: nv, sx: nsx, ux: ndx / ndl, uy: ndy / ndl, power: best.cand.power
          });
        }
      }

      botTimer(runStage3Slice, 0);
    }

    function runStage3Slice() {
      if (token !== BOT.runToken || !BOT.active) return;
      var t0 = performance.now();
      while (refineIdx < refineTasks.length) {
        var task = refineTasks[refineIdx++];
        var nCand = {
          v: task.v, sx: task.sx, sy: SY, ux: task.ux, uy: task.uy, power: task.power,
          kind: best.cand.kind, isCover: best.cand.isCover,
          isRebound: best.cand.isRebound, isBank: best.cand.isBank,
          isCombo: best.cand.isCombo, isBreak: best.cand.isBreak,
          cosCut: best.cand.cosCut, d1: best.cand.d1, d2: best.cand.d2
        };
        var nSim = botSimShot(snapCoins, nCand.sx, nCand.sy, nCand.ux, nCand.uy, nCand.power, P, P.H, ownKind);
        var nSc = scoreSim(nSim, nCand, true);
        grid.push({ da: task.da, dp: task.dp, dv: task.dv, cand: nCand, sim: nSim, score: nSc });
        if (performance.now() - t0 >= 8.5) {
          botTimer(runStage3Slice, 0);
          return;
        }
      }

      // Pick dead-center robust sweet spot
      var bestFinal = grid[0];
      var bestFinalScore = -1e9;
      for (var gi = 0; gi < grid.length; gi++) {
        var g = grid[gi];
        var totalSc = g.score;
        if (g.score > 1000) {
          var safeNeighbors = 0;
          for (var gj = 0; gj < grid.length; gj++) {
            if (gj === gi) continue;
            if (Math.abs(grid[gj].da - g.da) <= 0.0105 && Math.abs(grid[gj].dp - g.dp) <= 0.06 && Math.abs(grid[gj].dv - g.dv) <= 0.018 && grid[gj].score > 1000) {
              safeNeighbors++;
            }
          }
          totalSc += safeNeighbors * 95;
        }
        if (totalSc > bestFinalScore) {
          bestFinalScore = totalSc;
          bestFinal = g;
        }
      }

      var chosen = bestFinal.cand;
      chosen.score = bestFinal.score;

      var isDirectPocket = !chosen.isBreak && !chosen.isRebound && !chosen.isBank && !chosen.isCombo;
      chosen.isCut = isDirectPocket && (chosen.cosCut != null && chosen.cosCut < 0.72);
      var difficulty = 'medium';
      if (chosen.isBreak || chosen.isRebound || chosen.isBank || chosen.isCombo || chosen.isCover || chosen.kind === 'queen' || chosen.score < 1000 || (chosen.cosCut != null && chosen.cosCut < 0.52)) {
        difficulty = 'hard';
      } else if (isDirectPocket && chosen.score >= 1400 && (chosen.cosCut == null || chosen.cosCut >= 0.65) && (chosen.d2 == null || chosen.d2 <= 0.62)) {
        difficulty = 'easy';
      }
      chosen.difficulty = difficulty;

      // Collect up to 2 realistic alternative shot lines for authentic human angle-checking!
      var altShots = [];
      for (var pv = 1; pv < exactPool.length && altShots.length < 2; pv++) {
        var ac = exactPool[pv].cand;
        var farFromChosen = Math.abs(ac.v - chosen.v) >= 0.14;
        var farFromPrev = !altShots.length || Math.abs(ac.v - altShots[0].v) >= 0.16;
        if (farFromChosen && farFromPrev) {
          altShots.push({ v: ac.v, sx: ac.sx, ux: ac.ux, uy: ac.uy, power: Math.min(0.75, ac.power) });
        }
      }
      if (altShots.length < 2 && targets.length > 1) {
        for (var oti = 0; oti < targets.length && altShots.length < 2; oti++) {
          var oc = targets[oti];
          var ocDist = Math.hypot(oc.x - chosen.sx, oc.y - SY);
          if (ocDist < 0.12) continue;
          var ov = Math.max(0.08, Math.min(0.92, (oc.x - X0) / (X1 - X0)));
          var osx = X0 + ov * (X1 - X0);
          if (!botIsBaselineClear(osx, SY, SR, snapCoins)) continue;
          var odx = oc.x - osx, ody = oc.y - SY, odlen = Math.hypot(odx, ody) || 1;
          var farC = Math.abs(ov - chosen.v) >= 0.14;
          var farP = !altShots.length || Math.abs(ov - altShots[0].v) >= 0.16;
          if (farC && farP) {
            altShots.push({ v: ov, sx: osx, ux: odx / odlen, uy: ody / odlen, power: 0.55 });
          }
        }
      }
      chosen.altShots = altShots;
      onReady(chosen);
    }

    botTimer(runStage1Slice, 0);
  }

  function botScheduleTurn() {
    if (!BOT.active || S.active) return;
    var match = $('offMatch'), bar = window.GameStrikerBar, GS = window.GameStriker, GM = window.GameModes;
    if (!match || !match.classList.contains('on')) return;
    if (GM && GM.isOver && GM.isOver()) return;
    if (!bar || bar.active !== 'top') return;
    if (BOT.busy) return;

    var token = ++BOT.runToken;
    BOT.busy = true;
    var turnStart = performance.now();
    var MAX_TURN_BUDGET = 13200; // Hard safety cap well inside 20s OfflineTurnClock

    function aliveOk() {
      return token === BOT.runToken && BOT.active && match.classList.contains('on') &&
        bar.active === 'top' && !(GM && GM.isOver && GM.isOver());
    }

    function timeLeft() {
      return Math.max(0, MAX_TURN_BUDGET - (performance.now() - turnStart));
    }

    function capMs(ms, minMs) {
      var rem = timeLeft();
      if (rem < 1500) return Math.min(ms, minMs || 80);
      if (rem < 3500) return Math.round(ms * 0.55);
      return ms;
    }

    function waitReady(tries) {
      if (!aliveOk()) { BOT.busy = false; return; }
      if ((GS && GS.isFlying && GS.isFlying()) || bar.busy) {
        if (tries < 60) botTimer(function () { waitReady(tries + 1); }, 90);
        else BOT.busy = false;
        return;
      }

      // Start non-blocking async planning IMMEDIATELY while the bot naturally "reads" the board
      var planStart = performance.now();
      botPlanShotAsync(token, function (plan) {
        if (!aliveOk() || !plan) { BOT.busy = false; return; }
        var hp = getEffectiveHumanProfile();

        // Natural human read delay shaped by learned player rhythm
        var thinkScale = Math.max(0.75, Math.min(1.25, hp.avgThinkMs / 1450));
        var diff = plan.difficulty || 'medium';
        var desiredReadMs;
        if (diff === 'easy') {
          desiredReadMs = botRand(320, 620) * thinkScale;
        } else if (diff === 'hard') {
          desiredReadMs = botRand(720, 1200) * thinkScale;
        } else {
          desiredReadMs = botRand(500, 880) * thinkScale;
        }

        var elapsedPlan = performance.now() - planStart;
        var extraReadMs = capMs(Math.max(60, desiredReadMs - elapsedPlan), 60);

        botTimer(function () {
          if (!aliveOk()) { BOT.busy = false; return; }

          var aimR = 0.224, aimDead = 0.014, aimCurve = 1.45;
          function powerToPull(pw) {
            return aimDead + (aimR - aimDead) * Math.pow(Math.max(0.12, Math.min(1, pw)), 1 / aimCurve);
          }

          // Crisp, natural human thumb slider movement on the top baseline
          function glideSlider(v0, v1, durMs, onDone) {
            var dist = Math.abs(v1 - v0);
            var naturalDur = Math.max(180, Math.min(420, 140 + dist * 320));
            var d = Math.max(160, capMs(naturalDur, 140));
            var t0 = performance.now();
            function step(now) {
              if (!aliveOk()) { BOT.busy = false; return; }
              var t = Math.min(1, (now - t0) / d);
              var ease = 0.5 - 0.5 * Math.cos(t * Math.PI);
              bar.set('top', v0 + (v1 - v0) * ease, true);
              if (t < 1) {
                BOT.raf = requestAnimationFrame(step);
              } else {
                BOT.raf = 0;
                bar.set('top', v1, true);
                onDone();
              }
            }
            BOT.raf = requestAnimationFrame(step);
          }

          // Realistic human "preview aim, realize another spot is cleaner, release/cancel aim"
          function previewAndCancelAim(vPos, previewUx, previewUy, previewPower, onDone) {
            if (timeLeft() < 3600 || !window.GameAimUI || !GameAimUI.demo) { onDone(); return; }
            var psx = 0.2315 + vPos * (0.7655 - 0.2315);
            var psy = 0.1668;
            var pullTarget = powerToPull(Math.max(0.28, Math.min(0.66, (previewPower || 0.55) * 0.85)));
            var baseA = Math.atan2(previewUy, previewUx);
            var drift = (Math.random() < 0.5 ? 1 : -1) * botRand(0.04, 0.08);
            var pDur = capMs(botRand(340, 520), 200);
            var t0 = performance.now();

            function animPrev(now) {
              if (!aliveOk()) {
                if (GameAimUI.demoStop) GameAimUI.demoStop();
                BOT.busy = false;
                return;
              }
              var t = Math.min(1, (now - t0) / pDur);
              var pull = aimDead + (pullTarget - aimDead) * (1 - Math.pow(1 - t, 2.2));
              var ang = baseA + drift * (1 - t);
              GameAimUI.demo(psx - Math.cos(ang) * pull, psy - Math.sin(ang) * pull);
              if (t < 1) {
                BOT.raf = requestAnimationFrame(animPrev);
              } else {
                BOT.raf = 0;
                botTimer(function () {
                  if (!aliveOk()) {
                    if (GameAimUI.demoStop) GameAimUI.demoStop();
                    BOT.busy = false;
                    return;
                  }
                  if (GameAimUI.demoStop) GameAimUI.demoStop();
                  botTimer(function () {
                    if (!aliveOk()) { BOT.busy = false; return; }
                    onDone();
                  }, capMs(botRand(100, 180), 50));
                }, capMs(botRand(120, 220), 60));
              }
            }
            BOT.raf = requestAnimationFrame(animPrev);
          }

          // Final confident aim pull-back (1.0s to 1.5s), angle fine-tuning & clean release!
          function executeFinalAimAndFire(targetV) {
            if (!aliveOk()) { BOT.busy = false; return; }
            if (window.GameStrikerFree && GameStrikerFree.check) GameStrikerFree.check();
            var actualSx = 0.2315 + targetV * (0.7655 - 0.2315);
            var actualSy = 0.1668;
            bar.set('top', targetV, true);

            // Slight natural thumb pause between releasing slider and touching striker to aim
            botTimer(function () {
              if (!aliveOk()) { BOT.busy = false; return; }

              var aimScale = Math.max(0.78, Math.min(1.22, hp.avgAimMs / 1180));
              var aimDur = (diff === 'easy'
                ? botRand(750, 1080)
                : (diff === 'hard' ? botRand(1050, 1450) : botRand(880, 1250))) * aimScale;
              aimDur = capMs(aimDur, 380);

              // Natural human pre-aim dispersion (applied BEFORE aim animation so arrow matches shot)
              var clampedPocketRate = Math.max(0.38, Math.min(0.82, hp.pocketRate));
              var baseSigma = 0.010 + (1 - clampedPocketRate) * 0.042;
              var distFactor = 0.78 + 0.55 * Math.max(0, Math.min(1.2, (((plan.d1 || 0.4) + (plan.d2 || 0.4)) - 0.35) / 0.85));
              var cutCos = Math.max(0.25, Math.min(1, plan.cosCut != null ? plan.cosCut : 0.9));
              var cutFactor = 0.80 + 0.90 * (1 - cutCos);
              var typeFactor = 1.0;
              if (plan.isRebound || plan.isBank) typeFactor = 1.55;
              else if (plan.isCombo) typeFactor = 1.40;
              else if (plan.isBreak) typeFactor = 0.95;
              else if (diff === 'hard') typeFactor = 1.28;
              else if (diff === 'easy') typeFactor = 0.68;
              if (plan.isCover) typeFactor *= 0.85;
              var sigmaAng = Math.min(0.065, baseSigma * distFactor * cutFactor * typeFactor);
              var errAng = Math.max(-2.1 * sigmaAng, Math.min(2.1 * sigmaAng, botGauss() * sigmaAng));
              var targetAng = Math.atan2(plan.uy, plan.ux) + errAng;
              var finalUx = Math.cos(targetAng), finalUy = Math.sin(targetAng);

              var sigmaPow = Math.max(0.025, Math.min(0.09, hp.powerSpread * 0.36 + (plan.isBreak ? 0.02 : 0.01)));
              var errPow = Math.max(-0.11, Math.min(0.11, botGauss() * sigmaPow));
              var finalPower = Math.max(0.24, Math.min(0.96, plan.power + errPow));

              var fullPull = powerToPull(finalPower);
              var sweepSign = Math.random() < 0.5 ? 1 : -1;
              var initOff = diff === 'easy'
                ? sweepSign * botRand(0.014, 0.032)
                : sweepSign * (diff === 'hard' ? botRand(0.05, 0.10) : botRand(0.03, 0.065));
              var powerOvershoot = diff === 'easy' ? botRand(0.008, 0.022) : botRand(0.02, 0.05);
              var aimStart = performance.now();

              function animAim(now2) {
                if (!aliveOk()) {
                  if (window.GameAimUI && GameAimUI.demoStop) GameAimUI.demoStop();
                  BOT.busy = false;
                  return;
                }
                var t2 = Math.min(1, (now2 - aimStart) / aimDur);
                // Natural pull-back with tiny mid-pull overshoot that settles cleanly onto fullPull
                var baseEase = 1 - Math.pow(1 - t2, 2.3);
                var bump = Math.sin(t2 * Math.PI) * (1 - t2) * powerOvershoot;
                var pullFrac = Math.min(1.06, Math.max(0.14, 0.14 + 0.86 * baseEase + bump));
                var curPull = Math.min(aimR, aimDead + (fullPull - aimDead) * pullFrac);

                // Natural hand oscillation settling onto human targetAng
                var damp = Math.pow(1 - t2, 2.25);
                var freq = diff === 'hard' ? 1.65 : 1.25;
                var curAng = targetAng + initOff * damp * Math.cos(t2 * Math.PI * freq);
                var cux = Math.cos(curAng), cuy = Math.sin(curAng);

                if (window.GameAimUI && GameAimUI.demo) {
                  GameAimUI.demo(actualSx - cux * curPull, actualSy - cuy * curPull);
                }
                if (t2 < 1) {
                  BOT.raf = requestAnimationFrame(animAim);
                } else {
                  BOT.raf = 0;
                  if (window.GameAimUI && GameAimUI.demo) {
                    GameAimUI.demo(actualSx - finalUx * fullPull, actualSy - finalUy * fullPull);
                  }
                  if (window.GameAimUI && GameAimUI.demoStop) GameAimUI.demoStop();
                  BOT.busy = false;
                  lastBotPlan = plan;
                  if (GS && GS.remoteFire) {
                    GS.remoteFire(actualSx, actualSy, finalUx, finalUy, finalPower);
                  } else if (GS && GS.fire) {
                    GS.fire(finalUx, finalUy, finalPower);
                  }
                }
              }
              BOT.raf = requestAnimationFrame(animAim);
            }, capMs(diff === 'easy' ? botRand(60, 110) : botRand(90, 160), 50));
          }

          // Decide natural human baseline choreography: snappy and focused
          var startV = bar.get('top');
          var targetV = Math.max(0, Math.min(1, plan.v));
          var alts = Array.isArray(plan.altShots) ? plan.altShots : [];
          var alt1 = alts.length > 0 ? alts[0] : null;

          function moveToTargetAndShoot(fromV) {
            glideSlider(fromV, targetV, 0, function () {
              executeFinalAimAndFire(targetV);
            });
          }

          if (diff === 'easy') {
            // Direct confident slide -> aim -> shoot!
            moveToTargetAndShoot(startV);
          } else if (alt1 && diff === 'hard' && Math.random() < 0.40 && timeLeft() > 4500) {
            // Quick alternative glance without taking excess time
            glideSlider(startV, alt1.v, 0, function () {
              botTimer(function () {
                if (!aliveOk()) { BOT.busy = false; return; }
                previewAndCancelAim(alt1.v, alt1.ux, alt1.uy, alt1.power, function () {
                  moveToTargetAndShoot(alt1.v);
                });
              }, capMs(botRand(70, 130), 40));
            });
          } else {
            moveToTargetAndShoot(startV);
          }
        }, extraReadMs);
      });
    }

    botTimer(function () { waitReady(0); }, 240);
  }

  function applyBotHudProfiles() {
    if (!BOT.active) return;
    var prof = BOT_CFG.gm2000;
    var me = playerPublicProfile();
    var myColor = (window.GameRules && GameRules.colors && GameRules.colors.bottom) || 'white';
    var botColor = myColor === 'white' ? 'black' : 'white';

    function setBotHudBox(id, name, avIdx, puckColor) {
      var box = $(id);
      if (!box) return;
      var nmEl = box.querySelector('.mp-nm');
      if (nmEl) { nmEl.removeAttribute('data-i'); nmEl.textContent = String(name || '').slice(0, 14); }
      var img = box.querySelector('.mp-av-photo');
      if (!img) {
        var av = box.querySelector('.mp-av');
        if (av && av.parentNode) {
          img = document.createElement('img');
          img.className = 'mp-av-photo';
          img.alt = '';
          box.insertBefore(img, av);
        }
      }
      var gameAv = getProfileAvatars()[avIdx] || '';
      if (img) {
        if (gameAv) {
          img.src = gameAv;
          img.style.display = 'block';
          img.style.top = box.querySelector('.mp-av') ? box.querySelector('.mp-av').offsetTop + 'px' : '0px';
          img.style.width = 'var(--av)';
          img.style.height = 'var(--av)';
          img.style.left = '50%';
          img.style.transform = 'translateX(-50%)';
        } else {
          img.style.display = 'none';
        }
      }
      var circle = box.querySelector('.mp-sc svg circle');
      if (circle) {
        circle.setAttribute('fill', puckColor === 'white' ? '#f7ecdc' : '#2b2b2e');
        circle.setAttribute('stroke', puckColor === 'white' ? '#bda588' : '#0c0c0d');
      }
    }

    var myAvIdx = Number(String(me.avatarId || 'av0').replace(/\D/g, '')) || 0;
    setBotHudBox('mp2', me.name || tt('you_lbl'), myAvIdx, myColor);
    setBotHudBox('mp1', tt(prof.labelKey), prof.avatarIdx, botColor);
    refreshHudScores();
  }

  function restoreOfflineHudProfiles() {
    var mp1 = $('mp1'), mp2 = $('mp2');
    [mp1, mp2].forEach(function (box) {
      if (!box) return;
      var img = box.querySelector('.mp-av-photo');
      if (img) img.style.display = 'none';
    });
    if (mp1) {
      var nm1 = mp1.querySelector('.mp-nm');
      if (nm1) nm1.textContent = tt('opp_lbl');
    }
    if (mp2) {
      var nm2 = mp2.querySelector('.mp-nm');
      if (nm2) nm2.textContent = tt('you_lbl');
    }
  }

  function ensureBotModal() {
    if (botPop) return botPop;
    botPop = document.createElement('div');
    botPop.id = 'botPop';
    botPop.className = 'cf-pop';
    botPop.setAttribute('aria-hidden', 'true');
    botPop.innerHTML =
      '<div class="cf-card">' +
        '<button type="button" class="cf-x" id="botX" aria-label="Close">&#10005;</button>' +
        '<h3 class="cf-title" id="botTitle"></h3>' +
        '<div class="cf-body">' +
          '<div class="cf-pills" id="botModes">' +
            '<button type="button" class="cf-pill" data-m="disc">Disc Pool</button>' +
            '<button type="button" class="cf-pill on" data-m="carrom">Carrom</button>' +
            '<button type="button" class="cf-pill" data-m="freestyle">Freestyle</button>' +
          '</div>' +
          '<div class="bot-gm-card">' +
            '<div class="bot-gm-top">' +
              '<div class="bot-ico">🎯</div>' +
              '<div class="bot-txt">' +
                '<div class="bot-nm" id="botGmNm"></div>' +
                '<div class="bot-elo" id="botGmElo" style="display:none;"></div>' +
              '</div>' +
            '</div>' +
            '<div class="bot-desc" id="botGmDesc"></div>' +
            '<div class="bot-gm-stats">' +
              '<span id="botGmPrizeLbl"></span>' +
              '<span class="bot-rw">+300 🪙 &bull; +2 💎 &bull; +250 XP</span>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="cf-btn gr" id="botStartBtn"></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(botPop);

    var selMode = 'carrom';
    var selTier = 0;
    botPop.querySelector('#botX').onclick = function () { closeModal(botPop); };
    botPop.onclick = function (e) { if (e.target === botPop) closeModal(botPop); };

    botPop.querySelector('#botModes').onclick = function (e) {
      var b = e.target.closest('.cf-pill');
      if (!b) return;
      selMode = b.getAttribute('data-m') || 'carrom';
      [].forEach.call(botPop.querySelectorAll('#botModes .cf-pill'), function (p) {
        p.classList.toggle('on', p === b);
      });
    };

    botPop.querySelector('#botStartBtn').onclick = function () {
      closeModal(botPop);
      var ft = $('ft');
      if (ft) { ft.classList.remove('open'); ft.setAttribute('aria-hidden', 'true'); }
      startBotMatch(selMode, 'gm2000', selTier);
    };

    botPop._open = function (mode, tier) {
      selMode = (mode === 'disc' || mode === 'freestyle') ? mode : 'carrom';
      selTier = tier || 0;
      [].forEach.call(botPop.querySelectorAll('#botModes .cf-pill'), function (p) {
        p.classList.toggle('on', p.getAttribute('data-m') === selMode);
      });
      botPop.querySelector('#botTitle').textContent = '🎯 ' + tt('bot_title');
      botPop.querySelector('#botGmNm').textContent = tt('bot_gm');
      var elo = botPop.querySelector('#botGmElo');
      if (elo) { elo.style.display = 'none'; elo.textContent = ''; }
      botPop.querySelector('#botGmDesc').textContent = tt('bot_gm_desc');
      botPop.querySelector('#botGmPrizeLbl').textContent = tt('mc_prize');
      botPop.querySelector('#botStartBtn').textContent = '🎯 ' + tt('bot_play_btn');
      openModal(botPop);
    };
    return botPop;
  }

  function startBotMatch(mode, level, tier) {
    botCancelPending();
    S.active = false;
    S.feeCharged = false;
    S.matchId = ++S.matchCounter;
    window.isOnlineMatch = false;

    BOT.active = true;
    BOT.level = 'gm2000';
    BOT.mode = (mode === 'disc' || mode === 'freestyle') ? mode : 'carrom';
    BOT.tier = tier | 0;

    var prof = BOT_CFG.gm2000;
    var match = $('offMatch');
    if (!match) return;
    match.classList.remove('cf-online');
    match.classList.add('cf-bot');

    if (!$('omNetTag')) {
      var tag = document.createElement('div');
      tag.id = 'omNetTag';
      match.appendChild(tag);
    }
    var modeLabel = BOT.mode === 'disc' ? 'DISC POOL' : (BOT.mode === 'freestyle' ? 'FREESTYLE' : 'CARROM');
    $('omNetTag').textContent = prof.icon + ' ' + tt('bot_tag') + ' • ' + modeLabel;

    if (window.GameRules && GameRules.colors) {
      GameRules.colors.bottom = 'white';
      GameRules.colors.top = 'black';
    }
    if (window.GameNet) {
      GameNet.offlineMode = BOT.mode;
      document.dispatchEvent(new CustomEvent('offlinemode', { detail: { mode: BOT.mode } }));
    }

    var rp = $('resPage');
    if (rp) {
      rp.classList.remove('on');
      rp.setAttribute('aria-hidden', 'true');
    }

    if (match.classList.contains('on')) {
      if (window.GameModes && GameModes.rematchRack) GameModes.rematchRack();
      if (window.GameStrikerBar && GameStrikerBar.turn) GameStrikerBar.turn('bottom');
      if (window.OfflineTurnClock && OfflineTurnClock.start) OfflineTurnClock.start('bottom');
      applyBotHudProfiles();
    } else {
      match.classList.add('on');
      match.setAttribute('aria-hidden', 'false');
    }

    setTimeout(function () {
      if (!BOT.active) return;
      applyBotHudProfiles();
      if (window.GameHint && GameHint.say) GameHint.say(tt('your_turn'));
    }, 350);
  }

  function playerPublicProfile() {
    var st = collectState();
    return {
      uid: st.uid,
      name: st.displayName,
      avatarId: st.avatarId,
      frameId: st.frameId,
      photoURL: st.photoURL || '',
      level: st.level,
      striker: st.equippedStriker,
      power: st.powerIndex,
      puck: st.puckIndex
    };
  }

  function ensureChoicePop() {
    if (choicePop) return choicePop;
    choicePop = document.createElement('div');
    choicePop.id = 'onlineChoicePop';
    choicePop.className = 'cf-pop';
    choicePop.setAttribute('aria-hidden', 'true');
    choicePop.innerHTML =
      '<div class="cf-card">' +
        '<button type="button" class="cf-x" id="ocX" aria-label="Close">&#10005;</button>' +
        '<h3 class="cf-title" id="ocTitle"></h3>' +
        '<div class="cf-body">' +
          '<button type="button" class="cf-btn gd" id="ocBot"></button>' +
          '<button type="button" class="cf-btn sl" id="ocOffline"></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(choicePop);
    choicePop.querySelector('#ocX').onclick = function () { closeModal(choicePop); };
    choicePop.onclick = function (e) { if (e.target === choicePop) closeModal(choicePop); };

    choicePop.querySelector('#ocBot').onclick = function () {
      closeModal(choicePop);
      ensureBotModal()._open(pendingChoice.mode, pendingChoice.tier);
    };

    choicePop.querySelector('#ocOffline').onclick = function () {
      var m = pendingChoice.mode;
      closeModal(choicePop);
      var ft = $('ft');
      if (ft) { ft.classList.remove('open'); ft.setAttribute('aria-hidden', 'true'); }
      startOfflineMatch(m);
    };
    return choicePop;
  }

  function startOfflineMatch(m) {
    botStop();
    S.active = false;
    S.matchId = ++S.matchCounter;
    window.isOnlineMatch = false;
    var match = $('offMatch');
    if (match) {
      match.classList.remove('cf-online');
      match.classList.remove('cf-bot');
    }
    restoreOfflineHudProfiles();
    if (window.GameRules && GameRules.colors) {
      GameRules.colors.bottom = 'white';
      GameRules.colors.top = 'black';
    }
    if (window.GameNet) {
      GameNet.offlineMode = m;
      document.dispatchEvent(new CustomEvent('offlinemode', { detail: { mode: m } }));
    }
    if (match) {
      match.classList.add('on');
      match.setAttribute('aria-hidden', 'false');
    }
  }

  function openModeChooser(mode, tierIdx, tierRow) {
    ensureChoicePop();
    pendingChoice = { mode: mode || 'carrom', tier: tierIdx | 0, data: tierRow || ['PARIS', 'Stage', '#df780c', '400', '200'] };
    var row = pendingChoice.data;
    choicePop.querySelector('#ocTitle').textContent = (row[0] || '') + ' \u2014 ' + tt('mc_title');
    choicePop.querySelector('#ocBot').textContent = '\ud83c\udfaf ' + tt('mc_bot');
    choicePop.querySelector('#ocOffline').textContent = '\ud83d\udcf1 ' + tt('mc_offline');
    openModal(choicePop);
  }

  function refreshHudScores() {
    var mp1b = document.querySelector('#mp1 .mp-sc b');
    var mp2b = document.querySelector('#mp2 .mp-sc b');
    if (!mp1b || !mp2b) return;
    if (window.GameModes && GameModes.mode() === 'freestyle' && GameModes.score) {
      var sc = GameModes.score();
      mp1b.textContent = String(sc.top || 0);
      mp2b.textContent = String(sc.bottom || 0);
      return;
    }
    if (window.GameRules && GameRules.state) {
      var st = GameRules.state();
      mp1b.textContent = String(st.pocketed.top || 0);
      mp2b.textContent = String(st.pocketed.bottom || 0);
    }
  }

  var CarromOnline = {
    isActive: function () { return false; },
    isBotActive: function () { return BOT.active; },
    canInteract: function () {
      if (BOT.active) {
        return !window.GameStrikerBar || GameStrikerBar.active === 'bottom';
      }
      return true;
    },
    openModeChooser: openModeChooser,
    openFriends: function () { showToast(tt('online_disabled')); },
    openBot: function (mode, tier) { ensureBotModal()._open(mode || 'carrom', tier || 0); },
    onAimMove: function () {},
    onAimCancel: function () {},
    leaveMatch: function () {
      if (BOT.active) {
        botStop();
        restoreOfflineHudProfiles();
      }
      S.active = false;
      window.isOnlineMatch = false;
      var m = $('offMatch');
      if (m) {
        m.classList.remove('cf-online');
        m.classList.remove('cf-bot');
      }
    }
  };
  window.CarromOnline = CarromOnline;

  /* Wire gameplay hooks cleanly */
  function hookOnlineGameplay() {
    // 1. Friends Nav Button -> 1v1 online system is disabled
    var fNav = document.querySelector('#home .h-nav [data-nav="friends"]');
    if (fNav) {
      fNav.setAttribute('data-soon', '1');
      fNav.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        showToast(tt('online_disabled'));
      }, true);
    }

    var humanTurnAt = Date.now();
    var humanAimDownAt = 0;
    var pendingHumanObs = null;

    var boardEl = $('omBoard');
    if (boardEl) {
      boardEl.addEventListener('pointerdown', function () {
        if ((!BOT.active || (bar && bar.active === 'bottom')) && !document.body.classList.contains('tut-on')) {
          humanAimDownAt = Date.now();
        }
      }, true);
    }
    [].forEach.call(document.querySelectorAll('.sbar'), function (sb) {
      sb.addEventListener('pointerdown', function () {
        if ((!BOT.active || (bar && bar.active === 'bottom')) && !document.body.classList.contains('tut-on')) {
          if (!humanTurnAt) humanTurnAt = Date.now();
        }
      }, true);
    });

    // 2. AI Bot turn triggers + Human turn timing
    var bar = window.GameStrikerBar;
    if (bar) {
      var prevTurn = bar.turn;
      if (typeof prevTurn === 'function') {
        bar.turn = function (side) {
          var res = prevTurn.apply(bar, arguments);
          var cur = bar.active;
          if (!BOT.active || cur === 'bottom') {
            humanTurnAt = Date.now();
            humanAimDownAt = 0;
          }
          if (BOT.active) {
            if (cur === 'top') {
              botScheduleTurn();
            } else {
              botCancelPending();
              if (window.GameHint && GameHint.say) GameHint.say(tt('your_turn'));
            }
          }
          return res;
        };
      }
    }

    var clock = window.OfflineTurnClock;
    if (clock && typeof clock.start === 'function') {
      var prevClockStart = clock.start;
      clock.start = function (side) {
        var res = prevClockStart.apply(clock, arguments);
        var activeSide = side || (bar && bar.active);
        if (!BOT.active || activeSide === 'bottom') {
          humanTurnAt = Date.now();
          humanAimDownAt = 0;
        }
        if (BOT.active) {
          if (activeSide === 'top') {
            botScheduleTurn();
          }
        }
        return res;
      };
    }

    function snapshotHumanPreShot(ux, uy, power) {
      if (botBrainState.locked || botBrainState.shotsObserved >= BOT_BRAIN_TARGET) return null;
      if (document.body.classList.contains('tut-on') || window.isOnlineMatch) return null;
      var activeSide = (bar && bar.active) || 'bottom';
      if (BOT.active && activeSide !== 'bottom') return null;

      var now = Date.now();
      var aimMs = humanAimDownAt > 0 ? Math.max(350, Math.min(5000, now - humanAimDownAt)) : 1180;
      var thinkBase = (humanAimDownAt > humanTurnAt && humanTurnAt > 0) ? humanAimDownAt : now;
      var thinkMs = humanTurnAt > 0 ? Math.max(400, Math.min(8000, thinkBase - humanTurnAt)) : 1450;
      humanAimDownAt = 0;

      var GP = window.GamePieces, GM = window.GameModes, R = window.GameRules;
      var coins = (GP && Array.isArray(GP.coins)) ? GP.coins : [];
      var aliveCount = 0, clusterCount = 0;
      for (var ci = 0; ci < coins.length; ci++) {
        var cc = coins[ci];
        if (!cc || !cc.alive || cc.sinkT >= 0) continue;
        aliveCount++;
        if (Math.hypot(cc.x - 0.5, cc.y - 0.509) < 0.155) clusterCount++;
      }
      var isBreak = (clusterCount >= 10 && aliveCount >= 11);

      var stEl = $('bStriker');
      var sx = 0.5, sy = activeSide === 'top' ? 0.1668 : 0.8502;
      if (boardEl && stEl) {
        var br = boardEl.getBoundingClientRect(), sr = stEl.getBoundingClientRect();
        if (br.width > 0) {
          sx = (sr.left + sr.width / 2 - br.left) / br.width;
          sy = (sr.top + sr.height / 2 - br.top) / br.width;
        }
      }
      var physSR = (window.GameStriker && GameStriker.tune && GameStriker.tune.has('SR')) ? GameStriker.tune.get('SR') : 0.0395;
      var isCut = false;
      var bestT = 99, bestCos = 1;
      for (var j = 0; j < coins.length; j++) {
        var c = coins[j];
        if (!c || !c.alive || c.sinkT >= 0) continue;
        var dx = c.x - sx, dy = c.y - sy;
        var proj = dx * ux + dy * uy;
        if (proj <= 0) continue;
        var perp = Math.abs(dx * uy - dy * ux);
        var hitR = physSR + (c.r || 0.028125);
        if (perp < hitR) {
          var tHit = proj - Math.sqrt(Math.max(0, hitR * hitR - perp * perp));
          if (tHit > 0 && tHit < bestT) {
            bestT = tHit;
            var hx = sx + ux * tHit, hy = sy + uy * tHit;
            var nLen = Math.hypot(c.x - hx, c.y - hy) || 1;
            bestCos = ux * ((c.x - hx) / nLen) + uy * ((c.y - hy) / nLen);
          }
        }
      }
      if (!isBreak && bestT < 99 && bestCos >= 0 && bestCos < 0.84) {
        isCut = true;
      }

      var curMode = (GM && GM.mode) ? GM.mode() : 'carrom';
      var prevPocketed = 0;
      if (curMode === 'freestyle' && GM && GM.score) {
        prevPocketed = Number(GM.score()[activeSide] || 0);
      } else if (R && R.state) {
        prevPocketed = Number(R.state().pocketed[activeSide] || 0);
      }
      var prevQueenState = (R && R.state) ? R.state().queen : 'ON_BOARD';

      return {
        power: power,
        isBreak: isBreak,
        isCut: isCut,
        thinkMs: thinkMs,
        aimMs: aimMs,
        side: activeSide,
        mode: curMode,
        prevPocketed: prevPocketed,
        prevQueenState: prevQueenState
      };
    }

    // 3. Fire shot wrapper + Human playstyle observer + End-of-shot Bot triggers & shot callouts
    var GS = window.GameStriker;
    if (GS) {
      var origFire = GS.fire;
      GS.fire = function (ux, uy, power) {
        if (BOT.active && !CarromOnline.canInteract()) return false;
        var preObs = snapshotHumanPreShot(ux, uy, power);
        var okFire = origFire.call(GS, ux, uy, power);
        if (okFire && preObs) pendingHumanObs = preObs;
        return okFire;
      };

      var prevEnd = GS.onShotEnd;
      GS.onShotEnd = function (info) {
        if (typeof prevEnd === 'function') prevEnd.call(GS, info);
        refreshHudScores();

        var obs = pendingHumanObs;
        pendingHumanObs = null;
        if (obs) {
          var R2 = window.GameRules, GM2 = window.GameModes;
          var foul = Boolean(info && info.strikerPocketed);
          var afterPocketed = obs.prevPocketed;
          if (obs.mode === 'freestyle' && GM2 && GM2.score) {
            afterPocketed = Number(GM2.score()[obs.side] || 0);
          } else if (R2 && R2.state) {
            afterPocketed = Number(R2.state().pocketed[obs.side] || 0);
          }
          var afterQueen = (R2 && R2.state) ? R2.state().queen : obs.prevQueenState;
          var pocketedGood = !foul && (
            afterPocketed > obs.prevPocketed ||
            (obs.prevQueenState === 'ON_BOARD' && afterQueen !== 'ON_BOARD')
          );
          var usedBank = !obs.isBreak && Boolean(
            info && info.strikerWallCollisions > 0 && (!info.firstImpact || (info.wallCollisions || 0) >= 3)
          );
          recordHumanShot({
            power: obs.power,
            isBreak: obs.isBreak,
            isCut: obs.isCut,
            usedBank: usedBank,
            pocketed: pocketedGood,
            foul: foul,
            thinkMs: obs.thinkMs,
            aimMs: obs.aimMs
          });
        }

        // Match praise callouts in top black banner: Multi Shot, Combo Shot, Rebound Shot, Sharp Cut, Nice Shot
        var nPockets = (info && info.pocketEntries) || 0;
        var meShooting = !(bar && bar.active === 'top');
        if (info && !info.strikerPocketed && nPockets > 0) {
          var callout = '';
          if (nPockets >= 3) {
            callout = tt('shot_multi');
          } else if (nPockets === 2) {
            callout = tt('shot_combo');
          } else {
            if (!meShooting && lastBotPlan) {
              if (lastBotPlan.isRebound || lastBotPlan.isBank) {
                callout = tt('shot_rebound');
              } else if (lastBotPlan.isCombo) {
                callout = tt('shot_combo');
              } else if (lastBotPlan.isCut) {
                callout = tt('shot_cut');
              } else {
                callout = tt('shot_nice');
              }
            } else {
              callout = tt('shot_nice');
            }
          }
          if (callout && window.GameHint) {
            if (GameHint.clear) GameHint.clear();
            if (GameHint.say) GameHint.say(callout);
          }
        }
        lastBotPlan = null;

        if (BOT.active) {
          setTimeout(function () {
            if (BOT.active && bar && bar.active === 'top' && !(window.GameModes && GameModes.isOver && GameModes.isOver())) {
              botScheduleTurn();
            }
          }, 520);
        }
      };
    }

    // 4. Leave Match button cleanly resets Bot/offline HUD
    var mmGo = $('mmGo');
    if (mmGo) {
      mmGo.addEventListener('click', function () {
        CarromOnline.leaveMatch(false);
      }, true);
    }
    var exitBtn = $('exitMatch');
    if (exitBtn) {
      exitBtn.addEventListener('click', function () {
        CarromOnline.leaveMatch(false);
      }, true);
    }

    var matchEl = $('offMatch');
    if (matchEl && window.MutationObserver) {
      var wasOpen = matchEl.classList.contains('on');
      new MutationObserver(function () {
        var isOpen = matchEl.classList.contains('on');
        if (isOpen && !wasOpen) {
          S.matchId = ++S.matchCounter;
          matchEl.classList.remove('cf-online');
          if (!BOT.active) matchEl.classList.remove('cf-bot');
        } else if (!isOpen && wasOpen) {
          if (BOT.active) {
            botStop();
            restoreOfflineHudProfiles();
          }
          matchEl.classList.remove('cf-bot');
          matchEl.classList.remove('cf-online');
        }
        wasOpen = isOpen;
      }).observe(matchEl, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* =====================================================================
     #3C: MATCH REWARDS, XP, RESULT PAGE & REMATCH
     ===================================================================== */
  function installResultEnhancements() {
    var rp = $('resPage');
    if (!rp || $('rpRewards')) return;
    var backBtn = $('rpBack');
    if (!backBtn) return;

    var rewards = document.createElement('div');
    rewards.id = 'rpRewards';
    rp.insertBefore(rewards, backBtn);

    var actRow = document.createElement('div');
    actRow.className = 'rp-actions';
    var rematch = document.createElement('button');
    rematch.id = 'rpRematch';
    rematch.type = 'button';
    rematch.textContent = tt('rematch');
    rp.insertBefore(actRow, backBtn);
    actRow.appendChild(rematch);
    actRow.appendChild(backBtn);

    rematch.onclick = function () {
      if (BOT.active) {
        startBotMatch(BOT.mode, BOT.level, BOT.tier);
      }
    };

    backBtn.addEventListener('click', function () {
      CarromOnline.leaveMatch(false);
    }, true);
  }

  function handleMatchWin(e) {
    botCancelPending();
    var detail = (e && e.detail) || {};
    var winner = detail.winner === 'top' ? 'top' : 'bottom';
    var key = [(BOT.active ? ('bot_' + BOT.level) : 'off'), S.matchId, detail.mode, winner].join(':');
    if (S.settledKey === key) return;
    S.settledKey = key;

    var won = winner === 'bottom';
    var coinsWon = 0, gemsWon = 0, xpGain = 0;
    var matchKind = BOT.active ? 'bot_match' : 'offline_match';

    internalRewardGrantDepth += 1;
    try {
      if (BOT.active) {
        var botProf = BOT_CFG.gm2000;
        coinsWon = won ? botProf.rewardCoins : 0;
        gemsWon = won ? (botProf.rewardGems || LAST_BOT_REWARD_GEMS) : 0;
        xpGain = won ? botProf.rewardXp : 30;
        if (won && coinsWon > 0 && window.GameHome && GameHome.addCoins) GameHome.addCoins(coinsWon);
        if (won && gemsWon > 0 && window.GameHome && GameHome.addGems) GameHome.addGems(gemsWon);
      } else {
        coinsWon = won ? 50 : 0;
        xpGain = won ? 60 : 20;
        if (won && window.GameHome && GameHome.addCoins) GameHome.addCoins(coinsWon);
      }
    } finally {
      internalRewardGrantDepth -= 1;
    }

    if (window.GameProfile) {
      if (GameProfile.addXP) GameProfile.addXP(xpGain);
      if (GameProfile.recordGame) GameProfile.recordGame(won, coinsWon);
    }
    if (window.GameAccounts && GameAccounts.logMatch) {
      GameAccounts.logMatch({ mode: detail.mode || 'carrom', won: won, score: (detail.score && detail.score.bottom) || 0 });
    }
    document.dispatchEvent(new CustomEvent('tokens:matchend', { detail: { won: won, left: false } }));

    // Record idempotent reward delta when offline or unauthenticated so it syncs safely on reconnect/login without double-add
    if (!isDeviceOnline() || !authState.signedIn) {
      var detId = ('m_' + sessionSalt + '_' + S.matchId + '_' + winner).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      var queued = enqueueOfflineReward({
        rewardId: detId,
        source: matchKind,
        coins: coinsWon,
        gems: gemsWon,
        xp: xpGain,
        wins: won ? 1 : 0,
        matchesPlayed: 1,
        earnedAt: Date.now()
      });
      if (queued && authState.signedIn && !isDeviceOnline() && (coinsWon > 0 || gemsWon > 0)) {
        showToast(tt('rew_saved_offline'));
      }
    }

    // Update #resPage UI rewards + Rematch button
    var rw = $('rpRewards'), rm = $('rpRematch');
    if (rw) {
      rw.innerHTML = '';
      if (coinsWon > 0) {
        var cp = document.createElement('span');
        cp.className = 'rp-rw-pill';
        cp.textContent = '+' + coinsWon.toLocaleString('en-US') + ' \ud83e\ude99';
        rw.appendChild(cp);
      }
      if (gemsWon > 0) {
        var gp = document.createElement('span');
        gp.className = 'rp-rw-pill';
        gp.textContent = '+' + gemsWon.toLocaleString('en-US') + ' \ud83d\udc8e';
        rw.appendChild(gp);
      }
      if (xpGain > 0) {
        var xpPill = document.createElement('span');
        xpPill.className = 'rp-rw-pill';
        xpPill.textContent = '+' + xpGain + ' XP';
        rw.appendChild(xpPill);
      }
      var streak = (window.GameXP && GameXP.winStreak) ? GameXP.winStreak() : 0;
      if (won && streak > 1) {
        var stPill = document.createElement('span');
        stPill.className = 'rp-rw-pill';
        stPill.textContent = '\ud83d\udd25 ' + streak;
        rw.appendChild(stPill);
      }
      rw.classList.toggle('on', rw.children.length > 0);
    }
    if (rm) {
      var canRematch = Boolean(BOT.active);
      rm.classList.toggle('on', canRematch);
      document.body.classList.toggle('cf-rematch-on', canRematch);
      rm.disabled = false;
      rm.textContent = tt('rematch');
    }

    // Update AI Bot result labels so real names appear on #resPage
    var wasBot = BOT.active;
    setTimeout(function () {
      var topNm = document.querySelector('#resPage .rp-p[data-s="top"] .rp-nm');
      var botNm = document.querySelector('#resPage .rp-p[data-s="bottom"] .rp-nm');
      if (wasBot) {
        var bp = BOT_CFG.gm2000;
        var meProf = playerPublicProfile();
        if (topNm) topNm.textContent = tt(bp.labelKey);
        if (botNm) botNm.textContent = meProf.name || tt('you_lbl');
      }
    }, 1050);

    syncToCloud(true);
  }

  /* =====================================================================
     PARENT MESSAGE LISTENER
     ===================================================================== */
  window.addEventListener('message', function (event) {
    if (event.origin !== window.location.origin) return;
    var msg = event.data;
    if (!msg || typeof msg !== 'object') return;

    switch (msg.type) {
      case 'cf:auth_state':
      case 'cf:auth_result': {
        if (pendingGoogleLogin) {
          pendingGoogleLogin = false;
          var cn = $('connecting');
          if (cn) { cn.classList.remove('on'); cn.setAttribute('aria-hidden', 'true'); }
        }
        if (msg.type === 'cf:auth_result' && !msg.ok) {
          if (!msg.cancelled) showToast(tt('g_fail'));
          return;
        }
        authState.signedIn = Boolean(msg.signedIn);
        authState.user = msg.user || null;
        var cloudPhoto = (msg.cloudSave && msg.cloudSave.photoURL) || '';
        var userPhoto = (authState.user && authState.user.photoURL) || '';
        var pUrl = isDeviceOnline() ? (userPhoto || cloudPhoto || '') : (cloudPhoto || userPhoto || '');
        if (pUrl) {
          window.GameGooglePhoto = pUrl;
          try { localStorage.setItem('cf_google_photo', pUrl); } catch (_) {}
        } else {
          try {
            var cached = localStorage.getItem('cf_google_photo');
            if (cached) window.GameGooglePhoto = cached;
          } catch (_) {}
        }
        if (msg.signedIn) {
          if (window.GameGooglePhoto && window.GameProfile && typeof GameProfile.setGooglePhoto === 'function') {
            GameProfile.setGooglePhoto(window.GameGooglePhoto, false);
          }
          applyCloudStateToGame(msg.user, msg.cloudSave || collectState());
          flushPendingOfflineRewards();
        } else {
          lastCloudSaveSnapshot = null;
        }
        break;
      }

      case 'cf:google_photo_updated': {
        var photo = msg.photoURL || '';
        if (photo) {
          var fresh = photo;
          if (fresh.indexOf('t=') < 0) {
            fresh = fresh + (fresh.indexOf('?') >= 0 ? '&' : '?') + 't=' + Date.now();
          }
          window.GameGooglePhoto = fresh;
          try { localStorage.setItem('cf_google_photo', fresh); } catch (_) {}
          if (window.GameProfile && typeof GameProfile.setGooglePhoto === 'function') {
            GameProfile.setGooglePhoto(fresh, Boolean(msg.selectAvatar));
          }
          if (!msg.selectAvatar && authState.signedIn && lastCloudSaveSnapshot) {
            var prevBase = String(lastCloudSaveSnapshot.photoURL || '').replace(/([?&])t=\d+/g, '$1').replace(/[?&]$/, '');
            var nextBase = String(fresh).replace(/([?&])t=\d+/g, '$1').replace(/[?&]$/, '');
            if (nextBase && nextBase !== prevBase) {
              lastCloudSaveSnapshot.photoURL = fresh;
              syncToCloud(false);
            }
          }
        }
        document.dispatchEvent(new CustomEvent('cf:photo_refresh_done', { detail: { photo: photo, ok: msg.ok } }));
        break;
      }

      case 'cf:request_offline_rewards_flush': {
        flushPendingOfflineRewards();
        break;
      }

      case 'cf:rewards_synced': {
        var doneIds = [];
        if (Array.isArray(msg.claimedIds)) doneIds = doneIds.concat(msg.claimedIds);
        if (Array.isArray(msg.alreadyClaimedIds)) doneIds = doneIds.concat(msg.alreadyClaimedIds);
        if (doneIds.length) markRewardsClaimed(doneIds);
        if (msg.cloudSave) {
          applyCloudStateToGame(authState.user, msg.cloudSave);
        }
        var cAdd = Number(msg.totalCoinsAdded) || 0;
        var gAdd = Number(msg.totalGemsAdded) || 0;
        if (cAdd > 0 || gAdd > 0) {
          var parts = [];
          if (cAdd > 0) parts.push('+' + cAdd.toLocaleString('en-US') + ' \ud83e\ude99');
          if (gAdd > 0) parts.push('+' + gAdd.toLocaleString('en-US') + ' \ud83d\udc8e');
          showToast(tt('rew_synced').replace('{parts}', parts.join(' \u2022 ')));
        }
        break;
      }

      case 'cf:leaderboard_data': {
        renderLeaderboard(msg);
        break;
      }

      case 'cf:pwa_state': {
        pwaState.canInstall = Boolean(msg.canInstall);
        pwaState.isInstalled = Boolean(msg.isInstalled);
        pwaState.isIOS = Boolean(msg.isIOS);
        pwaState.hasUpdate = Boolean(msg.hasUpdate);
        refreshPwaInstallRow();
        break;
      }

      case 'cf:pwa_update_checked': {
        if (msg.hasUpdate) {
          showToast(tt('pwa_upd_ready'));
        } else {
          showToast(tt('pwa_upd_latest'));
        }
        break;
      }
    }
  });

  /* HTML Game Downloader (100% standalone offline single file) */
  function saveHtmlBlob(textOrBlob) {
    var blob = textOrBlob instanceof Blob ? textOrBlob : new Blob([textOrBlob], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'Carrom_Fair.html';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 600);
  }

  function triggerHtmlDownload() {
    showToast(tt('dl_toast'));
    if (typeof fetch === 'function' && window.location.protocol !== 'file:') {
      fetch('/api/download-html', { credentials: 'same-origin' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.blob();
        })
        .then(function (blob) {
          saveHtmlBlob(blob);
        })
        .catch(function () {
          try {
            saveHtmlBlob('<!DOCTYPE html>\n' + document.documentElement.outerHTML);
          } catch (_) {
            var a = document.createElement('a');
            a.href = '/api/download-html';
            a.download = 'Carrom_Fair.html';
            document.body.appendChild(a);
            a.click();
            setTimeout(function () { if (a.parentNode) a.parentNode.removeChild(a); }, 150);
          }
        });
      return;
    }

    try {
      saveHtmlBlob('<!DOCTYPE html>\n' + document.documentElement.outerHTML);
    } catch (e) {
      console.error('Download error:', e);
    }
  }

  function wireDownloadButton() {
    var sc = document.querySelector('#settingsPage .st-sc');
    if (!sc) return;
    if ($('stRowDownload')) return;

    var row = document.createElement('div');
    row.className = 'st-row';
    row.id = 'stRowDownload';

    var lb = document.createElement('div');
    lb.className = 'st-lb';
    lb.id = 'stDlLabel';
    lb.textContent = tt('dl_game');

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'st-b';
    btn.id = 'stDlBtn';
    btn.style.background = 'linear-gradient(180deg, #2fd8a0, #0da673)';
    btn.style.setProperty('--dk', '#086345');
    btn.style.setProperty('--sh', '#043625');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="width:calc(32*var(--e,1px));height:calc(32*var(--e,1px));">' +
        '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>' +
        '<polyline points="7 10 12 15 17 10"/>' +
        '<line x1="12" y1="15" x2="12" y2="3"/>' +
      '</svg>' +
      '<span id="stDlBtnTxt">' + tt('dl_btn') + '</span>';

    btn.onclick = function () {
      triggerHtmlDownload();
    };

    row.appendChild(lb);
    row.appendChild(btn);

    var info = sc.querySelector('.st-info') || sc.querySelector('#stAccRow');
    if (info) sc.insertBefore(row, info);
    else sc.appendChild(row);

    document.addEventListener('langchange', function () {
      var lEl = $('stDlLabel'), bEl = $('stDlBtnTxt');
      if (lEl) lEl.textContent = tt('dl_game');
      if (bEl) bEl.textContent = tt('dl_btn');
    });
  }

  function wireMenuDownloadButton() {
    var menu = $('mmMenu');
    if (!menu || $('mmDownload')) return;
    var btn = document.createElement('button');
    btn.id = 'mmDownload';
    btn.type = 'button';
    btn.setAttribute('role', 'menuitem');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="#65f45b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="width:24px;height:24px;flex:none;">' +
        '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>' +
        '<polyline points="7 10 12 15 17 10"/>' +
        '<line x1="12" y1="15" x2="12" y2="3"/>' +
      '</svg>' +
      '<span id="mmDlTxt">' + tt('dl_game') + '</span>';
    btn.onclick = function () {
      var sh = $('mmShade');
      if (sh) sh.click();
      triggerHtmlDownload();
    };
    var lv = $('mmLv');
    if (lv) menu.insertBefore(btn, lv);
    else menu.appendChild(btn);

    document.addEventListener('langchange', function () {
      var t = $('mmDlTxt');
      if (t) t.textContent = tt('dl_game');
    });
  }

  /* PWA Install & Update Check rows in Settings */
  var pwaState = { canInstall: false, isInstalled: false, isIOS: false, hasUpdate: false };

  function refreshPwaInstallRow() {
    var row = $('stRowPwaInstall');
    if (!row) return;
    var show = !pwaState.isInstalled && (pwaState.canInstall || pwaState.isIOS);
    row.style.display = show ? 'flex' : 'none';
  }

  function wirePwaSettingsRows() {
    var sc = document.querySelector('#settingsPage .st-sc');
    if (!sc) return;

    if (!$('stRowPwaUpdate')) {
      var updRow = document.createElement('div');
      updRow.className = 'st-row';
      updRow.id = 'stRowPwaUpdate';

      var updLb = document.createElement('div');
      updLb.className = 'st-lb';
      updLb.id = 'stPwaUpdLabel';
      updLb.textContent = tt('pwa_upd_lbl');

      var updBtn = document.createElement('button');
      updBtn.type = 'button';
      updBtn.className = 'st-b';
      updBtn.id = 'stPwaUpdBtn';
      updBtn.style.background = 'linear-gradient(180deg, #ffcf40, #d87a00)';
      updBtn.style.setProperty('--dk', '#8a4300');
      updBtn.style.setProperty('--sh', '#4a2100');
      updBtn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="width:calc(30*var(--e,1px));height:calc(30*var(--e,1px));">' +
          '<polyline points="23 4 23 10 17 10"/>' +
          '<path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>' +
        '</svg>' +
        '<span id="stPwaUpdBtnTxt">' + tt('pwa_upd_btn') + '</span>';

      updBtn.onclick = function () {
        showToast(tt('pwa_upd_checking'));
        postParent({ type: 'cf:pwa_check_update' });
      };

      updRow.appendChild(updLb);
      updRow.appendChild(updBtn);

      var dlRow = $('stRowDownload') || sc.querySelector('.st-info') || sc.querySelector('#stAccRow');
      if (dlRow) sc.insertBefore(updRow, dlRow);
      else sc.appendChild(updRow);
    }

    if (!$('stRowPwaInstall')) {
      var instRow = document.createElement('div');
      instRow.className = 'st-row';
      instRow.id = 'stRowPwaInstall';
      instRow.style.display = 'none';

      var instLb = document.createElement('div');
      instLb.className = 'st-lb';
      instLb.id = 'stPwaInstLabel';
      instLb.textContent = tt('pwa_install_lbl');

      var instBtn = document.createElement('button');
      instBtn.type = 'button';
      instBtn.className = 'st-b';
      instBtn.id = 'stPwaInstBtn';
      instBtn.style.background = 'linear-gradient(180deg, #62a8ff, #1f68e0)';
      instBtn.style.setProperty('--dk', '#0d3d91');
      instBtn.style.setProperty('--sh', '#071f4a');
      instBtn.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="width:calc(30*var(--e,1px));height:calc(30*var(--e,1px));">' +
          '<rect x="5" y="2" width="14" height="20" rx="2" ry="2"/>' +
          '<line x1="12" y1="18" x2="12.01" y2="18"/>' +
        '</svg>' +
        '<span id="stPwaInstBtnTxt">' + tt('pwa_install_btn') + '</span>';

      instBtn.onclick = function () {
        postParent({ type: 'cf:pwa_install' });
      };

      instRow.appendChild(instLb);
      instRow.appendChild(instBtn);

      var anchor = $('stRowPwaUpdate') || $('stRowDownload') || sc.querySelector('.st-info');
      if (anchor) sc.insertBefore(instRow, anchor);
      else sc.appendChild(instRow);
      refreshPwaInstallRow();
    }

    document.addEventListener('langchange', function () {
      var l1 = $('stPwaUpdLabel'), b1 = $('stPwaUpdBtnTxt');
      var l2 = $('stPwaInstLabel'), b2 = $('stPwaInstBtnTxt');
      if (l1) l1.textContent = tt('pwa_upd_lbl');
      if (b1) b1.textContent = tt('pwa_upd_btn');
      if (l2) l2.textContent = tt('pwa_install_lbl');
      if (b2) b2.textContent = tt('pwa_install_btn');
    });
  }

  var offlinePlayPop = null;
  function openOfflinePlayChooser() {
    if (!offlinePlayPop) {
      offlinePlayPop = document.createElement('div');
      offlinePlayPop.id = 'cfOfflinePlayPop';
      offlinePlayPop.className = 'cf-pop';
      offlinePlayPop.setAttribute('aria-hidden', 'true');
      offlinePlayPop.innerHTML =
        '<div class="cf-card">' +
          '<button type="button" class="cf-x" id="cfOffX" aria-label="Close">&#10005;</button>' +
          '<h3 class="cf-title" id="cfOffTitle"></h3>' +
          '<div class="cf-body">' +
            '<p class="mm-sub" id="cfOffSub" style="margin:0 0 10px;"></p>' +
            '<button type="button" class="cf-btn gd" id="cfOffBot"></button>' +
            '<button type="button" class="cf-btn sl" id="cfOffLocal"></button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(offlinePlayPop);
      offlinePlayPop.querySelector('#cfOffX').onclick = function () { closeModal(offlinePlayPop); };
      offlinePlayPop.onclick = function (e) { if (e.target === offlinePlayPop) closeModal(offlinePlayPop); };
      offlinePlayPop.querySelector('#cfOffBot').onclick = function () {
        closeModal(offlinePlayPop);
        var np = $('netPop');
        if (np) { np.classList.remove('on'); np.setAttribute('aria-hidden', 'true'); }
        ensureBotModal()._open('carrom', 0);
      };
      offlinePlayPop.querySelector('#cfOffLocal').onclick = function () {
        closeModal(offlinePlayPop);
        var np = $('netPop');
        if (np) { np.classList.remove('on'); np.setAttribute('aria-hidden', 'true'); }
        if (window.GameNet && GameNet.chooseOffline) {
          GameNet.chooseOffline(!document.body.classList.contains('show-login'));
        } else {
          startOfflineMatch('carrom');
        }
      };
    }
    offlinePlayPop.querySelector('#cfOffTitle').textContent = '🎯 ' + tt('off_play_title');
    offlinePlayPop.querySelector('#cfOffSub').textContent = tt('off_play_sub');
    offlinePlayPop.querySelector('#cfOffBot').textContent = '🎯 ' + tt('mc_bot');
    offlinePlayPop.querySelector('#cfOffLocal').textContent = '📱 ' + tt('mc_offline');
    openModal(offlinePlayPop);
  }

  function wireOfflineBotLaunchers() {
    ['offBtn', 'popOff', 'stOff'].forEach(function (id) {
      var btn = $(id);
      if (!btn || btn._cfBotWired) return;
      btn._cfBotWired = true;
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (id === 'stOff') {
          var sp = $('settingsPage');
          if (sp) { sp.classList.remove('on'); sp.setAttribute('aria-hidden', 'true'); }
        }
        openOfflinePlayChooser();
      }, true);
    });
  }

  /* Boot wiring */
  function init() {
    wireAuthAndSync();
    wireOfflineBotLaunchers();
    wireDownloadButton();
    wirePwaSettingsRows();
    wireMenuDownloadButton();
    hookOnlineGameplay();
    installResultEnhancements();
    if (window.GameProfile && GameProfile.get && window.GameHome && GameHome.setAvatar) {
      var curP = GameProfile.get();
      var avs = getProfileAvatars();
      var curAv = avs[Number(curP && curP.av) || 0] || avs[0];
      if (curAv) GameHome.setAvatar(curAv);
    }
    document.addEventListener('matchwin', handleMatchWin);
    document.addEventListener('langchange', function () {
      postParent({ type: 'cf:lang_change', lang: lang() });
    });

    var matchEl = $('offMatch');
    if (matchEl && typeof MutationObserver === 'function') {
      var lastInMatch = matchEl.classList.contains('on');
      new MutationObserver(function () {
        var nowInMatch = matchEl.classList.contains('on');
        if (nowInMatch !== lastInMatch) {
          lastInMatch = nowInMatch;
          postParent({ type: 'cf:match_state', inMatch: nowInMatch });
        }
      }).observe(matchEl, { attributes: true, attributeFilter: ['class'] });
    }

    postParent({
      type: 'cf:ready',
      state: collectState(),
      lang: lang(),
      pendingRewards: getPendingOfflineRewards()
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    setTimeout(init, 0);
  }
})();
