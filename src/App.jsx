import { useState } from "react";

const WEBHOOK_URL = import.meta.env.VITE_WEBHOOK_URL;

export default function App() {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    message: "",
  });

  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const latestAssistantMessage = [...conversation]
    .reverse()
    .find((item) => item.role === "assistant");
  const hasSubmittedInquiry =
    loading || conversation.some((item) => item.role === "user");

  function handleSubmitAnother() {
    setConversation([]);
    setError("");
    setLoading(false);
    setForm({
      name: "",
      phone: "",
      message: "",
    });
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const trimmedName = form.name.trim();
    const trimmedPhone = form.phone.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedName || !trimmedPhone || !trimmedMessage) {
      setError("Please fill in all fields.");
      return;
    }

    const userMessage = {
      role: "user",
      text: trimmedMessage,
      meta: {
        name: trimmedName,
        phone: trimmedPhone,
      },
    };

    setConversation((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          phone: trimmedPhone,
          message: trimmedMessage,
        }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();

      const botMessage = {
        role: "assistant",
        text:
          data.reply ||
          "Thanks for reaching out. We received your inquiry.",
        meta: {
          intent: data.intent || "unknown",
          urgency: data.urgency || "unknown",
        },
      };

      setConversation((prev) => [...prev, botMessage]);

      setForm((prev) => ({
        ...prev,
        message: "",
      }));
    } catch (err) {
      console.error(err);

      setConversation((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry, something went wrong while sending your inquiry.",
          meta: {
            intent: "error",
            urgency: "unknown",
          },
        },
      ]);

      setError("Could not connect to the workflow. Check your webhook URL and n8n.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-4xl flex-col px-4 py-8 md:px-6">
        {!hasSubmittedInquiry ? (
          <section className="w-full rounded-3xl bg-white p-6 shadow-sm">
            <div className="mb-6">
              <p className="text-sm font-medium uppercase tracking-wide text-sky-600">
                AI Intake Demo
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight">
                Service Business Inquiry Assistant
              </h1>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Submit a customer inquiry and send it to your n8n workflow for AI
                classification, routing, and response.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="name"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Customer Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Jane Smith"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                />
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Phone Number
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="text"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+1 555 123 4567"
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Inquiry Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows="5"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Hi, my AC stopped working and I need someone today."
                  className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                />
              </div>

              {error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-900 px-4 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Sending..." : "Send Inquiry"}
              </button>
            </form>
          </section>
        ) : (
          <section className="flex w-full flex-col rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex min-h-[420px] items-center justify-center">
              <div className="flex w-full max-w-xl flex-col items-center gap-6">
                <div className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-sky-100 to-cyan-100 text-5xl shadow-inner">
                  <span role="img" aria-label="Robot assistant">
                    🤖
                  </span>
                </div>

                <div className="relative w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-800 shadow-sm">
                  <div className="absolute -left-2 top-8 h-4 w-4 rotate-45 border-b border-l border-slate-200 bg-slate-50" />
                  <p className="text-sm leading-6">
                    {loading
                      ? "Assistant is thinking..."
                      : latestAssistantMessage?.text ||
                        "Your assistant reply will appear here shortly."}
                  </p>
                </div>

                {!loading && latestAssistantMessage ? (
                  <>
                    <button
                      type="button"
                      onClick={handleSubmitAnother}
                      className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                    >
                      Submit another inquiry
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}