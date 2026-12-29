import { useEffect, useMemo, useState } from "react";

type Service = "pos" | "ipg";
type Legal = "real" | "legal";
type Nationality = "iranian" | "foreign";
type Notice = { text: string; tone: "success" | "info" | "error" } | null;

type FormState = {
  legal: Legal | "";
  service: Service | "";
  nationality: Nationality;
  nationalId: string;
  foreignCode: string;
  country: string;
  identityFound: boolean;
  identityCheckFailed: boolean;
  registryFailed: boolean;
  birthdate: string;
  firstName: string;
  lastName: string;
  mobile: string;
  mobileVerified: boolean;
  companyName: string;
  registrationNumber: string;
  economicCode: string;
  signatories: { name: string; nationalId: string }[];
  store: string;
  existingStore: boolean;
  storeConfirmed: boolean;
  guild: string;
  storeName: string;
  taxCode: string;
  storePhone: string;
  postalCode: string;
  postalLookup: "idle" | "success" | "failed";
  province: string;
  city: string;
  address: string;
  website: string;
  websiteVerified: boolean;
  enamadExpiry: string;
  callbackUrl: string;
  email: string;
  serverIps: string[];
  iban1: string;
  iban2: string;
  bank1Done: boolean;
  bank2Done: boolean;
  project: string;
  installAddress: string;
  deviceCount: number;
  gatewayDoc: string;
  identityDoc: string;
  storeDocs: string[];
  referrerId: string;
  referrerMobile: string;
};

const initialForm: FormState = {
  legal: "",
  service: "",
  nationality: "iranian",
  nationalId: "",
  foreignCode: "",
  country: "",
  identityFound: false,
  identityCheckFailed: false,
  registryFailed: false,
  birthdate: "",
  firstName: "",
  lastName: "",
  mobile: "",
  mobileVerified: false,
  companyName: "",
  registrationNumber: "",
  economicCode: "",
  signatories: [{ name: "", nationalId: "" }],
  store: "",
  existingStore: false,
  storeConfirmed: false,
  guild: "",
  storeName: "",
  taxCode: "",
  storePhone: "",
  postalCode: "",
  postalLookup: "idle",
  province: "",
  city: "",
  address: "",
  website: "",
  websiteVerified: false,
  enamadExpiry: "",
  callbackUrl: "",
  email: "",
  serverIps: [""],
  iban1: "",
  iban2: "",
  bank1Done: false,
  bank2Done: false,
  project: "",
  installAddress: "",
  deviceCount: 0,
  gatewayDoc: "",
  identityDoc: "",
  storeDocs: [],
  referrerId: "",
  referrerMobile: "",
};

const digits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

const provinceCities: Record<string, string[]> = {
  تهران: ["تهران", "ری", "شمیرانات", "اسلامشهر"],
  البرز: ["کرج", "فردیس", "نظرآباد", "هشتگرد"],
  اصفهان: ["اصفهان", "کاشان", "نجف‌آباد", "خمینی‌شهر"],
  فارس: ["شیراز", "مرودشت", "جهرم", "لار"],
};

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    shield: <><path d="M12 3 5 6v5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
    phone: <path d="M7 3h3l1.5 4-2 1.5a14 14 0 0 0 6 6l1.5-2 4 1.5v3c0 2-1 3-3 3C10 20 4 14 4 6c0-2 1-3 3-3Z" />,
    lock: <><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    upload: <><path d="M12 16V4m0 0L7 9m5-5 5 5" /><path d="M5 20h14" /></>,
    card: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h3" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c.5-5 3-7 8-7s7.5 2 8 7" /></>,
    arrow: <path d="m9 18 6-6-6-6" />,
    logout: <><path d="M10 5H5v14h5M14 8l4 4-4 4m4-4H9" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    bank: <><path d="m3 9 9-5 9 5M5 10v7m5-7v7m5-7v7m5-7v7M3 20h18" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    warning: <><path d="M10.3 4.2 2.6 18a2 2 0 0 0 1.8 3h15.2a2 2 0 0 0 1.8-3L13.7 4.2a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4m0 4h.01" /></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function Button({ children, onClick, variant = "primary", disabled, type = "button", className = "" }: {
  children: React.ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "outline" | "flat" | "ghost" | "danger";
  disabled?: boolean; type?: "button" | "submit"; className?: string;
}) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`btn btn-${variant} ${className}`}>{children}</button>;
}

function Field({ label, value, onChange, placeholder, disabled, dir = "rtl", prefix, error, type = "text" }: {
  label: string; value: string; onChange?: (v: string) => void; placeholder?: string; disabled?: boolean;
  dir?: "rtl" | "ltr"; prefix?: string; error?: string; type?: string;
}) {
  return (
    <label className={`field ${error ? "has-error" : ""}`}>
      <span>{label}</span>
      <div className="input-shell">
        {prefix && <b className="prefix">{prefix}</b>}
        <input type={type} value={value} onChange={(e) => onChange?.(digits(e.target.value))} placeholder={placeholder} disabled={disabled} dir={dir} />
      </div>
      {error && <small className="error-text">{error}</small>}
    </label>
  );
}

const jalaliMonths = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];

function JalaliDateField({ label, value, onChange, disabled, error }: { label: string; value: string; onChange: (v: string) => void; disabled?: boolean; error?: string }) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(1405);
  const [month, setMonth] = useState(8);
  const dayCount = month <= 6 ? 31 : month <= 11 ? 30 : 29;
  const selectDay = (day: number) => {
    onChange(`${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}`);
    setOpen(false);
  };
  return (
    <div className={`field date-field ${error ? "has-error" : ""}`}>
      <span>{label}</span>
      <button type="button" className="date-trigger" disabled={disabled} onClick={() => setOpen((current) => !current)}>
        <span className={value ? "" : "placeholder"}>{value || "انتخاب تاریخ"}</span><Icon name="calendar" size={18} />
      </button>
      {open && !disabled && <div className="jalali-calendar">
        <div className="calendar-head">
          <button type="button" onClick={() => setMonth((m) => m === 1 ? 12 : m - 1)}><Icon name="arrow" size={16} /></button>
          <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>{jalaliMonths.map((name, index) => <option value={index + 1} key={name}>{name}</option>)}</select>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>{[1403, 1404, 1405, 1406, 1407].map((item) => <option key={item}>{item}</option>)}</select>
          <button type="button" onClick={() => setMonth((m) => m === 12 ? 1 : m + 1)}><Icon name="arrow" size={16} /></button>
        </div>
        <div className="calendar-week"><span>ش</span><span>ی</span><span>د</span><span>س</span><span>چ</span><span>پ</span><span>ج</span></div>
        <div className="calendar-days">{Array.from({ length: dayCount }, (_, i) => i + 1).map((day) => <button type="button" key={day} className={value === `${year}/${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}` ? "selected" : ""} onClick={() => selectDay(day)}>{day}</button>)}</div>
      </div>}
      {error && <small className="error-text">{error}</small>}
    </div>
  );
}

