const Help = () => {
  return (
    <main
      className="min-h-[calc(100vh-4rem)] selection:bg-[#C9A96E]/30"
      style={{
        backgroundColor: "var(--snitch-bg)",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
        <section
          className="mx-auto rounded-2xl border p-5 sm:p-7"
          style={{
            backgroundColor: "var(--snitch-surface)",
            borderColor: "var(--snitch-border-soft)",
          }}
        >
          <h1
            className="mb-5 text-xl font-semibold sm:text-2xl"
            style={{
              fontFamily: "'Inter', sans-serif",
              color: "var(--snitch-text)",
            }}
          >
            How can we help you?
          </h1>
          <div className="space-y-4">
            <article
              className="rounded-xl border p-4 sm:p-5"
              style={{
                backgroundColor: "var(--snitch-bg)",
                borderColor: "var(--snitch-border-soft)",
              }}
            >
              <div className="flex items-start gap-3.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="mt-0.5 shrink-0"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#C9A96E"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 0 1 15.4-6.4L21 8" />
                  <path d="M21 3v5h-5" />
                  <path d="M21 12a9 9 0 0 1-15.4 6.4L3 16" />
                  <path d="M3 21v-5h5" />
                </svg>
                <div>
                  <h2 className="text-base font-semibold text-[#1b1c1a] sm:text-lg">
                    Returns &amp; Refunds
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[#7A6E63]">
                    Get help with returns and refunds.
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#7A6E63] sm:text-sm">
                If an item isn&apos;t right for you, contact our team with
                your order details. We&apos;ll help check return eligibility,
                explain the next steps, and confirm the refund timeline once
                your request is approved.
              </p>
            </article>
            <article
              className="rounded-xl border p-4 sm:p-5"
              style={{
                backgroundColor: "var(--snitch-bg)",
                borderColor: "var(--snitch-border-soft)",
              }}
            >
              <div className="flex items-start gap-3.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="mt-0.5 shrink-0"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#C9A96E"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                </svg>
                <div>
                  <h2 className="text-base font-semibold text-[#1b1c1a] sm:text-lg">
                    Contact Us
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-[#7A6E63]">
                    Get in touch with our support team.
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#7A6E63] sm:text-sm">
                Need a hand with a product or an order? Send our team a
                message with a short description of what you need help with.
                If it&apos;s about an order, include your order number and
                we&apos;ll get back to you as soon as possible.
              </p>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Help;
