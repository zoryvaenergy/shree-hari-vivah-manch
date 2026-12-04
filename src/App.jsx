
import heroImage from './assets/hari-wedding-hero.png'
import FamilyRegistration from './FamilyRegistration'
import './App.css'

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

      <main>
        <section className="hero-image-section" id="home">
          <img
            src={heroImage}
            alt="श्री हरि सर्व स्वर्णकार समाज विवाह मंच"
            className="hero-banner-image"
          />

          <button
            className="hero-register-btn"
            onClick={openRegistration}
            aria-label="परिवार पंजीकरण करें"
          />
        </section>
      </main>

      <footer className="footer">
        © {new Date().getFullYear()} श्री हरि सर्व स्वर्णकार समाज विवाह मंच
        | सर्वाधिकार सुरक्षित
      </footer>
    </div>
  )
}

export default App
