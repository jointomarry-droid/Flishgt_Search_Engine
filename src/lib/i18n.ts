export const LOCALES = [
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "zh", label: "中文", flag: "🇨🇳" },
  { code: "ja", label: "日本語", flag: "🇯🇵" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];

export const DEFAULT_LOCALE: Locale = "en";

const en = {
  "nav.flights": "Flights",
  "nav.deals": "Deals",
  "nav.flight-status": "Flight status",
  "nav.dashboard": "Dashboard",
  "nav.admin": "Admin",
  "nav.sign-in": "Sign in",
  "nav.sign-out": "Sign out",
  "nav.register": "Register",
  "nav.theme.light": "Light",
  "nav.theme.dark": "Dark",
  "nav.currency": "Currency",
  "nav.language": "Language",

  "home.hero.badge": "Compare 100+ airlines & travel agencies",
  "home.hero.title": "Find the cheapest flights, instantly",
  "home.hero.subtitle":
    "SkyMeta searches hundreds of airlines and OTAs in real time so you always get the best price.",
  "home.search.placeholder": "Where are you flying?",
  "home.popular": "Popular destinations",
  "home.popular.subtitle": "Hand-picked routes with the best fares right now",
  "home.deals": "Today's best deals",
  "home.deals.subtitle": "Hand-picked fares, updated hourly",
  "home.how.title": "How it works",
  "home.how.subtitle": "Finding your next flight is this easy",
  "home.how.1.title": "Search",
  "home.how.1.text": "Enter your route, dates and number of passengers.",
  "home.how.2.title": "Compare",
  "home.how.2.text": "We pull live prices from airlines and OTAs in milliseconds.",
  "home.how.3.title": "Book",
  "home.how.3.text": "Pick your fare and continue seamlessly to the booking partner.",
  "home.features.title": "Why travelers choose SkyMeta",
  "home.cta.title": "Never overpay for flights again",
  "home.cta.text": "Create price alerts and get notified the moment fares drop.",
  "home.cta.button": "Create price alert",

  "search.title": "Search flights",
  "search.from": "From",
  "search.to": "To",
  "search.depart": "Departure",
  "search.return": "Return",
  "search.passengers": "Passengers",
  "search.cabin": "Cabin class",
  "search.cabin.economy": "Economy",
  "search.cabin.premium_economy": "Premium economy",
  "search.cabin.business": "Business",
  "search.cabin.first": "First class",
  "search.trip.one_way": "One way",
  "search.trip.round_trip": "Round trip",
  "search.trip.multi_city": "Multi-city",
  "search.flexible": "Flexible dates ±",
  "search.nearby": "Nearby airports",
  "search.button": "Search flights",
  "search.swap": "Swap",
  "search.add-flight": "Add flight",
  "search.remove-flight": "Remove",
  "search.airport.placeholder": "City or airport",
  "search.airport.notfound": "No airports found for \"{query}\"",
  "search.passengers.adult": "adults",
  "search.passengers.child": "children",
  "search.passengers.infant": "infants",
  "search.passengers.only": "Passenger",

  "results.title": "Flights from {from} to {to}",
  "results.subtitle": "{count} offers found · cheapest from {price}",
  "results.loading": "Searching hundreds of flights…",
  "results.empty": "No flights found. Try adjusting your filters or dates.",
  "results.sort.best": "Best",
  "results.sort.price": "Cheapest",
  "results.sort.duration": "Fastest",
  "results.sort.departure": "Departure time",
  "results.filters.title": "Filters",
  "results.filters.stops": "Stops",
  "results.filters.airlines": "Airlines",
  "results.filters.price": "Max price",
  "results.filters.priceRange": "Price range",
  "results.filters.time": "Departure time",
  "results.filters.baggage": "Baggage",
  "results.filters.refundable": "Refundable only",
  "results.filters.apply": "Apply filters",
  "results.filters.reset": "Reset",
  "results.book": "Select",
  "results.per.price": "price",
  "results.per.total": "total",
  "results.direct": "Nonstop",
  "results.stops.short": "{n} stop",
  "results.stops.long": "{n} stops",
  "results.duration": "{h}h {m}m",
  "results.operated": "Operated by {airline}",
  "results.shared.baggage": "Carry-on + checked bag",
  "results.carryon.only": "Carry-on only",
  "results.refundable.yes": "Refundable",
  "results.refundable.no": "Non-refundable",
  "results.provider": "via {provider}",
  "results.from.partner": "Book on partner site",
  "results.cached": "Cached results",
  "results.updated": "Updated {time}",
  "results.price.hint": "Price per traveler. Taxes included.",
  "results.one-way": "One way",
  "results.round-trip": "Round trip",
  "results.multi-city": "Multi-city",

  "status.title": "Flight status",
  "status.subtitle": "Track any flight by airline and flight number",
  "status.number": "Flight number",
  "status.airline": "Airline",
  "status.search": "Track flight",
  "status.on_time": "On time",
  "status.delayed": "Delayed",
  "status.boarding": "Boarding",
  "status.departed": "Departed",
  "status.arrived": "Arrived",
  "status.cancelled": "Cancelled",
  "status.diverted": "Diverted",
  "status.from": "From",
  "status.to": "To",
  "status.scheduled": "Scheduled",
  "status.estimated": "Estimated",
  "status.terminal": "Terminal",
  "status.gate": "Gate",
  "status.baggage": "Baggage belt",
  "status.progress": "Progress",
  "status.lastUpdated": "Last updated",

  "deals.title": "Today's best flight deals",
  "deals.subtitle": "Curated cheap flights updated hourly",
  "deals.book": "View deal",
  "deals.from": "From",
  "deals.to": "To",
  "deals.dates": "{depart} → {ret}",
  "deals.oneway": "One way",
  "deals.seats": "{n} seats left",

  "auth.signin.title": "Welcome back",
  "auth.signin.subtitle": "Sign in to continue to your account",
  "auth.register.title": "Create your account",
  "auth.register.subtitle": "Save trips, track prices and more",
  "auth.email": "Email",
  "auth.password": "Password",
  "auth.name": "Name",
  "auth.signin.button": "Sign in",
  "auth.register.button": "Create account",
  "auth.haveAccount": "Already have an account?",
  "auth.noAccount": "Don't have an account?",
  "auth.signin.link": "Sign in",
  "auth.register.link": "Register",
  "auth.error.invalid": "Invalid email or password",
  "auth.error.exists": "An account with this email already exists",
  "auth.error.generic": "Something went wrong. Please try again.",
  "auth.signout": "Sign out",
  "auth.welcome": "Welcome back, {name}",
  "auth.demo": "Demo mode",

  "dash.title": "Dashboard",
  "dash.welcome": "Welcome, {name}",
  "dash.subtitle": "Manage your searches, trips, favorites and price alerts",
  "dash.stat.searches": "Searches",
  "dash.stat.trips": "Trips",
  "dash.stat.favorites": "Favorites",
  "dash.stat.alerts": "Price alerts",
  "dash.searchHistory": "Recent searches",
  "dash.trips": "My trips",
  "dash.favorites": "Favorites",
  "dash.alerts": "Price alerts",
  "dash.noData": "Nothing here yet",
  "dash.createTrip": "New trip",
  "dash.delete": "Delete",
  "dash.empty.history": "Your searches will appear here",
  "dash.empty.trips": "Save a trip to plan your journey",
  "dash.empty.favorites": "Save flights you like",
  "dash.empty.alerts": "Create alerts to catch price drops",
  "dash.account.title": "Account",
  "dash.account.locale": "Preferred language",
  "dash.account.currency": "Preferred currency",
  "dash.account.role": "Role",
  "dash.account.memberSince": "Member since",
  "dash.account.save": "Save preferences",

  "admin.title": "Admin panel",
  "admin.subtitle": "Platform analytics and partner management",
  "admin.stat.users": "Users",
  "admin.stat.searches": "Total searches",
  "admin.stat.events": "Events",
  "admin.stat.avg": "Avg price",
  "admin.traffic": "Traffic by day",
  "admin.events.title": "Recent events",
  "admin.partners.title": "Partners",
  "admin.partners.add": "Add partner",
  "admin.partners.name": "Name",
  "admin.partners.type": "Type",
  "admin.partners.commission": "Commission",
  "admin.partners.active": "Active",
  "admin.partners.noPartners": "No partners yet",
  "admin.topRoutes": "Top routes",
  "admin.searches.title": "Latest searches",

  "footer.tagline": "Search. Compare. Fly cheaper.",
  "footer.about": "About",
  "footer.about.text":
    "SkyMeta is a flight metasearch engine that compares prices from hundreds of airlines and OTAs in real time.",
  "footer.company": "Company",
  "footer.legal": "Legal",
  "footer.support": "Support",
  "footer.links.about": "About us",
  "footer.links.contact": "Contact",
  "footer.links.privacy": "Privacy policy",
  "footer.links.terms": "Terms of service",
  "footer.links.cookies": "Cookie policy",
  "footer.links.help": "Help center",
  "footer.links.status": "Flight status",
  "footer.rights": "© {year} SkyMeta. All rights reserved.",
  "footer.priceDisclaimer":
    "Prices shown are estimates and may vary. Final price is confirmed by the booking partner.",

  "common.loading": "Loading…",
  "common.error": "Something went wrong",
  "common.retry": "Retry",
  "common.searching": "Searching…",
  "common.saving": "Saving…",
  "common.saved": "Saved",
  "common.cancel": "Cancel",
  "common.save": "Save",
  "common.create": "Create",
  "common.close": "Close",
  "common.all": "All",
  "common.none": "None",
  "common.back": "Back",
  "common.next": "Next",
  "common.currency": "Currency",
  "common.region": "Region",

  "alert.create.title": "Create price alert",
  "alert.create.text":
    "We'll email you the moment this route drops below your target price.",
  "alert.maxPrice": "Target price",
  "alert.create.button": "Create alert",
  "alert.created": "Price alert created! We'll notify you when fares drop.",
  "alert.notSignedIn":
    "Sign in to create price alerts and save your favorite flights.",
  "alert.signedOutLink": "Sign in or register",
  "alert.toggle": "Active",

  "currency.label": "Currency",
  "currency.updated": "Rates updated hourly",

  "ai.suggest.title": "Popular right now",
  "ai.suggest.text": "Search smarter with suggestions",

  "meta.home.title": "SkyMeta — Cheap flights | Compare 100+ airlines & OTAs",
  "meta.home.description":
    "Search and compare flight prices from hundreds of airlines and travel agencies in real time. Find the cheapest flights with SkyMeta.",
  "meta.deals.title": "Today's best flight deals | SkyMeta",
  "meta.results.title": "Flights from {from} to {to} | SkyMeta",
  "meta.status.title": "Live flight status | SkyMeta",
};

