import { Link } from "react-router-dom";
import {
  AlertCircle,
  Mail,
  MapPin,
  Phone,
  Facebook,
  Twitter,
  Instagram,
  Heart,
  ArrowUp,
} from "lucide-react";
import { useTheme } from "../context/ThemeProvider";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

const footerLinks = {
  platform: [
    { name: "Home", path: "/" },
    { name: "Complaints", path: "/complaints" },
    { name: "About Us", path: "/about" },
    { name: "Contact", path: "/contact" },
  ],
  support: [
    { name: "Help Center", path: "" },
    { name: "FAQ", path: "" },
    { name: "Guidelines", path: "" },
  ],
  legal: [
    { name: "Privacy Policy", path: "" },
    { name: "Terms of Service", path: "" },
    { name: "Cookie Policy", path: "" },
  ],
};

const socialLinks = [
  {
    icon: Facebook,
    href: "https://facebook.com/complainthub",
    label: "Facebook",
  },
  { icon: Twitter, href: "https://twitter.com/complainthub", label: "Twitter" },
  {
    icon: Instagram,
    href: "https://instagram.com/complainthub",
    label: "Instagram",
  },
];

export default function Footer() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const currentYear = new Date().getFullYear();

  // Animation Variants
  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.08, delayChildren: 0.1 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.25, 0.1, 0.25, 1] },
    },
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <motion.footer
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={container}
      className={`relative border-t overflow-hidden
        ${
          isDark
            ? "bg-gradient-to-b from-gray-950 via-gray-900 to-black border-gray-800"
            : "bg-gradient-to-b from-gray-50 via-white to-gray-100 border-gray-200"
        }
      `}
    >
      {/* Subtle background accent */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-500/30 to-transparent" />

      <div className="container mx-auto px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-16">
          {/* Brand Section */}
          <motion.div variants={item} className="lg:col-span-5">
            <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
              <motion.div
                whileHover={{ scale: 1.12, rotate: 12 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-600 to-red-700 flex items-center justify-center shadow-xl shadow-red-500/20"
              >
                <AlertCircle className="w-6 h-6 text-white" />
              </motion.div>
              <span
                className={`text-2xl font-bold tracking-tighter ${isDark ? "text-white" : "text-gray-900"}`}
              >
                Complaint<span className="text-red-600">Hub</span>
              </span>
            </Link>

            <p
              className={`max-w-md text-[15px] leading-relaxed mb-8 ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Empowering citizens with transparent, real-time complaint tracking
              and resolution in Nepal.
            </p>

            <div className="space-y-4">
              <div
                className={`flex items-start gap-3 text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
              >
                <MapPin className="w-5 h-5 mt-0.5 text-red-500 flex-shrink-0" />
                <span>Biratnagar, Morang, Nepal</span>
              </div>
              <a
                href="mailto:support@complainthub.np"
                className={`flex items-center gap-3 text-sm hover:text-red-500 transition-all duration-300 group ${isDark ? "text-gray-400" : "text-gray-600"}`}
              >
                <Mail className="w-5 h-5 text-red-500 group-hover:scale-110 transition-transform" />
                support@complainthub.np
              </a>
            </div>
          </motion.div>
          {/* Links Sections */}

          {Object.entries(footerLinks).map(([key, links]) => (
            <motion.div key={key} variants={item} className="lg:col-span-2">
              <h4
                className={`font-semibold text-base mb-5 uppercase tracking-widest ${isDark ? "text-gray-300" : "text-gray-800"}`}
              >
                {key}
              </h4>
              <ul className="space-y-3">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      to={link.path}
                      className={`block text-[15px] transition-all duration-300 hover:text-red-500 hover:translate-x-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Bottom Bar */}
        <motion.div
          variants={item}
          className={`mt-16 pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-6 text-sm
            ${isDark ? "border-gray-800 text-gray-400" : "border-gray-200 text-gray-600"}`}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span>© {currentYear} ComplaintHub. All rights reserved.</span>
          </div>

          {/* Social Links + Scroll to Top */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.2, y: -2 }}
                  whileTap={{ scale: 0.9 }}
                  className={`p-3 rounded-xl transition-all duration-300
                    ${
                      isDark
                        ? "hover:bg-gray-800 text-gray-300 hover:text-red-400"
                        : "hover:bg-gray-100 text-gray-600 hover:text-red-600"
                    }`}
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5" />
                </motion.a>
              ))}
            </div>

            <motion.button
              onClick={scrollToTop}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className={`p-3 rounded-2xl border transition-all duration-300 group
                ${
                  isDark
                    ? "border-gray-700 hover:bg-gray-800 hover:border-red-500/50"
                    : "border-gray-300 hover:bg-white hover:border-red-500/30"
                }`}
              aria-label="Scroll to top"
            >
              <ArrowUp className="w-5 h-5 text-red-500 group-hover:-translate-y-0.5 transition-transform" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.footer>
  );
}
