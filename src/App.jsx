import './App.css';
import Header from './Header';
import About from './About';
import Projects from './Projects';

function App() {
  return (
    <>
      <Header />

      <main id="main-content">
        <About />
        <Projects />
      </main>

      <footer id="kontak" className="site-footer">
        <div className="container">
          <div className="closing-card">
            <h2 className="closing-headline">
              Mari Diskusikan Proyek Web Anda
            </h2>

            <p className="closing-intro">
              Untuk kebutuhan magang, kerja sama pengembangan front-end, atau pertanyaan teknis seputar karya di atas, silakan hubungi saya via email atau GitHub.
            </p>

            <div className="closing-actions">
              <a href="mailto:hasanjo365@gmail.com" className="btn-primary-on-sky">
                <span>Kirim Email</span>
                <span className="btn-arrow-disc" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 8h10M9 4l4 4-4 4" />
                  </svg>
                </span>
              </a>

              <a
                href="https://github.com/HizbullahHasanIbrahim"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Lihat GitHub
              </a>
            </div>
          </div>

          <div className="footer-bar">
            <p className="footer-copyright">
              &copy; 2026 Hizbullah Hasan Ibrahim
            </p>

            <a href="#home" className="back-to-top">
              <span>Kembali ke atas</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M8 13V3M4 7l4-4 4 4" />
              </svg>
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}

export default App;
