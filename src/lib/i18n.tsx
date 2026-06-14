import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "bn";

const DICT = {
  en: {
    dashboard: "Dashboard", modes: "Modes", sensors: "Sensors", health: "Health",
    nutrition: "Nutrition", sleep: "Sleep", islamic: "Islamic", study: "Study",
    mind: "Mind", goals: "Goals", insights: "Insights", calendar: "Calendar",
    emergency: "Emergency", settings: "Settings", hospitals: "Hospitals",
    diagnose: "Diagnose", signOut: "Sign out", language: "Language",
    medicines: "Medicines", diagnostics: "Lab Tests", disasters: "Disasters", virus: "Virus Tracker", articles: "Articles",
    caretakers: "Caretakers", pharmacies: "Pharmacies", religion: "Religion",
    pickMode: "Pick a mode", searchHospitals: "Search hospitals, city, specialty…",
    call: "Call", directions: "Directions", aiDiagnosis: "AI Symptom Checker",
    diagnoseHint: "Describe your symptoms. AI will suggest possible conditions, doctor type, nearby hospitals & typical medicines. Not a substitute for a real doctor.",
    analyze: "Analyze symptoms", saving: "Saving…",
    helloFriend: "Hello", healthScore: "Health score", today: "Today",
    steps: "Steps", water: "Water", calories: "Calories", heartRate: "Heart rate",
    prayers: "Prayers", mood: "Mood", logMeal: "Log a meal", startFocus: "Start a focus session",
    calmDown: "Calm-down mode", quickActions: "Quick actions",
    install: "Install app", openCamera: "Open camera", scanInjury: "Scan injury",
    capture: "Capture", retake: "Retake", analyzing: "Analyzing…",
    injuryDetected: "Injury detected", noInjury: "No injury detected",
    countdownTimers: "Background timers", newTimer: "New timer",
    minutes: "min", start: "Start", pause: "Pause", reset: "Reset",
    games: "Mind games", reaction: "Reaction time", memory: "Memory match",
    colorMatch: "Color match", focusMode: "Focus", calmMode: "Calm", angerMode: "Anger relief",
    tapWhenGreen: "Tap when green", flipPairs: "Flip and match the pairs",
    matchWord: "Match the word with the color it's written in",
    bgTracking: "Background tracking",
    bgGps: "GPS", bgSteps: "Steps",
    quickAdd: "Quick add", addedMeal: "Meal added",
    monthHistory: "30-day history", resetsDaily: "Resets at midnight",
    download: "Download app", searchFood: "Search food (rice, egg, chicken…)",
    bnHospitals: "Bangladesh hospitals", math: "Math sprint", tap: "Tap sequence", scramble: "Word scramble",
    aiInsights: "AI insights", installApp: "Install app",
    snapshotFor: "Your health snapshot for", resetsAtMidnight: "Resets at midnight",
    historyKept: "history kept in charts",
    scanInjurySymptoms: "Scan injury / symptoms", modesSoundscapes: "Modes & soundscapes",
    mindGamesCalm: "Mind games & calm",
    bookCaretaker: "Book caretaker", pharmaciesLbl: "Pharmacies", medicinesLbl: "Medicines",
    hospitalsLbl: "Hospitals", labTests: "Lab tests", recipeScanner: "Recipe scanner",
    studyLbl: "Study", heartRate: "Heart rate", sleepLbl: "Sleep", moodLbl: "Mood",
    logIt: "Log it", tapToLog: "Tap to log",
    logMealCta: "Quick add or use the calorie calculator.",
    focusCta: "Pomodoro · deep work · focus sounds.",
    calmCta: "Breathing, sounds, mini-games.",
    healthSpeed: "Health speed", liveScore: "Live score from steps, water, calories, sleep, prayers and study. Tap the floating coach for tips.",
    excellent: "Excellent", strong: "Strong", building: "Building", low: "Low", startNow: "Start now",
    goal: "Goal", friend: "friend",
    appearance: "Appearance", colorSkin: "Color skin", minimalistOn: "Minimalist: ON", minimalistOff: "Minimalist: OFF",
    coachTitle: "AI Health Coach", coachSub: "Always here. Powered by Lovable AI",
    askCoach: "Ask your coach…", thinking: "Thinking…",
    coachHello: "Hi! Ask me anything about your health, nutrition, prayers, study or mood.",
  },
  bn: {
    dashboard: "ড্যাশবোর্ড", modes: "মোড", sensors: "সেন্সর", health: "স্বাস্থ্য",
    nutrition: "পুষ্টি", sleep: "ঘুম", islamic: "ইসলামিক", study: "পড়াশোনা",
    mind: "মন", goals: "লক্ষ্য", insights: "বিশ্লেষণ", calendar: "ক্যালেন্ডার",
    emergency: "জরুরি", settings: "সেটিংস", hospitals: "হাসপাতাল",
    diagnose: "রোগ নির্ণয়", signOut: "সাইন আউট", language: "ভাষা",
    medicines: "ওষুধ", diagnostics: "ল্যাব টেস্ট", disasters: "দুর্যোগ", virus: "ভাইরাস ট্র্যাকার", articles: "নিবন্ধ",
    caretakers: "কেয়ারটেকার", pharmacies: "ফার্মেসি", religion: "ধর্ম",
    pickMode: "একটি মোড বাছুন", searchHospitals: "হাসপাতাল, শহর, বিভাগ খুঁজুন…",
    call: "কল", directions: "দিকনির্দেশ", aiDiagnosis: "এআই উপসর্গ চেকার",
    diagnoseHint: "আপনার উপসর্গ লিখুন। এআই সম্ভাব্য রোগ, কোন ডাক্তার দেখাবেন, কাছের হাসপাতাল ও সাধারণ ওষুধের পরামর্শ দেবে। এটি প্রকৃত ডাক্তারের বিকল্প নয়।",
    analyze: "উপসর্গ বিশ্লেষণ করুন", saving: "সংরক্ষণ হচ্ছে…",
    helloFriend: "হ্যালো", healthScore: "স্বাস্থ্য স্কোর", today: "আজ",
    steps: "পদক্ষেপ", water: "পানি", calories: "ক্যালোরি", heartRate: "হৃদস্পন্দন",
    prayers: "নামাজ", mood: "মেজাজ", logMeal: "খাবার যোগ করুন", startFocus: "ফোকাস সেশন শুরু",
    calmDown: "শান্ত মোড", quickActions: "দ্রুত অ্যাকশন",
    install: "অ্যাপ ইনস্টল", openCamera: "ক্যামেরা চালু", scanInjury: "আঘাত স্ক্যান",
    capture: "ছবি তুলুন", retake: "আবার", analyzing: "বিশ্লেষণ চলছে…",
    injuryDetected: "আঘাত শনাক্ত", noInjury: "কোনো আঘাত নেই",
    countdownTimers: "ব্যাকগ্রাউন্ড টাইমার", newTimer: "নতুন টাইমার",
    minutes: "মিনিট", start: "শুরু", pause: "বিরতি", reset: "রিসেট",
    games: "মাইন্ড গেমস", reaction: "রিঅ্যাকশন টাইম", memory: "মেমোরি ম্যাচ",
    colorMatch: "রঙ মেলান", focusMode: "ফোকাস", calmMode: "শান্ত", angerMode: "রাগ প্রশমন",
    tapWhenGreen: "সবুজ হলে টাচ করুন", flipPairs: "জোড়া মেলান",
    matchWord: "যে রঙে লেখা সেই রঙ বেছে নিন",
    bgTracking: "ব্যাকগ্রাউন্ড ট্র্যাকিং",
    bgGps: "জিপিএস", bgSteps: "পদক্ষেপ",
    quickAdd: "দ্রুত যোগ", addedMeal: "খাবার যোগ হয়েছে",
    monthHistory: "৩০ দিনের ইতিহাস", resetsDaily: "প্রতিদিন রাত ১২টায় রিসেট",
    download: "অ্যাপ ডাউনলোড", searchFood: "খাবার খুঁজুন (ভাত, ডিম, মুরগি…)",
    bnHospitals: "বাংলাদেশের হাসপাতাল", math: "ম্যাথ স্প্রিন্ট", tap: "ট্যাপ সিকোয়েন্স", scramble: "শব্দ সাজান",
    aiInsights: "এআই বিশ্লেষণ", installApp: "অ্যাপ ইনস্টল",
    snapshotFor: "আজকের স্বাস্থ্য সারাংশ —", resetsAtMidnight: "রাত ১২টায় রিসেট",
    historyKept: "চার্টে ইতিহাস সংরক্ষিত",
    scanInjurySymptoms: "আঘাত / উপসর্গ স্ক্যান", modesSoundscapes: "মোড ও সাউন্ডস্কেপ",
    mindGamesCalm: "মাইন্ড গেমস ও শান্তি",
    bookCaretaker: "কেয়ারটেকার বুক", pharmaciesLbl: "ফার্মেসি", medicinesLbl: "ওষুধ",
    hospitalsLbl: "হাসপাতাল", labTests: "ল্যাব টেস্ট", recipeScanner: "রেসিপি স্ক্যানার",
    studyLbl: "পড়াশোনা", heartRate: "হৃদস্পন্দন", sleepLbl: "ঘুম", moodLbl: "মেজাজ",
    logIt: "যোগ করুন", tapToLog: "ট্যাপ করে যোগ করুন",
    logMealCta: "দ্রুত যোগ করুন বা ক্যালোরি ক্যালকুলেটর ব্যবহার করুন।",
    focusCta: "পমোডোরো · ডিপ ওয়ার্ক · ফোকাস সাউন্ড।",
    calmCta: "শ্বাসচর্চা, সাউন্ড, মিনি গেমস।",
    healthSpeed: "স্বাস্থ্য স্পিড", liveScore: "পদক্ষেপ, পানি, ক্যালোরি, ঘুম, নামাজ ও পড়াশোনা থেকে লাইভ স্কোর। টিপসের জন্য ভাসমান কোচ ট্যাপ করুন।",
    excellent: "চমৎকার", strong: "শক্তিশালী", building: "গড়ে উঠছে", low: "কম", startNow: "এখনই শুরু",
    goal: "লক্ষ্য", friend: "বন্ধু",
    appearance: "উপস্থিতি", colorSkin: "কালার স্কিন", minimalistOn: "মিনিমাল: চালু", minimalistOff: "মিনিমাল: বন্ধ",
    coachTitle: "এআই স্বাস্থ্য কোচ", coachSub: "সব সময় পাশে। Lovable AI দ্বারা চালিত",
    askCoach: "আপনার কোচকে জিজ্ঞেস করুন…", thinking: "ভাবছি…",
    coachHello: "হ্যালো! স্বাস্থ্য, পুষ্টি, নামাজ, পড়াশোনা বা মেজাজ নিয়ে যেকোনো প্রশ্ন করুন।",
  },
} as const;

type Key = keyof typeof DICT["en"];

const Ctx = createContext<{ lang: Lang; t: (k: Key) => string; toggle: () => void; set: (l: Lang) => void }>({
  lang: "en", t: (k) => DICT.en[k], toggle: () => {}, set: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    const saved = (typeof window !== "undefined" && (localStorage.getItem("ht-lang") as Lang)) || "en";
    setLang(saved);
  }, []);
  useEffect(() => {
    if (typeof document !== "undefined") document.documentElement.lang = lang;
    try { localStorage.setItem("ht-lang", lang); } catch {}
  }, [lang]);
  const t = (k: Key) => DICT[lang][k] ?? DICT.en[k];
  return (
    <Ctx.Provider value={{ lang, t, toggle: () => setLang((l) => (l === "en" ? "bn" : "en")), set: setLang }}>
      {children}
    </Ctx.Provider>
  );
}
export const useI18n = () => useContext(Ctx);