function SelectField({ label, value, onChange, options, disabled, placeholder = "انتخاب کنید", error }: {
  label: string; value: string; onChange: (v: string) => void; options: string[]; disabled?: boolean; placeholder?: string; error?: string;
}) {
  return (
    <label className={`field ${error ? "has-error" : ""}`}>
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        <option value="">{placeholder}</option>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
      {error && <small className="error-text">{error}</small>}
    </label>
  );
}

function RadioCard({ checked, onClick, title, description, icon }: {
  checked: boolean; onClick: () => void; title: string; description: string; icon: string;
}) {
  return (
    <button type="button" className={`choice ${checked ? "selected" : ""}`} onClick={onClick}>
      <span className="choice-icon"><Icon name={icon} size={22} /></span>
      <span className="choice-copy"><strong>{title}</strong><small>{description}</small></span>
      <span className="radio-dot" />
    </button>
  );
}

function UploadField({ label, required, value, onChange }: { label: string; required?: boolean; value: string; onChange: (name: string) => void }) {
  return (
    <label className={`upload ${value ? "uploaded" : ""}`}>
      <input type="file" accept=".png,.jpg,.jpeg" onChange={(e) => onChange(e.target.files?.[0]?.name || "")} />
      <span className="upload-icon"><Icon name={value ? "check" : "upload"} /></span>
      <span><strong>{label}{required && <i> *</i>}</strong><small>{value ? `فایل ذخیره‌شده: ${value}` : "PNG یا JPG، حداکثر ۵ مگابایت"}</small></span>
      <b>{value ? "بارگذاری شد" : "انتخاب فایل"}</b>
    </label>
  );
}

type PanelProps = { index?: number; title: string; status: "done" | "current" | "locked"; children: React.ReactNode; id: string; optional?: boolean };
function Panel({ index, title, status, children, id, optional }: PanelProps) {
  return (
    <section id={id} className={`panel ${status}`}>
      <div className="panel-head">
        {index && <span className="panel-number">{status === "done" ? <Icon name="check" size={17} /> : status === "locked" ? <Icon name="lock" size={16} /> : index}</span>}
        <div><h2>{title}</h2>{optional && <small>اختیاری</small>}</div>
        <span className={`status status-${status}`}>{status === "done" ? "تکمیل شده" : status === "current" ? "در حال تکمیل" : "در انتظار"}</span>
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}

function Brand() {
  return (
    <div className="brand">
      <span className="brand-mark"><Icon name="card" size={25} /></span>
      <div><strong>پنل درج پذیرنده</strong><small>ثبت درخواست پذیرندگی</small></div>
    </div>
  );
}

function Login({ onLogin }: { onLogin: () => void }) {
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const submit = () => {
    if (!/^(09\d{9}|\+98\d{10})$/.test(mobile)) return setError("شماره موبایل معتبر وارد کنید.");
    if (!password) return setError("رمز عبور را وارد کنید.");
    if (password === "fail") return setError("دسترسی ندارید.");
    onLogin();
  };
  return (
    <main className="login-page">
      <div className="login-decoration decoration-one" />
      <div className="login-decoration decoration-two" />
      <div className="login-card">
        <Brand />
        <div className="login-intro">
          <span className="intro-icon"><Icon name="shield" size={26} /></span>
          <h1>ورود به سامانه</h1>
          <p>برای ثبت و پیگیری درخواست پذیرندگی وارد حساب کاربری خود شوید.</p>
        </div>
        <div className="login-form">
          <Field label="شماره موبایل" value={mobile} onChange={setMobile} placeholder="مثال: ۰۹۱۲۱۲۳۴۵۶۷" dir="ltr" error={error && !mobile ? error : ""} />
          <Field label="رمز عبور" value={password} onChange={setPassword} placeholder="رمز عبور خود را وارد کنید" type="password" dir="ltr" />
          {error && <div className="inline-alert error"><Icon name="info" size={18} />{error}</div>}
          <Button onClick={submit} className="full">ورود به پنل <Icon name="arrow" size={18} /></Button>
          <p className="demo-note">نسخه نمایشی: هر رمز عبوری به‌جز «fail» قابل استفاده است.</p>
        </div>
      </div>
      <div className="secure-note"><Icon name="lock" size={16} /> اطلاعات شما محرمانه و در بستر امن ثبت می‌شود.</div>
    </main>
  );
}

function Header({ onLogout }: { onLogout: () => void }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand />
        <div className="topbar-actions">
          <span className="support"><Icon name="phone" size={18} /><span>پشتیبانی</span><b dir="ltr">۰۸۴۰-۸۰-۰۹۱</b></span>
          <Button variant="ghost" onClick={onLogout}><Icon name="logout" size={18} /> خروج</Button>
        </div>
      </div>
    </header>
  );
}

