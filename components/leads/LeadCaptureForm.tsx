
"use client";

import { FormEvent, useState } from "react";

export default function LeadCaptureForm() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setStatus(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      company: String(formData.get("company") || ""),
      message: String(formData.get("message") || ""),
    };

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to submit your enquiry.");
      }

      setStatus({
        type: "success",
        message: result.message || "Your enquiry has been submitted!",
      });

      form.reset();
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      id="contact"
      className="border-t border-slate-800 bg-[#0c1423] px-6 py-20"
    >
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2">
        <div>
          <p className="font-semibold text-teal-400">GET IN TOUCH</p>

          <h2 className="mt-4 text-3xl font-bold md:text-4xl">
            Ready to optimise your AI spending?
          </h2>

          <p className="mt-5 max-w-lg leading-7 text-slate-400">
            Have questions about your AI infrastructure or cost optimisation?
           Send us a message and we&apos;ll get back to you.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-700 bg-[#101a2b] p-7"
        >
          <div>
            <label htmlFor="lead-name" className="mb-2 block text-sm text-slate-300">
              Full name *
            </label>
            <input
              id="lead-name"
              name="name"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              placeholder="Your name"
              className="w-full rounded-lg border border-slate-700 bg-[#080d19] px-4 py-3 text-white outline-none focus:border-teal-400"
            />
          </div>

          <div>
            <label htmlFor="lead-email" className="mb-2 block text-sm text-slate-300">
              Email address *
            </label>
            <input
              id="lead-email"
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-lg border border-slate-700 bg-[#080d19] px-4 py-3 text-white outline-none focus:border-teal-400"
            />
          </div>

          <div>
            <label htmlFor="lead-company" className="mb-2 block text-sm text-slate-300">
              Company
            </label>
            <input
              id="lead-company"
              name="company"
              maxLength={120}
              autoComplete="organization"
              placeholder="Company name (optional)"
              className="w-full rounded-lg border border-slate-700 bg-[#080d19] px-4 py-3 text-white outline-none focus:border-teal-400"
            />
          </div>

          <div>
            <label htmlFor="lead-message" className="mb-2 block text-sm text-slate-300">
              Message
            </label>
            <textarea
              id="lead-message"
              name="message"
              rows={4}
              maxLength={2000}
              placeholder="Tell us how we can help..."
              className="w-full resize-y rounded-lg border border-slate-700 bg-[#080d19] px-4 py-3 text-white outline-none focus:border-teal-400"
            />
          </div>

          {status && (
            <p
              role="status"
              aria-live="polite"
              className={
                status.type === "success"
                  ? "text-sm text-teal-400"
                  : "text-sm text-red-400"
              }
            >
              {status.message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-teal-400 px-6 py-3 font-semibold text-slate-950 transition hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Submitting..." : "Submit Enquiry"}
          </button>

          <p className="text-xs text-slate-500">
            Your information will be used to respond to your enquiry.
          </p>
        </form>
      </div>
    </section>
  );
}