type Dict = typeof en;

const es: Partial<Dict> = {
  "nav.flights": "Vuelos",
  "nav.deals": "Ofertas",
  "nav.flight-status": "Estado del vuelo",
  "nav.dashboard": "Panel",
  "nav.sign-in": "Iniciar sesión",
  "home.hero.title": "Encuentra los vuelos más baratos al instante",
  "home.hero.subtitle":
    "SkyMeta busca en cientos de aerolíneas y agencias en tiempo real para que siempre consigas el mejor precio.",
  "search.from": "Origen",
  "search.to": "Destino",
  "search.depart": "Salida",
  "search.return": "Regreso",
  "search.button": "Buscar vuelos",
  "search.cabin.economy": "Económica",
  "search.cabin.business": "Business",
  "search.trip.one_way": "Solo ida",
  "search.trip.round_trip": "Ida y vuelta",
  "search.trip.multi_city": "Multic ciudad",
  "results.book": "Seleccionar",
  "results.direct": "Directo",
  "results.title": "Vuelos de {from} a {to}",
  "auth.signin.title": "Bienvenido de nuevo",
  "auth.email": "Correo electrónico",
  "auth.password": "Contraseña",
  "auth.signin.button": "Iniciar sesión",
  "footer.tagline": "Busca. Compara. Vuela más barato.",
  "common.searching": "Buscando…",
};

