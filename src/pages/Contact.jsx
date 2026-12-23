import { useState } from "react";
import { CheckIcon } from "../components/Icons";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "Private Viewing Appointment",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  function onSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitted(true);
  }

  return (
    <div className="container">
      <div className="page-header" style={{ marginBottom: 28 }}>
        <div>
          <span className="lux-eyebrow">Client Concierge</span>
          <h1>Contact AURELIA</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>
            Speak with a GIA gemologist, schedule a private bridal viewing, or inquire about
            partnering as a verified jewellery atelier.
          </p>
        </div>
      </div>

      <div className="lux-split" style={{ alignItems: "start" }}>
        <div className="lux-panel">
          <h3 style={{ marginTop: 0 }}>Send a Concierge Inquiry</h3>
          {submitted ? (
            <div className="lux-integrity-box">
              <h4>
                <CheckIcon size={16} /> Concierge Request Recorded
              </h4>
              <p className="muted" style={{ margin: "6px 0 14px" }}>
                Thank you, <strong>{form.name}</strong>. Our salon specialist will respond to{" "}
                <strong>{form.email}</strong> within one business day.
              </p>
              <button
                type="button"
                className="lux-btn btn-sm"
                onClick={() => {
                  setSubmitted(false);
                  setForm({ name: "", email: "", subject: "Private Viewing Appointment", message: "" });
                }}
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="form" style={{ border: 0, padding: 0 }}>
              <label>
                Full Name
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Camille Laurent"
                />
              </label>
              <label>
                Email Address
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="camille@example.com"
                />
              </label>
              <label>
                Subject
                <select
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                >
                  <option>Private Viewing Appointment</option>
                  <option>Bespoke Bridal &amp; Solitaire Inquiry</option>
                  <option>Seller AI Photoshoot Partnership</option>
                  <option>Order &amp; Insured Delivery Support</option>
                </select>
              </label>
              <label>
                Message
                <textarea
                  rows={5}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us about the piece, ring size, or appointment date you have in mind…"
                />
              </label>
              <button type="submit" className="lux-btn lux-btn-primary">
                Send Message
              </button>
            </form>
          )}
        </div>

        <div style={{ display: "grid", gap: 18 }}>
          <div className="lux-panel">
            <span className="lux-eyebrow">Flagship Salons</span>
            <h3 style={{ margin: "0 0 10px" }}>Place Vendôme · Paris</h3>
            <p className="muted" style={{ margin: "0 0 8px" }}>
              18 Place Vendôme, 75001 Paris, France
            </p>
            <p className="small muted" style={{ margin: 0 }}>
              Mon – Sat: 10:30 – 19:00 CET · concierge@aurelia-atelier.example
            </p>
          </div>
          <div className="lux-panel">
            <span className="lux-eyebrow">Gemmological Guild</span>
            <h3 style={{ margin: "0 0 10px" }}>Via Monte Napoleone · Milan</h3>
            <p className="muted" style={{ margin: "0 0 8px" }}>
              Via Monte Napoleone 14, 20121 Milano MI, Italy
            </p>
            <p className="small muted" style={{ margin: 0 }}>
              Private appointments &amp; bespoke goldsmith consultations
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
