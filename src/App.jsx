import { useEffect, useMemo, useRef, useState } from 'react';
import { BrowserRouter, Link, NavLink, Navigate, Outlet, Route, Routes, useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';

const navItems = [
  { label: 'Ana Sayfa', path: '/' },
  { label: 'Destek Sohbeti', path: '/destek-sohbeti' },
  { label: 'İletişim', path: '/iletisim' },
];

const values = [
  {
    title: 'Güvenli Alan ve Anonim Destek',
    text: 'Kullanıcıların kimlik baskısı yaşamadan kendilerini ifade edebileceği güvenli bir dijital alan sunar.',
    icon: 'shield',
  },
  {
    title: 'Sosyal Farkındalık',
    text: 'Mental sağlık ve sosyal iyi oluş hakkında farkındalık oluşturan içerikler ve kaynaklar sağlar.',
    icon: 'spark',
  },
  {
    title: 'Dijital Destek Aracı',
    text: 'Gençlerin ihtiyaç duydukları anda ulaşabilecekleri sade ve erişilebilir bir destek deneyimi sunar.',
    icon: 'heart',
  },
];

const steps = [
  {
    title: 'Katıl',
    text: 'Platforma kolayca giriş yapar veya anonim şekilde destek alanlarına erişirsin.',
  },
  {
    title: 'Keşfet',
    text: 'Mental sağlık, sosyal farkındalık, destek içerikleri ve topluluk alanlarını keşfedersin.',
  },
  {
    title: 'Bağ Kur ve Destek Al',
    text: 'Güvenli topluluk alanlarında kendini ifade eder, içeriklerden faydalanır ve ihtiyacın olan desteğe ulaşırsın.',
  },
];

const communityPoints = [
  'Anonim katılım seçeneği',
  'Moderasyonlu paylaşım alanları',
  'Saygılı ve yargısız dil',
  'Benzer deneyimlere sahip insanlarla bağ kurma',
];

const openingMessages = [
  {
    role: 'assistant',
    text:
      'Burada seni yargılamadan dinlemek için varım. İstersen bugün ne olduğunu anlatabilir, istersen sadece nasıl hissettiğini yazabilirsin.',
    tone: 'supportive',
  },
];

const promptChips = [
  'Bugün kendimi çok kaygılı hissediyorum.',
  'Bir süredir yalnız hissediyorum.',
  'Ne hissettiğimi tam bilmiyorum.',
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const year = useMemo(() => new Date().getFullYear(), []);

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setIsLoggedIn(Boolean(data.session));
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(Boolean(session));
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  function handleLogin() {
    setMenuOpen(false);
    setIsLoggedIn(true);
  }

  function handleLogout() {
    setMenuOpen(false);
    setIsLoggedIn(false);
  }

  return (
    <BrowserRouter>
      <Routes>
        {isLoggedIn ? (
          <Route
            element={
              <Layout
                menuOpen={menuOpen}
                setMenuOpen={setMenuOpen}
                year={year}
                isLoggedIn={isLoggedIn}
                onLogout={handleLogout}
              />
            }
          >
            <Route index element={<HomePage />} />
            <Route path="/destek-sohbeti" element={<SupportChatPage />} />
            <Route path="/iletisim" element={<ContactPage />} />
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        ) : (
          <>
            <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}

function Layout({ menuOpen, setMenuOpen, year, isLoggedIn, onLogout }) {
  return (
    <div className="page-shell">
      <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} isLoggedIn={isLoggedIn} onLogout={onLogout} />
      <main className="site-main">
        <Outlet />
      </main>
      <Footer year={year} />
    </div>
  );
}

function Header({ menuOpen, setMenuOpen, isLoggedIn, onLogout }) {
  const navigate = useNavigate();

  async function handleLogoutClick() {
    await supabase.auth.signOut();
    onLogout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
        <span className="brand-mark brand-mark-image">
          <img src="/mascot-avatar.png" alt="Seriously Support profil alanı" />
        </span>
        <span className="sr-only">Seriously Support</span>
      </Link>

      <button className="menu-toggle" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen}>
        <span />
        <span />
        <span />
      </button>

      <nav className={`site-nav ${menuOpen ? 'open' : ''}`}>
        {isLoggedIn &&
          navItems.map(({ label, path }) => (
            <NavLink
              key={label}
              to={path}
              end={path === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              {label}
            </NavLink>
          ))}
        {isLoggedIn && (
          <button type="button" className="secondary-btn" onClick={handleLogoutClick}>
            Çıkış Yap
          </button>
        )}
      </nav>
    </header>
  );
}

function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ fullName: '', email: '', password: '' });
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateCredentials(event) {
    const { name, value } = event.target;
    setCredentials((current) => ({ ...current, [name]: value }));
    setAuthError('');
    setAuthSuccess('');
  }

  function toggleAuthMode() {
    setIsLoginMode((current) => !current);
    setAuthError('');
    setAuthSuccess('');
  }

  async function submitAuthForm(event) {
    event.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setIsSubmitting(true);

    const { error } = isLoginMode
      ? await supabase.auth.signInWithPassword({
          email: credentials.email,
          password: credentials.password,
        })
      : await supabase.auth.signUp({
          email: credentials.email,
          password: credentials.password,
          options: {
            data: {
              full_name: credentials.fullName,
            },
          },
        });

    setIsSubmitting(false);

    if (error) {
      setAuthError(error.message);
      return;
    }

    if (!isLoginMode) {
      setCredentials({ fullName: '', email: '', password: '' });
      setAuthSuccess('Kayıt başarılı! Lütfen giriş yapın.');
      setIsLoginMode(true);
      return;
    }

    onLogin();
    navigate('/', { replace: true });
  }

  return (
    <main className="page-shell">
      <section className="content-section page-hero">
        <div className="section-heading">
          <span className="eyebrow">Giriş</span>
          <h1 className="page-title">Danışma Odası</h1>
          <p className="section-subtitle">
            {isLoginMode ? 'Devam etmek için hesabınla giriş yap.' : 'Yeni hesabını oluşturmak için bilgilerini yaz.'}
          </p>
        </div>
      </section>

      <section className="content-section">
        <form className="contact-form" onSubmit={submitAuthForm}>
          {!isLoginMode && (
            <label>
              Ad Soyad
              <input
                type="text"
                name="fullName"
                value={credentials.fullName}
                onChange={updateCredentials}
                placeholder="Adını ve soyadını yaz"
                autoComplete="name"
                required
              />
            </label>
          )}
          <label>
            E-posta
            <input
              type="email"
              name="email"
              value={credentials.email}
              onChange={updateCredentials}
              placeholder="ornek@mail.com"
              autoComplete="email"
              required
            />
          </label>
          <label>
            Şifre
            <input
              type="password"
              name="password"
              value={credentials.password}
              onChange={updateCredentials}
              placeholder="Şifreni yaz"
              autoComplete="current-password"
              required
            />
          </label>
          <button type="submit" className="primary-btn" disabled={isSubmitting}>
            {isSubmitting ? (isLoginMode ? 'Giriş Yapılıyor' : 'Kayıt Oluşturuluyor') : isLoginMode ? 'Giriş Yap' : 'Kayıt Ol'}
          </button>
          {authError && <p className="field-error">{authError}</p>}
          {authSuccess && <p className="form-status success">{authSuccess}</p>}
          <button type="button" className="secondary-btn" onClick={toggleAuthMode} disabled={isSubmitting}>
            {isLoginMode ? 'Hesabın yok mu? Kayıt Ol' : 'Zaten hesabın var mı? Giriş Yap'}
          </button>
        </form>
      </section>
    </main>
  );
}

