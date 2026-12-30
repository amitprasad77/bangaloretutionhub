"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Verse = {
  shloka: string;
  meaning: string;
  reference: string;
};

const VERSES: Verse[] = [
  {
    shloka:
      "दुःखेष्वनुद्विग्नमनाः\nसुखेषु विगतस्पृहः ।\nवीतरागभयक्रोधः\nस्थितधीर्मुनिरुच्यते ॥",
    meaning:
      "A steady sage is undisturbed by sorrow, free of craving for pleasure, and released from attachment, fear, and anger.",
    reference: "Chapter 2 · Verse 56",
  },
  {
    shloka:
      "कर्मण्येवाधिकारस्ते\nमा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा\nते सङ्गोऽस्त्वकर्मणि ॥",
    meaning:
      "Your right is to action, never to its fruits. Let the results neither be your motive nor draw you into inaction.",
    reference: "Chapter 2 · Verse 47",
  },
  {
    shloka:
      "यतो यतो निश्चरति\nमनश्चञ्चलमस्थिरम् ।\nततस्ततो नियम्यैतद्-\nआत्मन्येव वशं नयेत् ॥",
    meaning:
      "Whenever the restless mind wanders, patiently bring it back, again and again, to rest in the Self.",
    reference: "Chapter 6 · Verse 26",
  },
  {
    shloka:
      "योगस्थः कुरु कर्माणि\nसङ्गं त्यक्त्वा धनञ्जय ।\nसिद्ध्यसिद्ध्योः समो भूत्वा\nसमत्वं योग उच्यते ॥",
    meaning:
      "Steadfast in yoga, perform your duties with the mind unattached to success or failure. Such evenness of mind is called yoga.",
    reference: "Chapter 2 · Verse 48",
  },
  {
    shloka:
      "मात्रास्पर्शास्तु कौन्तेय\nशीतोष्णसुखदुःखदाः ।\nआगमापायिनोऽनित्यास्-\nतांस्तितिक्षस्व भारत ॥",
    meaning:
      "The senses meeting their objects bring passing cold and heat, pleasure and pain. They come and go and do not last—endure them patiently, O Arjuna.",
    reference: "Chapter 2 · Verse 14",
  },
  {
    shloka:
      "श्रेयान्स्वधर्मो विगुणः\nपरधर्मात्स्वनुष्ठितात् ।\nस्वधर्मे निधनं श्रेयः\nपरधर्मो भयावहः ॥",
    meaning:
      "Better one's own duty, though imperfectly done, than another's duty performed well. Better to die in one's own dharma than to walk another's path, which is fraught with fear.",
    reference: "Chapter 3 · Verse 35",
  },
  {
    shloka:
      "यदा यदा हि धर्मस्य\nग्लानिर्भवति भारत ।\nअभ्युत्थानमधर्मस्य\nतदात्मानं सृजाम्यहम् ॥",
    meaning:
      "Whenever righteousness declines and unrighteousness rises, O Bharata, at that time I manifest Myself on earth.",
    reference: "Chapter 4 · Verse 7",
  },
  {
    shloka:
      "उद्धरेदात्मनात्मानं\nनात्मानमवसादयेत् ।\nआत्मैव ह्यात्मनो बन्धु-\nरात्मैव रिपुरात्मनः ॥",
    meaning:
      "Lift yourself by your own mind; do not let yourself fall. The mind alone is the friend of the self, and the mind alone is its enemy.",
    reference: "Chapter 6 · Verse 5",
  },
  {
    shloka:
      "अनन्याश्चिन्तयन्तो मां\nये जनाः पर्युपासते ।\nतेषां नित्याभियुक्तानां\nयोगक्षेमं वहाम्यहम् ॥",
    meaning:
      "To those who think of Me alone and worship Me with undivided devotion, ever united with Me, I bring what they lack and preserve what they already have.",
    reference: "Chapter 9 · Verse 22",
  },
  {
    shloka:
      "सर्वधर्मान्परित्यज्य\nमामेकं शरणं व्रज ।\nअहं त्वां सर्वपापेभ्यो\nमोक्षयिष्यामि मा शुचः ॥",
    meaning:
      "Abandon all other dharmas and take refuge in Me alone. I shall free you from all sins; do not grieve.",
    reference: "Chapter 18 · Verse 66",
  },
];

