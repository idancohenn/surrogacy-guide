import { useState, useEffect } from 'react';
import { 
  Home, 
  Map, 
  Globe, 
  Users, 
  Search, 
  MessageCircle, 
  UserCircle, 
  Send, 
  LogOut,
  Info,
  CheckCircle2,
  FileText,
  AlertCircle,
  ExternalLink,
  BookOpen,
  X,
  Heart,
  Baby,
  ChevronRight
} from 'lucide-react';

// ייבוא פונקציות הליבה של Firebase
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore';

// הגדרות הפרויקט שלך מה-Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyAKzpYugDRLJPKvh6QMok8967BL26sEHVE",
  authDomain: "surrogacy-guide-db.firebaseapp.com",
  projectId: "surrogacy-guide-db",
  storageBucket: "surrogacy-guide-db.firebasestorage.app",
  messagingSenderId: "495308856099",
  appId: "1:495308856099:web:d1db7e2dbb1447244bca96"
};

// אתחול השירותים
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// מזהה ייחודי לאחסון הנתונים
const appId = "surrogacy-guide-israel-app";
const CURRENT_YEAR = new Date().getFullYear();

// פונקציות עזר מחוץ לרכיב כדי למנוע שגיאות של Linter Purity
const generateUniqueId = () => Date.now().toString();
const getCurrentIsoString = () => new Date().toISOString();

