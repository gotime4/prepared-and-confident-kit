import { Link } from "react-router-dom";
export default function Footer() {
  return <footer className="border-t px-5 pb-28 pt-7 text-sm text-stone-600 lg:pb-8 print:hidden"><div className="page-wrap flex flex-wrap justify-between gap-5"><p>RelianceHQ · A little more prepared, together.</p><div className="flex flex-wrap gap-5"><Link to="/methodology">How calculations work</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><a href="mailto:rhq@pm.me">Help</a></div><p className="w-full text-xs">Independent tool. Not sponsored by or affiliated with The Church of Jesus Christ of Latter-day Saints.</p></div></footer>;
}