const fr: Partial<Dict> = {
  "nav.flights": "Vols",
  "nav.deals": "Offres",
  "nav.flight-status": "Statut du vol",
  "nav.dashboard": "Tableau de bord",
  "nav.sign-in": "Se connecter",
  "home.hero.title": "Trouvez les vols les moins chers, instantanément",
  "home.hero.subtitle":
    "SkyMeta recherche des centaines de compagnies et d'agences en temps réel pour toujours obtenir le meilleur prix.",
  "search.from": "Départ",
  "search.to": "Destination",
  "search.depart": "Aller",
  "search.return": "Retour",
  "search.button": "Rechercher des vols",
  "results.book": "Sélectionner",
  "results.direct": "Direct",
  "auth.signin.title": "Bon retour parmi nous",
  "auth.email": "E-mail",
  "auth.password": "Mot de passe",
  "auth.signin.button": "Se connecter",
  "footer.tagline": "Recherchez. Comparez. Volez moins cher.",
};

const de: Partial<Dict> = {
  "nav.flights": "Flüge",
  "nav.deals": "Angebote",
  "nav.flight-status": "Flugstatus",
  "nav.dashboard": "Dashboard",
  "nav.sign-in": "Anmelden",
  "home.hero.title": "Finde die günstigsten Flüge, sofort",
  "home.hero.subtitle":
    "SkyMeta durchsucht Hunderte von Fluggesellschaften und Agenturen in Echtzeit, damit Sie immer den besten Preis erhalten.",
  "search.from": "Von",
  "search.to": "Nach",
  "search.depart": "Hinflug",
  "search.return": "Rückflug",
  "search.button": "Flüge suchen",
  "results.book": "Auswählen",
  "results.direct": "Nonstop",
  "auth.signin.title": "Willkommen zurück",
  "auth.email": "E-Mail",
  "auth.password": "Passwort",
  "auth.signin.button": "Anmelden",
  "footer.tagline": "Suchen. Vergleichen. Günstiger fliegen.",
};

