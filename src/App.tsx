import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  MessageCircle,
  Send,
  Square,
  Volume2,
  X,
} from "lucide-react";
import "./App.css";

type Message = {
  role: "user" | "assistant";
  content: string;
  audioUrl?: string;
};

type ChatResponse = {
  response: string;
  audio_url?: string | null;
};

function App() {
  const [aiOpen, setAiOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // ============================================================
  // API CONFIGURATION
  // ============================================================
  const API_URL =
  import.meta.env.VITE_API_URL ||
  "https://ellen-scale-bush-dir.trycloudflare.com";

  // ============================================================
  // AUDIO URL HELPER
  // ============================================================

  const getAudioUrl = (audioUrl?: string | null) => {
    if (!audioUrl) {
      return undefined;
    }

    // Backend already returned an absolute URL.
    if (
      audioUrl.startsWith("http://") ||
      audioUrl.startsWith("https://")
    ) {
      return audioUrl;
    }

    // Backend returned a relative URL such as:
    // /audio/response_xxxxx.wav
    return `${API_URL}${audioUrl.startsWith("/") ? "" : "/"}${audioUrl}`;
  };

  // ============================================================
  // SEND MESSAGE TO AI
  // ============================================================

  const sendMessage = async (messageOverride?: string) => {
    const message = (messageOverride ?? input).trim();

    if (!message || loading) {
      return;
    }

    // Save current conversation before adding the new message.
    const currentHistory = messages.map((item) => ({
      role: item.role,
      content: item.content,
    }));

    // Immediately show user's message.
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: message,
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          history: currentHistory,
        }),
      });

      if (!response.ok) {
        let errorMessage = `AI backend request failed: ${response.status}`;

        try {
          const errorData = await response.json();

          if (errorData?.detail) {
            errorMessage = errorData.detail;
          }
        } catch {
          // Ignore JSON parsing errors.
        }

        throw new Error(errorMessage);
      }

      const data: ChatResponse = await response.json();

      const normalizedAudioUrl = getAudioUrl(data.audio_url);

      // Add AI response.
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response,
          audioUrl: normalizedAudioUrl,
        },
      ]);

      // ========================================================
      // AUTOMATIC VOICE PLAYBACK
      // ========================================================

      if (normalizedAudioUrl) {
        setTimeout(() => {
          const audio = audioRef.current;

          if (!audio) {
            return;
          }

          audio.src = normalizedAudioUrl;

          audio
            .play()
            .then(() => {
              setAudioPlaying(true);
            })
            .catch((error) => {
              console.log(
                "Browser blocked automatic audio playback:",
                error
              );
            });
        }, 100);
      }
    } catch (error) {
      console.error("AI request failed:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm currently unable to connect to Anwar's AI assistant. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // PLAY AI VOICE
  // ============================================================

  const playVoice = (audioUrl?: string) => {
    if (!audioUrl || !audioRef.current) {
      return;
    }

    audioRef.current.src = audioUrl;

    audioRef.current
      .play()
      .then(() => {
        setAudioPlaying(true);
      })
      .catch((error) => {
        console.error("Audio playback failed:", error);
      });
  };

  // ============================================================
  // STOP AI VOICE
  // ============================================================

  const stopVoice = () => {
    if (!audioRef.current) {
      return;
    }

    audioRef.current.pause();
    audioRef.current.currentTime = 0;

    setAudioPlaying(false);
  };

  // ============================================================
  // AUDIO EVENT
  // ============================================================

  useEffect(() => {
    const audio = audioRef.current;

    if (!audio) {
      return;
    }

    const handleEnded = () => {
      setAudioPlaying(false);
    };

    const handleError = () => {
      setAudioPlaying(false);
      console.error("Audio element failed to load.");
    };

    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
    };
  }, []);

  // ============================================================
  // CLOSE AI ASSISTANT
  // ============================================================

  const closeAssistant = () => {
    stopVoice();
    setAiOpen(false);
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <main className="site">
      {/* ======================================================
          NAVBAR
      ====================================================== */}

      <nav className="navbar">
        <a href="/" className="logo">
          AB<span>.</span>
        </a>

        <div className="nav-links">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </div>

        <button
          className="ai-button"
          onClick={() => setAiOpen(true)}
        >
          <MessageCircle size={17} />
          Ask my AI
        </button>
      </nav>

      {/* ======================================================
          HERO
      ====================================================== */}

      <section className="hero">
        <div className="hero-main">
          <p className="eyebrow">
            AI / MLOPS ENGINEER · ADDIS ABABA, ETHIOPIA
          </p>

          <h1>
            Building intelligent
            <br />
            systems for the real world.
          </h1>

          <p className="hero-description">
            I build and deploy machine learning systems across
            computer vision, NLP, LLMs, MLOps, AI agents,
            multi-agent orchestration, and production-ready
            AI workflows.
          </p>

          <div className="hero-actions">
            <a href="#work" className="primary-button">
              View my work
              <ArrowUpRight size={18} />
            </a>

            <a
              href="https://github.com/anwar-9853"
              target="_blank"
              rel="noreferrer"
              className="secondary-button"
            >
              GitHub
            </a>
          </div>
        </div>

        <div className="hero-meta">
          <div>
            <span>FOCUS</span>
            <strong>AI Systems</strong>
          </div>

          <div>
            <span>ENGINEERING</span>
            <strong>MLOps · Cloud</strong>
          </div>

          <div>
            <span>BUILDING</span>
            <strong>Intelligent Products</strong>
          </div>
        </div>
      </section>

      {/* ======================================================
          STATEMENT
      ====================================================== */}

      <section className="statement">
        <p>
          I don't just train models.
          <br />
          <strong>I build the systems around them.</strong>
        </p>
      </section>

      {/* ======================================================
          PROJECTS
      ====================================================== */}

      <section id="work" className="section">
        <div className="section-header">
          <p className="eyebrow">SELECTED WORK</p>

          <h2>
            Engineering intelligent systems
            with practical outcomes.
          </h2>
        </div>

        <div className="project-grid">
          {/* PROJECT 01 */}

          <article className="project-card featured">
            <div>
              <p className="project-number">01</p>

              <h3>End-to-End MLOps Salary Prediction</h3>

              <p>
                A complete machine learning lifecycle covering
                data preparation, regression model training,
                MLflow experiment tracking, model artifact
                management, FastAPI serving, Docker
                containerization, Docker Hub, and AWS EC2
                deployment.
              </p>
            </div>

            <div className="project-footer">
              <span>MLflow · FastAPI · Docker · AWS EC2</span>

              <a
                href="https://github.com/anwar-9853/mlflow-linear-regression-mlops"
                target="_blank"
                rel="noreferrer"
                aria-label="View MLOps Salary Prediction project"
              >
                <ArrowUpRight size={20} />
              </a>
            </div>
          </article>

          {/* PROJECT 02 */}

          <article className="project-card">
            <div>
              <p className="project-number">02</p>

              <h3>SMS Spam Detection</h3>

              <p>
                A deep learning NLP system for detecting spam
                messages using Bi-LSTM and Universal Sentence
                Encoder, with an interactive Streamlit
                application for real-time predictions.
              </p>
            </div>

            <div className="project-footer">
              <span>
                Bi-LSTM · USE · NLP · TensorFlow · Streamlit
              </span>

              <a
                href="https://github.com/anwar-9853/Complete-SMS-Spam-Detection-deep-learning-project-with-Streamlit-app"
                target="_blank"
                rel="noreferrer"
                aria-label="View SMS Spam Detection project"
              >
                <ArrowUpRight size={20} />
              </a>
            </div>
          </article>

          {/* PROJECT 03 */}

          <article className="project-card">
            <div>
              <p className="project-number">03</p>

              <h3>AI Voice Assistant</h3>

              <p>
                A conversational AI application combining
                LLM interaction with speech processing and
                natural voice generation. The system uses
                Whisper for speech recognition and Piper TTS
                for voice synthesis.
              </p>
            </div>

            <div className="project-footer">
              <span>
                Python · LLM · Whisper · Piper TTS · Gradio
              </span>

              <a
                href="https://github.com/anwar-9853/AI-voice-bot-"
                target="_blank"
                rel="noreferrer"
                aria-label="View AI Voice Assistant project"
              >
                <ArrowUpRight size={20} />
              </a>
            </div>
          </article>

          {/* PROJECT 04 */}

          <article className="project-card">
            <div>
              <p className="project-number">04</p>

              <h3>End-to-End Weather AI Agent</h3>

              <p>
                An agentic AI application that uses tool
                calling to retrieve weather information and
                automate delivery through WhatsApp and email.
                The system connects AI reasoning with external
                APIs and real-world communication workflows.
              </p>
            </div>

            <div className="project-footer">
              <span>
                LangGraph · AI Agents · Tool Calling · APIs · Automation
              </span>

              <a
                href="https://github.com/anwar-9853/End-to-End-Weather_AI_Agent-sending-to-WhatsApp-and-email"
                target="_blank"
                rel="noreferrer"
                aria-label="View Weather AI Agent project"
              >
                <ArrowUpRight size={20} />
              </a>
            </div>
          </article>
        </div>
      </section>

      {/* ======================================================
          ABOUT
      ====================================================== */}

      <section id="about" className="section about">
        <div>
          <p className="eyebrow">ABOUT</p>

          <h2>
            From machine learning
            <br />
            to production systems.
          </h2>
        </div>

        <div className="about-copy">
          <p>
            I'm Anwar Beshir, an AI and MLOps engineer
            focused on building reliable machine learning
            systems and turning models into usable products.
          </p>

          <p>
            My work spans machine learning, deep learning,
            computer vision, NLP, LLM applications, APIs,
            cloud infrastructure, MLOps, agentic systems,
            and multi-agent orchestration.
          </p>

          <p>
            I enjoy taking AI projects beyond experimentation
            by connecting models to APIs, building usable
            interfaces, containerizing applications, and
            deploying them as real services.
          </p>

          <a
            href="https://www.linkedin.com/in/anwar-beshir-13370830a/"
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Connect on LinkedIn
            <ArrowUpRight size={17} />
          </a>
        </div>
      </section>

      {/* ======================================================
          EXPERIENCE
      ====================================================== */}

      <section id="experience" className="section experience">
        <div className="section-header">
          <p className="eyebrow">EXPERIENCE</p>

          <h2>
            Building across
            <br />
            technology and business.
          </h2>
        </div>

        <div className="experience-list">
          <article className="experience-item">
            <div className="experience-meta">
              <span>2023 — 2024</span>
              <span>Addis Ababa, Ethiopia</span>
            </div>

            <div className="experience-content">
              <h3>
                Sales Development Representative /
                Business Development Strategist
              </h3>

              <p className="experience-company">
                Aminu Adem Wholesale Business Center
              </p>

              <p>
                Worked across sales development and business
                development, supporting customer relationships,
                market development, and commercial operations.
              </p>
            </div>
          </article>

          <article className="experience-item">
            <div className="experience-meta">
              <span>2022 — Present</span>
              <span>Addis Ababa, Ethiopia</span>
            </div>

            <div className="experience-content">
              <h3>
                AI / MLOps Engineer & Machine Learning Builder
              </h3>

              <p>
                Building machine learning and AI systems
                across computer vision, NLP, LLM applications,
                agentic workflows, APIs, and MLOps, with a
                focus on moving from experimentation toward
                production-ready systems.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* ======================================================
          CONTACT
      ====================================================== */}

      <section id="contact" className="contact">
        <p className="eyebrow">LET'S BUILD</p>

        <h2>
          Have a problem worth
          <br />
          solving with AI?
        </h2>

        <a
          href="mailto:anwarrr9853@gmail.com"
          className="primary-button"
        >
          Get in touch
          <ArrowUpRight size={18} />
        </a>

        <div className="socials">
          <a
            href="https://github.com/anwar-9853"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>

          <a
            href="https://www.linkedin.com/in/anwar-beshir-13370830a/"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn
          </a>
        </div>
      </section>

      {/* ======================================================
          FOOTER
      ====================================================== */}

      <footer>
        <span>© 2026 Anwar Beshir</span>

        <span>AI · MLOps · Engineering</span>
      </footer>

      {/* ======================================================
          AI ASSISTANT
      ====================================================== */}

      {aiOpen && (
        <div
          className="ai-overlay"
          onClick={closeAssistant}
        >
          <div
            className="ai-panel"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            {/* AI HEADER */}

            <div className="ai-panel-header">
              <div>
                <p className="eyebrow">AI ASSISTANT</p>

                <h3>Anwar's AI</h3>
              </div>

              <button
                className="ai-close"
                onClick={closeAssistant}
                aria-label="Close AI assistant"
              >
                <X size={19} />
              </button>
            </div>

            {/* AI MESSAGES */}

            <div className="ai-messages">
              {messages.length === 0 && (
                <div className="ai-welcome">
                  <div className="ai-welcome-icon">
                    <Bot size={24} />
                  </div>

                  <h4>Ask about Anwar</h4>

                  <p>
                    I can tell you about Anwar's projects,
                    skills, experience, education, AI
                    engineering work, and MLOps projects.
                  </p>

                  <div className="ai-suggestions">
                    <button
                      onClick={() =>
                        sendMessage(
                          "What are Anwar's strongest projects?"
                        )
                      }
                    >
                      What are Anwar's strongest projects?
                    </button>

                    <button
                      onClick={() =>
                        sendMessage(
                          "Tell me about Anwar's AI and MLOps experience."
                        )
                      }
                    >
                      Tell me about his AI and MLOps experience.
                    </button>

                    <button
                      onClick={() =>
                        sendMessage(
                          "What technologies does Anwar work with?"
                        )
                      }
                    >
                      What technologies does Anwar work with?
                    </button>

                    <button
                      onClick={() =>
                        sendMessage(
                          "How can I work with Anwar?"
                        )
                      }
                    >
                      How can I work with Anwar?
                    </button>
                  </div>
                </div>
              )}

              {/* CONVERSATION */}

              {messages.map((message, index) => (
                <div key={index}>
                  <div
                    className={`ai-message ${message.role}`}
                  >
                    {message.content}
                  </div>

                  {message.role === "assistant" &&
                    message.audioUrl && (
                      <button
                        className="ai-voice-button"
                        onClick={() =>
                          audioPlaying
                            ? stopVoice()
                            : playVoice(message.audioUrl)
                        }
                      >
                        {audioPlaying ? (
                          <>
                            <Square size={14} />
                            Stop
                          </>
                        ) : (
                          <>
                            <Volume2 size={16} />
                            Listen
                          </>
                        )}
                      </button>
                    )}
                </div>
              ))}

              {/* LOADING */}

              {loading && (
                <div className="ai-message assistant">
                  Thinking...
                </div>
              )}
            </div>

            {/* INPUT */}

            <div className="ai-input-area">
              <input
                type="text"
                value={input}
                placeholder="Ask about Anwar..."
                onChange={(event) =>
                  setInput(event.target.value)
                }
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
                disabled={loading}
              />

              <button
                onClick={() => sendMessage()}
                disabled={loading || !input.trim()}
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </div>

            {/* AUDIO */}

            <audio
              ref={audioRef}
              onEnded={() => setAudioPlaying(false)}
              preload="auto"
            />
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
