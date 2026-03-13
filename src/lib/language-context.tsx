"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'EN' | 'TA';

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, any>> = {
  EN: {
    nav: {
      title: "Smart Thoonga Nagaram",
      subtitle: "Namma Madurai",
      news: "News",
      community: "Community",
      feed: "Public Feed",
      login: "Login",
      signup: "Signup",
    },
    hero: {
      tagline: "The City That Never Sleeps",
      title: "Namma Madurai,",
      subtitle: "Clean Madurai.",
      desc: "Empowering citizens to keep Vaigai clean. Real-time waste tracking, transparency, and AI-powered management.",
      report: "Report Waste Now",
      viewFeed: "View Public Feed",
    },
    dashboard: {
      welcome: "Welcome back",
      hero: "Citizen Hero",
      credits: "Vaigai Credits",
      milestone: "Next Milestone",
      active_reports: "Active Reports",
      report_waste: "Report Waste",
      shop_name: "Store Name",
      owner: "Owner",
      bulk_pickup: "Request Bulk Pick-up",
      worker_tasks: "Existing Tasks",
      verify: "Verify Completion",
      leaderboard: "Leaderboard",
      points: "Points",
      vanakkam: "Vanakkam",
      streak: "Day Streak",
      level_progress: "Level Progress",
      current_assignment: "Current Assignment",
      team_leaderboard: "Team Leaderboard",
      resolved: "Reports Resolved",
      track: "Track All My Reports",
      guidelines: "Waste Management Guidelines",
      recent_pickups: "Recent Pick-ups",
    },
    municipality: {
      title: "Municipality Control Center",
      subtitle: "Monitoring Madurai's hygiene in real-time.",
      fraudLogs: "Fraud Logs",
      createEvent: "Create Cleaning Event",
      pending: "Pending Reports",
      resolution: "Resolution Rate",
      totalWaste: "Total Waste Collected",
      activeWorkers: "Active Workers",
      heatmap: "AI Waste Heatmap",
      composition: "Waste Composition",
      trend: "Weekly Report Frequency",
      assignCrew: "Assign Priority Crew",
    },
    news: {
      title: "Madurai City News",
      subtitle: "Updates on the Smart Thoonga Nagaram initiative.",
      readMore: "Read More",
    },
    community: {
      title: "City Heroes Community",
      desc: "Join thousands of Madurai citizens who are making a difference every day.",
      discussions: "Community Discussions",
      newTopic: "Start New Discussion",
      leaderboard: "Leaderboard",
      viewAll: "View All Heroes",
      ambassador: "Ward Ambassador",
      ambassadorDesc: "Lead local drives and earn corporate recognition.",
      apply: "Apply Now",
    },
    feed: {
      title: "Madurai Makkal Kural",
      desc: "A transparent, real-time feed of waste reports and resolution progress across all 100 wards of Madurai.",
      search: "Search by area or ward...",
      filter: "Filter",
      nearMe: "Near Me",
    },
    common: {
      save: "Save",
      cancel: "Cancel",
      upload: "Upload Image",
      location: "Location",
      success_msg: "Thanks for saving me!",
      detect: "Detect",
      processing: "AI Reviewing...",
      submit: "Submit Report",
    }
  },
  TA: {
    nav: {
      title: "ஸ்மார்ட் தூங்கா நகரம்",
      subtitle: "நம்ம மதுரை",
      news: "செய்திகள்",
      community: "சமூகம்",
      feed: "பொது ஊட்டம்",
      login: "உள்நுழைய",
      signup: "பதிவு",
    },
    hero: {
      tagline: "தூங்கா நகரம்",
      title: "நம்ம மதுரை,",
      subtitle: "சுத்தமான மதுரை.",
      desc: "வைகையை சுத்தமாக வைத்திருக்க குடிமக்களுக்கு அதிகாரம் அளித்தல். நிகழ்நேர கழிவு கண்காணிப்பு மற்றும் AI மேலாண்மை.",
      report: "கழிவுகளை புகார் செய்யவும்",
      viewFeed: "பொது ஊட்டத்தைப் பார்க்கவும்",
    },
    dashboard: {
      welcome: "மீண்டும் வருக",
      hero: "குடிமகன் ஹீரோ",
      credits: "வைகை கிரெடிட்கள்",
      milestone: "அடுத்த மைல்கல்",
      active_reports: "செயலில் உள்ள புகார்கள்",
      report_waste: "புகார் அளிக்கவும்",
      shop_name: "கடையின் பெயர்",
      owner: "உரிமையாளர்",
      bulk_pickup: "மொத்தமாக சேகரிக்க கோரிக்கை",
      worker_tasks: "தற்போதைய பணிகள்",
      verify: "சரிபார்க்கவும்",
      leaderboard: "முன்னணி வரிசை",
      points: "புள்ளிகள்",
      vanakkam: "வணக்கம்",
      streak: "நாள் தொடர்ச்சி",
      level_progress: "நிலை முன்னேற்றம்",
      current_assignment: "தற்போதைய பணி",
      team_leaderboard: "குழு முன்னிலை",
      resolved: "தீர்க்கப்பட்ட அறிக்கைகள்",
      track: "எனது அனைத்து அறிக்கைகளையும் கண்காணிக்க",
      guidelines: "கழிவு மேலாண்மை வழிகாட்டுதல்கள்",
      recent_pickups: "சமீபத்திய சேகரிப்புகள்",
    },
    municipality: {
      title: "நகராட்சி கட்டுப்பாட்டு மையம்",
      subtitle: "மதுரையின் சுகாதாரத்தை நிகழ்நேரத்தில் கண்காணித்தல்.",
      fraudLogs: "மோசடி பதிவுகள்",
      createEvent: "சுத்தம் செய்யும் நிகழ்வை உருவாக்கு",
      pending: "நிலுவையில் உள்ள புகார்கள்",
      resolution: "தீர்வு விகிதம்",
      totalWaste: "மொத்த கழிவு சேகரிப்பு",
      activeWorkers: "செயலில் உள்ள ஊழியர்கள்",
      heatmap: "AI கழிவு வெப்ப வரைபடம்",
      composition: "கழிவு கலவை",
      trend: "வாராந்திர புகார் அதிவெண்",
      assignCrew: "முன்னுரிமை குழுவை ஒதுக்கு",
    },
    news: {
      title: "மதுரை மாநகர செய்திகள்",
      subtitle: "ஸ்மார்ட் தூங்கா நகரம் திட்டத்தின் புதுப்பிப்புகள்.",
      readMore: "மேலும் படிக்க",
    },
    community: {
      title: "நகர ஹீரோக்கள் சமூகம்",
      desc: "ஒவ்வொரு நாளும் மாற்றத்தை ஏற்படுத்தும் ஆயிரக்கணக்கான மதுரை குடிமக்களுடன் சேருங்கள்.",
      discussions: "சமூக விவாதங்கள்",
      newTopic: "புதிய விவாதத்தைத் தொடங்கு",
      leaderboard: "முன்னணி வரிசை",
      viewAll: "அனைத்து ஹீரோக்களையும் பார்க்க",
      ambassador: "வார்டு தூதர்",
      ambassadorDesc: "உள்ளூர் இயக்கங்களை வழிநடத்தி கார்ப்பரேட் அங்கீகாரத்தைப் பெறுங்கள்.",
      apply: "இப்போதே விண்ணப்பிக்கவும்",
    },
    feed: {
      title: "மதுரை மக்கள் குரல்",
      desc: "மதுரையின் 100 வார்டுகளிலும் கழிவு அறிக்கைகள் மற்றும் தீர்வு முன்னேற்றத்தின் வெளிப்படையான, நிகழ்நேர ஊட்டம்.",
      search: "பகுதி அல்லது வார்டு மூலம் தேடவும்...",
      filter: "வடிகட்டி",
      nearMe: "எனக்கு அருகில்",
    },
    common: {
      save: "சேமி",
      cancel: "ரத்துசெய்",
      upload: "படம் பதிவேற்றவும்",
      location: "இடம்",
      success_msg: "என்னை காப்பாற்றியதற்கு நன்றி!",
      detect: "கண்டறி",
      processing: "AI மதிப்பாய்வு செய்கிறது...",
      submit: "புகாரைச் சமர்ப்பிக்கவும்",
    }
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('EN');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('stn_lang') as Language;
    if (saved && (saved === 'EN' || saved === 'TA')) {
      setLangState(saved);
    }
    setIsReady(true);
  }, []);

  const setLang = (l: Language) => {
    setLangState(l);
    localStorage.setItem('stn_lang', l);
  };

  const t = (key: string) => {
    const keys = key.split('.');
    let value: any = translations[lang];
    for (const k of keys) {
      if (value && typeof value === 'object') {
        value = value[k];
      } else {
        value = undefined;
        break;
      }
    }
    return value || key;
  };

  if (!isReady) return null;

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
