export default function Legal() {
  return (
    <main className="page">
      <div className="container">
        <div className="page-head">
          <div>
            <h1 className="page-title">Legal</h1>
            <p className="page-sub">
              The terms that apply when you book a car with rRW, and how we handle your data.
            </p>
          </div>
        </div>

        <div className="legal-doc">
          <section id="terms">
            <h2>Terms of service</h2>
            <p>
              By reserving a vehicle you confirm that you hold a valid driving licence issued at least two
              years ago and that you are 25 or older. The rental agreement is concluded at pick-up, when the
              driver’s documents are checked and the security deposit is authorised. The vehicle must be
              returned at the agreed time and location with the same fuel or charge level. Late returns are
              charged one additional rental day after a 29-minute grace period.
            </p>
          </section>

          <section id="privacy">
            <h2>Privacy policy</h2>
            <p>
              We store the details you give us — name, email, phone, booking dates and addresses — to operate
              your rental and to send you the confirmation and any service messages. Newsletter subscriptions
              are separate and can be cancelled from any email we send. We never sell personal data. Booking
              records are kept for the period required by tax and insurance law and then deleted.
            </p>
          </section>

          <section id="notice">
            <h2>Legal notice</h2>
            <p>
              rRW Premium Car Rental, 44 Hudson Street, New York. Commercial register entry and VAT number are
              available on request. This website is operated by rRW. Prices shown are per day, in US dollars,
              include third-party insurance and 250 km of driving, and exclude fuel and optional extras.
            </p>
          </section>

          <section id="accessibility">
            <h2>Accessibility</h2>
            <p>
              We aim to meet WCAG 2.2 AA. The site is keyboard navigable, respects reduced-motion preferences
              and keeps text contrast above 4.5:1. If any part of the booking flow is difficult for you, call
              +1 (212) 555-0188 and our team will complete the reservation for you.
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}
