
import FamilyRegistration from './FamilyRegistration'
import './App.css'

import shriNarayan from './assets/shri-narayan.png'
import varVadhuMala from './assets/var-vadhu-mala.png'

function App() {
  const isRegistration =
    window.location.pathname === '/family-registration'

  const openRegistration = () => {
    window.location.href = '/family-registration'
  }

  const goHome = () => {
    window.location.href = '/'
  }

  if (isRegistration) {
    return <FamilyRegistration onGoHome={goHome} />
  }

  return (
    <div className="app">

      {/* HEADER */}
      <header className="header">
        <div className="brand">
          <h2>श्री हरि सर्व स्वर्णकार समाज विवाह मंच</h2>
          <p>परिवार से परिवार तक</p>
        </div>

        <nav>
          <a href="#home">होम</a>
          <a href="#about">हमारे बारे में</a>
          <a href="#services">हमारी सेवाएँ</a>
          <a href="#contact">संपर्क करें</a>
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
              👨‍👩‍👧 परिवार पंजीकरण करें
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

      {/* FOOTER */}
      <footer className="footer">
        © {new Date().getFullYear()} श्री हरि सर्व स्वर्णकार समाज विवाह मंच
        | सर्वाधिकार सुरक्षित
      </footer>

    </div>
  )
}

export default App
