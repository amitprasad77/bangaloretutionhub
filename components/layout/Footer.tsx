import Link from "next/link";
import { Phone, Mail, MapPin, GraduationCap, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-primary-950 text-primary-100">
      <div className="container-custom py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div>
            <Link href="/" className="mb-4 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-500 text-primary-950">
                <GraduationCap className="h-5 w-5" />
              </span>
              <span className="text-lg font-extrabold text-white">Bangalore Tuition Hub</span>
            </Link>
            <p className="mb-5 text-sm text-primary-200">
              Home tuition in Bangalore, right at your door. One tutor for one child, at home or online.
            </p>
            <div className="flex gap-3">
              {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-primary-100 transition hover:bg-accent-500 hover:text-primary-950"
                  aria-label="Social link"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-accent-400">Explore</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/about" className="hover:text-white">About Us</Link></li>
              <li><a href="#plans" className="hover:text-white">Plans & Fees</a></li>
              <li><a href="#subjects" className="hover:text-white">Subjects</a></li>
              <li><a href="#boards" className="hover:text-white">Boards</a></li>
              <li><a href="#classes" className="hover:text-white">Classes</a></li>
              <li><a href="#areas" className="hover:text-white">Areas Served</a></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-accent-400">Support</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/become-tutor" className="hover:text-white">Become a Tutor</Link></li>
              <li><Link href="/parent-dashboard" className="hover:text-white">Parents Dashboard</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms & Conditions</Link></li>
              <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-accent-400">Contact</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent-400" />
                <span>Bangalore, Karnataka, India</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 flex-shrink-0 text-accent-400" />
                <a href="tel:+916201167558" className="hover:text-white">+91 62011 67558</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 flex-shrink-0 text-accent-400" />
                <a href="mailto:bangaloretuitionhub@gmail.com" className="hover:text-white">
                  bangaloretuitionhub@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs text-primary-300">
          <p>&copy; {new Date().getFullYear()} Bangalore Tuition Hub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