function HomePage() {
  return (
    <>
      <section className="hero-section home-hero">
        <div className="hero-copy">
          <h1>Mental sağlık ama samimi.</h1>
          <p>
            Seriously Support, gençlerin baskı hissetmeden kendilerini ifade edebileceği, destek alabileceği ve
            topluluk hissi kurabileceği güvenli bir dijital alan sunar.
          </p>
          <div className="hero-actions">
            <Link className="primary-btn" to="/destek-sohbeti">
              Destek Sohbeti
            </Link>
            <Link className="secondary-btn" to="/iletisim">
              İletişim
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <MascotScene large />
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <span className="eyebrow">Kısa Bakış</span>
          <h2>Siteyi keşfetmeye buradan başla.</h2>
        </div>
        <div className="card-grid three-up">
          <MiniLinkCard title="Destek Sohbeti" text="Duygunu yaz, güvenli ve yargısız bir sohbet alanına geç." to="/destek-sohbeti" />
          <MiniLinkCard title="İletişim" text="Soru, iş birliği veya geri bildirim için bize ulaş." to="/iletisim" />
        </div>
      </section>
    </>
  );
}

function WhatWeDoPage() {
  return (
    <>
      <PageHero
        eyebrow="Platform Dili"
        title="Seriously Support Ne Sunar?"
        text="Gençlerin kendilerini daha güvenli, anlaşılmış ve desteklenmiş hissetmeleri için dijital destek alanları oluşturuyoruz."
      />

      <section className="content-section">
        <div className="card-grid three-up">
          {values.map((item) => (
            <ValueCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      <section className="content-section accent">
        <div className="section-heading">
          <span className="eyebrow">Detay</span>
          <h2>Destek neden bu üçlü üzerine kurulu?</h2>
        </div>
        <div className="split-panel">
          <div>
            <p>
              Güvenli alan, sosyal farkındalık ve dijital destek birlikte çalıştığında kullanıcı baskı hissetmeden
              ilerleyebilir. Tek başına içerik vermek yerine, deneyimi yönlendiren bir yapı kuruyoruz.
            </p>
          </div>
          <div>
            <p>
              Bu yaklaşım sayesinde hem anlık ihtiyaçlara yanıt veren bir yapı hem de uzun vadede topluluk hissini
              büyüten bir platform dili oluşturuyoruz.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="Basit ve Net"
        title="Nasıl Çalışıyor?"
        text="Karmaşık olmayan, hızlı anlaşılır bir akışla kullanıcıyı güvenli alana taşırız."
      />

      <section className="content-section accent">
        <div className="timeline">
          {steps.map((step, index) => (
            <article className="timeline-step" key={step.title}>
              <div className="timeline-index">0{index + 1}</div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="content-section">
        <div className="split-panel">
          <div>
            <h3>Akış neden böyle?</h3>
            <p>
              Basit bir başlangıç, keşif ve bağ kurma sırası; kullanıcıyı yormadan ilerlemeyi sağlar. Özellikle genç
              kullanıcılar için hızlı anlaşılır bir deneyim kritik.
            </p>
          </div>
          <div>
            <h3>Sonuç</h3>
            <p>
              Kullanıcı ilk saniyeden itibaren ne yapacağını bilir, içeriklere rahat ulaşır ve destek aramaya doğal bir
              şekilde devam eder.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

function MentalHealthPage() {
  return (
    <>
      <PageHero
        eyebrow="Güven Hissi"
        title="Mental Health"
        text="Samimi dil, yargısız alanlar ve kolay erişilen içerikler üzerine kurulu bir deneyim."
      />

      <section className="content-section">
        <div className="split-panel">
          <div>
            <p>
              Seriously Support yalnızca bilgi veren bir platform değil; aynı zamanda güvenli bir dijital alan ve
              duygusal dayanışma noktasıdır.
            </p>
            <ul className="bullet-list">
              <li>Kaygı ve stres dönemlerinde yönlendirici içerikler</li>
              <li>Yargılamayan, kısa ve anlaşılır destek dili</li>
              <li>Kullanıcının kendi hızında ilerleyebileceği yapı</li>
              <li>Toplulukla bağ kurmayı kolaylaştıran içerik akışı</li>
            </ul>
          </div>
          <div className="illustration-card">
            <MascotScene />
          </div>
        </div>
      </section>

      <section className="content-section accent">
        <div className="card-grid three-up">
          <InfoCard title="Günlük İyi Oluş" text="Küçük, uygulanabilir ve baskı kurmayan öneriler." />
          <InfoCard title="Sosyal Farkındalık" text="Tabuları azaltan ve konuşmayı kolaylaştıran içerikler." />
          <InfoCard title="Yönlendirme" text="Gerekli durumda doğru kaynaklara ulaşmayı kolaylaştıran yapı." />
        </div>
      </section>
    </>
  );
}

function CommunityPage() {
  return (
    <>
      <PageHero
        eyebrow="Birlikte Daha Güçlü"
        title="Topluluk"
        text="Kullanıcıların kendilerini ifade edebileceği, benzer deneyimlere sahip insanlarla bağ kurabileceği güvenli bir dijital alan."
      />

      <section className="content-section">
        <div className="community-banner">
          <div>
            <p className="lead">
              Seriously Support, yalnızca içerik tüketilen bir yer değil; aynı zamanda dayanışma ve karşılıklı anlayışın
              güçlendiği bir topluluk deneyimi sunar.
            </p>
            <div className="pill-row">
              {communityPoints.map((point) => (
                <span key={point}>{point}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="content-section accent">
        <div className="card-grid three-up">
          <InfoCard title="Güvenli Alan" text="Kimlik baskısı olmadan paylaşım yapmaya uygun alanlar." />
          <InfoCard title="Dayanışma" text="Benzer deneyimler üzerinden bağ kurmayı kolaylaştıran yapı." />
          <InfoCard title="Sosyal Farkındalık" text="Konuşmayı başlatan, anlamayı artıran ve destek veren içerikler." />
        </div>
      </section>
    </>
  );
}

function SupportChatPage() {
  const [messages, setMessages] = useState(openingMessages);
  const [messageText, setMessageText] = useState('');
  const [chatStatus, setChatStatus] = useState({ type: 'idle', message: '' });
  const threadEndRef = useRef(null);
  const isSending = chatStatus.type === 'loading';

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isSending]);

  async function sendSupportMessage(event) {
    event?.preventDefault();

    if (isSending) {
      return;
    }

    const nextText = messageText.trim();

    if (!nextText) {
      setChatStatus({ type: 'error', message: 'Başlamak için birkaç kelime yazman yeterli.' });
      return;
    }

    const userMessage = { role: 'user', text: nextText };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setMessageText('');
    setChatStatus({ type: 'loading', message: 'Yanıt hazırlanıyor...' });

    try {
      const response = await fetch('http://127.0.0.1:4000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: nextText }),
      });
      const result = await response.json();

      if (!response.ok) {
        setChatStatus({
          type: 'error',
          message: result.detail || 'Yanıt alınamadı. Lütfen tekrar dene.',
        });
        return;
      }

      setMessages([
        ...nextMessages,
        {
          role: 'assistant',
          tone: 'supportive',
          text: result.reply,
        },
      ]);
      setChatStatus({ type: 'idle', message: '' });
    } catch (error) {
      setChatStatus({
        type: 'error',
        message: 'Gemini sunucusuna bağlanılamadı. FastAPI sunucusunun 4000 portunda çalıştığından emin ol.',
      });
    }
  }

  function usePromptChip(text) {
    if (isSending) {
      return;
    }

    setMessageText(text);
    setChatStatus({ type: 'idle', message: '' });
  }

  return (
    <>
      <PageHero
        eyebrow="Empatik Sohbet"
        title="Destek Sohbeti"
        text="Yargılamadan dinleyen, duygunu anlamaya çalışan ve gerektiğinde doğru desteğe yönlendiren güvenli bir sohbet alanı."
      />

      <section className="content-section">
        <div className="chat-layout">
          <aside className="chat-side-panel">
            <h2>Bu alan nasıl çalışır?</h2>
            <p>
              Amaç hızlı tavsiye vermek değil; önce ne yaşadığını anlamak, duygunu yansıtmak ve sana uygun bir sonraki
              soruyu sormak.
            </p>
            <ul className="bullet-list">
              <li>Tanı koymaz, terapi yerine geçmez.</li>
              <li>Kriz ifadesi görürse acil desteğe yönlendirir.</li>
              <li>Konuşmayı küçük ve güvenli adımlara böler.</li>
            </ul>
          </aside>

          <div className="chat-panel">
            <div className="chat-thread" aria-live="polite">
              {messages.map((message, index) => (
                <ChatBubble key={`${message.role}-${index}`} message={message} />
              ))}
              {isSending && (
                <div className="chat-bubble assistant">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              )}
              <div ref={threadEndRef} />
            </div>

            <div className="prompt-chip-row">
              {promptChips.map((prompt) => (
                <button type="button" key={prompt} onClick={() => usePromptChip(prompt)} disabled={isSending}>
                  {prompt}
                </button>
              ))}
            </div>

            <form className="chat-form" onSubmit={sendSupportMessage}>
              <label className="sr-only" htmlFor="support-message">
                Mesajın
              </label>
              <textarea
                id="support-message"
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                placeholder="Bugün ne oldu, nasıl hissediyorsun?"
                rows="3"
              />
              <button type="submit" className="primary-btn" disabled={isSending}>
                {isSending ? 'Dinliyorum' : 'Gönder'}
              </button>
            </form>
            {chatStatus.message && chatStatus.type !== 'loading' && (
              <p className={`form-status ${chatStatus.type}`}>{chatStatus.message}</p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function ChatBubble({ message }) {
  return (
    <article className={`chat-bubble ${message.role} ${message.tone === 'crisis' ? 'crisis' : ''}`}>
      <p>{message.text}</p>
      {message.suggestions?.length > 0 && (
        <div className="chat-suggestions">
          {message.suggestions.map((suggestion) => (
            <span key={suggestion}>{suggestion}</span>
          ))}
        </div>
      )}
    </article>
  );
}

function ContactPage() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formErrors, setFormErrors] = useState({});
  const [formStatus, setFormStatus] = useState({ type: 'idle', message: '' });
  const isSubmitting = formStatus.type === 'loading';

  function updateField(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setFormErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function submitContactForm(event) {
    event.preventDefault();
    setFormStatus({ type: 'loading', message: 'Mesajın gönderiliyor...' });
    setFormErrors({});

    try {
      const response = await fetch('/api/contact-messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const result = await response.json();

      if (!response.ok) {
        setFormErrors(result.errors || {});
        setFormStatus({
          type: 'error',
          message: result.message || 'Mesaj gönderilemedi. Lütfen tekrar dene.',
        });
        return;
      }

      setFormData({ name: '', email: '', message: '' });
      setFormStatus({ type: 'success', message: result.message });
    } catch (error) {
      setFormStatus({
        type: 'error',
        message: 'API bağlantısı kurulamadı. Backend sunucusunun çalıştığından emin ol.',
      });
    }
  }

  return (
    <>
      <PageHero
        eyebrow="Bağlantı"
        title="Bizimle İletişime Geç"
        text="Seriously Support hakkında daha fazla bilgi almak, iş birliği yapmak veya soru sormak için bize ulaşabilirsin."
      />

      <section className="content-section">
        <div className="contact-layout">
          <div className="contact-copy">
            <div className="contact-links">
              <a href="mailto:hello.seriously.app@gmail.com">hello.seriously.app@gmail.com</a>
              <a href="https://instagram.com/seriously.support.app" target="_blank" rel="noreferrer">
                Instagram: seriously.support.app
              </a>
              <a href="https://www.tiktok.com/@seriously_support" target="_blank" rel="noreferrer">
                TikTok: seriously_support
              </a>
            </div>
          </div>

          <form className="contact-form" onSubmit={submitContactForm}>
            <label>
              Ad Soyad
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={updateField}
                placeholder="Adını yaz"
                autoComplete="name"
              />
              {formErrors.name && <span className="field-error">{formErrors.name}</span>}
            </label>
            <label>
              E-posta
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={updateField}
                placeholder="ornek@mail.com"
                autoComplete="email"
              />
              {formErrors.email && <span className="field-error">{formErrors.email}</span>}
            </label>
            <label>
              Mesaj
              <textarea
                rows="5"
                name="message"
                value={formData.message}
                onChange={updateField}
                placeholder="Mesajını yaz"
              />
              {formErrors.message && <span className="field-error">{formErrors.message}</span>}
            </label>
            <button type="submit" className="primary-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Gönderiliyor' : 'Gönder'}
            </button>
            {formStatus.message && formStatus.type !== 'loading' && (
              <p className={`form-status ${formStatus.type}`}>{formStatus.message}</p>
            )}
          </form>
        </div>
      </section>
    </>
  );
}

function PageHero({ eyebrow, title, text }) {
  return (
    <section className="content-section page-hero">
      <div className="section-heading">
        <span className="eyebrow">{eyebrow}</span>
        <h1 className="page-title">{title}</h1>
        <p className="section-subtitle">{text}</p>
      </div>
    </section>
  );
}

function MiniLinkCard({ title, text, to }) {
  return (
    <Link className="value-card mini-link-card" to={to}>
      <h3>{title}</h3>
      <p>{text}</p>
      <span className="card-link">Sayfaya git</span>
    </Link>
  );
}

function ValueCard({ title, text, icon }) {
  return (
    <article className="value-card">
      <div className={`icon-wrap ${icon}`}>
        <CardIcon kind={icon} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

function InfoCard({ title, text }) {
  return (
    <article className="value-card">
      <h3>{title}</h3>
      <p>{text}</p>
    </article>
  );
}

function CardIcon({ kind }) {
  if (kind === 'shield') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M24 6l13 5v10c0 9-5.8 16.4-13 21-7.2-4.6-13-12-13-21V11l13-5z" />
        <path d="M18 24l4 4 8-9" />
      </svg>
    );
  }

  if (kind === 'spark') {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M24 5l3.6 9.6L37 18l-9.4 3.4L24 31l-3.6-9.6L11 18l9.4-3.4L24 5z" />
        <path d="M37 28l1.4 3.6L42 33l-3.6 1.4L37 38l-1.4-3.6L32 33l3.6-1.4L37 28z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 39s-13-7.4-13-17a8 8 0 0 1 13-5.7A8 8 0 0 1 37 22c0 9.6-13 17-13 17z" />
    </svg>
  );
}

function MascotScene({ large = false }) {
  return <img className={`mascot-scene ${large ? 'large' : ''}`} src="/mascot-cutout.png" alt="Seriously Support maskotları" />;
}

function Footer({ year }) {
  return (
    <footer className="site-footer">
      <div>
        <strong>Seriously Support</strong>
        <p>Gençler için güvenli, kapsayıcı ve erişilebilir sosyal &amp; mental destek platformu.</p>
      </div>

      <div className="footer-bottom">© {year} Seriously Support. Tüm hakları saklıdır.</div>
    </footer>
  );
}

export default App;