function GitaIcon() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path d="M22 29 18 8" stroke="#dcca83" strokeWidth=".8" />
      <path
        d="M18 4c-8 6-7 11 1 17C27 14 26 9 18 4Z"
        fill="#77907b"
        stroke="#bda967"
        strokeWidth=".65"
      />
      <ellipse cx="18.5" cy="12" rx="3.5" ry="5" fill="#668de4" transform="rotate(-12 18 12)" />
      <ellipse cx="18.5" cy="12" rx="1.7" ry="2.7" fill="#162048" />
      <g transform="rotate(-24 20 25)">
        <rect x="5" y="23" width="30" height="3.5" rx="1" fill="#ead184" />
        <path d="M8 23v3.5m23-3.5v3.5" stroke="#bb7592" strokeWidth="2" />
        <circle cx="14" cy="24.5" r=".65" fill="#392427" />
        <circle cx="18" cy="24.5" r=".65" fill="#392427" />
        <circle cx="22" cy="24.5" r=".65" fill="#392427" />
        <circle cx="26" cy="24.5" r=".65" fill="#392427" />
      </g>
      <path d="M31 22v8l-2 4m2-4 2 4" stroke="#c09abe" strokeWidth=".7" />
    </svg>
  );
}

export function GitaTrigger({
  variant,
  onClick,
}: {
  variant: "icon" | "card";
  onClick: () => void;
}) {
  if (variant === "card") {
    return (
      <button
        type="button"
        className="gita-menu-card"
        aria-label="Open Bhagavad Gita"
        title="A moment with the Gita"
        aria-haspopup="dialog"
        onClick={onClick}
      >
        <span className="gita-menu-icon">
          <GitaIcon />
        </span>
        <span className="gita-menu-copy">
          <strong>A verse for you</strong>
          <span>A shloka from the Bhagavad Gita</span>
        </span>
        <svg className="gita-menu-arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path
            d="m8 6 4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    );
  }

  return (
    <button
      type="button"
      className="gita-trigger"
      aria-label="Open Bhagavad Gita"
      title="A moment with the Gita"
      aria-haspopup="dialog"
      onClick={onClick}
    >
      <span className="gita-trigger-icon">
        <GitaIcon />
      </span>
    </button>
  );
}

export default function GitaMoment({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      setVisible(false);
      const timer = window.setTimeout(() => setMounted(false), 260);
      return () => window.clearTimeout(timer);
    }
    setIndex(Math.floor(Math.random() * VERSES.length));
    setMounted(true);
    const timer = window.setTimeout(() => setVisible(true), 16);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!mounted) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [mounted, onClose]);

  if (!mounted || typeof document === "undefined") return null;

  const verse = VERSES[index % VERSES.length];

  return createPortal(
    <div
      className="gita-overlay"
      data-open={visible ? "true" : "false"}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="gita-card"
        data-own-colors="true"
        role="dialog"
        aria-modal="true"
        aria-label="A verse from the Bhagavad Gita"
      >
        <button
          ref={closeRef}
          className="gita-close"
          type="button"
          aria-label="Close"
          onClick={onClose}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="m5 5 10 10m0-10L5 15"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <p className="gita-kicker">Bhagavad Gita · श्रीमद्भगवद्गीता</p>
        <p className="gita-sanskrit">{verse.shloka}</p>
        <p className="gita-meaning">{verse.meaning}</p>
        <p className="gita-kicker gita-reference">{verse.reference}</p>
        <button
          className="gita-next"
          type="button"
          onClick={() => setIndex((current) => (current + 1) % VERSES.length)}
        >
          Another verse <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>,
    document.body
  );
}
