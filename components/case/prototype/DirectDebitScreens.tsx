"use client";

import { useEffect, useState } from "react";
import styles from "./DirectDebitScreens.module.css";

/**
 * The four screens of Iteration 3 of the Paga Direct Debit setup
 * (Figma "Checkout Demo", section 8101:7285), as one 442px-wide checkout
 * window. Each screen gets `go` to move the flow along.
 */

export const SCREENS = ["entry", "details", "transfer", "done"] as const;
export type Screen = (typeof SCREENS)[number];

const A = "/prototypes/direct-debit";

type Props = { go: (to: Screen) => void; onClose?: () => void };

function Icon({ src, size, className }: { src: string; size: number; className?: string }) {
  // Figma icons keep their own width/height; the wrapper only places them.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${A}/${src}`} alt="" width={size} height={size} className={className} draggable={false} />;
}

function Header({ onClose }: { onClose?: () => void }) {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <Icon src="brand-logo.svg" size={40} />
        <div className={styles.brandInfo}>
          <p className={styles.brandName}>Branch International</p>
          <p className={styles.secure}>
            <Icon src="lock.svg" size={12} />
            Secured Direct debit setup
          </p>
        </div>
      </div>
      <button type="button" className={styles.close} onClick={onClose} aria-label="Close prototype">
        <Icon src="x.svg" size={16} />
      </button>
    </header>
  );
}

function Footer() {
  return (
    <footer className={styles.footer}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${A}/paga.png`} alt="Powered by Paga" width={45} height={12.533} className={styles.paga} />
      <div className={styles.footerLinks}>
        <span>Help</span>
        <Icon src="dot.svg" size={2} />
        <span>Privacy</span>
      </div>
    </footer>
  );
}

function Button({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" className={styles.button} onClick={onClick}>
      {children}
    </button>
  );
}

function StepHead({ title, step, children }: { title: string; step: string; children: React.ReactNode }) {
  return (
    <div className={styles.stepHead}>
      <div className={styles.stepRow}>
        <h3 className={styles.stepTitle}>{title}</h3>
        <span className={styles.step}>{step}</span>
      </div>
      <p className={styles.stepText}>{children}</p>
    </div>
  );
}

/** The slanted grey stripes beside "Up to" and "Until". */
function Stripes() {
  return <span className={styles.stripes} aria-hidden="true" />;
}

/* ---------- 1. Entry point ---------- */

export function EntryScreen({ go, onClose }: Props) {
  return (
    <div className={styles.screen}>
      <Header onClose={onClose} />
      <div className={`${styles.body} ${styles.entryBody}`}>
        <div className={styles.entryTop}>
          <div className={styles.hero}>
            <div className={styles.tiles} aria-hidden="true">
              {Array.from({ length: 40 }, (_, i) => (
                <span key={i} />
              ))}
            </div>
            <p className={styles.heroTitle}>Pay Branch automatically</p>
            <p className={styles.heroText}>Link your bank once. Branch handles payments automatically.</p>
            <div className={styles.bankIcon}>
              <Icon src="hand-arrow-down.svg" size={50} />
            </div>
          </div>
          <div className={styles.limits}>
            <div className={styles.limit}>
              <Stripes />
              <div>
                <p className={styles.limitLabel}>Up to</p>
                <p className={styles.limitValue}>
                  25,000 <span className={styles.limitLabel}>/per payment</span>
                </p>
              </div>
            </div>
            <div className={styles.limit}>
              <Stripes />
              <div>
                <p className={styles.limitLabel}>Until</p>
                <p className={styles.limitValue}>Oct 2027</p>
              </div>
            </div>
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${A}/dashed-line.svg`} alt="" width={394} height={1} className={styles.dashed} />

        <div className={styles.how}>
          <span className={styles.howChip}>
            <span className={styles.howIcon}>
              <Icon src="steps.svg" size={14} />
            </span>
            How it works
          </span>
          <ul className={styles.howList}>
            <li>
              <span className={styles.howItemIcon}>
                <Icon src="user-circle.svg" size={16} />
              </span>
              Verify it’s you
            </li>
            <li>
              <span className={styles.howItemIcon}>
                <Icon src="bank.svg" size={16} />
              </span>
              Add your bank
            </li>
            <li>
              <span className={styles.howItemIcon}>
                <Icon src="money-wavy.svg" size={16} />
              </span>
              Transfer to authorize
            </li>
          </ul>
        </div>

        <div className={styles.actions}>
          <Button onClick={() => go("details")}>Get started</Button>
          <span className={styles.link}>How does Direct Debit work?</span>
        </div>
      </div>
      <Footer />
    </div>
  );
}

/* ---------- 2. Your details ---------- */

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>
        {label}
        <span className={styles.required}>*</span>
      </span>
      {children}
    </label>
  );
}

