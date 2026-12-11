import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  X
} from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { COUNTRY_CODES } from "../data/islamicData";
import { CornerFiligree, OfficialGoogleIcon, SayyedLogoMark } from "../components/IslamicOrnaments";

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || "").trim();
const HAS_GOOGLE_CLIENT_ID = Boolean(
  GOOGLE_CLIENT_ID &&
  !GOOGLE_CLIENT_ID.startsWith("your_google_oauth") &&
  GOOGLE_CLIENT_ID !== "missing-client-id"
);

export default function Login({ initialMode = "login" }) {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState(initialMode); // "login" | "register"
  const [authMethod, setAuthMethod] = useState("phone"); // "phone" | "password"
  const [serverConfig, setServerConfig] = useState({ googleEnabled: HAS_GOOGLE_CLIENT_ID, otpEnabled: false });

  // Fields
  const [name, setName] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [email, setEmail] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  // OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(0);
  const otpRefs = useRef([]);

  // UI state
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [termsModal, setTermsModal] = useState(false);

  useEffect(() => {
    if (user) navigate("/", { replace: true });
  }, [user, navigate]);

  useEffect(() => {
    api
      .get("/auth/config")
      .then(res => setServerConfig(res.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown(c => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const fullPhone = `${countryCode}${phoneDigits.replace(/\D/g, "")}`;
  const otpCode = otpDigits.join("");

  const resetMessages = () => {
    setError("");
    setInfo("");
  };

  const runAction = async fn => {
    setBusy(true);
    resetMessages();
    try {
      await fn();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleCredential = credential =>
    runAction(async () => {
      const { data } = await api.post("/auth/google", { credential });
      login(data);
      navigate("/");
    });

  const handleGoogleFallbackClick = () => {
    resetMessages();
    setInfo(
      "Google OAuth needs a valid Web Client ID in client/.env (VITE_GOOGLE_CLIENT_ID) and server/.env (GOOGLE_CLIENT_ID). You can sign in right now using Password registration or configure Google OAuth & Twilio Verify."
    );
  };

  const handleSendOtp = e => {
    e.preventDefault();
    if (mode === "register" && name.trim().length < 2) {
      return setError("Please enter your full name.");
    }
    if (mode === "register" && !agreedToTerms) {
      return setError("Please agree to the Terms of Service and Privacy Policy.");
    }
    if (phoneDigits.replace(/\D/g, "").length < 7) {
      return setError("Please enter a valid mobile number.");
    }
    runAction(async () => {
      await api.post("/auth/otp/send", { phone: fullPhone });
      setOtpSent(true);
      setOtpDigits(["", "", "", "", "", ""]);
      setCountdown(60);
      setInfo(`A 6-digit verification code has been sent to ${fullPhone}.`);
      setTimeout(() => otpRefs.current[0]?.focus(), 80);
    });
  };

  const handleVerifyOtp = e => {
    e.preventDefault();
    if (otpCode.length < 6) {
      return setError("Please enter the complete 6-digit verification code.");
    }
    runAction(async () => {
      const { data } = await api.post("/auth/otp/verify", {
        phone: fullPhone,
        code: otpCode,
        name: mode === "register" ? name.trim() : undefined,
        email: mode === "register" && email.trim() ? email.trim() : undefined
      });
      login(data);
      navigate("/");
    });
  };

  const handlePasswordSubmit = e => {
    e.preventDefault();
    if (mode === "register") {
      if (name.trim().length < 2) return setError("Please enter your full name.");
      if (!email.trim() && phoneDigits.replace(/\D/g, "").length < 7) {
        return setError("Please provide an email address or phone number.");
      }
      if (password.length < 8) return setError("Password must be at least 8 characters.");
      if (!agreedToTerms) return setError("Please agree to the Terms & Privacy Policy.");

      return runAction(async () => {
        const payload = {
          name: name.trim(),
          email: email.trim() || undefined,
          phone: phoneDigits.replace(/\D/g, "").length >= 7 ? fullPhone : undefined,
          password,
          agreedToTerms
        };
        const { data } = await api.post("/auth/register", payload);
        login(data);
        navigate("/");
      });
    }

    if (!identifier.trim() || !password) {
      return setError("Please enter your email or phone number and password.");
    }
    return runAction(async () => {
      const { data } = await api.post("/auth/login", {
        identifier: identifier.trim(),
        password
      });
      login(data);
      navigate("/");
    });
  };

  const handleOtpInputChange = (index, val) => {
    const clean = val.replace(/\D/g, "");
    if (!clean) {
      const next = [...otpDigits];
      next[index] = "";
      setOtpDigits(next);
      return;
    }
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      pasted.forEach((ch, idx) => {
        next[idx] = ch;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(5, pasted.length - 1);
      otpRefs.current[focusIdx]?.focus();
      return;
    }
    const next = [...otpDigits];
    next[index] = clean;
    setOtpDigits(next);
    if (index < 5) otpRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const switchMode = nextMode => {
    setMode(nextMode);
    setOtpSent(false);
    resetMessages();
  };

  return (
    <div className="auth-page">
      {/* Left Architectural Showcase */}
      <section className="auth-showcase">
        <CornerFiligree className="hero-corner-left" />
        <div className="auth-brand-row">
          <SayyedLogoMark size={54} />
          <div>
            <div className="sidebar-brand-title" style={{ marginTop: 0, fontSize: 19 }}>
              SAYYED ISLAMIC
            </div>
            <div className="sidebar-brand-sub" style={{ textAlign: "left" }}>
              Faith • Knowledge • Peace
            </div>
          </div>
        </div>

        <div className="auth-hero-copy">
          <span className="eyebrow">
            <Sparkles size={13} /> PREMIUM ISLAMIC SANCTUARY
          </span>
          <h1>
            Assalamu
            <br />
            <em>Alaikum.</em>
          </h1>
          <p>
            Your spiritual journey begins here. Read Al-Qur&apos;an with Tafsir &amp; audio,
            follow accurate prayer times, locate Qibla, track daily Dhikr, and connect with your community.
          </p>
        </div>

        <div className="auth-verse-box">
          <div className="arabic" style={{ fontSize: 22, color: "#f6df98", marginBottom: 6 }}>
            أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ
          </div>
          <div style={{ fontSize: 12.5, color: "#dce4dd", fontStyle: "italic" }}>
            &ldquo;Unquestionably, by the remembrance of Allah hearts find rest.&rdquo;
          </div>
          <div style={{ fontSize: 10.5, color: "#dfb860", marginTop: 5 }}>
            — Surah Ar-Ra&apos;d (13:28)
          </div>
        </div>
      </section>

      {/* Right Authentication Card */}
      <section className="auth-panel">
        <div className="auth-card">
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
            <SayyedLogoMark size={44} />
            <div>
              <span className="eyebrow">ASSALAMU ALAIKUM</span>
              <h2 className="auth-card-title" style={{ fontSize: 25, margin: "2px 0 0" }}>
                {mode === "register" ? "Create Account" : "Welcome Back"}
              </h2>
            </div>
          </div>
          <p style={{ margin: "0 0 14px", fontSize: 12.5, color: "#9db3a7" }}>
            Your spiritual journey begins here.
          </p>

          {/* Login / Register Mode Switch */}
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={mode === "login" ? "active" : ""}
              onClick={() => switchMode("login")}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={mode === "register" ? "active" : ""}
              onClick={() => switchMode("register")}
            >
              Create Account
            </button>
          </div>

          {/* Option 1: Continue with Google */}
          {HAS_GOOGLE_CLIENT_ID && serverConfig.googleEnabled ? (
            <div style={{ display: "flex", justifyContent: "center" }}>
              <GoogleLogin
                onSuccess={res => handleGoogleCredential(res.credential)}
                onError={() => setError("Google sign-in could not be completed.")}
                text={mode === "register" ? "signup_with" : "continue_with"}
                shape="rectangular"
                width="380"
                theme="outline"
              />
            </div>
          ) : (
            <button
              type="button"
              className="google-custom-btn"
              onClick={handleGoogleFallbackClick}
              disabled={busy}
            >
              <OfficialGoogleIcon size={18} />
              <span>{mode === "register" ? "Register with Google" : "Continue with Google"}</span>
            </button>
          )}

          <div className="auth-divider">
            <span />
            OR CONTINUE WITH
            <span />
          </div>

          {/* Method Switch: Phone OTP vs Password */}
          <div className="method-pills">
            <button
              type="button"
              className={`method-pill ${authMethod === "phone" ? "active" : ""}`}
              onClick={() => {
                setAuthMethod("phone");
                resetMessages();
              }}
            >
              <Phone size={14} />
              Phone OTP
            </button>
            <button
              type="button"
              className={`method-pill ${authMethod === "password" ? "active" : ""}`}
              onClick={() => {
                setAuthMethod("password");
                setOtpSent(false);
                resetMessages();
              }}
            >
              <KeyRound size={14} />
              Password
            </button>
          </div>

          {/* PHONE OTP FLOW */}
          {authMethod === "phone" && (
            <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}>
              {mode === "register" && !otpSent && (
                <>
                  <label className="field-label" htmlFor="otp-reg-name">
                    Full Name
                  </label>
                  <input
                    id="otp-reg-name"
                    className="lux-input"
                    placeholder="e.g. MD Tanjeel"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />

                  <label className="field-label" htmlFor="otp-reg-email">
                    Email Address (Optional)
                  </label>
                  <input
                    id="otp-reg-email"
                    type="email"
                    className="lux-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </>
              )}

              <label className="field-label" htmlFor="phone-input">
                Phone Number
              </label>
              <div className="phone-row">
                <select
                  aria-label="Country code"
                  className="lux-select"
                  value={countryCode}
                  disabled={otpSent}
                  onChange={e => setCountryCode(e.target.value)}
                >
                  {COUNTRY_CODES.map(c => (
                    <option key={`${c.iso}-${c.code}`} value={c.code}>
                      {c.flag} {c.code} {c.iso}
                    </option>
                  ))}
                </select>
                <input
                  id="phone-input"
                  className="lux-input"
                  type="tel"
                  inputMode="numeric"
                  placeholder="9876543210"
                  disabled={otpSent}
                  value={phoneDigits}
                  onChange={e => setPhoneDigits(e.target.value)}
                />
              </div>

              {otpSent && (
                <>
                  <label className="field-label">6-Digit OTP Verification Code</label>
                  <div className="otp-boxes">
                    {otpDigits.map((digit, i) => (
                      <input
                        key={i}
                        ref={el => {
                          otpRefs.current[i] = el;
                        }}
                        className="otp-box"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        aria-label={`OTP digit ${i + 1}`}
                        value={digit}
                        onChange={e => handleOtpInputChange(i, e.target.value)}
                        onKeyDown={e => handleOtpKeyDown(i, e)}
                      />
                    ))}
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, marginBottom: 6 }}>
                    <button
                      type="button"
                      className="text-link-btn"
                      onClick={() => {
                        setOtpSent(false);
                        setOtpDigits(["", "", "", "", "", ""]);
                        resetMessages();
                      }}
                    >
                      Change phone number
                    </button>

                    {countdown > 0 ? (
                      <span style={{ color: "#8ea599" }}>
                        Resend OTP in 00:{String(countdown).padStart(2, "0")}
                      </span>
                    ) : (
                      <button type="button" className="text-link-btn" onClick={handleSendOtp}>
                        Resend OTP
                      </button>
                    )}
                  </div>
                </>
              )}

              {mode === "register" && !otpSent && (
                <label className="terms-check">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={e => setAgreedToTerms(e.target.checked)}
                  />
                  <span>
                    I agree to the{" "}
                    <button
                      type="button"
                      className="text-link-btn"
                      style={{ display: "inline", textDecoration: "underline" }}
                      onClick={() => setTermsModal(true)}
                    >
                      Terms of Service &amp; Privacy Policy
                    </button>
                    .
                  </span>
                </label>
              )}

              {error && <div className="alert-error">{error}</div>}
              {info && <div className="alert-info">{info}</div>}

              <button type="submit" className="gold-btn" style={{ width: "100%", marginTop: 16 }} disabled={busy}>
                {otpSent ? <CheckCircle2 size={16} /> : <Phone size={16} />}
                <span>
                  {busy
                    ? otpSent
                      ? "Verifying…"
                      : "Sending OTP…"
                    : otpSent
                    ? "Verify & Login"
                    : "Send OTP"}
                </span>
                <ArrowRight size={16} style={{ marginLeft: "auto" }} />
              </button>
            </form>
          )}

          {/* PASSWORD LOGIN / REGISTRATION FLOW */}
          {authMethod === "password" && (
            <form onSubmit={handlePasswordSubmit}>
              {mode === "register" ? (
                <>
                  <label className="field-label" htmlFor="pw-reg-name">
                    Full Name
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      id="pw-reg-name"
                      className="lux-input"
                      placeholder="e.g. MD Tanjeel"
                      value={name}
                      onChange={e => setName(e.target.value)}
                    />
                  </div>

                  <label className="field-label" htmlFor="pw-reg-phone">
                    Phone Number (Optional if Email provided)
                  </label>
                  <div className="phone-row">
                    <select
                      aria-label="Country code"
                      className="lux-select"
                      value={countryCode}
                      onChange={e => setCountryCode(e.target.value)}
                    >
                      {COUNTRY_CODES.map(c => (
                        <option key={`${c.iso}-${c.code}`} value={c.code}>
                          {c.flag} {c.code} {c.iso}
                        </option>
                      ))}
                    </select>
                    <input
                      id="pw-reg-phone"
                      className="lux-input"
                      type="tel"
                      placeholder="9876543210"
                      value={phoneDigits}
                      onChange={e => setPhoneDigits(e.target.value)}
                    />
                  </div>

                  <label className="field-label" htmlFor="pw-reg-email">
                    Email Address
                  </label>
                  <input
                    id="pw-reg-email"
                    type="email"
                    className="lux-input"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </>
              ) : (
                <>
                  <label className="field-label" htmlFor="pw-login-id">
                    Email Address or Phone (+code)
                  </label>
                  <input
                    id="pw-login-id"
                    className="lux-input"
                    placeholder="you@example.com or +919876543210"
                    value={identifier}
                    onChange={e => setIdentifier(e.target.value)}
                  />
                </>
              )}

              <label className="field-label" htmlFor="pw-input">
                {mode === "register" ? "Create Password (min. 8 characters)" : "Password"}
              </label>
              <div style={{ position: "relative" }}>
                <input
                  id="pw-input"
                  className="lux-input"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  style={{ paddingRight: 42 }}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(v => !v)}
                  style={{
                    position: "absolute",
                    right: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: 0,
                    color: "#9cb3a6",
                    cursor: "pointer"
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {mode === "register" && (
                <label className="terms-check">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={e => setAgreedToTerms(e.target.checked)}
                  />
                  <span>
                    I agree to the{" "}
                    <button
                      type="button"
                      className="text-link-btn"
                      style={{ display: "inline", textDecoration: "underline" }}
                      onClick={() => setTermsModal(true)}
                    >
                      Terms of Service &amp; Privacy Policy
                    </button>
                    .
                  </span>
                </label>
              )}

              {error && <div className="alert-error">{error}</div>}
              {info && <div className="alert-info">{info}</div>}

              <button type="submit" className="gold-btn" style={{ width: "100%", marginTop: 16 }} disabled={busy}>
                {mode === "register" ? <User size={16} /> : <Lock size={16} />}
                <span>
                  {busy
                    ? "Please wait…"
                    : mode === "register"
                    ? "Create SAYYED ISLAMIC Account"
                    : "Sign In"}
                </span>
                <ArrowRight size={16} style={{ marginLeft: "auto" }} />
              </button>
            </form>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 7,
              marginTop: 18,
              fontSize: 11.5,
              color: "#9eb3a7"
            }}
          >
            <ShieldCheck size={15} style={{ color: "#dfb860" }} />
            <span>Encrypted JWT session &amp; verified authentication</span>
          </div>
        </div>
      </section>

      {termsModal && (
        <div className="modal-backdrop" onClick={() => setTermsModal(false)}>
          <div className="modal-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="eyebrow">SAYYED ISLAMIC</span>
                <h3 className="serif" style={{ margin: "4px 0 0", fontSize: 22 }}>
                  Terms of Service &amp; Privacy Policy
                </h3>
              </div>
              <button type="button" className="close-icon-btn" onClick={() => setTermsModal(false)}>
                <X size={16} />
              </button>
            </div>
            <div style={{ fontSize: 13, lineHeight: 1.75, color: "#cfdbd3" }}>
              <p>
                <strong>Respectful Use:</strong> SAYYED ISLAMIC provides Qur&apos;anic text, prayer time
                calculations, Qibla direction, Hadith references, Zakat estimation, and personal Dhikr
                tracking for personal worship and education.
              </p>
              <p>
                <strong>Privacy &amp; Data Protection:</strong> Your name, contact information, prayer
                preferences, bookmarks, and Dhikr progress are stored solely to power your personal
                workspace and are never sold to third parties.
              </p>
              <p>
                <strong>Religious Guidance Note:</strong> Zakat estimates and scholarly reflections are
                offered as helpful tools; please consult trusted local scholars for specific jurisprudence rulings.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