function Progress({ items }: { items: { title: string; status: "done" | "current" | "locked"; id: string }[] }) {
  return (
    <aside className="progress-card">
      <div className="progress-title"><strong>مراحل ثبت درخواست</strong><small>{items.filter((i) => i.status === "done").length} از {items.length} مرحله تکمیل شده</small></div>
      <div className="progress-list mb-[0px] mt-[0px] pb-[10px] pt-[10px]">
        {items.map((item, i) => (
          <button style={{ paddingBottom: "8px", paddingTop: "8px" }} type="button" key={item.id} className={`progress-item ${item.status} ${item.id === "store-docs" ? "progress-item-store-docs" : ""}`} onClick={() => item.status !== "locked" && document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" })}>
            <span>{item.status === "done" ? <Icon name="check" size={15} /> : i + 1}</span><b>{item.title}</b>
          </button>
        ))}
      </div>
      <div className="help-box"><Icon name="phone" size={19} /><span><strong>نیاز به راهنمایی دارید؟</strong><small>شنبه تا چهارشنبه، ۸ تا ۱۷</small></span></div>
    </aside>
  );
}

function Registration({ onLogout }: { onLogout: () => void }) {
  const [form, setForm] = useState<FormState>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("merchantRegistration") || "{}");
      return { ...initialForm, ...saved, storeConfirmed: saved.storeConfirmed ?? Boolean(saved.existingStore) };
    } catch { return initialForm; }
  });
  const [notice, setNotice] = useState<Notice>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [complete, setComplete] = useState(false);
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((old) => ({ ...old, [key]: value }));
  const clearError = (key: string) => setFieldErrors((old) => {
    if (!old[key]) return old;
    const next = { ...old };
    delete next[key];
    return next;
  });
  useEffect(() => { localStorage.setItem("merchantRegistration", JSON.stringify(form)); }, [form]);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const requestDone = Boolean(form.legal && form.service);
  const identityDone = requestDone && form.identityFound;
  const storeDone = identityDone && form.storeConfirmed;
  const bankDone = storeDone && form.bank1Done && form.bank2Done;
  const terminalDone = bankDone && form.deviceCount > 0;
  const uploadDone = terminalDone && (form.service === "pos" || Boolean(form.gatewayDoc));
  const steps = useMemo(() => {
    const base = [
      { id: "request-type", title: "نوع درخواست", done: requestDone },
      { id: "identity", title: "اطلاعات هویتی", done: identityDone },
      { id: "store", title: "اطلاعات فروشگاه", done: storeDone },
      { id: "bank", title: "اطلاعات حساب", done: bankDone },
      { id: "terminal", title: form.service === "ipg" ? "اختصاص ترمینال" : "اختصاص کارتخوان", done: terminalDone },
    ];
    if (form.service === "ipg") base.push({ id: "gateway-docs", title: "مدارک درگاه", done: uploadDone });
    if (!form.identityFound) base.push({ id: "identity-docs", title: "مدارک هویتی", done: false });
    if (!form.existingStore) base.push({ id: "store-docs", title: "مدارک فروشگاه", done: terminalDone });
    let foundCurrent = false;
    return base.map((item) => {
      const status = item.done ? "done" : !foundCurrent ? (foundCurrent = true, "current") : "locked";
      return { ...item, status: status as "done" | "current" | "locked" };
    });
  }, [form, requestDone, identityDone, storeDone, bankDone, terminalDone, uploadDone]);
  const statusOf = (id: string) => steps.find((step) => step.id === id)?.status || "locked";

  const chooseRequest = (key: "legal" | "service", value: Legal | Service) => {
    if (key === "legal" && form.legal && form.legal !== value) {
      setForm((old) => ({
        ...old, legal: value as Legal, nationality: "iranian", nationalId: "", foreignCode: "", country: "", identityFound: false, identityCheckFailed: false, registryFailed: false,
        birthdate: "", firstName: "", lastName: "", mobile: "", mobileVerified: false, companyName: "", registrationNumber: "", economicCode: "",
        signatories: [{ name: "", nationalId: "" }], store: "", existingStore: false, storeConfirmed: false,
      }));
    } else set(key, value as never);
    window.setTimeout(() => document.getElementById("identity")?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
  };
  const checkIdentity = () => {
    if (form.nationalId.length !== 10) return setNotice({ text: "کد ملی یا شناسه ملی باید ۱۰ رقم باشد.", tone: "error" });
    if (form.nationalId === "1111111111") {
      setForm((old) => ({
        ...old, identityFound: true, identityCheckFailed: false, registryFailed: false,
        birthdate: old.legal === "legal" ? "1395/03/12" : "1370/05/15", firstName: "علی", lastName: "رضایی",
        mobile: "09121234567", mobileVerified: true, companyName: "شرکت فناوری داده‌پردازان", registrationNumber: "456789",
        economicCode: "411119999999", signatories: [{ name: "علی رضایی", nationalId: "1111111111" }, { name: "سارا محمدی", nationalId: "2222222222" }],
      }));
      window.setTimeout(() => document.getElementById("store")?.scrollIntoView({ behavior: "smooth" }), 200);
    } else {
      setForm((old) => ({ ...old, identityFound: false, identityCheckFailed: true, registryFailed: false, birthdate: "", firstName: "", lastName: "", mobile: "", mobileVerified: false, companyName: "", registrationNumber: "", economicCode: "", signatories: [{ name: "", nationalId: "" }] }));
      setNotice({ text: "رکوردی یافت نشد. تاریخ را وارد و استعلام ثبت احوال را انجام دهید.", tone: "error" });
    }
  };
  const chooseNationality = (nationality: Nationality) => {
    setForm((old) => ({
      ...old,
      nationality,
      nationalId: "",
      foreignCode: "",
      country: "",
      identityFound: false,
      identityCheckFailed: false,
      registryFailed: false,
      birthdate: "",
      firstName: "",
      lastName: "",
      mobile: "",
      mobileVerified: false,
      companyName: "",
      registrationNumber: "",
      economicCode: "",
      signatories: [{ name: "", nationalId: "" }],
    }));
    setFieldErrors({});
  };
  const checkForeignCode = () => {
    if (form.foreignCode !== "1111111111") {
      setForm((old) => ({ ...old, identityFound: false, firstName: "", lastName: "", country: "" }));
      return setNotice({ text: "کد فراگیر اتباع معتبر نیست.", tone: "error" });
    }
    setForm((old) => ({
      ...old,
      identityFound: true,
      identityCheckFailed: false,
      registryFailed: false,
      firstName: "احمد",
      lastName: "احمدی",
      country: "افغانستان",
    }));
    window.setTimeout(() => document.getElementById("store")?.scrollIntoView({ behavior: "smooth" }), 200);
  };
  const checkRegistry = () => {
    if (form.birthdate !== "1405/08/07") {
      set("registryFailed", true);
      return setNotice({ text: form.legal === "legal" ? "استعلام ثبت شرکت ناموفق بود؛ اطلاعات شرکت و صاحبان امضا را دستی وارد کنید." : "سرویس ثبت احوال در دسترس نیست؛ اطلاعات را به‌صورت دستی وارد کنید.", tone: "error" });
    }
    setForm((old) => ({
      ...old, identityFound: true, registryFailed: false, firstName: "مریم", lastName: "احمدی", mobile: "09359876543", mobileVerified: true,
      companyName: old.legal === "legal" ? "شرکت فناوری داده‌پردازان نوین" : "", registrationNumber: old.legal === "legal" ? "456790" : "",
      economicCode: old.legal === "legal" ? "411119999998" : "", signatories: old.legal === "legal" ? [{ name: "مریم احمدی", nationalId: old.nationalId }] : old.signatories,
    }));
  };
  const submitManualIdentity = () => {
    const errors: Record<string, string> = {};
    if (form.legal === "legal") {
      if (!form.companyName) errors.companyName = "نام شرکت را وارد کنید.";
      if (!form.registrationNumber) errors.registrationNumber = "شماره ثبت شرکت را وارد کنید.";
      if (!form.economicCode) errors.economicCode = "کد اقتصادی شرکت را وارد کنید.";
      form.signatories.forEach((item, index) => {
        if (!item.name) errors[`signatoryName-${index}`] = "نام صاحب امضا را وارد کنید.";
        if (item.nationalId.length !== 10) errors[`signatoryNationalId-${index}`] = "کد ملی باید ۱۰ رقم باشد.";
      });
    } else {
      if (!form.firstName) errors.firstName = "نام را وارد کنید.";
      if (!form.lastName) errors.lastName = "نام خانوادگی را وارد کنید.";
      if (!/^(09\d{9}|\+98\d{10})$/.test(form.mobile)) errors.mobile = "شماره موبایل معتبر وارد کنید.";
      else if (!form.mobileVerified) errors.mobile = "ابتدا مالکیت شماره موبایل را بررسی کنید.";
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    set("identityFound", true);
    window.setTimeout(() => document.getElementById("store")?.scrollIntoView({ behavior: "smooth" }), 200);
  };
  const updateSignatory = (index: number, key: "name" | "nationalId", value: string) => {
    set("signatories", form.signatories.map((item, i) => i === index ? { ...item, [key]: key === "nationalId" ? value.slice(0, 10) : value } : item));
  };
  const checkMobile = () => {
    if (!/^(09\d{9}|\+98\d{10})$/.test(form.mobile)) return setNotice({ text: "شماره موبایل معتبر وارد کنید.", tone: "error" });
    if (!["09121234567", "09359876543"].includes(form.mobile)) return setNotice({ text: "این شماره موبایل متعلق به شخص واردشده نیست.", tone: "error" });
    set("mobileVerified", true);
    clearError("mobile");
  };
  const selectStore = (value: string) => {
    setForm((old) => ({
      ...old, store: value, existingStore: value !== "فروشگاه جدید", storeConfirmed: Boolean(value && value !== "فروشگاه جدید"), iban1: value !== "فروشگاه جدید" ? "111111111111111111111111" : "",
      bank1Done: value !== "فروشگاه جدید", guild: value !== "فروشگاه جدید" ? "خواربار" : "", storeName: value !== "فروشگاه جدید" ? value : "",
      taxCode: value !== "فروشگاه جدید" ? "1234567890" : "", storePhone: value !== "فروشگاه جدید" ? "02166778899" : "",
      postalCode: value !== "فروشگاه جدید" ? "1111111111" : "", postalLookup: value !== "فروشگاه جدید" ? "success" : "idle",
      province: value !== "فروشگاه جدید" ? "تهران" : "", city: value !== "فروشگاه جدید" ? "تهران" : "", address: value !== "فروشگاه جدید" ? "تهران، خیابان ولیعصر، کوچه بهار، پلاک ۱۲" : "",
      website: value !== "فروشگاه جدید" ? "https://rezaei.ir" : "", websiteVerified: value !== "فروشگاه جدید",
      enamadExpiry: value !== "فروشگاه جدید" ? "1406/12/29" : "", callbackUrl: value !== "فروشگاه جدید" ? "https://rezaei.ir/payment" : "",
      email: value !== "فروشگاه جدید" ? "info@rezaei.ir" : "", serverIps: value !== "فروشگاه جدید" ? ["185.143.233.120"] : [""],
    }));
    if (value && value !== "فروشگاه جدید") {
      window.setTimeout(() => document.getElementById("bank")?.scrollIntoView({ behavior: "smooth" }), 200);
    }
  };
  const inquireIban = (second = false) => {
    const value = second ? form.iban2 : form.iban1;
    if (value.length !== 24) return setNotice({ text: "شماره شبا باید ۲۴ رقم باشد.", tone: "error" });
    const bank = value.startsWith("4444") ? "صادرات" : value.startsWith("5555") ? "کشاورزی" : value.startsWith("1111") ? "ملی" : "";
    if (!bank) return setNotice({ text: "استعلام شبا ناموفق بود. شماره دیگری وارد کنید.", tone: "error" });
    set(second ? "bank2Done" : "bank1Done", true);
  };
  const checkPostalCode = () => {
    if (form.postalCode !== "1111111111") {
      setForm((old) => ({ ...old, postalLookup: "failed", province: "", city: "", address: "", storeConfirmed: false }));
      return setNotice({ text: "کدپستی یافت نشد؛ استان، شهر و نشانی را دستی وارد کنید.", tone: "error" });
    }
    setForm((old) => ({ ...old, postalLookup: "success", province: "تهران", city: "تهران", address: "تهران، خیابان ولیعصر، کوچه بهار، پلاک ۱۲", storeConfirmed: false }));
  };
  const checkWebsite = () => {
    if (form.website !== "https://merchant-demo.ir") {
      set("websiteVerified", false);
      return setNotice({ text: "آدرس وب‌سایت در سامانه تأیید نشد. از آدرس نمونه استفاده کنید.", tone: "error" });
    }
    set("websiteVerified", true);
    clearError("website");
  };
  const updateStoreField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((old) => ({ ...old, [key]: value, storeConfirmed: false, ...(key === "website" ? { websiteVerified: false } : {}) }));
    clearError(String(key));
  };
  const updateServerIp = (index: number, value: string) => updateStoreField("serverIps", form.serverIps.map((ip, i) => i === index ? value : ip));
  const confirmStore = () => {
    const errors: Record<string, string> = {};
    if (!form.guild) errors.guild = "صنف را انتخاب کنید.";
    if (!form.storeName) errors.storeName = "نام فروشگاه را وارد کنید.";
    if (form.taxCode.length !== 10) errors.taxCode = "کد رهگیری باید ۱۰ رقم باشد.";
    if (form.storePhone.length !== 11) errors.storePhone = "تلفن فروشگاه باید ۱۱ رقم باشد.";
    if (form.postalCode.length !== 10) errors.postalCode = "کدپستی باید ۱۰ رقم باشد.";
    if (!form.province) errors.province = "استان را انتخاب کنید.";
    if (!form.city) errors.city = "شهر را انتخاب کنید.";
    if (!form.address) errors.address = "نشانی کامل را وارد کنید.";
    if (form.service === "ipg") {
      if (!form.websiteVerified) errors.website = "ابتدا آدرس وب‌سایت را استعلام و تأیید کنید.";
      if (!form.enamadExpiry) errors.enamadExpiry = "تاریخ انقضای ای‌نماد را انتخاب کنید.";
      if (!/^https?:\/\/.+/.test(form.callbackUrl)) errors.callbackUrl = "آدرس کال‌بک معتبر وارد کنید.";
      if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = "ایمیل معتبر وارد کنید.";
      form.serverIps.forEach((ip, index) => { if (!ip.trim()) errors[`serverIp-${index}`] = "آدرس IP را وارد کنید."; });
    }
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    set("storeConfirmed", true);
    window.setTimeout(() => document.getElementById("bank")?.scrollIntoView({ behavior: "smooth" }), 200);
  };
  const addDevice = () => {
    if (form.deviceCount >= (form.service === "ipg" ? 1 : 10)) return;
    set("deviceCount", form.deviceCount + 1);
  };
  const reset = () => { setForm(initialForm); setComplete(false); localStorage.removeItem("merchantRegistration"); window.scrollTo({ top: 0, behavior: "smooth" }); };

  if (complete) return (
    <div className="app-shell"><Header onLogout={onLogout} /><main className="success-page">
      <div className="success-card"><span className="success-icon"><Icon name="check" size={42} /></span><small>درخواست با موفقیت ثبت شد</small><h1>ثبت درخواست شما تکمیل شد</h1><p>کد پیگیری درخواست برای شما پیامک خواهد شد. کارشناسان ما پس از بررسی اطلاعات با شما تماس می‌گیرند.</p><div className="tracking"><span>کد پیگیری</span><b dir="ltr">MRC-۱۴۰۵-۷۸۲۴۱</b></div><Button onClick={reset}>ثبت درخواست جدید</Button></div>
      <div className="secure-note"><Icon name="lock" size={16} /> اطلاعات شما محرمانه و در بستر امن ثبت می‌شود.</div>
    </main></div>
  );

  return (
    <div className="app-shell">
      <Header onLogout={onLogout} />
      {notice && <div className={`toast ${notice.tone}`}>
        <span className="toast-status-mark"><Icon name="warning" size={19} /></span>
        <strong>{notice.text}</strong>
        <button type="button" className="toast-close" onClick={() => setNotice(null)} aria-label="بستن"><Icon name="close" size={20} /></button>
      </div>}
      <main className="registration">
        <div className="page-heading"><div><span>درخواست جدید</span><h1>ثبت درخواست پذیرندگی</h1><p>اطلاعات مورد نیاز را مرحله‌به‌مرحله تکمیل کنید. اطلاعات شما به‌صورت خودکار ذخیره می‌شود.</p></div><div className="save-state"><Icon name="check" size={17} /> ذخیره خودکار فعال است</div></div>
        <div className="registration-layout">
          <Progress items={steps} />
          <div className="panels gap-[12px_16px] gap-y-[12px]">
            <Panel id="request-type" index={1} title="نوع درخواست" status={statusOf("request-type")}>
              <div className="two-col request-groups">
                <div className="request-group"><span className="request-group-label">نوع پذیرنده <i>*</i></span><div className="choice-grid">
                  <RadioCard checked={form.legal === "real"} onClick={() => chooseRequest("legal", "real")} title="شخص حقیقی" description="ثبت درخواست به نام شخص" icon="user" />
                  <RadioCard checked={form.legal === "legal"} onClick={() => chooseRequest("legal", "legal")} title="شخص حقوقی" description="شرکت یا سازمان ثبت‌شده" icon="bank" />
                </div></div>
                <div className="request-group"><span className="request-group-label">نوع سرویس <i>*</i></span><div className="choice-grid">
                  <RadioCard checked={form.service === "pos"} onClick={() => chooseRequest("service", "pos")} title="دستگاه کارتخوان" description="کارتخوان ثابت یا سیار" icon="card" />
                  <RadioCard checked={form.service === "ipg"} onClick={() => chooseRequest("service", "ipg")} title="درگاه اینترنتی" description="پرداخت آنلاین وب‌سایت" icon="globe" />
                </div></div>
              </div>
            </Panel>

            <Panel id="identity" index={2} title="اطلاعات هویتی" status={statusOf("identity")}>
              <fieldset className="nationality-field" disabled={!requestDone}>
                <legend>ملیت</legend>
                <div className="nationality-options">
                  <label><input type="radio" name="nationality" checked={form.nationality === "iranian"} onChange={() => chooseNationality("iranian")} /><span>ایرانی</span></label>
                  <label><input type="radio" name="nationality" checked={form.nationality === "foreign"} onChange={() => chooseNationality("foreign")} /><span>اتباع</span></label>
                </div>
              </fieldset>
              {form.nationality === "iranian" ? <>
                <div className="form-grid four">
                  <div className="inline-field-action">
                    <Field label={form.legal === "legal" ? "شناسه ملی" : "کد ملی"} value={form.nationalId} onChange={(v) => setForm((old) => ({ ...old, nationalId: v.slice(0, 10), identityFound: false }))} placeholder="۱۰ رقم" dir="ltr" disabled={!requestDone} />
                    <Button variant="outline" onClick={checkIdentity} disabled={!requestDone}>بررسی</Button>
                  </div>
                  <div className="inline-field-action">
                    <JalaliDateField label={form.legal === "legal" ? "تاریخ ثبت شرکت" : "تاریخ تولد"} value={form.birthdate} onChange={(v) => set("birthdate", v)} disabled={!form.identityCheckFailed || form.identityFound} />
                    <Button variant="outline" onClick={checkRegistry} disabled={!form.identityCheckFailed || form.identityFound}>استعلام</Button>
                  </div>
                {form.legal === "legal" ? <>
                  <Field label="نام شرکت" value={form.companyName} onChange={(v) => { set("companyName", v); clearError("companyName"); }} disabled={!form.registryFailed || form.identityFound} error={fieldErrors.companyName} />
                  <Field label="شماره ثبت شرکت" value={form.registrationNumber} onChange={(v) => { set("registrationNumber", v.replace(/\D/g, "")); clearError("registrationNumber"); }} disabled={!form.registryFailed || form.identityFound} dir="ltr" error={fieldErrors.registrationNumber} />
                  <Field label="کد اقتصادی شرکت" value={form.economicCode} onChange={(v) => { set("economicCode", v.replace(/\D/g, "")); clearError("economicCode"); }} disabled={!form.registryFailed || form.identityFound} dir="ltr" error={fieldErrors.economicCode} />
                </> : <>
                  <Field label="نام" value={form.firstName} onChange={(v) => { set("firstName", v); clearError("firstName"); }} disabled={!form.registryFailed || form.identityFound} error={fieldErrors.firstName} />
                  <Field label="نام خانوادگی" value={form.lastName} onChange={(v) => { set("lastName", v); clearError("lastName"); }} disabled={!form.registryFailed || form.identityFound} error={fieldErrors.lastName} />
                  <div className="inline-field-action"><Field label="شماره موبایل" value={form.mobile} onChange={(v) => { setForm((old) => ({ ...old, mobile: v.slice(0, 13), mobileVerified: false })); clearError("mobile"); }} disabled={(!form.registryFailed && !form.identityFound)} dir="ltr" error={fieldErrors.mobile} /><Button variant="outline" onClick={checkMobile} disabled={!form.mobile}>{form.mobileVerified ? <><Icon name="check" size={16} /> تایید شد</> : "بررسی شماره"}</Button></div>
                </>}
                </div>
              {form.legal === "legal" && form.registryFailed && !form.identityFound && <div className="signatories-section">
                <h3>صاحبان امضا</h3>
                {form.signatories.map((item, index) => <div className="signatory-row" key={index}>
                  <Field label="نام و نام خانوادگی" value={item.name} onChange={(v) => { updateSignatory(index, "name", v); clearError(`signatoryName-${index}`); }} placeholder="نام و نام خانوادگی" error={fieldErrors[`signatoryName-${index}`]} />
                  <Field label="کد ملی" value={item.nationalId} onChange={(v) => { updateSignatory(index, "nationalId", v); clearError(`signatoryNationalId-${index}`); }} placeholder="کد ملی ۱۰ رقمی" dir="ltr" error={fieldErrors[`signatoryNationalId-${index}`]} />
                  {form.signatories.length > 1 && <Button variant="danger" onClick={() => set("signatories", form.signatories.filter((_, i) => i !== index))}>حذف</Button>}
                </div>)}
                <Button variant="flat" onClick={() => set("signatories", [...form.signatories, { name: "", nationalId: "" }])}><Icon name="plus" size={17} /> افزودن صاحب امضا</Button>
              </div>}
              {form.registryFailed && !form.identityFound && <div className="manual-submit"><Button onClick={submitManualIdentity}>ثبت و ادامه</Button></div>}
              </> : <div className="form-grid four foreign-fields">
                <div className="inline-field-action">
                  <Field label="کد فراگیر اتباع" value={form.foreignCode} onChange={(v) => setForm((old) => ({ ...old, foreignCode: v.replace(/\D/g, "").slice(0, 10), identityFound: false, firstName: "", lastName: "", country: "" }))} placeholder="۱۰ رقم" dir="ltr" disabled={!requestDone} />
                  <Button variant="outline" onClick={checkForeignCode} disabled={!requestDone || form.foreignCode.length !== 10}>استعلام کد فراگیر</Button>
                </div>
                <Field label="نام" value={form.firstName} disabled />
                <Field label="نام خانوادگی" value={form.lastName} disabled />
                <Field label="کشور" value={form.country} disabled />
              </div>}
              <div className="helper"><Icon name="info" size={18} /> برای استعلام موفق نسخه نمایشی، کد ۱۱۱۱۱۱۱۱۱۱ را وارد کنید.</div>
            </Panel>

            <Panel id="store" index={3} title="اطلاعات فروشگاه" status={statusOf("store")}>
              {form.identityFound && <SelectField label="انتخاب فروشگاه" value={form.store} onChange={selectStore} options={["فروشگاه جدید", "فروشگاه رضایی", "کافه سونی", "پوشاک البرز"]} />}
              <div className="subsection"><h3>اطلاعات کسب‌وکار</h3><div className="form-grid four">
                <SelectField label="صنف" value={form.guild} onChange={(v) => updateStoreField("guild", v)} options={["بیمارستان حیوانات", "خواربار", "کافه", "پوشاک"]} disabled={form.existingStore || form.store !== "فروشگاه جدید"} error={fieldErrors.guild} />
                <Field label="نام فروشگاه" value={form.storeName} onChange={(v) => updateStoreField("storeName", v)} disabled={form.existingStore || form.store !== "فروشگاه جدید"} placeholder="فقط حروف فارسی" error={fieldErrors.storeName} />
                <div className="field-with-hint"><Field label="کد رهگیری مالیاتی" value={form.taxCode} onChange={(v) => updateStoreField("taxCode", v.replace(/\D/g, "").slice(0, 10))} disabled={form.existingStore || form.store !== "فروشگاه جدید"} placeholder="۱۰ رقم" dir="ltr" error={fieldErrors.taxCode} /><a href="https://my.tax.gov.ir" target="_blank" rel="noreferrer">دریافت کد: my.tax.gov.ir</a></div>
                <Field label="تلفن فروشگاه" value={form.storePhone} onChange={(v) => updateStoreField("storePhone", v.replace(/\D/g, "").slice(0, 11))} disabled={form.existingStore || form.store !== "فروشگاه جدید"} dir="ltr" placeholder="02166778899" error={fieldErrors.storePhone} />
              </div></div>
              <div className="subsection"><h3>آدرس فروشگاه</h3><div className="form-grid four">
                <div className="inline-field-action"><Field label="کد پستی" value={form.postalCode} onChange={(v) => { setForm((old) => ({ ...old, postalCode: v.slice(0, 10), postalLookup: "idle", storeConfirmed: false })); clearError("postalCode"); }} disabled={form.existingStore || form.store !== "فروشگاه جدید"} dir="ltr" error={fieldErrors.postalCode} /><Button variant="outline" onClick={checkPostalCode} disabled={form.existingStore || form.store !== "فروشگاه جدید"}>استعلام کدپستی</Button></div>
                <SelectField label="استان" value={form.province} onChange={(v) => { setForm((old) => ({ ...old, province: v, city: "", storeConfirmed: false })); clearError("province"); }} options={Object.keys(provinceCities)} disabled={form.postalLookup !== "failed"} error={fieldErrors.province} />
                <SelectField label="شهر" value={form.city} onChange={(v) => updateStoreField("city", v)} options={provinceCities[form.province] || []} disabled={form.postalLookup !== "failed" || !form.province} error={fieldErrors.city} />
                <Field label="نشانی کامل" value={form.address} onChange={(v) => updateStoreField("address", v)} disabled={form.postalLookup !== "failed"} error={fieldErrors.address} />
              </div></div>
              {form.service === "ipg" && <div className="subsection"><h3>اطلاعات درگاه پرداخت اینترنتی</h3><div className="form-grid four">
                <div className="field-with-hint"><div className="inline-field-action"><Field label="آدرس وب‌سایت" value={form.existingStore ? "https://rezaei.ir" : form.website} onChange={(v) => updateStoreField("website", v)} disabled={form.existingStore} dir="ltr" error={fieldErrors.website} /><Button variant="outline" onClick={checkWebsite} disabled={form.existingStore}>{form.websiteVerified ? <><Icon name="check" size={16} /> تأیید شد</> : "استعلام آدرس سایت"}</Button></div>{!form.existingStore && <small className="sample-value">نمونه استعلام موفق: <b dir="ltr">https://merchant-demo.ir</b></small>}</div>
                <JalaliDateField label="تاریخ انقضای ای‌نماد" value={form.existingStore ? "1406/12/29" : form.enamadExpiry} onChange={(v) => updateStoreField("enamadExpiry", v)} disabled={form.existingStore} error={fieldErrors.enamadExpiry} />
                <Field label="آدرس کال‌بک" value={form.existingStore ? "https://rezaei.ir/payment" : form.callbackUrl} onChange={(v) => updateStoreField("callbackUrl", v)} disabled={form.existingStore} dir="ltr" error={fieldErrors.callbackUrl} />
                <Field label="ایمیل" value={form.existingStore ? "info@rezaei.ir" : form.email} onChange={(v) => updateStoreField("email", v)} disabled={form.existingStore} dir="ltr" error={fieldErrors.email} />
                <div className="span-all server-ip-list">
                  {(form.existingStore ? ["185.143.233.120"] : form.serverIps).map((ip, index) => <div className="server-ip-row" key={index}>
                    <Field label={`IP سرور ${index + 1}`} value={ip} onChange={(v) => { updateServerIp(index, v); clearError(`serverIp-${index}`); }} disabled={form.existingStore} dir="ltr" placeholder="192.168.1.1" error={fieldErrors[`serverIp-${index}`]} />
                    {!form.existingStore && <Button variant="danger" disabled={form.serverIps.length === 1} onClick={() => updateStoreField("serverIps", form.serverIps.filter((_, i) => i !== index))}>حذف</Button>}
                  </div>)}
                  {!form.existingStore && <Button variant="flat" onClick={() => updateStoreField("serverIps", [...form.serverIps, ""])}><Icon name="plus" size={18} /> افزودن IP</Button>}
                </div>
              </div></div>}
              {form.store === "فروشگاه جدید" && <div className="store-confirm"><Button onClick={confirmStore} disabled={form.storeConfirmed}>{form.storeConfirmed ? <><Icon name="check" size={17} /> اطلاعات فروشگاه تایید شد</> : "تایید اطلاعات فروشگاه"}</Button></div>}
            </Panel>

            <Panel id="bank" index={4} title="اطلاعات حساب" status={statusOf("bank")}>
              <div className="account-grid two-accounts">
                <div className="account-box">
                  <div className="account-title"><span>حساب اول</span>{form.bank1Done && <b><Icon name="check" size={15} /> تایید شده</b>}</div>
                  <div className="inquiry-row"><Field label="شماره شبا اول" value={form.iban1} onChange={(v) => setForm((o) => ({ ...o, iban1: v.replace(/\D/g, "").slice(0, 24), bank1Done: false, bank2Done: false }))} prefix="IR" dir="ltr" disabled={form.existingStore || !storeDone} /><Button variant="outline" onClick={() => inquireIban()} disabled={!storeDone || form.existingStore}>استعلام شبا</Button></div>
                  {form.bank1Done && <div className="account-summary"><span><small>بانک</small><b>بانک ملی ایران</b></span><span><small>صاحب حساب</small><b>علی رضایی</b></span></div>}
                </div>
                <div className={`account-box ${!form.bank1Done ? "soft-disabled" : ""}`}>
                  <div className="account-title"><span>حساب دوم</span><small>بانکی متفاوت از حساب اول</small></div>
                  <div className="inquiry-row"><Field label="شماره شبا دوم" value={form.iban2} onChange={(v) => setForm((o) => ({ ...o, iban2: v.replace(/\D/g, "").slice(0, 24), bank2Done: false }))} prefix="IR" dir="ltr" disabled={!form.bank1Done} /><Button variant="outline" onClick={() => inquireIban(true)} disabled={!form.bank1Done}>استعلام شبا</Button></div>
                  {form.bank2Done && <div className="account-summary"><span><small>بانک</small><b>{form.iban2.startsWith("4444") ? "بانک صادرات ایران" : "بانک کشاورزی"}</b></span><span><small>صاحب حساب</small><b>علی رضایی</b></span><span><small>وضعیت حساب</small><b className="verified-text">تایید شده</b></span></div>}
                </div>
              </div>
            </Panel>

            <Panel id="terminal" index={5} title={form.service === "ipg" ? "اختصاص ترمینال" : "اختصاص کارتخوان"} status={statusOf("terminal")}>
              {form.service === "pos" && <div className="form-grid four"><SelectField label="پروژه (اختیاری)" value={form.project} onChange={(v) => set("project", v)} options={["افق کوروش", "همسایه", "اتکا", "مهر", "کوثر"]} disabled={!bankDone} /><Field label="آدرس محل نصب (اختیاری)" value={form.installAddress} onChange={(v) => set("installAddress", v)} disabled={!bankDone} placeholder="آدرس محل نصب دستگاه" /></div>}
              {form.deviceCount > 0 && Array.from({ length: form.deviceCount }).map((_, index) => <div className="device-card" key={index}><span className="device-icon"><Icon name={form.service === "ipg" ? "globe" : "card"} /></span><div><strong>{form.service === "ipg" ? `ترمینال ${index + 1}` : `Newland N910 — دستگاه ${index + 1}`}</strong><small>{form.service === "ipg" ? "ترمینال جدید" : "سیار • اتصال 4G"}</small></div><dl><div><dt>شماره ترمینال</dt><dd>۸۳۷۲۴{index + 1}۱۰</dd></div><div><dt>کد پذیرندگی</dt><dd>۳۹۵۷۲۱۸۰</dd></div><div><dt>کد پیگیری</dt><dd>۷۸۲۴۱۵۰۳۱۹</dd></div></dl></div>)}
              <Button className="device-add-button" variant="secondary" onClick={addDevice} disabled={!bankDone}><Icon name="plus" size={18} /> افزودن {form.service === "ipg" ? "ترمینال" : "دستگاه"}</Button>
              <small className="button-note">{form.service === "pos" ? `${form.deviceCount} از ۱۰ دستگاه تخصیص داده شده` : form.deviceCount ? "ترمینال تخصیص داده شد" : "هنوز ترمینالی تخصیص داده نشده است"}</small>
            </Panel>

            {form.service === "ipg" && <Panel id="gateway-docs" index={6} title="بارگذاری مدارک درگاه" status={statusOf("gateway-docs")}>
              <UploadField label="تصویر قرارداد پذیرندگی امضا شده" value={form.gatewayDoc} onChange={(v) => set("gatewayDoc", v)} />
            </Panel>}

            {!form.identityFound && <Panel id="identity-docs" index={form.service === "ipg" ? 7 : 6} title="بارگذاری مدارک هویتی" status={statusOf("identity-docs")}>
              <UploadField label="تصویر روی کارت ملی" value={form.identityDoc} onChange={(v) => set("identityDoc", v)} />
            </Panel>}

            {!form.existingStore && <Panel id="store-docs" index={form.service === "ipg" ? 7 : 6} title="بارگذاری مدارک فروشگاه" status={statusOf("store-docs")}>
              <div className="upload-grid">{(form.service === "ipg" ? ["سند مالکیت یا اجاره‌نامه", "تصویر نماد اعتماد روی سایت", "مفاصا حساب مالیاتی", "عدم سوء پیشینه"] : ["جواز کسب", "گواهی صنف", "تمامی صفحات قرارداد پذیرش کارت"]).map((label, i) => <UploadField key={label} label={label} required={form.service === "ipg" && i < 2} value={form.storeDocs[i] || ""} onChange={(v) => set("storeDocs", form.storeDocs.map((x, n) => n === i ? v : x).concat(form.storeDocs.length <= i ? [v] : []))} />)}</div>
            </Panel>}

            <Panel id="referrer" title="معرف" status={terminalDone ? "current" : "locked"} optional>
              <p className="section-copy">اگر توسط شخصی معرفی شده‌اید، اطلاعات او را وارد کنید.</p>
              <div className="form-grid four"><Field label="کد ملی معرف" value={form.referrerId} onChange={(v) => set("referrerId", v.slice(0, 10))} disabled={!terminalDone} dir="ltr" placeholder="۱۰ رقم" /><Field label="شماره موبایل معرف" value={form.referrerMobile} onChange={(v) => set("referrerMobile", v.slice(0, 13))} disabled={!terminalDone} dir="ltr" placeholder="09 یا ‎+98" /></div>
            </Panel>

            <div className="final-action"><div><Icon name="shield" /><span><strong>همه‌چیز آماده است؟</strong><small>با ثبت نهایی، اطلاعات برای بررسی ارسال می‌شود.</small></span></div><Button onClick={() => setComplete(true)} disabled={!terminalDone || (form.service === "ipg" && !form.gatewayDoc)}>ثبت نهایی درخواست <Icon name="arrow" size={18} /></Button></div>
          </div>
        </div>
      </main>
      <footer><span><Icon name="lock" size={15} /> اطلاعات شما محرمانه و در بستر امن ثبت می‌شود.</span><b>© ۱۴۰۵ پنل درج پذیرنده</b></footer>
    </div>
  );
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(() => sessionStorage.getItem("authenticated") === "true");
  const login = () => { sessionStorage.setItem("authenticated", "true"); localStorage.removeItem("merchantRegistration"); setAuthenticated(true); };
  const logout = () => { sessionStorage.removeItem("authenticated"); setAuthenticated(false); };
  return authenticated ? <Registration onLogout={logout} /> : <Login onLogin={login} />;
}
