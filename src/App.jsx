import React, { useEffect, useMemo, useState } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Coffee,
  ShoppingBag,
  QrCode,
  ShieldCheck,
  Bell,
  Plus,
  Minus,
  CheckCircle2,
  Globe,
  LogOut,
  Copy,
  Check,
  UtensilsCrossed,
} from 'lucide-react';

const firebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'demo',
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'demo.firebaseapp.com',
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'demo-project',
        appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:0:web:0',
      };

const isDemoConfig = firebaseConfig.apiKey === 'demo' || firebaseConfig.projectId === 'demo-project';

let db = null;
if (!isDemoConfig) {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  db = getFirestore(app);
}

const ACCOUNTS = {
  owner: { email: 'owner@sunbeancafe.com', pass: 'SunBeanOwner#2026', role: 'OWNER' },
  admin: { email: 'staff-admin@sunbeancafe.com', pass: 'SunBeanStaff#2026', role: 'ADMIN' },
};

const MENU_ITEMS = [
  {
    id: 'espresso-gold',
    category: 'coffee',
    price: 3.5,
    en: { name: 'Sunbean Gold Espresso', desc: 'Double shot roast, velvet crema.' },
    so: { name: 'Espresso Dahab ah', desc: 'Labo xabbo oo duban, kareem jilicsan.' },
  },
  {
    id: 'spiced-latte',
    category: 'coffee',
    price: 4.75,
    en: { name: 'Cardamom Silk Latte', desc: 'Steamed milk infused with roasted cardamom.' },
    so: { name: 'Latte Hayl leh', desc: 'Caano uumi leh oo hayl lagu daray.' },
  },
  {
    id: 'iced-caramel',
    category: 'coffee',
    price: 5.25,
    en: { name: 'Iced Date Caramel Brew', desc: 'Cold brew over ice with natural date glaze.' },
    so: { name: 'Qaxwo Qabow & Timir', desc: 'Qaxwo qabow oo baraf iyo malab timir leh.' },
  },
  {
    id: 'sambusa-plate',
    category: 'kitchen',
    price: 6.0,
    en: { name: 'Crispy Herb Sambusas (3 pcs)', desc: 'Golden pastry filled with spiced beef & herbs.' },
    so: { name: 'Sambuus Qallalan (3 xabbo)', desc: 'Cajiin dahabi ah oo hilib iyo xawaash leh.' },
  },
  {
    id: 'avocado-toast',
    category: 'kitchen',
    price: 8.5,
    en: { name: 'Sourdough Avocado & Egg', desc: 'Crushed avocado, chili oil, poached egg.' },
    so: { name: 'Rooti Avokado & Ukun', desc: 'Avokado la shiiday, saliid basbaas, ukun.' },
  },
  {
    id: 'mango-cooler',
    category: 'drinks',
    price: 4.5,
    en: { name: 'Berbera Mango Cooler', desc: 'Fresh Alphonso mango, lime & mint.' },
    so: { name: 'Cabitaanka Cambe ee Berbera', desc: 'Cambe cusub, liin dhanaan iyo reyxaan.' },
  },
];

const COPY = {
  en: {
    tagline: 'Artisan Coffee & Kitchen',
    menu: 'Menu',
    staff: 'Staff Portal',
    qrTab: 'QR & Owner',
    add: 'Add',
    cart: 'Your Order',
    tablePlaceholder: 'Table or Seat # (e.g. T-04)',
    customerPlaceholder: 'Guest Name (optional)',
    placeOrder: 'Confirm Order',
    emptyCart: 'Select items from the menu to start an order.',
    orderConfirmed: 'Order Confirmed',
    orderCode: 'Order ID',
    total: 'Total',
    liveOrders: 'Live Orders',
    pending: 'Pending',
    preparing: 'Preparing',
    ready: 'Ready',
    loginTitle: 'Staff & Owner Sign In',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign In',
    signOut: 'Sign Out',
    invalidCreds: 'Invalid credentials.',
    qrTitle: 'Permanent Customer QR Code',
    qrDesc: 'Scan to open the Sunbean Café ordering menu directly.',
    copyLink: 'Copy Public URL',
    copied: 'Copied',
    demoNotice: 'Demo storage active (local browser). Add Firebase VITE_* keys in Vercel for cross-device sync.',
  },
  so: {
    tagline: 'Qaxwo & Cunto Casri ah',
    menu: 'Liiska Cuntada',
    staff: 'Shaqaalaha',
    qrTab: 'QR & Mulkiile',
    add: 'Ku dar',
    cart: 'Dalabkaaga',
    tablePlaceholder: 'Miiska # (tusaale T-04)',
    customerPlaceholder: 'Magaca macmiilka (ikhtiyaari)',
    placeOrder: 'Xaqiiji Dalabka',
    emptyCart: 'Dooro waxyaabo liiska si aad u bilowdo dalab.',
    orderConfirmed: 'Dalabka waa la xaqiijiyay',
    orderCode: 'Lambarka Dalabka',
    total: 'Wadarta',
    liveOrders: 'Dalabaadka Tooska ah',
    pending: 'Sugaya',
    preparing: 'La diyaarinayaa',
    ready: 'Diyaar',
    loginTitle: 'Gelitaanka Shaqaalaha',
    email: 'Iimaylka',
    password: 'Lambarka sirta',
    signIn: 'Gal',
    signOut: 'Ka bax',
    invalidCreds: 'Xogta gelitaanku ma saxna.',
    qrTitle: 'Koodka QR ee Joogtada ah',
    qrDesc: 'Iskaanee si aad toos uga furto liiska dalabka Sunbean Café.',
    copyLink: 'Koobi Linkiga',
    copied: 'La koobiyay',
    demoNotice: 'Kaydinta maxalliga ah ayaa shaqaynaysa. Ku dar furayaasha Firebase ee Vercel si qalabku isugu xirmo.',
  },
};

