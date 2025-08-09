import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const resources = {
  en: {
    translation: {
      nav: { home: "Home", live: "Live", history: "History", profile: "Profile" },
      common: { yes: "Yes", no: "No", silent: "Silent", audible: "Audible" },
      home: {
        status: "Status",
        lastIncident: "Last incident",
        noIncidents: "No incidents yet",
        silent: "Silent",
        location: "Location"
      },
      sos: { cancel: "Cancel", silentOn: "Silent mode on", silentOff: "Silent mode off" },
      live: {
        title: "Live",
        startTracking: "Start tracking",
        stopTracking: "Stop tracking",
        startAICall: "Start AI call",
        noLocation: "No location yet",
        aiScript: "This is Sova emergency assistant. We are with you. Stay where you are if safe. Help is being notified."
      },
      history: { title: "History", none: "No past incidents" },
      track: { title: "Public Track", disclaimer: "This is a mock public tracking view." },
      profile: {
        title: "Medical profile",
        name: "Name",
        age: "Age",
        blood: "Blood type",
        allergies: "Allergies",
        conditions: "Medical conditions",
        contacts: "Emergency contacts",
        contactName: "Name",
        contactPhone: "Phone",
        addContact: "Add contact",
        pinLabel: "4+ digit PIN (used to encrypt/decrypt)",
        pinHint: "We encrypt the profile in your browser using your PIN. Remember it — it is not uploaded.",
        save: "Save profile",
        saved: "Encrypted and saved locally.",
        enterPIN: "Enter your PIN to unlock your profile",
        badPIN: "Incorrect PIN",
        needPIN: "Please set or enter your PIN to save",
        pinSet: "PIN set. Your profile is encrypted in local storage."
      }
    }
  },
  ar: {
    translation: {
      nav: { home: "الرئيسية", live: "الحي", history: "السجل", profile: "الملف" },
      common: { yes: "نعم", no: "لا", silent: "صامت", audible: "صوت" },
      home: {
        status: "الحالة",
        lastIncident: "آخر حادث",
        noIncidents: "لا توجد حوادث",
        silent: "وضع صامت",
        location: "الموقع"
      },
      sos: { cancel: "إلغاء", silentOn: "تفعيل الوضع الصامت", silentOff: "إيقاف الوضع الصامت" },
      live: {
        title: "الحي",
        startTracking: "بدء التتبع",
        stopTracking: "إيقاف التتبع",
        startAICall: "بدء مكالمة الذكاء الاصطناعي",
        noLocation: "لا يوجد موقع بعد",
        aiScript: "هذا مساعد الطوارئ سوفا. نحن معك. ابق في مكانك إذا كان آمناً. يتم إخطار المساعدة."
      },
      history: { title: "السجل", none: "لا يوجد تاريخ" },
      track: { title: "تتبع عام", disclaimer: "هذا عرض تتبع عام تجريبي." },
      profile: {
        title: "الملف الطبي",
        name: "الاسم",
        age: "العمر",
        blood: "فصيلة الدم",
        allergies: "الحساسية",
        conditions: "الحالات الطبية",
        contacts: "جهات الاتصال للطوارئ",
        contactName: "الاسم",
        contactPhone: "الهاتف",
        addContact: "إضافة جهة اتصال",
        pinLabel: "رقم سري 4 أرقام أو أكثر (للتشفير)",
        pinHint: "نقوم بتشفير بياناتك في المتصفح باستخدام الرقم السري. تذكره — لا يتم رفعه.",
        save: "حفظ الملف",
        saved: "تم التشفير والحفظ محلياً.",
        enterPIN: "أدخل الرقم السري لفتح ملفك",
        badPIN: "رقم سري غير صحيح",
        needPIN: "يرجى إدخال الرقم السري للحفظ",
        pinSet: "تم ضبط الرقم السري. ملفك الطبي مشفر محلياً."
      }
    }
  }
};

if (!i18n.isInitialized) {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources,
      fallbackLng: "en",
      interpolation: { escapeValue: false },
      detection: { order: ["querystring", "localStorage", "navigator"] }
    });
}

export default i18n;
