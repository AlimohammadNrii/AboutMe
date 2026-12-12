import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="page">
      <div className="container">
        <div className="empty" style={{ marginTop: 40 }}>
          <h3>This page took a wrong turn</h3>
          <p>The link may be out of date. The fleet is still where you left it.</p>
          <Link to="/" className="btn btn-dark btn-sm">
            Back to home
          </Link>
        </div>
      </div>
    </main>
  )
}