function makeOrderId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `SB-${num}`;
}

export default function App() {
  const [lang, setLang] = useState('en');
  const [tab, setTab] = useState('menu');
  const [cart, setCart] = useState({});
  const [tableNum, setTableNum] = useState('T-01');
  const [guestName, setGuestName] = useState('');
  const [lastOrder, setLastOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [session, setSession] = useState(null);
  const [emailInput, setEmailInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [copied, setCopied] = useState(false);

  const t = COPY[lang];
  const publicUrl = typeof window !== 'undefined' ? window.location.origin + window.location.pathname : 'https://sunbean-cafe.vercel.app';

  useEffect(() => {
    if (!db) {
      try {
        const saved = JSON.parse(localStorage.getItem('sunbean_orders') || '[]');
        setOrders(saved);
      } catch {
        setOrders([]);
      }
      return;
    }
    const q = query(collection(db, 'sunbean_orders'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setOrders(list);
    });
    return () => unsub();
  }, []);

  const cartList = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({ item: MENU_ITEMS.find((m) => m.id === id), qty }))
        .filter((x) => x.item),
    [cart]
  );

  const totalAmount = useMemo(
    () => cartList.reduce((sum, { item, qty }) => sum + item.price * qty, 0),
    [cartList]
  );

  const updateQty = (id, delta) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      const copy = { ...prev };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!cartList.length) return;
    const orderCode = makeOrderId();
    const payload = {
      orderCode,
      table: tableNum.trim() || 'Counter',
      guest: guestName.trim() || 'Guest',
      items: cartList.map(({ item, qty }) => ({
        id: item.id,
        name: item[lang].name,
        qty,
        price: item.price,
      })),
      total: Number(totalAmount.toFixed(2)),
      status: 'pending',
      createdAt: Date.now(),
    };

    if (db) {
      await addDoc(collection(db, 'sunbean_orders'), {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      const nextOrders = [payload, ...orders];
      setOrders(nextOrders);
      localStorage.setItem('sunbean_orders', JSON.stringify(nextOrders));
    }

    setLastOrder(payload);
    setCart({});
    setGuestName('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const em = emailInput.trim().toLowerCase();
    const match = Object.values(ACCOUNTS).find(
      (acc) => acc.email.toLowerCase() === em && acc.pass === passInput
    );
    if (!match) {
      setLoginError(t.invalidCreds);
      return;
    }
    setLoginError('');
    setSession(match);
    setPassInput('');
  };

  const handleStatusChange = async (order, nextStatus) => {
    if (db && order.id) {
      await updateDoc(doc(db, 'sunbean_orders', order.id), { status: nextStatus });
      return;
    }
    const nextOrders = orders.map((o) =>
      o.orderCode === order.orderCode ? { ...o, status: nextStatus } : o
    );
    setOrders(nextOrders);
    localStorage.setItem('sunbean_orders', JSON.stringify(nextOrders));
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(publicUrl)}`;

  return (
    <div className="min-h-screen bg-stone-950 text-amber-50">
      <header className="border-b border-amber-500/20 bg-stone-900/90 sticky top-0 z-20 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-wide text-amber-200">Sunbean Café</h1>
              <p className="text-xs text-stone-400">{t.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setTab('menu')}
              className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 ${
                tab === 'menu' ? 'bg-amber-500 text-stone-950 font-semibold' : 'bg-stone-800 text-stone-200'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4" /> {t.menu}
            </button>
            <button
              onClick={() => setTab('staff')}
              className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 relative ${
                tab === 'staff' ? 'bg-amber-500 text-stone-950 font-semibold' : 'bg-stone-800 text-stone-200'
              }`}
            >
              <Bell className="w-4 h-4" /> {t.staff}
              {orders.filter((o) => o.status === 'pending').length > 0 && (
                <span className="ml-1 px-1.5 py-0.2 text-xs rounded-full bg-red-500 text-white">
                  {orders.filter((o) => o.status === 'pending').length}
                </span>
              )}
            </button>
            <button
              onClick={() => setTab('qr')}
              className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 ${
                tab === 'qr' ? 'bg-amber-500 text-stone-950 font-semibold' : 'bg-stone-800 text-stone-200'
              }`}
            >
              <QrCode className="w-4 h-4" /> {t.qrTab}
            </button>
            <button
              onClick={() => setLang((l) => (l === 'en' ? 'so' : 'en'))}
              className="px-3 py-1.5 rounded-lg text-sm border border-amber-500/30 text-amber-200 flex items-center gap-1"
            >
              <Globe className="w-4 h-4" /> {lang === 'en' ? 'SO' : 'EN'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {isDemoConfig && (
          <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
            {t.demoNotice}
          </div>
        )}

        {tab === 'menu' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MENU_ITEMS.map((item) => {
                const qty = cart[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-stone-800 bg-stone-900/80 p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-semibold text-amber-100">{item[lang].name}</h2>
                        <span className="text-amber-400 font-semibold">\${item.price.toFixed(2)}</span>
                      </div>
                      <p className="text-sm text-stone-400 mt-1.5">{item[lang].desc}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-end gap-2">
                      {qty > 0 ? (
                        <>
                          <button
                            onClick={() => updateQty(item.id, -1)}
                            className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-6 text-center font-medium">{qty}</span>
                          <button
                            onClick={() => updateQty(item.id, 1)}
                            className="p-1.5 rounded-lg bg-amber-500 text-stone-950"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-500 text-stone-950 font-medium text-sm flex items-center gap-1"
                        >
                          <Plus className="w-4 h-4" /> {t.add}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </section>

            <aside className="rounded-2xl border border-amber-500/25 bg-stone-900 p-5 h-fit sticky top-24">
              <h2 className="text-lg font-semibold text-amber-200 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" /> {t.cart}
              </h2>

              {lastOrder && (
                <div className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-sm">
                  <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                    <CheckCircle2 className="w-4 h-4" /> {t.orderConfirmed}
                  </div>
                  <p className="mt-1 text-stone-200">
                    {t.orderCode}: <strong className="text-amber-300">{lastOrder.orderCode}</strong>
                  </p>
                </div>
              )}

              {cartList.length === 0 ? (
                <p className="text-sm text-stone-400 mt-4">{t.emptyCart}</p>
              ) : (
                <form onSubmit={handlePlaceOrder} className="mt-4 space-y-4">
                  <div className="space-y-2.5">
                    {cartList.map(({ item, qty }) => (
                      <div key={item.id} className="flex justify-between text-sm border-b border-stone-800 pb-2">
                        <span>
                          {qty}× {item[lang].name}
                        </span>
                        <span className="text-amber-300">\${(item.price * qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between font-semibold text-amber-200">
                    <span>{t.total}</span>
                    <span>\${totalAmount.toFixed(2)}</span>
                  </div>
                  <input
                    value={tableNum}
                    onChange={(e) => setTableNum(e.target.value)}
                    placeholder={t.tablePlaceholder}
                    className="w-full rounded-lg bg-stone-950 border border-stone-700 px-3 py-2 text-sm"
                  />
                  <input
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={t.customerPlaceholder}
                    className="w-full rounded-lg bg-stone-950 border border-stone-700 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-amber-500 text-stone-950 font-semibold hover:bg-amber-400"
                  >
                    {t.placeOrder}
                  </button>
                </form>
              )}
            </aside>
          </div>
        )}

        {tab === 'staff' && (
          <section className="max-w-3xl mx-auto">
            {!session ? (
              <form
                onSubmit={handleLogin}
                className="rounded-2xl border border-stone-800 bg-stone-900 p-6 space-y-4 max-w-md mx-auto"
              >
                <h2 className="text-xl font-semibold text-amber-200 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5" /> {t.loginTitle}
                </h2>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={t.email}
                  className="w-full rounded-lg bg-stone-950 border border-stone-700 px-3 py-2 text-sm"
                />
                <input
                  type="password"
                  required
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder={t.password}
                  className="w-full rounded-lg bg-stone-950 border border-stone-700 px-3 py-2 text-sm"
                />
                {loginError && <p className="text-sm text-red-400">{loginError}</p>}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-amber-500 text-stone-950 font-semibold"
                >
                  {t.signIn}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-stone-900 border border-stone-800 rounded-xl p-4">
                  <div>
                    <h2 className="font-semibold text-amber-200">{t.liveOrders}</h2>
                    <p className="text-xs text-stone-400">
                      {session.role} — {session.email}
                    </p>
                  </div>
                  <button
                    onClick={() => setSession(null)}
                    className="px-3 py-1.5 rounded-lg bg-stone-800 text-sm flex items-center gap-1.5"
                  >
                    <LogOut className="w-4 h-4" /> {t.signOut}
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p className="text-stone-400 text-sm">No orders yet.</p>
                ) : (
                  orders.map((ord) => (
                    <div
                      key={ord.orderCode}
                      className="rounded-xl border border-stone-800 bg-stone-900 p-4"
          >
            <p className="font-medium">{ord.orderCode}</p>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
