import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const resources = {
  en: {
    translation: {
      nav: { home: "Home", live: "Live", history: "History", profile: "Profile" },
      common: {
        yes: "Yes",
        no: "No",
        silent: "Silent",
        audible: "Audible",
        delete: "Delete" // NEW
      },
      home: {
        status: "Status",
        lastIncident: "Last incident",
        noIncidents: "No incidents yet",
        silent: "Silent",
        location: "Location",

        // NEW — SOS arming flow
        sos: "SOS",
        arming: "Arming",
        armingHint: "Select a distress type or wait to send a general distress.",
        cancelDistress: "Cancel distress",
        // Use {{category}} and {{seconds}} placeholders in your UI, e.g. t('home.willSend', { category, seconds })
        willSend: "Will send {{category}} distress in {{seconds}}s unless you cancel."
      },
      sos: { cancel: "Cancel", silentOn: "Silent mode on", silentOff: "Silent mode off" },
      live: {
        title: "Live",
        startTracking: "Start tracking",
        stopTracking: "Stop tracking",
        startAICall: "Start AI call",
        noLocation: "No location yet",
        aiScript:
          "This is Sova emergency assistant. We are with you. Stay where you are if safe. Help is being notified.",

        // NEW
        pinCurrent: "Pin current location",
        trackingActive: "Tracking active",
        waitingForSOS: "Waiting for SOS…"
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
        // NEW (optional helper text)
        contactsHint: "You can add up to 10 contacts. Add a new row only after filling the previous phone.",

        // NEW — Authorities section
        authorities: "Authorities (national helplines)",
        authorityLabel: "Label (e.g., Police, Ambulance)",
        authorityPhone: "Phone",
        addAuthority: "Add authority",
        authorityHint: "Save at least one country helpline (e.g., 999 UAE, 112 EU).",
        mustHaveOne: "At least one authority is required.",
        needAuthority: "Please add at least one authority number before saving.",

        pinLabel: "4+ digit PIN (used to encrypt/decrypt)",
        pinHint:
          "We encrypt the profile in your browser using your PIN. Remember it — it is not uploaded.",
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
      common: {
        yes: "نعم",
        no: "لا",
        silent: "صامت",
        audible: "صوت",
        delete: "حذف" // NEW
      },
      home: {
        status: "الحالة",
        lastIncident: "آخر حادث",
        noIncidents: "لا توجد حوادث",
        silent: "وضع صامت",
        location: "الموقع",

        // NEW — SOS arming flow
        sos: "استغاثة",
        arming: "تفعيل",
        armingHint: "اختر نوع الحالة أو انتظر لإرسال بلاغ عام.",
        cancelDistress: "إلغاء البلاغ",
        willSend: "سيتم إرسال بلاغ {{category}} خلال {{seconds}} ثانية ما لم تقم بالإلغاء."
      },
      sos: { cancel: "إلغاء", silentOn: "تفعيل الوضع الصامت", silentOff: "إيقاف الوضع الصامت" },
      live: {
        title: "الحي",
        startTracking: "بدء التتبع",
        stopTracking: "إيقاف التتبع",
        startAICall: "بدء مكالمة الذكاء الاصطناعي",
        noLocation: "لا يوجد موقع بعد",
        aiScript:
          "هذا مساعد الطوارئ سوبا. نحن معك. ابق في مكانك إذا كان آمناً. يتم إخطار المساعدة.",

        // NEW
        pinCurrent: "تثبيت الموقع الحالي",
        trackingActive: "التتبع مُفعل",
        waitingForSOS: "بانتظار الاستغاثة…"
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

        contacts: "جهات اتصال الطوارئ",
        contactName: "الاسم",
        contactPhone: "الهاتف",
        addContact: "إضافة جهة اتصال",
        // NEW (optional helper)
        contactsHint: "يمكنك إضافة حتى 10 جهات. أضف صفًا جديدًا بعد تعبئة الهاتف في الصف السابق.",

        // NEW — Authorities section
        authorities: "الجهات الرسمية (أرقام الطوارئ)",
        authorityLabel: "التسمية (مثل الشرطة، الإسعاف)",
        authorityPhone: "الهاتف",
        addAuthority: "إضافة جهة",
        authorityHint: "أضف رقم طوارئ واحدًا على الأقل (مثال: 999 الإمارات، 112 أوروبا).",
        mustHaveOne: "يجب وجود جهة واحدة على الأقل.",
        needAuthority: "يرجى إضافة رقم جهة رسمية واحدة على الأقل قبل الحفظ.",

        pinLabel: "رمز سري من 4 أرقام أو أكثر (للتشفير)",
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
