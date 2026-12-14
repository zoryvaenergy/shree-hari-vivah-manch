import { useState } from 'react'
import FamilyRegistration from './FamilyRegistration'
import GuestRegistration from './GuestRegistration'
import ParichayRegistration from './ParichayRegistration'
import MarriageRegistration from './MarriageRegistration'
import './App.css'
import {
  FaWhatsapp,
  FaFacebookF,
  FaYoutube,
  FaTelegramPlane,
  FaInstagram
} from 'react-icons/fa'

import { SiGmail } from 'react-icons/si'
import shriNarayan from './assets/shri-narayan-transparent.png'
import varVadhuMala from './assets/var-vadhu-mala-transparent.png'

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const isRegistration =
    window.location.pathname === '/family-registration'
const isGuestRegistration = window.location.pathname === '/guest-registration'
const isParichayRegistration = window.location.pathname === '/parichay-registration'
const isMarriageRegistration = window.location.pathname === '/marriage-registration'
  const openRegistration = () => {
    window.location.href = '/family-registration'
  }

  const goHome = () => {
    window.location.href = '/'
  }

  if (isRegistration) {
    return <FamilyRegistration onGoHome={goHome} />
  }
if (isGuestRegistration) {
  return <GuestRegistration onGoHome={goHome} />
}
if (isParichayRegistration) {
  return <ParichayRegistration onGoHome={goHome} />
}
if (isMarriageRegistration) {
  return <MarriageRegistration onGoHome={goHome} />
}
  return (
    <div className="app">

      {/* HEADER */}
      <header className="header">
        <div className="brand">
          <h2>श्री हरि सर्व स्वर्णकार समाज विवाह मंच</h2>
          <p>परिवार से परिवार तक</p>
        </div>

        <button
  className="menu-toggle"
  onClick={() => setMenuOpen(!menuOpen)}
  aria-label="मेन्यू खोलें"
  aria-expanded={menuOpen}
>
  {menuOpen ? '✕' : '☰'}
</button>

<nav className={menuOpen ? 'open' : ''}>
  <a href="#home" onClick={() => setMenuOpen(false)}>होम</a>
  <a href="#about" onClick={() => setMenuOpen(false)}>हमारे बारे में</a>
  <a href="#services" onClick={() => setMenuOpen(false)}>हमारी सेवाएँ</a>
  <a href="#contact" onClick={() => setMenuOpen(false)}>संपर्क करें</a>
</nav>
      </header>

      {/* MAIN HERO SECTION */}
      <main>
        <section className="hero-image-section" id="home">

          {/* LEFT IMAGE - SHRI HARI */}
          <div className="hero-side-images hero-left">
            <img
              src={shriNarayan}
              alt="श्री हरि नारायण"
              className="hero-side-image"
            />
          </div>

          {/* CENTER CONTENT */}
          <div className="hero-content">

            <div className="hero-title-wrap">
  <div className="hero-om">ॐ</div>

  <div className="hero-title-row">
    <span className="swastik-mark">卐</span>

    <h1>श्री हरि सर्व स्वर्णकार समाज विवाह मंच</h1>

    <span className="swastik-mark">卐</span>
  </div>
</div>

            <p className="hero-tagline">
              परिवार से परिवार तक, श्रेष्ठ रिश्तों का सेतु
            </p>

            <h2>रिश्तों की नई शुरुआत</h2>

            <p className="hero-description">
              विश्वास के साथ, परिवार से परिवार तक रिश्तों को जोड़ने का
              एक विश्वसनीय प्रयास।
            </p>

            <button
              className="hero-register-btn"
              onClick={openRegistration}
              aria-label="परिवार पंजीकरण करें"
            >
              👨‍👩‍👧 वैवाहिक बायोडाटा पंजीकरण करें
            </button>

          </div>

          {/* RIGHT IMAGE - BRIDE AND GROOM */}
          <div className="hero-side-images hero-right">
            <img
              src={varVadhuMala}
              alt="वर-वधू"
              className="hero-side-image"
            />
          </div>

        </section>

{/* SAMMELAN INFORMATION & REGISTRATION */}
<section className="sammelan-section" id="sammelan">

  <div className="sammelan-heading">
    <span>🌹 विशेष आयोजन – 2027 🌹</span>

    <h2>वैवाहिक परिचय सम्मेलन एवं परिवार मिलन</h2>

    <p>
      सम्पूर्ण स्वर्णकार समाज के परिवारों का
      परिचय, मिलन और सामाजिक एकता का आयोजन।
    </p>
  </div>

  <div className="sammelan-info-card">

    <div className="sammelan-info-item">
      <span>📅</span>
      <div>
        <strong>दिनांक</strong>
        <p>20 एवं 21 अप्रैल 2027</p>
      </div>
    </div>

    <div className="sammelan-info-item">
      <span>📍</span>
      <div>
        <strong>स्थान</strong>
        <p>रावतभाटा, जिला चित्तौड़गढ़, राजस्थान</p>
      </div>
    </div>

    <div className="sammelan-info-item">
      <span>🤝</span>
      <div>
        <strong>आयोजन</strong>
        <p>वैवाहिक परिचय सम्मेलन एवं परिवार मिलन</p>
      </div>
    </div>

    <div className="sammelan-info-item">
      <span>💐</span>
      <div>
        <strong>विशेष आयोजन</strong>
        <p>51 जोड़ों का सामूहिक वैवाहिक सम्मेलन</p>
      </div>
    </div>

  </div>

  <div className="sammelan-registration-heading">
    <h2>पंजीकरण करें</h2>
    <p>अपने उद्देश्य के अनुसार नीचे दिए गए पंजीकरण का चयन करें।</p>
  </div>

  <div className="sammelan-registration-grid">

    <button
      className="sammelan-register-btn guest-btn"
      onClick={() => window.location.href = "/guest-registration"}
    >
      <span>👥</span>
      <strong>अतिथि पंजीकरण</strong>
      <small>सम्मेलन में अतिथि के रूप में शामिल होने के लिए</small>
    </button>

    <button
      className="sammelan-register-btn introduction-btn"
      onClick={() => window.location.href = "/parichay-registration"}
    >
      <span>💍</span>
      <strong>परिचय सम्मेलन पंजीकरण</strong>
      <small>वैवाहिक परिचय सम्मेलन में भाग लेने के लिए</small>
    </button>

    <button
      className="sammelan-register-btn marriage-btn"
      onClick={() => window.location.href = "/marriage-registration"}
    >
      <span>💐</span>
      <strong>वैवाहिक (विवाह) पंजीकरण</strong>
      <small>विवाह योग्य युवक-युवती का बायोडाटा दर्ज करें</small>
    </button>

  </div>

</section>


                  {/* ABOUT SECTION */}
        <section className="about-section" id="about">

          <div className="about-heading">
            <span>🌹 हमारा परिचय 🌹</span>

            <h2>श्री हरि सर्व स्वर्णकार समाज विवाह मंच</h2>

            <p>
              परिवार से परिवार तक, श्रेष्ठ रिश्तों का सेतु
            </p>
          </div>

         
<div className="about-content">

  <div className="about-card">
    <div className="about-icon">👨‍👩‍👧</div>
<h3>हमारे बारे में</h3>
    <p>
      विवाह दो व्यक्तियों के साथ-साथ दो परिवारों का
      पवित्र संबंध है। इसी भावना के साथ श्री हरि सर्व
      स्वर्णकार समाज विवाह मंच की शुरुआत की गई है।
    </p>
    <p>
      हमारा उद्देश्य स्वर्णकार समाज के परिवारों को
      एक डिजिटल मंच पर जोड़ना और विवाह योग्य युवक-
      युवतियों का परिचय परिवारों तक पहुँचाने में
      सहयोग करना है।
    </p>
  </div>

  <div className="about-card">
    <div className="about-icon">🎯</div>
<h3>हमारा उद्देश्य</h3>

<p>
  समस्त स्वर्णकार समाज के सभी उपवर्गों के बीच
  आपसी परिचय बढ़ाना तथा परिवारों को जोड़कर
  वैवाहिक संबंध स्थापित करने के अवसर उपलब्ध कराना।

  हमारा प्रयास है कि समाज का कोई भी विवाह योग्य
  युवक या युवती केवल उपवर्गों के बीच दूरी अथवा
  सीमित परिचय के कारण अच्छे वैवाहिक संबंधों से
  वंचित न रहे। हम परिवारों के बीच विश्वास,
  सम्मान और आपसी सहमति के साथ रिश्ते स्थापित
  करने का एक साझा मंच बनाना चाहते हैं।
</p>
  </div>

  <div className="about-card">
    <div className="about-icon">🤝</div>
  <h3>हमारा संकल्प</h3>

<p>
  हम सभी समाज बंधुओं को डिजिटल सेवाओं के माध्यम से
  एकजुट कर, अपने समर्पित कार्यकर्ताओं के सहयोग से
  प्रत्येक विवाह योग्य युवक-युवती के लिए योग्य रिश्ता
  तलाशने और परिवारों के बीच वैवाहिक संबंध स्थापित
  कराने का निरंतर प्रयास करेंगे।

  हमारा लक्ष्य है कि प्रत्येक पंजीकृत विवाह योग्य
  युवक-युवती को यथासंभव 6 माह के भीतर उचित रिश्ता
  तलाशने में सहयोग मिले। यह प्रयास परिवारों की
  सहमति, आपसी समझ और पारिवारिक सम्मान के साथ होगा।

  इसके साथ ही शिक्षा, स्वास्थ्य, महिला सशक्तिकरण,
  युवा विकास, रोजगार, जरूरतमंद परिवारों की सहायता
  तथा समाज के उत्थान के लिए हर संभव सामाजिक कार्य
  करना हमारा संकल्प है।
</p>
  </div>

</div>

        </section>
        {/* SERVICES SECTION */}
<section className="services-section" id="services">

  <div className="services-heading">
    <span>🌹 हमारी सेवाएँ 🌹</span>
    <h2>आपके परिवार के लिए हमारा सहयोग</h2>
    <p>
      रिश्तों की तलाश से लेकर परिवारों के परिचय तक,
      हर कदम पर आपके साथ।
    </p>
  </div>

  <div className="services-grid">

    <div className="service-card">
      <div className="service-icon">👨‍👩‍👧</div>
      <h3>परिवार पंजीकरण</h3>
      <p>अपने परिवार का पंजीकरण कराकर विवाह मंच से जुड़ें।</p>
    </div>

    <div className="service-card">
      <div className="service-icon">💍</div>
      <h3>विवाह योग्य परिचय</h3>
      <p>विवाह योग्य युवक-युवतियों का परिचय उपलब्ध कराने में सहयोग।</p>
    </div>

    <div className="service-card">
      <div className="service-icon">🤝</div>
      <h3>रिश्ता तलाशने में सहयोग</h3>
      <p>परिवार की पसंद और आवश्यकता के अनुसार उपयुक्त रिश्ते तलाशने में सहायता।</p>
    </div>

    <div className="service-card">
      <div className="service-icon">📞</div>
      <h3>परिवार संपर्क</h3>
      <p>दोनों परिवारों के बीच परिचय और बातचीत आगे बढ़ाने में सहयोग।</p>
    </div>

    <div className="service-card">
      <div className="service-icon">🧑‍💼</div>
      <h3>समाज कार्यकर्ता सहयोग</h3>
      <p>समर्पित कार्यकर्ताओं के माध्यम से परिवारों को मार्गदर्शन।</p>
    </div>

    <div className="service-card">
      <div className="service-icon">🌐</div>
      <h3>डिजिटल विवाह मंच</h3>
      <p>समस्त स्वर्णकार समाज के उपवर्गों के परिवारों को एक डिजिटल मंच पर जोड़ना।</p>
    </div>

  </div>

</section>
      </main>

<section className="promise-section">
  <div className="promise-card">
    <h2>🌹 हमारा विशेष संकल्प 🌹</h2>
    <h3>6 माह में रिश्ता तय कराने का हमारा प्रयास!</h3>
    <p>
      हमारी ओर से उपयुक्त रिश्तों की प्रोफाइल उपलब्ध कराए जाने पर
      यदि आप समय पर संपर्क करते हैं और बातचीत को आगे बढ़ाते हैं,
      तो हम आपको 6 माह के भीतर रिश्ता तय कराने में पूरा सहयोग
      देने का प्रयास करेंगे।
    </p>

<p>
  हमारे कार्यकर्ता आपकी सेवा में सदैव तत्पर हैं।
  हमारी टीम लगातार नए रिश्तों की तलाश में सक्रिय है,
  ताकि आपको आपकी आवश्यकता और पसंद के अनुसार
  अधिक से अधिक उपयुक्त रिश्तों की प्रोफाइल उपलब्ध कराई जा सके।
</p>

    <span>
      सफलता दोनों परिवारों की सहमति, सक्रियता और निर्णय पर निर्भर करेगी।
    </span>
  </div>
</section>

{/* CONTACT SECTION */}
<section className="contact-section" id="contact">

  <div className="contact-heading">
    <span>🌹 हमसे जुड़ें 🌹</span>
    <h2>संपर्क करें</h2>
    <p>
      श्री हरि सर्व स्वर्णकार समाज विवाह मंच
    </p>
    <p>
      परिवार से परिवार तक, श्रेष्ठ रिश्तों का सेतु
    </p>
  </div>

  <div className="contact-card">

    <div className="contact-phone">
      <div className="contact-icon">📞</div>
      <h3>हमसे सीधे संपर्क करें</h3>
      <p>+91</p>
      <span>कॉल एवं मोबाइल संपर्क</span>
    </div>

    <h3 className="social-title">
      🌐 डिजिटल माध्यमों से हमसे जुड़ें
    </h3>

    
<div className="social-grid">

  <div className="social-item whatsapp">
    <FaWhatsapp />
    <p>WhatsApp</p>
  </div>

  <div className="social-item facebook">
    <FaFacebookF />
    <p>Facebook</p>
  </div>

  <div className="social-item gmail">
    <SiGmail />
    <p>Gmail</p>
  </div>

  <div className="social-item youtube">
    <FaYoutube />
    <p>YouTube</p>
  </div>

  <div className="social-item telegram">
    <FaTelegramPlane />
    <p>Telegram</p>
  </div>

  <div className="social-item instagram">
    <FaInstagram />
    <p>Instagram</p>
  </div>

</div>


    <p className="contact-note">
      समाज की एकता और परिवारों के बेहतर भविष्य के लिए
      हमसे जुड़े रहें।
    </p>

  </div>

</section>

      {/* FOOTER */}
      <footer className="footer">
        © {new Date().getFullYear()} श्री हरि सर्व स्वर्णकार समाज विवाह मंच
        | सर्वाधिकार सुरक्षित
      </footer>

    </div>
  )
}

export default App
