const Help = () => {
  return (
    <>
      <link
        href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Inter:wght@300;400;500;600&display=swap"
        rel="stylesheet"
      />
      <main
        className="min-h-screen selection:bg-[#C9A96E]/30"
        style={{
          backgroundColor: "#fbf9f6",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        <div className="mx-auto max-w-7xl px-8 py-16 lg:px-16 lg:py-24">
          <section
            className="mx-auto max-w-5xl rounded-3xl border p-6 sm:p-8"
            style={{ backgroundColor: "#ffffff", borderColor: "#e4e2df" }}
          >
            <h1
              className="mb-6 text-3xl font-medium sm:text-4xl"
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: "#1b1c1a",
              }}
            >
              How can we help you?
            </h1>
            <div className="space-y-4">
              <article
                className="rounded-2xl border p-5 sm:p-6"
                style={{
                  backgroundColor: "#fbf9f6",
                  borderColor: "#e4e2df",
                }}
              >
                <div className="flex items-start gap-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="mt-1 shrink-0"
                    width="25"
                    height="25"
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
                    <h2 className="text-xl font-medium text-[#1b1c1a] sm:text-2xl">
                      Returns &amp; Refunds
                    </h2>
                    <p className="mt-1 text-sm font-medium text-[#7A6E63]">
                      Get help with returns and refunds.
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-7 text-[#7A6E63] sm:text-base">
                  If an item isn&apos;t right for you, contact our team with
                  your order details. We&apos;ll help check return eligibility,
                  explain the next steps, and confirm the refund timeline once
                  your request is approved.
                </p>
              </article>
              <article
                className="rounded-2xl border p-5 sm:p-6"
                style={{
                  backgroundColor: "#fbf9f6",
                  borderColor: "#e4e2df",
                }}
              >
                <div className="flex items-start gap-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="mt-1 shrink-0"
                    width="25"
                    height="25"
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
                    <h2 className="text-xl font-medium text-[#1b1c1a] sm:text-2xl">
                      Contact Us
                    </h2>
                    <p className="mt-1 text-sm font-medium text-[#7A6E63]">
                      Get in touch with our support team.
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-7 text-[#7A6E63] sm:text-base">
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
    </>
  );
};

export default Help;
