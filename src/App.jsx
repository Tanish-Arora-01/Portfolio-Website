import Navbar from "./components/Navbar";
import Hero from "./components/Hero"; // We will build this next
import About from "./components/About";
import Experience from "./components/Experience";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import PlasmaBackground from "./components/PlasmaBackground";
import Skills from "./components/Skills";

function App() {
  return (
    <div className="relative w-full min-h-[100svh]">
      {/* Background must be outside content flow and cover full viewport */}
      <PlasmaBackground />

      {/* Content layers on top with z-index */}
      <div className="relative z-10 w-full">
        <header>
          <Navbar />
        </header>
        <main>
          <Hero />
          <About />
          <Experience />
          <Skills />
          <Projects />
          <Contact />
        </main>
      </div>

      {/* SEO fallback for crawlers that do not execute JavaScript */}
      <noscript>
        <div style={{ padding: "2rem", maxWidth: "800px", margin: "0 auto", fontFamily: "system-ui, sans-serif" }}>
          <h1>Tanish Arora, Full Stack Developer</h1>
          <p>
            Tanish Arora is a Computer Science Engineering student at VIT Chennai and a Full Stack Developer passionate about
            building scalable web applications, AI/ML systems, and cloud-native infrastructure.
          </p>
          <h2>Experience</h2>
          <ul>
            <li><strong>HCLTech</strong>: Gen AI Engineer Intern (May to July 2026): Built AI-driven EEG signal analysis workflows using Transformer architectures and Kolmogorov-Arnold Networks.</li>
            <li><strong>Sahii.in</strong>: Full Stack Developer Intern (April to May 2026): Engineered full-stack features and modernized architecture for a high-traffic e-commerce platform.</li>
          </ul>
          <h2>Technical Skills</h2>
          <p>C++, JavaScript, TypeScript, Python, React, Node.js, Express, FastAPI, PostgreSQL, MongoDB, Redis, Docker, AWS (EC2, ECS, ECR, ALB), FAISS, Scikit-learn, XGBoost, Transformers, GitHub Actions, Linux.</p>
          <h2>Featured Projects</h2>
          <ul>
            <li><strong>Commons</strong>: Real-time AI moderation gateway with a 4-stage, sub-second pipeline using FastAPI, Node.js, Redis, and FAISS.</li>
            <li><strong>NeuroSense</strong>: AI-powered dementia screening platform merging cognitive metadata with acoustic speech features (89.5% ROC-AUC).</li>
            <li><strong>SecurePlus</strong>: Privacy-focused document redaction tool using Python, OpenCV, and AWS ECS.</li>
            <li><strong>PulseGrid</strong>: Cognitive load tracking system with Electron.js, XGBoost, and ARIMA forecasting.</li>
          </ul>
          <h2>Contact</h2>
          <p>Email: <a href="mailto:tanisharora1105@gmail.com">tanisharora1105@gmail.com</a></p>
          <p>
            <a href="https://github.com/Tanish-Arora-01">GitHub</a> |
            <a href="https://www.linkedin.com/in/tanish-arora-1105ta">LinkedIn</a> |
            <a href="https://leetcode.com/u/Tanish_1011/">LeetCode</a>
          </p>
        </div>
      </noscript>
    </div>
  );
}


export default App;