const zh: Partial<Dict> = {
  "nav.flights": "机票",
  "nav.deals": "特价",
  "nav.flight-status": "航班动态",
  "nav.dashboard": "我的账户",
  "nav.sign-in": "登录",
  "home.hero.title": "即刻找到最便宜的航班",
  "home.hero.subtitle": "SkyMeta 实时搜索数百家航空公司和代理商的票价，让您总能获得最优惠的价格。",
  "search.from": "出发地",
  "search.to": "目的地",
  "search.depart": "去程",
  "search.return": "返程",
  "search.button": "搜索航班",
  "results.book": "选择",
  "results.direct": "直飞",
  "auth.signin.title": "欢迎回来",
  "auth.email": "邮箱",
  "auth.password": "密码",
  "auth.signin.button": "登录",
  "footer.tagline": "搜索 · 比较 · 更便宜地飞行。",
};

const ja: Partial<Dict> = {
  "nav.flights": "航空券",
  "nav.deals": "セール",
  "nav.flight-status": "運航状況",
  "nav.dashboard": "ダッシュボード",
  "nav.sign-in": "ログイン",
  "home.hero.title": "最安のフライトを即座に検索",
  "home.hero.subtitle":
    "SkyMetaは数百の航空会社と旅行代理店をリアルタイムに検索し、常に最良の価格を提供します。",
  "search.from": "出発地",
  "search.to": "目的地",
  "search.depart": "往路",
  "search.return": "復路",
  "search.button": "フライトを検索",
  "results.book": "選択",
  "results.direct": "直行",
  "auth.signin.title": "おかえりなさい",
  "auth.email": "メール",
  "auth.password": "パスワード",
  "auth.signin.button": "ログイン",
  "footer.tagline": "検索・比較・より安く飛ぶ。",
};

const dictionaries: Record<Locale, Partial<Dict>> = {
  en,
  es,
  fr,
  de,
  zh,
  ja,
};

export function getDictionary(locale: Locale): Dict {
  const base = dictionaries[locale] ?? en;
  return { ...en, ...base };
}

export function translate(
  locale: Locale,
  key: keyof Dict | string,
  params?: Record<string, string | number>,
): string {
  const dict = dictionaries[locale] ?? en;
  let template: string = (dict as Record<string, string>)[key] ?? (en as Record<string, string>)[key] ?? String(key);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      template = template.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return template;
}

export function detectLocale(
  headers?: Headers,
  cookieLocale?: string | undefined,
): Locale {
  const fromCookie = cookieLocale as Locale | undefined;
  if (fromCookie && LOCALES.some((l) => l.code === fromCookie)) return fromCookie;
  const accept = headers?.get("accept-language");
  if (accept) {
    const accepted = accept
      .split(",")
      .map((part) => part.split(";")[0].trim().toLowerCase())
      .find((code) =>
        LOCALES.some((l) => l.code === code || code.startsWith(`${l.code}-`)),
      );
    if (accepted) {
      return (LOCALES.find(
        (l) => l.code === accepted || accepted.startsWith(`${l.code}-`),
      )?.code ?? DEFAULT_LOCALE) as Locale;
    }
  }
  return DEFAULT_LOCALE;
}
