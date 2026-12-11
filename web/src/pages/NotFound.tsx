import { Link } from 'react-router-dom'
import PageHeader from '../components/ui/PageHeader'
import { toFa } from '../lib/format'

export default function NotFound() {
  return (
    <>
      <PageHeader
        label="404"
        title="این صفحه پیدا نشد"
        description="ممکن است نشانی تغییر کرده باشد یا پروژه از دسترس خارج شده باشد."
      />
      <div className="shell py-20">
        <Link to="/" className="btn-line">
          بازگشت به خانه
        </Link>
        <p className="mt-10 label">Page not found</p>
        <p className="mt-2 text-[13px] text-khaki">{toFa(404)}</p>
      </div>
    </>
  )
}
