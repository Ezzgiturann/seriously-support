import { useMemo, useState } from 'react';
import { BrowserRouter, Link, NavLink, Navigate, Outlet, Route, Routes } from 'react-router-dom';

const navItems = [
  { label: 'Ana Sayfa', path: '/' },
  { label: 'Ne Yapıyoruz?', path: '/ne-yapiyoruz' },
  { label: 'Nasıl Çalışır?', path: '/nasil-calisir' },
  { label: 'Mental Health', path: '/mental-health' },
  { label: 'Topluluk', path: '/topluluk' },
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

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const year = useMemo(() => new Date().getFullYear(), []);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout menuOpen={menuOpen} setMenuOpen={setMenuOpen} year={year} />}>
          <Route index element={<HomePage />} />
          <Route path="/ne-yapiyoruz" element={<WhatWeDoPage />} />
          <Route path="/nasil-calisir" element={<HowItWorksPage />} />
          <Route path="/mental-health" element={<MentalHealthPage />} />
          <Route path="/topluluk" element={<CommunityPage />} />
          <Route path="/iletisim" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

function Layout({ menuOpen, setMenuOpen, year }) {
  return (
    <div className="page-shell">
      <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      <main className="site-main">
        <Outlet />
      </main>
      <Footer year={year} />
    </div>
  );
}

function Header({ menuOpen, setMenuOpen }) {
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
        {navItems.map(({ label, path }) => (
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
      </nav>
    </header>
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
            <Link className="primary-btn" to="/ne-yapiyoruz">
              Keşfet
            </Link>
            <Link className="secondary-btn" to="/nasil-calisir">
              Nasıl Çalışır?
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
          <MiniLinkCard title="Ne Yapıyoruz?" text="Sunduğumuz destek, farkındalık ve topluluk yapısı." to="/ne-yapiyoruz" />
          <MiniLinkCard title="Nasıl Çalışır?" text="Katıl, keşfet ve bağ kur akışı." to="/nasil-calisir" />
          <MiniLinkCard title="Topluluk" text="Güvenli alan ve dayanışma odaklı yapı." to="/topluluk" />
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

function ContactPage() {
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

          <form className="contact-form">
            <label>
              Ad Soyad
              <input type="text" placeholder="Adını yaz" />
            </label>
            <label>
              E-posta
              <input type="email" placeholder="ornek@mail.com" />
            </label>
            <label>
              Mesaj
              <textarea rows="5" placeholder="Mesajını yaz" />
            </label>
            <button type="button" className="primary-btn">
              Gönder
            </button>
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