function IsraelFlagIcon({ size = 18, className = "" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M2 8h20" />
      <path d="M2 16h20" />
      <path d="M12 9.5l2 3.5H10l2-3.5z" />
      <path d="M12 14.5l-2-3.5h4l-2 3.5z" />
    </svg>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // מצבים של פיירבייס
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // חיבור אוטומטי (אנונימי או קיים) בטעינה ראשונה
  useEffect(() => {
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (error) {
        console.error("Auth init error:", error);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // האזנה לשינויים בפורום בזמן אמת
  useEffect(() => {
    if (!user) return;

    const postsRef = collection(db, 'artifacts', appId, 'public', 'data', 'forum_posts');
    
    const unsubscribe = onSnapshot(postsRef, 
      (snapshot) => {
        const fetchedPosts = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          fetchedPosts.push({ 
            id: doc.id, 
            ...data,
            displayDate: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString('he-IL') : 'פורסם לאחרונה'
          });
        });
        
        // מיון פוסטים לפי זמן
        fetchedPosts.sort((a, b) => {
          const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
          const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
          return timeB - timeA;
        });

        setPosts(fetchedPosts);
        setLoadingPosts(false);
      },
      (error) => {
        console.error("Firestore error:", error);
        setLoadingPosts(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Google login error:", error);
      setErrorMsg("התחברות באמצעות גוגל נכשלה.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await signInAnonymously(auth);
    } catch (error) {
      console.error("Logout error", error);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-teal-50/30 font-sans text-right text-slate-800">
      {/* Header & Navigation */}
      <header className="bg-white/90 backdrop-blur-md shadow-sm sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-teal-500 to-blue-600 text-white p-2.5 rounded-2xl shadow-sm border border-teal-400/30">
              <Heart size={28} className="fill-white/20" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight mb-1">המדריך <span className="text-teal-600">לפונדקאות</span></h1>
              <p className="text-base md:text-lg font-medium text-slate-500">הבית שלכם בדרך להורות</p>
            </div>
          </div>
          <button 
            onClick={() => setIsLeadModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-md transition-colors w-full sm:w-auto"
          >
            <Info size={20} />
            קבלו מידע נוסף
          </button>
        </div>
        
        <div className="max-w-5xl mx-auto px-4 border-t border-slate-100/50 mt-2">
          {/* Changed from overflow-x-auto to flex-wrap / grid for mobile */}
          <nav className="grid grid-cols-2 sm:flex sm:flex-wrap py-4 gap-2">
            <NavTab 
              active={activeTab === 'home'} 
              onClick={() => setActiveTab('home')} 
              icon={<Home size={18} />} 
              label="איך מתחילים" 
            />
            <NavTab 
              active={activeTab === 'israel'} 
              onClick={() => setActiveTab('israel')} 
              icon={<IsraelFlagIcon size={18} />} 
              label="פונדקאות בישראל" 
            />
            <NavTab 
              active={activeTab === 'abroad'} 
              onClick={() => setActiveTab('abroad')} 
              icon={<Globe size={18} />} 
              label="פונדקאות בחו״ל" 
            />
            <NavTab 
              active={activeTab === 'articles'} 
              onClick={() => setActiveTab('articles')} 
              icon={<BookOpen size={18} />} 
              label="כתבות ומדריכים" 
            />
            <button
              onClick={() => setActiveTab('community')}
              className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all w-full sm:w-auto ${
                activeTab === 'community'
                  ? 'bg-teal-600 text-white shadow-md transform scale-[1.02]'
                  : 'bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-100/50'
              }`}
            >
              <Users size={18} />
              קהילה ופורום
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow max-w-5xl w-full mx-auto px-4 py-8">
        {errorMsg && (
          <div className="bg-red-50 text-red-600 p-4 rounded-lg mb-6 flex items-center gap-2">
            <AlertCircle size={20} />
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg('')} className="mr-auto font-bold text-lg">&times;</button>
          </div>
        )}

        {activeTab === 'home' && <TabHome />}
        {activeTab === 'israel' && <TabIsrael />}
        {activeTab === 'abroad' && <TabAbroad />}
        {activeTab === 'articles' && <TabArticles />}
        {activeTab === 'community' && (
          <TabCommunity 
            user={user} 
            posts={posts} 
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            loading={loadingPosts}
            handleGoogleLogin={handleGoogleLogin}
            handleLogout={handleLogout}
            db={db}
            appId={appId}
          />
        )}
      </main>

      {/* Footer / Disclaimer */}
      <footer className="bg-slate-800 text-slate-400 py-8 mt-auto text-center text-sm px-4">
        <div className="max-w-4xl mx-auto">
          <p className="mb-2">
            <strong className="text-slate-300">הבהרה:</strong> כל המידע המופיע באתר זה נועד להעשרה ולמידע כללי בלבד. אין לראות במידע זה משום ייעוץ משפטי, רפואי או מקצועי אחר. התהליכים והחוקים במדינות השונות עשויים להשתנות מעת לעת. טרם קבלת החלטות מעשיות, חובה להיוועץ עם עורכי דין, רופאים ומומחים רלוונטיים.
          </p>
          <p>© {CURRENT_YEAR} המדריך המלא לפונדקאות. נבנה על מנת לסייע ולהנגיש מידע.</p>
        </div>
      </footer>

      {/* Lead Modal */}
      {isLeadModalOpen && (
        <LeadModal 
          onClose={() => setIsLeadModalOpen(false)} 
          db={db}
          appId={appId}
        />
      )}
    </div>
  );
}

// --- Components ---

function NavTab({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center sm:justify-start gap-2 px-3 sm:px-5 py-3 rounded-xl sm:rounded-full font-medium transition-all w-full sm:w-auto text-sm sm:text-base ${
        active
          ? 'bg-slate-800 text-white shadow-md transform scale-[1.02]'
          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

// --- Tabs Content ---

function TabHome() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Hero Banner */}
      <div className="bg-white rounded-3xl overflow-hidden shadow-lg border border-slate-100 flex flex-col md:flex-row">
        <div className="p-6 md:p-8 flex-1 flex flex-col justify-center bg-gradient-to-l from-teal-50/50 to-white">
            <div className="bg-teal-100 text-teal-800 w-fit px-3 py-1.5 rounded-full text-xs font-bold mb-3 flex items-center gap-2">
              <Baby size={16} /> יוצאים לדרך
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-slate-800 mb-3 leading-tight">
              המסע שלכם להורות <br className="hidden md:block"/> מתחיל כאן
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-0">
              תהליך הפונדקאות הוא מסע מורכב, רגשי, כלכלי ומשפטי. בין אם אתם זוג סטרייטים, זוג גאה או יחידנים, אנחנו כאן כדי לעשות לכם סדר, להנגיש מידע, ולספק קהילה תומכת בדרך להגשמת החלום.
            </p>
        </div>
        <div className="md:w-2/5 min-h-[180px] md:min-h-[250px] relative">
            <img 
              src="https://images.unsplash.com/photo-1519689680058-324335c77eba?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
              alt="תינוק מחזיק אצבע" 
              className="absolute inset-0 w-full h-full object-cover" 
            />
        </div>
      </div>

      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-slate-100">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-teal-50/50 border border-teal-100 p-6 md:p-8 rounded-2xl">
            <h3 className="text-xl font-bold text-teal-900 mb-4 flex items-center gap-2">
              <Info className="text-teal-600" /> שאלות שכדאי לשאול את עצמנו:
            </h3>
            <ul className="space-y-3 text-teal-900/90 text-sm md:text-base">
              <li className="flex gap-2 items-start"><CheckCircle2 className="shrink-0 mt-1 text-teal-500" size={18} /> האם אנו מוכנים רגשית לתהליך שעשוי לקחת בין שנה לשלוש שנים?</li>
              <li className="flex gap-2 items-start"><CheckCircle2 className="shrink-0 mt-1 text-teal-500" size={18} /> מהו התקציב העומד לרשותנו וכיצד נממן אותו?</li>
              <li className="flex gap-2 items-start"><CheckCircle2 className="shrink-0 mt-1 text-teal-500" size={18} /> האם נעדיף תהליך בישראל (קרוב אך תלוי ועדות) או בחו"ל (מהיר יותר אך רחוק)?</li>
              <li className="flex gap-2 items-start"><CheckCircle2 className="shrink-0 mt-1 text-teal-500" size={18} /> למי מתורמי הגנטיקה (זרע/ביצית) יש קשר גנטי לילד (רלוונטי לזוגות)?</li>
            </ul>
          </div>
          
          <div className="bg-blue-50/50 border border-blue-100 p-6 md:p-8 rounded-2xl">
            <h3 className="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
              <Map className="text-blue-600" /> צעדים ראשונים מומלצים:
            </h3>
            <ul className="space-y-4 text-blue-900/90 text-sm md:text-base">
              <li className="flex gap-3 items-start"><span className="font-black text-blue-300 text-lg">1</span> איסוף מידע: קריאה, התייעצות בפורומים ובקבוצות פייסבוק.</li>
              <li className="flex gap-3 items-start"><span className="font-black text-blue-300 text-lg">2</span> ייעוץ משפטי: פגישה עם עורך דין מומחה לפונדקאות בישראל ובעולם.</li>
              <li className="flex gap-3 items-start"><span className="font-black text-blue-300 text-lg">3</span> בדיקות רפואיות: בדיקת איכות זרע וסקר גנטי.</li>
              <li className="flex gap-3 items-start"><span className="font-black text-blue-300 text-lg">4</span> פגישות היכרות: פגישות עם סוכנויות מלוות לבחינת כימיה ואמינות.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function TabIsrael() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        
        <div className="relative w-full h-32 md:h-48 rounded-2xl overflow-hidden mb-8 shadow-sm">
          <img 
            src="https://images.unsplash.com/photo-1544126592-807ade215a0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
            alt="הורות ומשפחה" 
            className="absolute inset-0 w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex items-end p-6 md:p-8">
            <h2 className="text-3xl md:text-4xl font-black text-white flex items-center gap-3 drop-shadow-lg">
              <IsraelFlagIcon size={32} className="text-blue-400" /> פונדקאות בישראל
            </h2>
          </div>
        </div>
        
        <div className="prose prose-slate max-w-none text-right px-2 md:px-4">
          <p>
            בעקבות פסיקת בג"ץ ביולי 2021 שחוללה שינוי היסטורי, חוק הפונדקאות בישראל תוקן וכיום הוא <strong>פתוח וזמין לכולם</strong>: זוגות הטרוסקסואלים, זוגות גברים, זוגות נשים, גברים יחידנים ונשים יחידניות.
          </p>

          <h3 className="text-xl font-bold mt-6 mb-3 text-slate-800">הגוף המאשר: הוועדה לנשיאת עוברים</h3>
          <p>
            כל תהליך פונדקאות בישראל מחייב אישור מראש של "הוועדה לאישור הסכמים לנשיאת עוברים" הפועלת מטעם משרד הבריאות. התהליך מתחיל רק לאחר קבלת אישור זה.
          </p>

          <div className="grid md:grid-cols-2 gap-6 my-6">
            <div className="border border-slate-200 p-5 rounded-lg">
              <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                <FileText size={18} className="text-slate-500" /> שלבים מרכזיים
              </h4>
              <ol className="list-decimal list-inside space-y-1 text-slate-600">
                <li>מציאת פונדקאית (באופן עצמאי או דרך סוכנות/מרכז).</li>
                <li>ביצוע בדיקות רפואיות ופסיכולוגיות לכל הצדדים.</li>
                <li>עריכת הסכם משפטי בין ההורים המיועדים לפונדקאית.</li>
                <li>הגשת התיק לוועדה לאישור הסכמים.</li>
                <li>לאחר האישור: תחילת הטיפולים הרפואיים (החזרת עוברים).</li>
              </ol>
            </div>
            
            <div className="border border-slate-200 p-5 rounded-lg bg-slate-50">
              <h4 className="font-bold text-slate-800 mb-2">עלויות משוערות</h4>
              <p className="text-slate-600 mb-2">
                העלות הכוללת בישראל נעה לרוב בין <strong>250,000 ל-350,000 ש"ח</strong>.
              </p>
              <ul className="list-disc list-inside text-sm text-slate-500 space-y-1">
                <li>תשלום לפונדקאית: כ-160,000-180,000 ש"ח.</li>
                <li>ליווי סוכנות (לא חובה אך נפוץ): 30,000-50,000 ש"ח.</li>
                <li>הוצאות רפואיות (IVF, תרומות אם צריך): 30,000-70,000 ש"ח.</li>
                <li>עורכי דין (לשני הצדדים), אבחונים, ביטוחים ועוד.</li>
              </ul>
            </div>
          </div>

          <h3 className="text-xl font-bold mt-8 mb-3 text-slate-800">יתרונות וחסרונות</h3>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 bg-green-50 p-4 rounded-lg">
              <strong className="text-green-800 block mb-2">יתרונות</strong>
              <ul className="text-green-900 text-sm space-y-1 list-disc list-inside">
                <li>התהליך קרוב לבית ובשפה העברית.</li>
                <li>ניתן ללוות את הפונדקאית לבדיקות ולתמוך בה מקרוב.</li>
                <li>מערכת רפואית מתקדמת ומוכרת (קופות החולים מסבסדות חלק מהטיפולים).</li>
                <li>אין צורך בתהליכי התאזרחות מורכבים ליילוד.</li>
              </ul>
            </div>
            <div className="flex-1 bg-red-50 p-4 rounded-lg">
              <strong className="text-red-800 block mb-2">אתגרים</strong>
              <ul className="text-red-900 text-sm space-y-1 list-disc list-inside">
                <li>מחסור חמור בפונדקאיות בישראל מוביל לזמני המתנה ארוכים (לעתים מעל שנתיים רק למציאת פונדקאית).</li>
                <li>ביורוקרטיה מורכבת מול הוועדה.</li>
                <li>קריטריונים נוקשים לאישור הפונדקאית וההורים.</li>
              </ul>
            </div>
          </div>

          {/* Useful Links Israel */}
          <div className="mt-10 bg-slate-50 p-6 rounded-xl border border-slate-200">
            <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
              <ExternalLink size={20} className="text-blue-600" /> קישורים ומידע נוסף
            </h3>
            <ul className="space-y-4">
              <li>
                <a href="https://www.health.gov.il/Subjects/Fertility/Surrogacy/Pages/default.aspx" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 font-medium hover:underline flex items-center gap-2 w-fit">
                  משרד הבריאות - הוועדה לאישור הסכמים לנשיאת עוברים <ExternalLink size={14} />
                </a>
                <p className="text-slate-500 text-sm mt-1">האתר הרשמי הכולל את כל הטפסים הנדרשים, נהלים, תנאי סף לפונדקאית ולהורים מיועדים והסברים על עבודת הוועדה.</p>
              </li>
              <li>
                <a href="https://www.kolzchut.org.il/he/%D7%A4%D7%95%D7%A0%D7%93%D7%A7%D7%90%D7%95%D7%AA" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 font-medium hover:underline flex items-center gap-2 w-fit">
                  כל זכות - פונדקאות בישראל <ExternalLink size={14} />
                </a>
                <p className="text-slate-500 text-sm mt-1">מדריך מקיף על זכויות, חובות, תהליכים ואישורים במסגרת פורטל "כל זכות".</p>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function TabAbroad() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        
        <div className="relative w-full h-32 md:h-48 rounded-2xl overflow-hidden mb-8 shadow-sm">
          <img 
            src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
            alt="מטוס בשמיים" 
            className="absolute inset-0 w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex items-end p-6 md:p-8">
            <h2 className="text-3xl md:text-4xl font-black text-white flex items-center gap-3 drop-shadow-lg">
              <Globe size={32} className="text-teal-400" /> פונדקאות בחו״ל
            </h2>
          </div>
        </div>
        
        <p className="text-lg text-slate-600 leading-relaxed mb-6 px-2 md:px-4">
          עקב התורים הארוכים והביורוקרטיה בישראל, ישראלים רבים בוחרים לעבור את תהליך הפונדקאות בחו"ל. היעדים משתנים מעת לעת בהתאם לשינויי חקיקה בעולם, ויש הבדלים משמעותיים ביעדים הפתוחים לזוגות סטרייטים לעומת זוגות גאים ויחידנים.
        </p>

        <div className="space-y-6 px-2 md:px-4">
          <div className="border border-indigo-100 bg-indigo-50/30 rounded-xl p-6">
            <h3 className="text-xl font-bold text-indigo-900 mb-2">ארצות הברית (ארה"ב) וקנדה</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="bg-white text-xs font-bold px-2 py-1 rounded text-slate-600 border border-slate-200">פתוח לכולם (להט"ב, סטרייטים, יחידנים)</span>
            </div>
            <p className="text-slate-700 text-sm mb-3">
              היעדים הבטוחים והמוסדרים ביותר בעולם לפונדקאות. החקיקה ברורה (במדינות מסוימות בארה"ב), הרפואה מתקדמת מאוד, ויש ודאות משפטית מוחלטת.
            </p>
            <ul className="text-sm text-slate-600 list-disc list-inside">
              <li><strong>עלויות:</strong> גבוהות מאוד. ארה"ב: $120,000 - $180,000+ (כ-450,000 - 700,000 ש"ח). קנדה מעט זולה יותר אך זמני ההמתנה ארוכים מאוד.</li>
              <li><strong>יתרון משמעותי:</strong> אזרחות מקומית לילד במקביל לאזרחות הישראלית, בטחון משפטי, בחירת מין היילוד (בארה"ב).</li>
            </ul>
          </div>

          <div className="border border-emerald-100 bg-emerald-50/30 rounded-xl p-6">
            <h3 className="text-xl font-bold text-emerald-900 mb-2">קולומביה / מקסיקו</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="bg-white text-xs font-bold px-2 py-1 rounded text-slate-600 border border-slate-200">פתוח לכולם (להט"ב, סטרייטים, יחידנים)</span>
            </div>
            <p className="text-slate-700 text-sm mb-3">
              יעדים פופולריים מאוד בשנים האחרונות, במיוחד עבור קהילת הלהט"ב ויחידנים, עקב מחירים נגישים יותר מארה"ב.
            </p>
            <ul className="text-sm text-slate-600 list-disc list-inside">
              <li><strong>עלויות:</strong> סביב $60,000 - $80,000 (כ-230,000 - 300,000 ש"ח).</li>
              <li><strong>דגשים:</strong> חשוב לעבוד עם סוכנויות ועורכי דין אמינים המכירים את הפסיקה המקומית המאפשרת זאת. טיסות ארוכות במקרה של לידה.</li>
            </ul>
          </div>

          <div className="border border-amber-100 bg-amber-50/30 rounded-xl p-6">
            <h3 className="text-xl font-bold text-amber-900 mb-2">גאורגיה</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="bg-white text-xs font-bold px-2 py-1 rounded text-slate-600 border border-slate-200">לזוגות סטרייטים נשואים / ידועים בציבור בלבד</span>
            </div>
            <p className="text-slate-700 text-sm mb-3">
              יעד קרוב ונוח גיאוגרפית, חוקי ומסודר אך ורק עבור זוגות הטרוסקסואלים. 
            </p>
            <ul className="text-sm text-slate-600 list-disc list-inside">
              <li><strong>עלויות:</strong> סביב $50,000 - $65,000 (כ-190,000 - 250,000 ש"ח).</li>
              <li><strong>דגשים:</strong> טיסה קצרה מישראל, מחירים נוחים, רפואה ברמה סבירה, תהליך משפטי מהיר להוצאת הילד. לאחרונה עלו דיונים בממשלה הגיאורגית על הגבלת פונדקאות לזרים, יש להתעדכן.</li>
            </ul>
          </div>

          <div className="border border-rose-100 bg-rose-50/30 rounded-xl p-6">
            <h3 className="text-xl font-bold text-rose-900 mb-2">ארמניה</h3>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="bg-white text-xs font-bold px-2 py-1 rounded text-slate-600 border border-slate-200">לזוגות סטרייטים ויחידנים (תלוי מצב חוקי וקליניקה)</span>
            </div>
            <p className="text-slate-700 text-sm mb-3">
              יעד מתפתח שהפך ליותר רלוונטי לאחרונה בזכות קליניקות עם סטנדרט אירופאי ותנאים נוחים. המצב החוקי בארמניה נתון לפרשנויות ושינויים, ולכן חובה לוודא את הסטטוס מול סוכנות מלווה.
            </p>
            <ul className="text-sm text-slate-600 list-disc list-inside">
              <li><strong>עלויות:</strong> סביב $55,000 - $70,000 (כ-210,000 - 265,000 ש"ח).</li>
              <li><strong>דגשים:</strong> התהליך דורש ליווי משפטי הדוק. ארמניה מציעה לעיתים תנאים סוציאליים מעולים לפונדקאיות, מה שמעודד הורים שמחפשים תהליך אתי ומוסדר.</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-8 bg-slate-100 p-5 rounded-lg text-sm text-slate-600">
          <strong>לתשומת לבכם:</strong> הבאת ילד מפונדקאות בחו"ל דורשת הליך משפטי בישראל (בדיקת רקמות/צו הורות פסיקתי או אימוץ) כדי לרשום את הילד במשרד הפנים כאזרח ישראלי. חובה להיוועץ בעורך דין ישראלי טרם חתימה על חוזה בחו"ל.
        </div>

        {/* Useful Links Abroad */}
        <div className="mt-10 bg-slate-50 p-6 rounded-xl border border-slate-200">
          <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <ExternalLink size={20} className="text-indigo-600" /> סוכנויות מלוות וארגונים רלוונטיים
          </h3>
          <ul className="space-y-4">
            <li>
              <a href="https://menhavingbabies.org/hebrew/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:text-indigo-800 font-medium hover:underline flex items-center gap-2 w-fit">
                ארגון Men Having Babies (MHB) <ExternalLink size={14} />
              </a>
              <p className="text-slate-500 text-sm mt-1">ארגון בינלאומי ללא מטרות רווח המספק תמיכה, מידע, כנסים בישראל וסיוע כלכלי למשפחות וזוגות גברים בדרך להורות.</p>
            </li>
            <li className="bg-white p-4 rounded-lg border border-slate-100">
              <strong className="text-slate-800 block mb-2">חיפוש סוכנויות ליווי ישראליות</strong>
              <p className="text-slate-600 text-sm leading-relaxed">
                תהליך בחו"ל נעשה כמעט תמיד דרך <strong>סוכנות תיווך/ליווי ישראלית</strong> הדואגת לתיאום בין הקליניקה בחו"ל, הפונדקאית, ועורכי הדין. 
                <br />בישראל פועלות סוכנויות רבות ומוכרות כגון: <strong>תמוז (Tammuz), מנור מדיקל (Manor), סורמום (Surmom), WeSurrogate, משפחה חדשה</strong> ועוד. 
                <br /><br />
                <span className="font-bold text-indigo-700">המלצה חמה:</span> קבעו פגישות ייעוץ והיכרות (לרוב ללא עלות וללא התחייבות) עם 2-3 סוכנויות כדי להתרשם מהצוות, להשוות מחירים, מסלולים ובעיקר - להרגיש עם מי יש לכם את הכימיה הטובה ביותר למסע הכל כך משמעותי הזה.
              </p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function TabArticles() {
  const [selectedArticle, setSelectedArticle] = useState(null);

  const articles = [
    {
      id: 1,
      isSponsored: false,
      tag: "תרומת ביצית",
      title: "תרומת וייבוא ביציות: המדריך המלא",
      summary: "מאיפה מביאים ביציות לישראל? כמה זה עולה? והאם צריך לחכות לפונדקאית לפני שמתחילים? כל המידע והשאלות שחובה לשאול במרפאה.",
      image: "/ultrasound_baby.jpg",
      content: `עבור זוגות גאים או גברים יחידנים, יצירת עוברים מחייבת שימוש בתרומת ביצית. בישראל קשה מאוד עד בלתי אפשרי לקבל תרומת ביצית אנונימית מהירה מנשים ישראליות עקב ביקוש עצום והיצע נמוך, ולכן הדרך המקובלת היא ייבוא ביציות מחו"ל (כגון אוקראינה, גאורגיה, דרום אפריקה וארה"ב).

מתי מתחילים ואיפה?
חשוב מאוד: אין צורך לחכות שתימצא פונדקאית! את תהליך ייבוא הביציות ויצירת העוברים מתחילים במקביל או אפילו לפני חיפוש הפונדקאית. העוברים יוקפאו וישמרו בארץ עד שהפונדקאית שלכם תהיה מוכנה לתהליך ההחזרה.
ההפריה (IVF) ויצירת העוברים מתבצעים במרפאות פריון ויחידות IVF פרטיות בישראל (כגון אסותא, הרצליה מדיקל סנטר, הדסה ועוד).

שאלות שחובה לשאול את המרכז הרפואי או מרפאת הפריון לפני התהליך:
• עם אילו בנקים של ביציות בחו"ל ניתן לעבוד דרככם?
• איזה בדיקות (גנטיות, רפואיות) אנחנו צריכים לעשות לפני שבוחרים תורמת?
• כמה עולה התהליך? ואיך עובד התשלום – האם משלמים פר ביצית בודדת, או פר "מחזור תרומה" (מסלול שמבטיח מספר מסוים של עוברים)?
• האם מדובר בייבוא של ביציות מוקפאות שיופרו בארץ, או שמטיסים את הזרע לחו"ל לשאיבת ביציות טריות והפרייתן שם?
• כמה זמן לוקח לייבא את הביציות לארץ מרגע בחירת התורמת?
• כמה זמן לוקח כל התהליך מרגע התחלת הטיפול ועד שיש עוברים מוקפאים המוכנים להחזרה?
• איפה בדיוק קורה תהליך יצירת העוברים במעבדה, ואיפה נשמרים/מוקפאים העוברים לאחר מכן?
• במידה ונחליט בסוף לא להמשיך את התהליך בארץ (למשל עקב תור ארוך לפונדקאית) - האם ניתן לשלוח את העוברים לחו"ל? לאילו יעדים מותר ואפשרי להטיס אותם על פי החוק?
• PGT (בדיקה גנטית מתקדמת לעוברים לשלילת מומים ותסמונות) - האם אפשר לבצע אותה בארץ לפני הקפאת העוברים ומה העלויות הכרוכות בכך?`
    },
    {
      id: 2,
      isSponsored: false,
      tag: "הכנה לוועדה",
      title: "המדריך המלא לוועדה: צ'ק ליסט מסמכים וטפסים",
      summary: "מה בדיוק צריך להכין לקראת הוועדה לנשיאת עוברים בישראל? רשימה מסודרת של כל המסמכים הרפואיים והביורוקרטיים שעליכם לארגן.",
      image: "https://images.unsplash.com/photo-1598791318878-10e76d178023?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      content: `הגשת התיק לוועדה לאישור הסכמים לנשיאת עוברים מטעם משרד הבריאות דורשת הכנה קפדנית, סבלנות ואיסוף של מסמכים רבים. כדי לעשות לכם סדר בתוך ים הביורוקרטיה, ריכזנו עבורכם צ'ק ליסט מסודר של המסמכים והטפסים העיקריים שצריך להכין:

מסמכים וטפסים רפואיים:
✓ סיכום מידע רפואי (מרופא המשפחה, המעיד על מצבכם הרפואי הכללי).
✓ בדיקת זרע (עדכנית לחודשים האחרונים).
✓ בדיקת HIV (חובה לכל הורה מיועד).
✓ בדיקה למחלות מין (VDRL - בדיקת דם לאיתור עגבת).
✓ בדיקות גנטיות מורחבות (סקר גנטי טרום הריוני).

מסמכים ביורוקרטיים ואישיים:
✓ הסדרת הסטטוס במרשם האוכלוסין (אם אתם זוג, עליכם להירשם כנשואים או כידועים בציבור באופן מוסדר).
✓ צילום תעודת זהות + ספח (פתוח וקריא של ההורים המיועדים, המעיד על הסטטוס שלכם).
✓ תמצית רישום (ניתן להפיק בקלות ובחינם מאתר האזור האישי הממשלתי).
✓ דו"ח כניסות ויציאות מהארץ (מסמך שמופק בקלות מאתר רשות האוכלוסין וההגירה).
✓ אבחון פסיכולוגי (חוות דעת מקצועית מפסיכולוג קליני או עובד סוציאלי, המאשרת את מסוגלותכם והמוכנות הרגשית שלכם לתהליך ההורות והפונדקאות).
✓ מכתב אישי לוועדה (כאן הבמה שלכם: מכתב שבו אתם מספרים על עצמכם, על הקשר הזוגי, על המסע שלכם עד כה ועל הסיבות שבגינן פניתם לפונדקאות).

טיפ חשוב: 
מומלץ לאסוף את כל המסמכים הללו בצורה מסודרת בתוך קלסר פיזי או תיקייה דיגיטלית מגובה. שימו לב במיוחד לתוקף של המסמכים הרפואיים (לרוב הוועדה דורשת בדיקות שנערכו בחצי השנה האחרונה). תהליך האיסוף לוקח זמן, אז כדאי להתחיל אותו מוקדם ככל האפשר!`
    },
    {
      id: 3,
      isSponsored: false,
      tag: "הזווית הרגשית",
      title: "בניית מערכת יחסים בריאה עם הפונדקאית",
      summary: "הקשר עם האישה שנושאת את ילדכם יכול להיות מדהים אך גם מאתגר. פסיכולוגית מומחית משתפת טיפים לבניית אמון ותקשורת נכונה.",
      image: "https://images.unsplash.com/photo-1522228115018-d838bcce5c3a?auto=format&fit=crop&w=500&q=80",
      content: `הקשר בין הורים מיועדים לפונדקאית הוא קשר ייחודי שאין לו אח ורע בשום מערכת יחסים אחרת. מצד אחד, קיימת הכרת תודה עצומה כלפי האישה שעוזרת לכם להביא חיים לעולם. מצד שני, מדובר במצב מורכב שבו השליטה על התהליך מופקדת בידיה של אישה אחרת, מה שעלול לעורר חרדות מובנות לחלוטין.

אז איך שומרים על יחסים בריאים לאורך המסע?

1. תיאום ציפיות מהרגע הראשון
כמה פעמים בשבוע מדברים? האם נוח לה להסתמס כל יום, או שהיא מעדיפה שיחת וידאו פעם בשבוע? האם היא מרגישה בנוח לשתף בתמונות בטן ככל שההיריון מתקדם? תקשורת פתוחה וכנה על הצרכים והציפיות של שני הצדדים תמנע אי-הבנות ואכזבות בהמשך.

2. כבדו את הגבולות שלה
חשוב לזכור שהיא עושה מעשה מדהים ואצילי, אך במקביל יש לה חיים משלה, משפחה, עבודה וילדים. אל תיבהלו או תסיקו מסקנות שליליות אם היא אינה עונה באופן מיידי להודעות.

3. התמקדו בקשר האנושי, ולא רק בהיריון
שתפו אותה קצת בחיים שלכם, התעניינו בשלומה (שלא קשור לבדיקות הרפואיות), בילדים שלה ובתחומי העניין שלה. מערכת יחסים שמבוססת על אכפתיות אנושית אותנטית הופכת את כל התהליך להרבה יותר נעים ומשמעותי.

4. אל תחששו לבקש עזרה מקצועית
אם אתם מרגישים שהחרדות משתלטות או שמתעוררים קונפליקטים, אל תהססו להיעזר בליווי הרגשי. רוב הסוכנויות הרציניות מספקות ליווי של עובדת סוציאלית או פסיכולוגית שיכולות לעזור לגשר, לתווך ולהרגיע את המצב בצורה מקצועית.`
    },
    {
      id: 4,
      isSponsored: true,
      tag: "בשיתוף סוכנות פונדקאות בינלאומית",
      title: "המדריך המלא לפונדקאות בקולומביה",
      summary: "קולומביה הפכה לאחד היעדים המבוקשים ביותר. מה חשוב לדעת על הפסיקה המקומית, זמני ההמתנה ועלויות התהליך? כל מה שצריך לדעת בכתבה הבאה.",
      image: "/colombia_street.jpg",
      content: `קולומביה הפכה בשנים האחרונות לאחד היעדים המבוקשים ביותר עבור ישראלים – זוגות סטרייטים, זוגות גאים ויחידנים – המבקשים להגשים את חלום ההורות. 

למה דווקא קולומביה?
1. חקיקה תומכת ופסיקה מתקדמת המאפשרת פונדקאות לזרים, תוך שמירה על זכויות הפונדקאית.
2. עלויות נגישות משמעותית בהשוואה לארצות הברית (סביב ה-60,000$ עד 80,000$).
3. רפואה פרטית ברמה גבוהה מאוד, בעיקר במרכזים הרפואיים הגדולים בבוגוטה ובמדיין.

איך מתחילים?
התהליך מתחיל בבחירת סוכנות מלווה אמינה בישראל שיש לה נציגות מקומית חזקה בקולומביה. הסוכנות תדאג למציאת הפונדקאית, תיאום הבדיקות הרפואיות, והכי חשוב - טיפול בכל הניירת המשפטית מול בית המשפט הקולומביאני כדי להבטיח שאתם נרשמים כהורים החוקיים מיד לאחר הלידה ללא עיכובים.

זמני המתנה:
נכון להיום, זמני ההמתנה למציאת פונדקאית בקולומביה נעים בין 3 ל-6 חודשים, מה שנחשב למהיר יחסית בהשוואה ליעדים אחרים כמו ארצות הברית או קנדה.

לסיכום, מדובר ביעד מצוין ומסודר, אך בדומה לכל תהליך בינלאומי, חובה לעשות אותו רק בליווי משפטי צמוד של עורך דין ישראלי בשיתוף עורכי דין מקומיים שמתמחים בדיני משפחה ופונדקאות.`
    },
    {
      id: 5,
      isSponsored: false,
      tag: "בחירת מלווה",
      title: "מלווה אישית או סוכנות? איך בוחרים נכון",
      summary: "מה ההבדל בין סוכנות גדולה למלווה אישית, ואיזה שאלות 'חובה' לשאול אותם לפני שמחליטים וחותמים על חוזה פונדקאות?",
      image: "https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?auto=format&fit=crop&w=500&q=80",
      content: `בתהליך פונדקאות, אחד הצעדים הראשונים והקריטיים הוא לבחור מי ילווה אתכם במסע. עומדות בפניכם שתי אפשרויות עיקריות: סוכנות פונדקאות גדולה או מלווה אישית (פרילנסרית).

ההבדלים, היתרונות והחסרונות:

סוכנות פונדקאות:
✓ יתרונות: מעטפת רחבה ("הכל תחת גג אחד" - כולל עורכי דין ופסיכולוגים של הסוכנות), לרוב יש מאגר גדול יותר של פונדקאיות, תחושת ביטחון שיש גוף גדול ומוכר מאחוריכם למקרה של תקלות.
✗ חסרונות: עלות גבוהה יותר, לעיתים תחושה של "פס ייצור" ופחות יחס אישי צמוד כפי שיש עם אדם בודד.

מלווה אישית (עצמאית):
✓ יתרונות: יחס אישי, בוטיקי ואינטימי מאוד. מלווה שזמינה כמעט תמיד לכל שאלה, ועלויות שלרוב נמוכות יותר מאשר סוכנות ממוסדת.
✗ חסרונות: מאגר הפונדקאיות שלה עלול להיות קטן יותר (זמן המתנה פוטנציאלי ארוך יותר), והצלחת התהליך תלויה לחלוטין באדם אחד בלבד.

שאלות חובה שצריך לשאול את המלווה או הסוכנות בפגישת ההיכרות:
• האם יש אפשרות להתחיל בהליך של מציאת פונדקאית לפני שמתחייבים להליך מלא? במידה וכן, מה התהליך ומהן העלויות ההתחלתיות?
• מה הזמן הממוצע למציאת פונדקאית דרככם נכון להיום?
• מה קורה אם לא מוצאים פונדקאית לאחר תקופה ממושכת?
• כמה זמן בממוצע אורך התהליך בארץ (מהחתימה ועד הלידה) מהניסיון שלכם?
• מה קורה אם הפונדקאית מתחרטת לפני החזרת העוברים? האם אתם עוזרים לחפש פונדקאית חלופית, והאם יש על כך תשלום נוסף?
• האם התשלום המלא (למלווה, לפונדקאית, לעורך הדין) נמצא תחת חשבון נאמנות ועובד בצורה של פעימות מוגדרות מראש?
• האם הפונדקאית מקבלת את התשלום בפעימות בהתאם להתקדמות ההיריון?
• מתוך תהליכים שליוויתם בעבר, כמה מהזוגות הגיעו כבר עם פונדקאית משלהם מול כמה חיפשו פונדקאית דרככם?
• מהי העלות הכוללת והמוערכת לתהליך כולו מתחילתו ועד סופו?`
    },
    {
      id: 6,
      isSponsored: false,
      tag: "מדריך משפטי",
      title: "איך לבחור נכון עורך דין לתהליך פונדקאות?",
      summary: 'ליווי משפטי הוא קריטי. ריכזנו את חמש השאלות שאתם חייבים לשאול כל עורך דין לפני שאתם חותמים על הסכם ייצוג, בארץ או בחו"ל.',
      image: "https://images.unsplash.com/photo-1589391886645-d51941baf7fb?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
      content: `בחירת עורך הדין שילווה אתכם בתהליך הפונדקאות היא אחת ההחלטות החשובות ביותר שתקבלו לאורך המסע. תהליך הפונדקאות רצוף בפרטים משפטיים קטנים שיכולים להשפיע על מעמדכם כהורים ועל הליך הבאת הילד לארץ (אם התהליך מתבצע בחו"ל).

הנה 5 שאלות שאתם פשוט חייבים לשאול בפגישת הייעוץ:

1. מה הניסיון הספציפי שלך ביעד שלנו?
חוקי הפונדקאות שונים דרמטית ממדינה למדינה. עורך דין שמצוין בתהליכים בישראל לא בהכרח יכיר את הדקויות של החוק בגאורגיה או בקולומביה.

2. האם אתה עובד בשיתוף פעולה קבוע עם משרד עורכי דין מקומי?
תהליך בחו"ל מחייב ליווי של עורך דין מקומי שיטפל בחוזים מול הפונדקאית והקליניקה. חשוב שיהיה סנכרון מושלם בינו לבין עורך הדין הישראלי שלכם.

3. מה כולל שכר הטרחה במדויק?
האם התשלום מכסה גם את ייצוגכם בישראל לאחר הלידה לשם רישום הילד (הוצאת צו הורות פסיקתי או ביצוע בדיקת אבהות ורקמות)? אל תשאירו פתח להפתעות.

4. האם קיים ניגוד עניינים?
חשוב מאוד לוודא שעורך הדין שלכם מייצג באופן בלעדי רק את האינטרסים שלכם, ולא פועל גם מטעם הסוכנות המלווה או הקליניקה.

5. מה קורה במקרי קיצון חלילה?
שאלו מה קורה מבחינה משפטית במצבים כמו פגות מוקדמת, צורך בהשהייה ממושכת בחו"ל, או במקרה של מחלוקת מול הפונדקאית או הקליניקה.

זכרו: פונדקאות היא לא המקום לחסוך בו בייעוץ משפטי. בחרו במומחה בעל שם וניסיון מוכח בתחום הספציפי הזה.`
    }
  ];

  if (selectedArticle) {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <button 
          onClick={() => setSelectedArticle(null)}
          className="flex items-center gap-2 text-slate-500 hover:text-teal-600 transition-colors font-bold text-sm bg-white px-5 py-2.5 rounded-xl shadow-sm w-fit border border-slate-200"
        >
          <ChevronRight size={18} /> חזרה לכל הכתבות
        </button>
        
        <article className="bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden relative">
          {/* כותרת ויזואלית לכתבה (תמונה) */}
          <div className="w-full h-48 md:h-72 flex items-center justify-center border-b border-slate-100 relative overflow-hidden">
            <img 
              src={selectedArticle.image} 
              alt={selectedArticle.title} 
              className="absolute inset-0 w-full h-full object-cover" 
            />
            <div className="absolute inset-0 bg-slate-900/40"></div>
          </div>

          <div className="p-6 md:p-12 relative -mt-10">
            {selectedArticle.isSponsored ? (
              <div className="inline-block bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1.5 rounded-md mb-4 relative z-10 shadow-sm border border-amber-200">
                תוכן ממומן - {selectedArticle.tag}
              </div>
            ) : (
              <div className="inline-block text-teal-700 bg-teal-50 border border-teal-100 text-sm font-bold px-4 py-1.5 rounded-full mb-4 relative z-10 shadow-sm">
                {selectedArticle.tag}
              </div>
            )}
            
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-800 mb-8 leading-tight">
              {selectedArticle.title}
            </h1>
            
            {/* מסגרת התוכן עצמו */}
            <div className="bg-slate-50/80 border border-slate-200/60 rounded-3xl p-6 md:p-10 shadow-inner">
              <div className="prose prose-slate prose-teal max-w-none text-slate-700 leading-loose whitespace-pre-line text-lg md:text-xl">
                {selectedArticle.content}
              </div>
            </div>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <BookOpen className="text-teal-600" /> כתבות, מדריכים ומידע מקצועי
        </h2>
        <p className="text-slate-600 mb-8 text-lg">
          ריכזנו עבורכם מאמרים מקצועיים, טיפים וראיונות עם מומחים בתחום הפונדקאות בארץ ובעולם.
        </p>

        <div className="flex flex-col gap-5">
          {articles.map((article) => (
            <div 
              key={article.id} 
              onClick={() => setSelectedArticle(article)}
              className="border border-slate-200 rounded-2xl overflow-hidden flex flex-col sm:flex-row bg-white hover:shadow-lg transition-all duration-300 cursor-pointer group transform hover:-translate-y-1 sm:h-40"
            >
              {/* Image side (Right in RTL context) */}
              <div className="w-full sm:w-48 sm:h-full h-40 shrink-0 relative overflow-hidden bg-slate-100">
                {article.isSponsored && (
                  <div className="absolute top-2 right-2 bg-amber-100/90 backdrop-blur-sm text-amber-800 text-[10px] font-bold px-2 py-1 rounded shadow-sm z-10">
                    תוכן ממומן
                  </div>
                )}
                <img 
                  src={article.image} 
                  alt={article.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              
              {/* Content side */}
              <div className="p-4 sm:p-5 flex flex-col flex-grow overflow-hidden">
                <p className={`text-[11px] mb-1 font-bold ${article.isSponsored ? 'text-slate-400' : 'text-teal-600'}`}>
                  {article.tag}
                </p>
                <h3 className="font-bold text-lg text-slate-800 mb-1.5 leading-tight group-hover:text-teal-700 transition-colors line-clamp-2">
                  {article.title}
                </h3>
                <p className="text-slate-600 text-sm mb-3 leading-relaxed line-clamp-2">
                  {article.summary}
                </p>
                <div className="mt-auto pt-1 text-teal-600 font-bold text-sm flex items-center gap-1 group-hover:text-teal-800 w-fit transition-colors">
                  קראו את הכתבה <ExternalLink size={14} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TabCommunity({ user, posts, searchQuery, setSearchQuery, loading, handleGoogleLogin, handleLogout, db, appId }) {
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  
  // Reply state
  const [replyingTo, setReplyingTo] = useState(null); // Post ID
  const [replyContent, setReplyContent] = useState('');

  const filteredPosts = posts.filter(post => 
    post.title?.includes(searchQuery) || 
    post.content?.includes(searchQuery) ||
    post.replies?.some(reply => reply.content?.includes(searchQuery))
  );

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim() || !user) return;
    
    setIsPosting(true);
    try {
      const postsRef = collection(db, 'artifacts', appId, 'public', 'data', 'forum_posts');
      
      let authorName = "אורח/ת אנונימי/ת";
      if (!isAnonymous) {
        authorName = user.displayName || user.email ? user.email.split('@')[0] : "משתמש רשום";
      }

      await addDoc(postsRef, {
        title: newTitle,
        content: newContent,
        authorName: authorName,
        authorId: user.uid,
        createdAt: serverTimestamp(),
        replies: []
      });
      
      setNewTitle('');
      setNewContent('');
      setIsAnonymous(false);
    } catch (error) {
      console.error("Error adding post: ", error);
      alert("אירעה שגיאה בפרסום השאלה.");
    } finally {
      setIsPosting(false);
    }
  };

  const handleAddReply = async (postId, currentReplies, e) => {
    e.preventDefault();
    if (!replyContent.trim() || !user) return;

    try {
      const postRef = doc(db, 'artifacts', appId, 'public', 'data', 'forum_posts', postId);
      
      let authorName = "אורח/ת אנונימי/ת";
      if (!isAnonymous) {
        authorName = user.displayName || user.email ? user.email.split('@')[0] : "משתמש רשום";
      }

      const newReply = {
        id: generateUniqueId(),
        content: replyContent,
        authorName: authorName,
        authorId: user.uid,
        createdAt: getCurrentIsoString()
      };

      await updateDoc(postRef, {
        replies: [...(currentReplies || []), newReply]
      });

      setReplyingTo(null);
      setReplyContent('');
    } catch (error) {
      console.error("Error adding reply: ", error);
      alert("אירעה שגיאה בהוספת התגובה.");
    }
  };

  const isGuest = user && user.isAnonymous;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Auth Banner */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3 text-slate-700">
          <UserCircle size={32} className={isGuest ? 'text-slate-400' : 'text-teal-600'} />
          <div>
            <p className="font-bold">
              {isGuest ? 'מחובר כאורח' : `מחובר כ: ${user?.displayName || user?.email || 'משתמש'}`}
            </p>
            <p className="text-xs text-slate-500">
              {isGuest ? 'תוכל לפרסם שאלות באופן אנונימי. להתחברות לחץ כאן ->' : 'ברוכים הבאים לקהילה!'}
            </p>
          </div>
        </div>
        
        <div>
          {isGuest ? (
            <button 
              onClick={handleGoogleLogin}
              className="flex items-center gap-2 bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              התחבר עם Google
            </button>
          ) : (
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors text-sm"
            >
              <LogOut size={16} /> התנתק
            </button>
          )}
        </div>
      </div>

      {/* Main Forum Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Left Col: Create Post & Search */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 sticky top-28">
            <div className="relative mb-6">
              <input
                type="text"
                placeholder="חיפוש בקהילה..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-100 border-none rounded-lg py-3 pr-10 pl-4 text-sm focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all outline-none"
              />
              <Search className="absolute right-3 top-3 text-slate-400" size={18} />
            </div>

            <hr className="border-slate-100 mb-6" />

            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
              <MessageCircle size={18} className="text-teal-600" />
              שאלה חדשה
            </h3>
            
            <form onSubmit={handleCreatePost} className="space-y-4">
              <input
                type="text"
                placeholder="כותרת השאלה"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
                className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
              />
              <textarea
                placeholder="כתבו את השאלה או ההתלבטות שלכם כאן..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                required
                rows={4}
                className="w-full border border-slate-200 rounded-lg p-3 text-sm outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 resize-none"
              ></textarea>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="anonymous-post"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded text-teal-600 focus:ring-teal-500 w-4 h-4"
                />
                <label htmlFor="anonymous-post" className="text-sm text-slate-600 cursor-pointer">
                  פרסם באופן אנונימי
                </label>
              </div>

              <button
                type="submit"
                disabled={isPosting || !newTitle.trim() || !newContent.trim()}
                className="w-full bg-teal-600 text-white rounded-lg py-3 text-sm font-bold flex justify-center items-center gap-2 hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPosting ? 'מפרסם...' : <><Send size={16} /> פרסם שאלה</>}
              </button>
            </form>
          </div>
        </div>

        {/* Right Col: Feed */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="text-center py-12 text-slate-500">טוען שאלות...</div>
          ) : filteredPosts.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-100 text-center shadow-sm">
              <MessageCircle size={48} className="mx-auto text-slate-200 mb-4" />
              <p className="text-slate-500">לא נמצאו שאלות. היו הראשונים לפרסם בקהילה!</p>
            </div>
          ) : (
            filteredPosts.map(post => (
              <div key={post.id} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg text-slate-800">{post.title}</h3>
                    <span className="text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded">
                      {post.displayDate}
                    </span>
                  </div>
                  <p className="text-sm text-teal-600 mb-3 font-medium">{post.authorName}</p>
                  <p className="text-slate-700 whitespace-pre-wrap">{post.content}</p>
                </div>

                {/* Replies Section */}
                <div className="bg-slate-50 p-5 border-t border-slate-100">
                  {post.replies && post.replies.length > 0 && (
                    <div className="space-y-4 mb-4">
                      {post.replies.map(reply => (
                        <div key={reply.id} className="bg-white p-3 rounded-lg border border-slate-100">
                          <p className="text-xs text-teal-600 font-bold mb-1">{reply.authorName}</p>
                          <p className="text-sm text-slate-700">{reply.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reply Action */}
                  {replyingTo === post.id ? (
                    <form onSubmit={(e) => handleAddReply(post.id, post.replies, e)} className="mt-4">
                      <textarea
                        autoFocus
                        placeholder="כתבו תגובה..."
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        className="w-full border border-slate-200 rounded-lg p-2 text-sm mb-2 outline-none focus:border-teal-500"
                        rows={2}
                        required
                      />
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`anonymous-reply-${post.id}`}
                            checked={isAnonymous}
                            onChange={(e) => setIsAnonymous(e.target.checked)}
                            className="rounded text-teal-600 focus:ring-teal-500"
                          />
                          <label htmlFor={`anonymous-reply-${post.id}`} className="text-xs text-slate-600">
                            תגובה אנונימית
                          </label>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            type="button" 
                            onClick={() => { setReplyingTo(null); setReplyContent(''); }}
                            className="text-xs px-3 py-1.5 text-slate-500 hover:bg-slate-200 rounded"
                          >
                            ביטול
                          </button>
                          <button 
                            type="submit"
                            className="bg-teal-600 text-white text-xs px-3 py-1.5 rounded hover:bg-teal-700"
                          >
                            שלח תגובה
                          </button>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <button 
                      onClick={() => setReplyingTo(post.id)}
                      className="text-sm text-slate-500 hover:text-teal-600 font-medium flex items-center gap-1 transition-colors"
                    >
                      <MessageCircle size={14} /> 
                      {post.replies?.length > 0 ? `הוסף תגובה (${post.replies.length} תגובות)` : 'הגב ראשון'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}

function LeadModal({ onClose, db, appId }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');
  const [destination, setDestination] = useState('');
  const [notes, setNotes] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(true);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !phone || !email) return;

    setIsSubmitting(true);
    try {
      // שמירת הליד במסד הנתונים האמיתי של פיירבייס
      const leadsRef = collection(db, 'artifacts', appId, 'public', 'data', 'leads');
      await addDoc(leadsRef, {
        name,
        phone,
        email,
        status: status || 'לא צוין',
        destination: destination || 'לא צוין',
        notes: notes || '',
        marketingConsent,
        leadStatus: 'new',
        createdAt: serverTimestamp(),
      });
      setIsSuccess(true);
    } catch (error) {
      console.error("Error saving lead:", error);
      alert("אירעה שגיאה. אנא נסו שוב.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 bg-white/50 rounded-full p-1 transition-colors z-10"
        >
          <X size={24} />
        </button>
        
        <div className="p-6 text-center bg-blue-50 border-b border-blue-100">
          <Info size={36} className="mx-auto text-blue-600 mb-3" />
          <h2 className="text-xl font-bold text-slate-800 mb-2"> מידע נוסף </h2>
          <p className="text-slate-600 text-sm leading-relaxed">
            מתלבטים איפה להתחיל? השאירו פרטים ונשלח לכם מידע מותאם אישית.
          </p>
        </div>

        <div className="p-6">
          {isSuccess ? (
            <div className="text-center py-6 animate-in zoom-in duration-300">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">הפרטים התקבלו בהצלחה!</h3>
              <p className="text-slate-600 mb-8">נציג מקצועי יחזור אליכם בהקדם האפשרי.</p>
              <button 
                onClick={onClose}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3 rounded-xl transition-colors"
              >
                סגור חלון
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-right">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">שם מלא *</label>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm"
                  placeholder="לדוגמה: ישראל ישראלי"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">טלפון *</label>
                  <input 
                    type="tel" 
                    required
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-right text-sm"
                    placeholder="050-0000000"
                    dir="ltr"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">אימייל *</label>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-right text-sm"
                    placeholder="email@example.com"
                    dir="ltr"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">סטטוס (אופציונלי)</label>
                  <select 
                    value={status}
                    onChange={e => setStatus(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm bg-white"
                  >
                    <option value="">בחרו סטטוס</option>
                    <option value="יחידני / יחידנית">יחידני / יחידנית</option>
                    <option value="זוג סטרייטים">זוג סטרייטים</option>
                    <option value="זוג גאה">זוג גאה</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">יעד (אופציונלי)</label>
                  <select 
                    value={destination}
                    onChange={e => setDestination(e.target.value)}
                    className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm bg-white"
                  >
                    <option value="">בחרו יעד</option>
                    <option value="ישראל">ישראל</option>
                    <option value="חו״ל">חו״ל</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">הערות (אופציונלי)</label>
                <textarea 
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  rows={2}
                  className="w-full border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm resize-none"
                  placeholder="אם יש לכם בקשות מיוחדות, כתבו אותן כאן..."
                />
              </div>

              <div className="flex items-start gap-2 pt-1">
                <input 
                  type="checkbox" 
                  id="marketingConsent"
                  checked={marketingConsent}
                  onChange={e => setMarketingConsent(e.target.checked)}
                  className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="marketingConsent" className="text-xs text-slate-500 cursor-pointer">
                  אני מאשר/ת קבלת נתונים נוספים לפרטי ההתקשרות שהזנתי, הכולל מידע שיווקי, הצעות והטבות.
                </label>
              </div>

              <button 
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl mt-2 transition-colors disabled:opacity-70 flex justify-center items-center gap-2"
              >
                {isSubmitting ? 'שולח...' : <><Send size={18} /> שלחו לי פרטים</>}
              </button>
              <p className="text-[10px] text-slate-400 text-center mt-2 px-2">
                הפרטים ישמרו בצורה מאובטחת ויועברו אך ורק לשם בדיקת התאמה ראשונית.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}