"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [navScrolled, setNavScrolled] = useState(false);
  const [formState, setFormState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", type: "", timing: "", message: "" });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submittedName, setSubmittedName] = useState("");

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("am-visible");
          observer.unobserve(e.target);
        }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(".am-reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Dansk telefon auto-format (XX XX XX XX)
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    const digits = input.replace(/\D/g, "");
    const truncated = digits.slice(0, 8);
    
    let formatted = "";
    for (let i = 0; i < truncated.length; i++) {
      if (i > 0 && i % 2 === 0) {
        formatted += " ";
      }
      formatted += truncated[i];
    }
    
    setFormData(p => ({ ...p, phone: formatted }));
    if (fieldErrors.phone) setFieldErrors(p => ({ ...p, phone: "" }));
  };

  // Validering af alle påkrævede felter
  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      errors.name = "Venligst indtast dit navn.";
    }
    
    if (!formData.email.trim()) {
      errors.email = "Venligst indtast din e-mailadresse.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Indtast venligst en gyldig e-mailadresse.";
    }
    
    const phoneDigits = formData.phone.replace(/\D/g, "");
    if (!formData.phone.trim()) {
      errors.phone = "Venligst indtast dit telefonnummer.";
    } else if (phoneDigits.length !== 8) {
      errors.phone = "Telefonnummeret skal være på 8 cifre.";
    }
    
    if (!formData.message.trim()) {
      errors.message = "Venligst beskriv din opgave kort.";
    }

    setFieldErrors(errors);
    return errors;
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // Kør validering inden afsendelse
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      // Scroll til første fejl-felt
      const firstErrorKey = Object.keys(errors)[0];
      const element = document.getElementById(`form-${firstErrorKey}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
        element.focus();
      }
      return;
    }

    setFormState("sending");

    // Robust levering via standard FormData som anbefalet af Web3Forms
    const formDataToSend = new FormData();
    formDataToSend.append("access_key", "f37ce7f2-ea1d-447d-ae35-1960c6d259cd");
    formDataToSend.append("subject", `Ny forespørgsel fra ${formData.name} – ${formData.type || "Ikke angivet"}`);
    formDataToSend.append("from_name", "Aarhus Maler Hjemmeside");
    formDataToSend.append("Navn", formData.name);
    formDataToSend.append("Email", formData.email);
    formDataToSend.append("Telefon", formData.phone);
    formDataToSend.append("Opgavetype", formData.type || "Ikke angivet");
    formDataToSend.append("Ønsket starttidspunkt", formData.timing || "Ikke angivet");
    formDataToSend.append("Besked", formData.message);

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formDataToSend,
      });
      
      const data = await res.json();

      if (res.ok && data.success) {
        setSubmittedName(formData.name);
        setFormState("sent");
        // Nulstil form-data efter succesfuld afsendelse
        setFormData({ name: "", email: "", phone: "", type: "", timing: "", message: "" });
        setFieldErrors({});
      } else {
        setFormState("error");
      }
    } catch {
      setFormState("error");
    }
  }

  const opgavetyper = ["Indendørs", "Udendørs", "Gulv", "Vægge & lofter", "Andet"];
  const tidspunkter = ["Snarest muligt", "Inden for 1 måned", "Om 2–3 måneder", "Fleksibel"];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Inter:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --beton: #1A1A18;
          --beton-mid: #2C2C2A;
          --raahvid: #F5F0E8;
          --guld: #E8B84B;
          --guld-dark: #C99A2E;
          --tekst-lys: #B0A898;
          --radius: 4px;
        }

        html { scroll-behavior: smooth; }
        body { background: var(--beton); color: var(--raahvid); font-family: 'Inter', sans-serif; font-size: 16px; line-height: 1.7; overflow-x: hidden; }

        /* REVEAL ANIMATION */
        .am-reveal {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity 0.7s ease, transform 0.7s ease;
        }
        .am-reveal.am-visible {
          opacity: 1;
          transform: none;
        }
        .am-reveal.delay-1 { transition-delay: 0.1s; }
        .am-reveal.delay-2 { transition-delay: 0.2s; }
        .am-reveal.delay-3 { transition-delay: 0.3s; }
        .am-reveal.delay-4 { transition-delay: 0.4s; }

        /* NAV */
        .nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          padding: 20px 40px;
          display: flex; align-items: center; justify-content: space-between;
          transition: background 0.4s ease, padding 0.4s ease, backdrop-filter 0.4s;
        }
        .nav.scrolled {
          background: rgba(26, 26, 24, 0.92);
          backdrop-filter: blur(12px);
          padding: 14px 40px;
          border-bottom: 1px solid rgba(232, 184, 75, 0.15);
        }
          .nav-logo {
  height: 56px;
  object-fit: contain;
  filter: brightness(0) invert(1); /* Gør logoet 100% hvidt */
  opacity: 0.95;
}
        .nav-logo { height: 70px; object-fit: contain; }
        .nav-links { display: flex; align-items: center; gap: 32px; }
        .nav-link { color: var(--raahvid); text-decoration: none; font-size: 14px; font-family: 'Inter', sans-serif; letter-spacing: 0.04em; opacity: 0.8; transition: opacity 0.2s; }
        .nav-link:hover { opacity: 1; }
        .nav-cta {
          background: var(--guld); color: var(--beton);
          padding: 10px 22px; border-radius: var(--radius);
          font-family: 'Syne', sans-serif; font-weight: 700; font-size: 14px;
          text-decoration: none; letter-spacing: 0.03em;
          transition: background 0.2s, transform 0.15s;
        }
        .nav-cta:hover { background: var(--guld-dark); transform: translateY(-1px); }
        .nav-mobile-cta { display: none; }

        /* HERO */
        .hero {
          position: relative; min-height: 100vh;
          display: flex; flex-direction: column; justify-content: flex-end;
          padding: 0 40px 80px;
          overflow: hidden;
        }
        .hero-video-wrap {
          position: absolute; inset: 0; z-index: 0;
        }
        .hero-video {
          width: 100%; height: 100%; object-fit: cover;
        }
        .hero-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(26,26,24,0.88) 0%, rgba(26,26,24,0.35) 60%, rgba(26,26,24,0.2) 100%);
        }
        .hero-content { position: relative; z-index: 1; max-width: 780px; }
        .hero-eyebrow {
          display: inline-block;
          font-family: 'Inter', sans-serif; font-size: 12px; letter-spacing: 0.18em;
          text-transform: uppercase; color: var(--guld);
          margin-bottom: 20px;
        }
        .hero-h1 {
          font-family: 'Syne', sans-serif;
          font-size: clamp(2.6rem, 6vw, 5rem);
          font-weight: 800; line-height: 1.08;
          margin-bottom: 24px; letter-spacing: -0.02em;
        }
        .hero-sub {
          font-size: 18px; color: rgba(245,240,232,0.75);
          max-width: 520px; margin-bottom: 40px; line-height: 1.6;
        }
        .hero-ctas { display: flex; gap: 16px; flex-wrap: wrap; }
        .btn-primary {
          background: var(--guld); color: var(--beton);
          padding: 16px 32px; border-radius: var(--radius);
          font-family: 'Syne', sans-serif; font-weight: 700; font-size: 15px;
          text-decoration: none; letter-spacing: 0.03em;
          transition: background 0.2s, transform 0.15s;
          display: inline-block;
        }
        .btn-primary:hover { background: var(--guld-dark); transform: translateY(-2px); }
        .btn-outline {
          border: 1.5px solid rgba(245,240,232,0.5); color: var(--raahvid);
          padding: 16px 32px; border-radius: var(--radius);
          font-family: 'Syne', sans-serif; font-weight: 600; font-size: 15px;
          text-decoration: none; letter-spacing: 0.03em;
          transition: border-color 0.2s, background 0.2s, transform 0.15s;
          display: inline-block;
        }
        .btn-outline:hover { border-color: var(--raahvid); background: rgba(245,240,232,0.08); transform: translateY(-2px); }

        /* BRUSH DIVIDER */
        .brush-divider { display: block; width: 100%; line-height: 0; }
        .brush-divider svg { display: block; width: 100%; }

        /* TRUST BAR */
        .trust-bar {
          background: var(--beton-mid);
          padding: 48px 40px;
          display: flex; justify-content: center; gap: 0;
        }
        .trust-item {
          flex: 1; max-width: 260px;
          text-align: center; padding: 0 32px;
          position: relative;
        }
        .trust-item:not(:last-child)::after {
          content: ''; position: absolute; right: 0; top: 20%; bottom: 20%;
          width: 1px; background: rgba(232,184,75,0.2);
        }
        .trust-num {
          font-family: 'Syne', sans-serif; font-size: 2.8rem; font-weight: 800;
          color: var(--guld); display: block; line-height: 1;
        }
        .trust-label { font-size: 13px; color: var(--tekst-lys); letter-spacing: 0.06em; margin-top: 6px; }

        /* YDELSER */
        .section { padding: 100px 40px; }
        .section-eyebrow {
          font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase;
          color: var(--guld); margin-bottom: 16px; display: block;
        }
        .section-title {
          font-family: 'Syne', sans-serif; font-size: clamp(1.8rem, 3.5vw, 2.8rem);
          font-weight: 800; line-height: 1.15; letter-spacing: -0.02em;
          margin-bottom: 60px;
        }
        .ydelser-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 2px; max-width: 1100px; margin: 0 auto;
        }
        .ydelse-kort {
          background: var(--beton-mid); padding: 44px 36px;
          transition: transform 0.25s ease, background 0.25s ease;
          cursor: default; position: relative; overflow: hidden;
        }
        .ydelse-kort::before {
          content: ''; position: absolute; bottom: 0; left: 0; right: 0;
          height: 2px; background: var(--guld);
          transform: scaleX(0); transform-origin: left;
          transition: transform 0.3s ease;
        }
        .ydelse-kort:hover { transform: translateY(-4px); background: #343430; }
        .ydelse-kort:hover::before { transform: scaleX(1); }
        .ydelse-icon { font-size: 28px; margin-bottom: 20px; display: block; }
        .ydelse-titel {
          font-family: 'Syne', sans-serif; font-size: 1.2rem; font-weight: 700;
          margin-bottom: 12px; color: var(--raahvid);
        }
        .ydelse-tekst { font-size: 14px; color: var(--tekst-lys); line-height: 1.7; }

        /* OM JAKUB */
        .om-section {
          padding: 100px 40px;
          background: var(--raahvid); color: var(--beton);
        }
        .om-grid {
          max-width: 1100px; margin: 0 auto;
          display: grid; grid-template-columns: 1fr 1fr; gap: 80px; align-items: center;
        }
        .om-foto {
          width: 100%; aspect-ratio: 3/4; object-fit: cover;
          filter: grayscale(15%);
          position: relative;
        }
        .om-foto-wrap {
          position: relative;
        }
        .om-foto-wrap::after {
          content: ''; position: absolute;
          top: 20px; left: 20px; right: -20px; bottom: -20px;
          border: 2px solid var(--guld); z-index: -1;
        }
        .om-eyebrow {
          font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase;
          color: var(--guld-dark); margin-bottom: 16px; display: block;
        }
        .om-title {
          font-family: 'Syne', sans-serif; font-size: clamp(1.8rem, 3vw, 2.4rem);
          font-weight: 800; line-height: 1.15; letter-spacing: -0.02em;
          color: var(--beton); margin-bottom: 28px;
        }
        .om-tekst { font-size: 15px; color: #4A4A44; line-height: 1.8; margin-bottom: 18px; }
        .om-brands {
          display: flex; gap: 12px; margin-top: 32px; flex-wrap: wrap;
        }
        .om-brand-pill {
          border: 1.5px solid rgba(26,26,24,0.2); padding: 7px 16px;
          border-radius: 99px; font-size: 12px; font-weight: 500;
          color: var(--beton); letter-spacing: 0.04em;
        }
        .om-subtitle {
          font-family: 'Syne', sans-serif; font-size: 1.1rem; font-weight: 700;
          color: var(--beton); margin: 28px 0 12px;
        }
        .om-link {
          color: var(--guld-dark); text-decoration: underline; text-underline-offset: 3px;
          transition: color 0.2s;
        }
        .om-link:hover { color: var(--beton); }
        .noegleord {
          display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 28px;
        }
        .noegleord-item {
          display: flex; align-items: center; gap: 10px;
          background: rgba(26,26,24,0.06); border: 1.5px solid rgba(26,26,24,0.1);
          padding: 12px 16px; border-radius: var(--radius);
        }
        .noegleord-icon { font-size: 18px; flex-shrink: 0; }
        .noegleord-label { font-size: 13px; font-weight: 500; color: var(--beton); line-height: 1.3; }

        /* ANMELDELSER */
        .reviews-section { padding: 100px 40px; background: var(--beton); }
        .reviews-grid {
          max-width: 1100px; margin: 0 auto;
          display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 24px; margin-top: 60px;
        }
        .review-kort {
          background: var(--beton-mid); padding: 36px;
          border-left: 3px solid var(--guld);
          transition: transform 0.2s;
        }
        .review-kort:hover { transform: translateY(-3px); }
        .review-stars { color: var(--guld); font-size: 18px; margin-bottom: 16px; letter-spacing: 2px; }
        .review-tekst { font-size: 14px; color: var(--tekst-lys); line-height: 1.75; margin-bottom: 20px; font-style: italic; }
        .review-navn { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 14px; color: var(--raahvid); }
        .google-link {
          display: inline-flex; align-items: center; gap: 8px;
          margin-top: 48px; color: var(--tekst-lys); text-decoration: none;
          font-size: 13px; border-bottom: 1px solid rgba(176,168,152,0.3);
          padding-bottom: 2px; transition: color 0.2s;
        }
        .google-link:hover { color: var(--raahvid); }

        /* INSTAGRAM */
        .insta-section { padding: 100px 40px; background: var(--beton-mid); }
        .insta-grid {
          display: grid; grid-template-columns: repeat(3, 1fr);
          gap: 3px; max-width: 900px; margin: 48px auto 0;
        }
        .insta-item {
          aspect-ratio: 1; overflow: hidden; position: relative;
          display: block; background: var(--beton);
        }
        .insta-item img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform 0.4s ease, filter 0.4s ease;
          filter: brightness(0.9);
        }
        .insta-item:hover img { transform: scale(1.05); filter: brightness(1); }
        .insta-item-overlay {
          position: absolute; inset: 0;
          background: rgba(26,26,24,0.5);
          display: flex; align-items: center; justify-content: center;
          opacity: 0; transition: opacity 0.3s;
        }
        .insta-item:hover .insta-item-overlay { opacity: 1; }
        .insta-item-overlay span { font-size: 28px; }
        .insta-play {
          position: absolute; top: 10px; left: 12px;
          color: white; pointer-events: none;
          filter: drop-shadow(0 1px 3px rgba(0,0,0,0.5));
        }
        .insta-handle {
          display: block; text-align: center; margin-top: 36px;
          color: var(--tekst-lys); text-decoration: none; font-size: 14px;
          transition: color 0.2s;
        }
        .insta-handle:hover { color: var(--raahvid); }

        /* CTA BANNER */
        .cta-banner {
          background: var(--guld); padding: 80px 40px; text-align: center;
        }
        .cta-banner h2 {
          font-family: 'Syne', sans-serif; font-size: clamp(1.8rem, 4vw, 3rem);
          font-weight: 800; color: var(--beton); margin-bottom: 16px;
          letter-spacing: -0.02em;
        }
        .cta-banner p { color: rgba(26,26,24,0.7); font-size: 16px; margin-bottom: 36px; }
        .btn-dark {
          background: var(--beton); color: var(--raahvid);
          padding: 18px 40px; border-radius: var(--radius);
          font-family: 'Syne', sans-serif; font-weight: 700; font-size: 16px;
          text-decoration: none; display: inline-block;
          transition: background 0.2s, transform 0.15s;
        }
        .btn-dark:hover { background: #333330; transform: translateY(-2px); }

        /* KONTAKT */
        .kontakt-section { padding: 100px 40px; background: var(--beton); }
        .kontakt-inner { max-width: 680px; margin: 0 auto; }
        .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-group { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }
        .form-label { font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--tekst-lys); }
        .form-input, .form-textarea {
          background: var(--beton-mid); border: 1.5px solid rgba(176,168,152,0.15);
          color: var(--raahvid); padding: 14px 18px;
          border-radius: var(--radius); font-family: 'Inter', sans-serif; font-size: 15px;
          transition: border-color 0.2s;
          width: 100%;
        }
        .form-input:focus, .form-textarea:focus {
          outline: none; border-color: var(--guld);
        }
        .form-textarea { resize: vertical; min-height: 120px; }
        .form-error { color: #E07070; font-size: 13px; margin-top: 4px; font-weight: 500; }
        
        .chip-group { display: flex; flex-wrap: wrap; gap: 10px; }
        .chip {
          background: transparent; border: 1.5px solid rgba(176,168,152,0.2);
          color: var(--tekst-lys); padding: 8px 18px;
          border-radius: 99px; font-size: 13px; cursor: pointer;
          transition: border-color 0.2s, color 0.2s, background 0.2s;
          font-family: 'Inter', sans-serif;
        }
        .chip.selected { border-color: var(--guld); color: var(--guld); background: rgba(232,184,75,0.1); }
        .chip:hover:not(.selected) { border-color: rgba(176,168,152,0.5); color: var(--raahvid); }
        .form-submit {
          background: var(--guld); color: var(--beton);
          border: none; padding: 18px 48px; width: 100%;
          border-radius: var(--radius); font-family: 'Syne', sans-serif;
          font-weight: 700; font-size: 16px; cursor: pointer;
          transition: background 0.2s, transform 0.15s; margin-top: 8px;
        }
        .form-submit:hover:not(:disabled) { background: var(--guld-dark); transform: translateY(-1px); }
        .form-submit:disabled { opacity: 0.6; cursor: not-allowed; }
        .form-success {
          text-align: center; padding: 60px 0;
          animation: successPop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes successPop {
          0% { opacity: 0; transform: scale(0.85) translateY(20px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .form-success-icon {
          font-size: 56px; display: flex; align-items: center; justify-content: center;
          width: 88px; height: 88px; margin: 0 auto 24px;
          background: rgba(232,184,75,0.15); border: 2px solid var(--guld);
          border-radius: 50%;
          animation: checkPop 0.4s 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
        }
        @keyframes checkPop {
          0% { transform: scale(0); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        .form-success h3 {
          font-family: 'Syne', sans-serif; font-size: 1.6rem; font-weight: 700;
          margin-bottom: 12px; color: var(--raahvid);
        }
        .form-success p { color: var(--tekst-lys); font-size: 15px; line-height: 1.7; }
        .form-success .form-success-sub {
          margin-top: 8px; font-size: 13px; color: rgba(176,168,152,0.6);
        }

        /* FOOTER */
        .footer {
          background: #111110; padding: 48px 40px;
          display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
          gap: 24px; border-top: 1px solid rgba(232,184,75,0.1);
        }
        .footer-logo { height: 36px; opacity: 0.8; }
        .footer-info { font-size: 13px; color: var(--tekst-lys); line-height: 1.8; }
        .footer-info a { color: var(--tekst-lys); text-decoration: none; transition: color 0.2s; }
        .footer-info a:hover { color: var(--raahvid); }
        .footer-copy { font-size: 12px; color: rgba(176,168,152,0.4); width: 100%; text-align: center; margin-top: 16px; }

        .footer-logo {
  height: 100px;
  opacity: 0.8;
  filter: brightness(0) invert(1); /* Gør også footer-logoet hvidt */
}

        /* RESPONSIVE */
        @media (max-width: 768px) {
          .nav { padding: 16px 20px; }
          .nav.scrolled { padding: 12px 20px; }
          .nav-links .nav-link { display: none; }
          .nav-mobile-cta { display: inline-block; }
          .nav-cta.desktop-only { display: none; }
          .hero { padding: 0 20px 60px; }
          .hero-h1 { font-size: 2.4rem; }
          .trust-bar { padding: 40px 20px; flex-direction: column; align-items: center; gap: 32px; }
          .trust-item::after { display: none; }
          .section { padding: 72px 20px; }
          .om-section { padding: 72px 20px; }
          .om-grid { grid-template-columns: 1fr; gap: 48px; }
          .om-foto-wrap::after { display: none; }
          .insta-section { padding: 72px 20px; }
          .reviews-section { padding: 72px 20px; }
          .kontakt-section { padding: 72px 20px; }
          .form-row { grid-template-columns: 1fr; }
          .cta-banner { padding: 60px 20px; }
          .footer { padding: 40px 20px; flex-direction: column; text-align: center; }
          .section-title { font-size: 1.8rem; }
        }

        @media (prefers-reduced-motion: reduce) {
          .am-reveal { opacity: 1; transform: none; transition: none; }
          * { transition-duration: 0.01ms !important; }
        }
      `}</style>

      {/* NAV */}
      <nav className={`nav${navScrolled ? " scrolled" : ""}`}>
        <img
          src="/AarhusMaler_logo.png"
          alt="Aarhus Maler"
          className="nav-logo"
        />
        <div className="nav-links">
          <a href="#ydelser" className="nav-link">Ydelser</a>
          <a href="#om" className="nav-link">Om Jakub</a>
          <a href="#kontakt" className="nav-link">Kontakt</a>
          <a href="#kontakt" className="nav-cta desktop-only">Få et tilbud</a>
          <a href="tel:+4528913721" className="nav-cta nav-mobile-cta">Ring nu</a>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-video-wrap">
          <video
            className="hero-video"
            autoPlay
            loop
            muted
            playsInline
            poster="/Hero.webp"
          >
          </video>
          <div className="hero-overlay" />
        </div>
        <div className="hero-content">
          <span className="hero-eyebrow">Aarhus Maler · Siden 2013</span>
          <h1 className="hero-h1">
            Maleren der<br />arbejder for dig
          </h1>
          <p className="hero-sub">
            Indendørs, udendørs og gulve — med fokus på kvalitet, god dialog og resultater du kan være stolt af i mange år.
          </p>
          <div className="hero-ctas">
            <a href="#kontakt" className="btn-primary">Få et gratis tilbud</a>
            <a href="tel:+4528913721" className="btn-outline">Ring: 28 91 37 21</a>
          </div>
        </div>
      </section>

      {/* BRUSH DIVIDER */}
      <div className="brush-divider">
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0 0 L1440 0 L1440 20 Q1200 60 960 40 Q720 20 480 45 Q240 60 0 35 Z" fill="#2C2C2A"/>
        </svg>
      </div>

      {/* TRUST BAR */}
      <div className="trust-bar">
        {[
          { num: "13+", label: "Års erfaring i Aarhus" },
          { num: "4.8★", label: "På Google Reviews" },
          { num: "100+", label: "Tilfredse kunder" },
        ].map((t, i) => (
          <div key={i} className={`trust-item am-reveal delay-${i + 1}`}>
            <span className="trust-num">{t.num}</span>
            <span className="trust-label">{t.label}</span>
          </div>
        ))}
      </div>

      {/* YDELSER */}
      <section id="ydelser" className="section" style={{ background: "var(--beton)" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <span className="section-eyebrow am-reveal">Hvad vi tilbyder</span>
          <h2 className="section-title am-reveal delay-1">Håndværk du kan stole på</h2>
          <div className="ydelser-grid">
            {[
              {
                icon: "🏠",
                titel: "Indendørs malerarbejde",
                tekst: "Generelt malerarbejde, lakering, trapper, gelændere og radiatorer. Kvalitetsmaling og god teknik sikrer resultater, du kan leve med i mange år.",
              },
              {
                icon: "🏗️",
                titel: "Udendørs malerarbejde",
                tekst: "Facader, vinduer, træværk og træbeskyttelse. Vi vælger altid den rette maling mod fugt, sol og vejr — og sørger for perfekt dækning.",
              },
              {
                icon: "🪟",
                titel: "Vægge & lofter",
                tekst: "Renovering, fuldspartling, sprøjtespartling og opsætning af filt, væv og rutex. Smukke vægge starter med korrekt forberedelse.",
              },
              {
                icon: "🪵",
                titel: "Gulve",
                tekst: "Afslibning og lakering af trægulve samt epoxymaling og imprægnering af betongulve — til private og erhvervskunder.",
              },
            ].map((y, i) => (
              <div key={i} className={`ydelse-kort am-reveal delay-${i + 1}`}>
                <span className="ydelse-icon">{y.icon}</span>
                <h3 className="ydelse-titel">{y.titel}</h3>
                <p className="ydelse-tekst">{y.tekst}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OM JAKUB */}
      <section id="om" className="om-section">
        <div className="om-grid">
          <div className="om-foto-wrap am-reveal">
            <img
              src="/Jakub.webp"
              alt="Jakub Bazela – Aarhus Maler"
              className="om-foto"
            />
          </div>
          <div>
            <span className="om-eyebrow am-reveal">Historien bag Aarhus Maler</span>
            <h2 className="om-title am-reveal delay-1">Mit navn er Jakub Bazela</h2>
            <p className="om-tekst am-reveal delay-2">
              Jeg er født og opvokset i Polen. Siden jeg grundlagde Aarhus Maler i 2013, har jeg opbygget solid erfaring gennem en række store byggeprojekter, hvor jeg har haft ansvar for kvalitet og koordinering. Samtidig har jeg stor glæde af at løse mindre maleropgaver for både private og erhvervskunder. Jeg lægger vægt på fleksibilitet, god dialog og skræddersyede løsninger – uanset opgavens størrelse. Sammen med mit team stræber jeg altid efter at levere et resultat, der lever op til kundens forventninger – og gerne lidt mere.
            </p>
            <h3 className="om-subtitle am-reveal delay-3">Aarhus Maler er mit hjertebarn</h3>
            <p className="om-tekst am-reveal delay-3">
              Jeg kan lide Danmarks kultur og hårdtarbejdende mennesker. Jeg vil derfor altid styre imod at levere arbejde, der kan måle sig med den høje kvalitet, som er kendetegnende ved Danmark. For at sikre et professionelt og holdbart resultat anvender jeg udelukkende danske kvalitetsprodukter, herunder maling fra{" "}
              <a href="https://www.flugger.dk" target="_blank" rel="noopener noreferrer" className="om-link">Flügger</a>{" "}og{" "}
              <a href="https://www.dyrup.dk" target="_blank" rel="noopener noreferrer" className="om-link">Dyrup</a>{" "}
              – begge kendt for deres pålivelighed, holdbarhed og finish i topklasse.
            </p>
            <div className="noegleord am-reveal delay-4">
              {[
                { icon: "📌", label: "Projektstyring" },
                { icon: "⭐", label: "Kvalitet" },
                { icon: "🏷️", label: "Konkurrencedygtige priser" },
                { icon: "🪣", label: "Kvalitetsmaling fra Dyrup og Flügger" },
              ].map((k, i) => (
                <div key={i} className="noegleord-item">
                  <span className="noegleord-icon">{k.icon}</span>
                  <span className="noegleord-label">{k.label}</span>
                </div>
              ))}
            </div>
            <div className="am-reveal delay-4" style={{ marginTop: 32 }}>
              <a href="#kontakt" className="btn-primary" style={{ background: "var(--guld-dark)", color: "var(--beton)" }}>Kontakt os</a>
            </div>
          </div>
        </div>
      </section>

      {/* ANMELDELSER */}
      <section className="reviews-section">
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <span className="section-eyebrow am-reveal">Hvad kunderne siger</span>
          <h2 className="section-title am-reveal delay-1">4.8 stjerner på Google</h2>
          <div className="reviews-grid">
            {[
              {
                navn: "Mathilde R.",
                tekst: "Jakub og hans team lavede et fantastisk stykke arbejde. Professionel kommunikation og perfekt resultat fra start til slut.",
              },
              {
                navn: "Anders K.",
                tekst: "Brugte Aarhus Maler til at male hele huset indvendigt. Kom til tiden, overholdt prisen og ryddede op efter sig. Kan klart anbefales.",
              },
              {
                navn: "Boligforening Risskov",
                tekst: "Vi brugte Aarhus Maler til 25 skure og hegn. Grundigt arbejde og meget fleksible. En professionel oplevelse fra første til sidste dag.",
              },
            ].map((r, i) => (
              <div key={i} className={`review-kort am-reveal delay-${i + 1}`}>
                <div className="review-stars">★★★★★</div>
                <p className="review-tekst">{r.tekst}</p>
                <span className="review-navn">{r.navn}</span>
              </div>
            ))}
          </div>
          <div className="am-reveal delay-2">
            <a
              href="https://www.google.com/search?sca_esv=6a07eaa0fa2bcf7e&rlz=1C1CHBF_daDK1186DK1186&sxsrf=APpeQnufLq8-sEYz_NLT2OOW9q1ykN14XA:1782649557583&q=Aarhus+Maler+Risskov&si=APenkKnzv9m99ToiohAuzpadUwbOz34nZJ3j2Ukmo5XOUYWApuUKluGSKOJjHU6jwhQVcJXbdcGSLHHLdYmo4dq1dKs9WFxi1W9DfaeZWUV_kY7X3z_wMP0%3D&uds=AJ5uw19ot_8pmnrWc3HjfIZM6VfDbYPuJh1pzdlvw79o_jXFJX6KKfRAUdhTVgMNKHY2xlwpuk2NDbwd4GP69x7VJ-PZm-jeSEfQQlDCsFHOi3154OUKwClzyqziE9scJrRKHlO4HSLD&sa=X&ved=2ahUKEwjs2Y2N96mVAxX31gIHHRbmAO4Q3PALegQIOBAF&biw=1920&bih=945&dpr=1"
              target="_blank"
              rel="noopener noreferrer"
              className="google-link"
            >
              Se alle anmeldelser på Google →
            </a>
          </div>
        </div>
      </section>

      {/* INSTAGRAM */}
      <section className="insta-section">
        <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
          <span className="section-eyebrow am-reveal">Se vores arbejde</span>
          <h2 className="section-title am-reveal delay-1">Følg os på Instagram</h2>
          <div className="insta-grid">
            {[
              { url: "https://www.instagram.com/reel/DHp03cBokpI/", img: "/Insta/insta1.webp", caption: "Fuge med sand", isVideo: true },
              { url: "https://www.instagram.com/p/DHaXcPkoRM_/", img: "/Insta/insta2.webp", caption: "Godmorgen byggeplads", isVideo: false },
              { url: "https://www.instagram.com/p/DFo-QUkov2i/", img: "/Insta/insta4.webp", caption: "Den perfekte linje", isVideo: false },
              { url: "https://www.instagram.com/reel/C9MZdaKIGm0/", img: "/Insta/insta5.webp", caption: "Fire dages arbejde", isVideo: true },
              { url: "https://www.instagram.com/reel/C8zaVvEI6Hc/", img: "/Insta/insta6.webp", caption: "Ny trailer", isVideo: true },
              { url: "https://www.instagram.com/aarhus_maler/", img: "/Insta/insta7.webp", caption: "Se mere på Instagram", isVideo: false },
            ].map((p, i) => (
              <a key={i} href={p.url} target="_blank" rel="noopener noreferrer" className={`insta-item am-reveal delay-${(i % 3) + 1}`}>
                <img src={p.img} alt={p.caption} loading="lazy" />
                {p.isVideo && (
                  <div className="insta-play">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width="22" height="22" aria-label="Video" role="img">
                      <path fill="currentColor" d="M424.4 214.7L72.4 6.6C43.8-10.3 0 6.1 0 47.9V464c0 37.5 40.7 60.1 72.4 41.3l352-208c31.4-18.5 31.5-64.1 0-82.6z"/>
                    </svg>
                  </div>
                )}
                <div className="insta-item-overlay"><span>↗</span></div>
              </a>
            ))}
          </div>
          <a href="https://www.instagram.com/aarhus_maler/" target="_blank" rel="noopener noreferrer" className="insta-handle am-reveal">
            @aarhus_maler — følg med i hverdagen på Instagram
          </a>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="cta-banner">
        <h2 className="am-reveal">Klar til at komme i gang?</h2>
        <p className="am-reveal delay-1">Ring til os i dag og få en uforpligtende snak om din opgave.</p>
        <a href="tel:+4528913721" className="btn-dark am-reveal delay-2">Ring: 28 91 37 21</a>
      </section>

      {/* KONTAKT */}
      <section id="kontakt" className="kontakt-section">
        <div className="kontakt-inner">
          <span className="section-eyebrow am-reveal">Kontakt</span>
          <h2 className="section-title am-reveal delay-1">Få et gratis tilbud</h2>

          {formState === "sent" ? (
            <div className="form-success">
              <span className="form-success-icon">✓</span>
              <h3>Tak, {submittedName}!</h3>
              <p>Din besked er sendt til Jakub.<br />Du hører fra ham inden for 1–2 hverdage.</p>
              <p className="form-success-sub">Haster det? Ring direkte på <a href="tel:+4528913721" style={{ color: "var(--guld)" }}>28 91 37 21</a></p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="form-name">Dit navn</label>
                  <input
                    id="form-name"
                    className="form-input"
                    type="text"
                    placeholder="Fx Peter Hansen"
                    value={formData.name}
                    onChange={e => {
                      setFormData(p => ({ ...p, name: e.target.value }));
                      if (fieldErrors.name) setFieldErrors(p => ({ ...p, name: "" }));
                    }}
                  />
                  {fieldErrors.name && <p className="form-error">{fieldErrors.name}</p>}
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="form-phone">Telefonnummer</label>
                  <input
                    id="form-phone"
                    className="form-input"
                    type="tel"
                    placeholder="28 91 37 21"
                    value={formData.phone}
                    onChange={handlePhoneChange}
                  />
                  {fieldErrors.phone && <p className="form-error">{fieldErrors.phone}</p>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="form-email">E-mailadresse</label>
                <input
                  id="form-email"
                  className="form-input"
                  type="email"
                  placeholder="peter@eksempel.dk"
                  value={formData.email}
                  onChange={e => {
                    setFormData(p => ({ ...p, email: e.target.value }));
                    if (fieldErrors.email) setFieldErrors(p => ({ ...p, email: "" }));
                  }}
                />
                {fieldErrors.email && <p className="form-error">{fieldErrors.email}</p>}
              </div>

              <div className="form-group">
                <label className="form-label">Hvad drejer det sig om?</label>
                <div className="chip-group">
                  {opgavetyper.map(t => (
                    <button
                      key={t}
                      type="button"
                      className={`chip${formData.type === t ? " selected" : ""}`}
                      onClick={() => setFormData(p => ({ ...p, type: t }))}
                    >{t}</button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Hvornår ønsker du start?</label>
                <div className="chip-group">
                  {tidspunkter.map(t => (
                    <button
                      key={t}
                      type="button"
                      className={`chip${formData.timing === t ? " selected" : ""}`}
                      onClick={() => setFormData(p => ({ ...p, timing: t }))}
                    >{t}</button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="form-message">Beskriv opgaven kort</label>
                <textarea
                  id="form-message"
                  className="form-textarea"
                  placeholder="Hvad skal males, og hvor stort er det nogenlunde?"
                  value={formData.message}
                  onChange={e => {
                    setFormData(p => ({ ...p, message: e.target.value }));
                    if (fieldErrors.message) setFieldErrors(p => ({ ...p, message: "" }));
                  }}
                />
                {fieldErrors.message && <p className="form-error">{fieldErrors.message}</p>}
              </div>

              {formState === "error" && (
                <p style={{ color: "#E07070", fontSize: 14, marginBottom: 16, fontWeight: 500 }}>
                  Noget gik galt under afsendelsen. Prøv igen eller ring direkte på 28 91 37 21.
                </p>
              )}

              <button
                type="submit"
                className="form-submit"
                disabled={formState === "sending"}
              >
                {formState === "sending" ? "Sender..." : "Send besked"}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <img
          src="/AarhusMaler_logo.png"
          alt="Aarhus Maler"
          className="footer-logo"
        />
        <div className="footer-info">
          <a href="tel:+4528913721">+45 28 91 37 21</a>
          {" · "}
          <a href="mailto:jb@aarhusmaler.com">jb@aarhusmaler.com</a>
          <br />
          <a href="https://www.instagram.com/aarhus_maler/" target="_blank" rel="noopener noreferrer">@aarhus_maler</a>
        </div>
        <p className="footer-copy">© 2025 Aarhus Maler · Jakub Bazela</p>
      </footer>
    </>
  );
}