import { Link } from 'react-router-dom'
import { NavbarLinks } from '../../data/navbar-links'

const Footer = () => (
  <footer className="my-5 flex w-full flex-col items-center gap-3 border-t border-gray-700 pt-5 text-white">
    <div className="flex gap-5">
      {NavbarLinks.map((l) => <Link key={l.title} to={l.path}>{l.title}</Link>)}
    </div>
    <p className="text-gray-400">© {new Date().getFullYear()} StudyNotion</p>
  </footer>
)
export default Footer