export function DetailsScreen({ go, onClose }: Props) {
  return (
    <div className={styles.screen}>
      <Header onClose={onClose} />
      <div className={`${styles.body} ${styles.detailsBody}`}>
        <StepHead title="Confirm it’s you" step="Step 1/2">
          We’ll verify your account number and send an OTP to your phone number.
        </StepHead>
        <div className={styles.rule} />
        <div className={styles.fields}>
          <Field label="Email Address">
            <input className={styles.input} type="email" placeholder="e.g:mariokareem@gmail.com" />
          </Field>
          <Field label="Phone number">
            <span className={styles.phone}>
              <span className={styles.country}>
                <span className={styles.flag}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${A}/flag-ng.svg`} alt="" width={24} height={18} />
                </span>
                +234
                <Icon src="caret-down-sm.svg" size={12} />
              </span>
              <input className={`${styles.input} ${styles.phoneInput}`} type="tel" placeholder="0809 201 1234" />
            </span>
          </Field>
          <Field label="Bank">
            <span className={`${styles.input} ${styles.select}`}>
              <span>Select your bank</span>
              <Icon src="caret-down.svg" size={16} />
            </span>
          </Field>
          <Field label="Account number">
            <input
              className={`${styles.input} ${styles.account}`}
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit account number"
            />
          </Field>
          <Field label="Address">
            <input className={styles.input} placeholder="Street name" />
          </Field>
        </div>
      </div>
      <div className={styles.floating}>
        <Button onClick={() => go("transfer")}>Proceed</Button>
      </div>
      <Footer />
    </div>
  );
}

/* ---------- 3. One time transfer ---------- */

export function TransferScreen({ go, onClose }: Props) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = () => {
    navigator.clipboard?.writeText("1234567890").catch(() => {});
    setCopied(true);
  };

  return (
    <div className={styles.screen}>
      <Header onClose={onClose} />
      <div className={`${styles.body} ${styles.transferBody}`}>
        <div className={styles.transferTop}>
          <div className={styles.pad}>
            <StepHead title="Transfer to authorize" step="Step 2/2">
              Send the exact amount below from your account. It’s the last step.
            </StepHead>
            <div className={styles.rule} />
          </div>
          <div className={`${styles.pad} ${styles.transferDetails}`}>
            <dl className={styles.meta}>
              <div>
                <dt>
                  <Icon src="currency.svg" size={14} />
                  Amount to transfer
                </dt>
                <dd>₦50</dd>
              </div>
              <div>
                <dt>
                  <Icon src="user-focus.svg" size={14} />
                  Account number
                </dt>
                <dd className={styles.copyRow}>
                  1234567890
                  <button type="button" className={styles.copy} onClick={copy}>
                    <Icon src="copy.svg" size={14} />
                    <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
                  </button>
                </dd>
              </div>
              <div>
                <dt>
                  <Icon src="user.svg" size={14} />
                  Account name
                </dt>
                <dd>NIBSS/PagaDD</dd>
              </div>
              <div>
                <dt>
                  <Icon src="bank-sm.svg" size={14} />
                  Bank name
                </dt>
                <dd>Paga</dd>
              </div>
            </dl>
            <div className={styles.notice}>
              <span className={styles.gtb}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`${A}/gtbank.jpg`} alt="" width={16.211} height={16.211} />
              </span>
              <p>
                Send from <strong>GT Bank 0234565067 only.</strong> Transfers from other accounts won’t switch it on.
              </p>
            </div>
            <span className={styles.why}>
              <Icon src="warning-circle.svg" size={16} />
              <span className={styles.link}>Why do I need to make this transfer?</span>
            </span>
          </div>
        </div>
        <div className={styles.pad}>
          <Button onClick={() => go("done")}>I have made transfer</Button>
        </div>
      </div>
      <Footer />
    </div>
  );
}

/* ---------- 4. Mandate created ---------- */

export function DoneScreen({ go, onClose, active = true }: Props & { active?: boolean }) {
  const [left, setLeft] = useState(4);
  useEffect(() => {
    if (!active) return;
    if (left === 0) {
      go("entry");
      return;
    }
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [active, left, go]);

  return (
    <div className={styles.screen}>
      <Header onClose={onClose} />
      <div className={`${styles.body} ${styles.doneBody}`}>
        <div className={styles.success}>
          {/* The design's Lottie checkmark, as the GIF exported with it. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${A}/checkmark.gif`} alt="" width={105} height={103.6} className={styles.check} />
          <h3 className={styles.doneTitle}>You are all set</h3>
          <p className={styles.doneText}>
            We got your <strong>₦50.00</strong> and sent your Direct Debit to GT Bank for approval. We&apos;ll email{" "}
            <strong>ye••••@gmail.com</strong> once it&apos;s active.
          </p>
        </div>
        <dl className={`${styles.meta} ${styles.summary}`}>
          <div>
            <dt>Receiver</dt>
            <dd>Branch international</dd>
          </div>
          <div>
            <dt>Limit</dt>
            <dd>
              ₦25,000 /<span className={styles.per}>per payment</span>
            </dd>
          </div>
          <div>
            <dt>Date limit</dt>
            <dd>15 Oct,2027</dd>
          </div>
          <div>
            <dt>Sender</dt>
            <dd>GT Bank 0234565067</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd className={styles.status}>
              <Icon src="status-dot.svg" size={5} />
              Awaiting bank approval
            </dd>
          </div>
          <div>
            <dt>Reference</dt>
            <dd>BR-88213</dd>
          </div>
        </dl>
        <div className={styles.actions}>
          <Button onClick={() => go("entry")}>Return to Branch now</Button>
          <span className={styles.redirect}>
            <Icon src="circle-notch.svg" size={16} className={styles.spin} />
            Redirecting to Branch in {left}s...
          </span>
        </div>
      </div>
      <Footer />
    </div>
  );
}
