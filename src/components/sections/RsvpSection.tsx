"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, Heart, Loader2, Send } from "lucide-react";
import { invitation } from "@/config/invitation";
import "./rsvp.css";

const GUEST_COUNTS = ["1", "2", "3", "4", "5", "6"] as const;

export default function RsvpSection() {
  const { rsvp } = invitation;
  const [attendance, setAttendance] = useState<string>(rsvp.attendingOption);
  const [submitting, setSubmitting] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isAttending = attendance === rsvp.attendingOption;

  const inputClassName =
    "mt-1.5 w-full rounded-lg border border-border bg-background/70 px-3.5 py-2.5 text-base text-foreground placeholder:text-muted-foreground/60 transition-colors duration-200 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary/50";
  const labelClassName =
    "block text-xs font-semibold uppercase tracking-[0.2em] text-primary/90";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);

    try {
      const form = event.currentTarget;
      const formData = new FormData(form);

      const response = await fetch(rsvp.endpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body: formData,
      });

      if (response.ok) {
        form.reset();
        setSucceeded(true);
      } else {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
          message?: string;
        } | null;
        setErrorMessage(
          data?.error ||
            data?.message ||
            "Could not send your RSVP right now. Please try again.",
        );
      }
    } catch {
      setErrorMessage(
        "Unable to reach the server. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="rsvp" className="rsvp-section" aria-labelledby="rsvp-heading">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <header className="mb-8 text-center">
          <div
            aria-hidden="true"
            className="mx-auto mb-5 h-px w-28 bg-gradient-to-r from-transparent via-primary/50 to-transparent"
          />
          <p className="text-xs font-medium uppercase tracking-[0.34em] text-primary/80">
            {rsvp.eyebrow}
          </p>
          <h2 id="rsvp-heading" className="rsvp-title">
            {rsvp.title}
          </h2>
          <div
            aria-hidden="true"
            className="mt-2 flex items-center justify-center gap-2.5"
          >
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-primary/70" />
            <span className="h-1.5 w-1.5 rotate-45 bg-primary" />
            <span className="h-px w-12 bg-gradient-to-l from-transparent to-primary/70" />
          </div>
          <p className="mx-auto mt-4 max-w-md text-base italic leading-relaxed text-muted-foreground sm:text-lg">
            {rsvp.subtitle}
          </p>
        </header>

        {/* Form Card */}
        <div className="rounded-2xl border border-border bg-card/90 p-5 shadow-2xl sm:p-8 md:p-10">
          {succeeded ? (
            <div className="py-6 text-center" role="status" aria-live="polite">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-primary/40 bg-secondary/60 text-primary">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-3xl italic text-foreground">
                {rsvp.successTitle}
              </h3>
              <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
                {isAttending
                  ? rsvp.attendingSuccessMessage
                  : rsvp.decliningSuccessMessage}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSucceeded(false);
                  setErrorMessage(null);
                  setAttendance(rsvp.attendingOption);
                }}
                className="mt-6 inline-flex items-center justify-center rounded-lg border border-border bg-secondary/70 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-foreground transition-colors duration-200 hover:bg-primary hover:text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {rsvp.anotherResponseLabel}
              </button>
            </div>
          ) : (
            <form
              action={rsvp.endpoint}
              method="POST"
              onSubmit={onSubmit}
              className="space-y-5"
            >
              {/* Name & Email */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="rsvp-full-name" className={labelClassName}>
                    Full Name
                  </label>
                  <input
                    id="rsvp-full-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your full name"
                    className={inputClassName}
                  />
                </div>

                <div>
                  <label htmlFor="rsvp-email" className={labelClassName}>
                    Email Address{" "}
                    <span className="font-normal text-muted-foreground">(Optional)</span>
                  </label>
                  <input
                    id="rsvp-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    className={inputClassName}
                  />
                </div>
              </div>

              {/* Phone & Guest Count */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="rsvp-phone" className={labelClassName}>
                    Phone
                  </label>
                  <input
                    id="rsvp-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    className={inputClassName}
                  />
                </div>

                {isAttending ? (
                  <div>
                    <label htmlFor="rsvp-guests" className={labelClassName}>
                      Number of Guests
                    </label>
                    <select
                      id="rsvp-guests"
                      name="guests"
                      defaultValue="2"
                      className={inputClassName}
                    >
                      {GUEST_COUNTS.map((count) => (
                        <option key={count} value={count} className="bg-background text-foreground">
                          {count} {count === "1" ? "Guest" : "Guests"}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : null}
              </div>

              {/* Attendance radio cards */}
              <fieldset>
                <legend className={labelClassName}>Will You Attend?</legend>
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[rsvp.attendingOption, rsvp.decliningOption].map((option) => {
                    const selected = attendance === option;
                    return (
                      <label
                        key={option}
                        className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors duration-200 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary ${
                          selected
                            ? "border-primary bg-primary/15 text-foreground"
                            : "border-border bg-background/50 text-muted-foreground hover:border-primary/50 hover:text-foreground"
                        }`}
                      >
                        <input
                          type="radio"
                          name="attendance"
                          value={option}
                          checked={selected}
                          onChange={() => setAttendance(option)}
                          className="sr-only"
                        />
                        {option === rsvp.attendingOption ? (
                          <Heart
                            className={`h-4 w-4 shrink-0 ${
                              selected ? "text-primary" : "text-muted-foreground"
                            }`}
                            aria-hidden="true"
                          />
                        ) : null}
                        <span>{option}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* Message / Wishes / Dietary Notes */}
              <div>
                <label htmlFor="rsvp-message" className={labelClassName}>
                  Wishes or Notes{" "}
                  <span className="font-normal text-muted-foreground">(Optional)</span>
                </label>
                <textarea
                  id="rsvp-message"
                  name="message"
                  rows={3}
                  placeholder="Share your blessings or any dietary preferences..."
                  className={inputClassName}
                />
              </div>

              {/* Form error banner */}
              {errorMessage ? (
                <div
                  role="alert"
                  className="rounded-lg border border-primary/40 bg-secondary/70 px-4 py-3 text-sm text-primary"
                >
                  {errorMessage}
                </div>
              ) : null}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-lg bg-primary px-6 py-3.5 text-xs font-bold uppercase tracking-[0.24em] text-primary-foreground shadow-lg transition-opacity duration-200 hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{rsvp.submittingLabel}</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{rsvp.submitLabel}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
