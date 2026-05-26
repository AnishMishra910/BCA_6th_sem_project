import { useState } from "react";
import { useTheme } from "../context/ThemeProvider";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Facebook,
  Twitter,
  Instagram,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from "framer-motion";

const contactInfo = [
  {
    icon: Mail,
    title: "Email",
    value: "support@complainthub.np",
    link: "mailto:support@complainthub.np",
  },
  {
    icon: Phone,
    title: "Phone",
    value: "+977 1-XXXXXXX",
    link: "tel:+9771XXXXXXX",
  },
  {
    icon: MapPin,
    title: "Address",
    value: "Biratnagar, Morang, Nepal",
    link: "#",
  },
];

const socialLinks = [
  { name: "Facebook", icon: Facebook, link: "#" },
  { name: "Twitter", icon: Twitter, link: "#" },
  { name: "Instagram", icon: Instagram, link: "#" },
];

const EMPTY_FORM = { name: "", email: "", phone: "", subject: "", message: "" };

export default function Contact() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [focusedField, setFocusedField] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.name.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!formData.email.trim()) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!formData.subject.trim()) {
      setErrorMsg("Please enter a subject.");
      return;
    }
    if (!formData.message.trim()) {
      setErrorMsg("Please write your message.");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData(EMPTY_FORM);
      setTimeout(() => setIsSubmitted(false), 4000);
    }, 2000);
  };

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.09, delayChildren: 0.15 },
    },
  };
  const item = {
    hidden: { opacity: 0, y: 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const inputBase = (name, extra = "") => {
    const focused = focusedField === name;
    return `w-full px-4 py-3 text-sm rounded-xl border transition-all duration-200 focus:outline-none resize-none ${extra} ${
      isDark
        ? `bg-gray-800/80 border-gray-700 text-white placeholder-gray-500 ${focused ? "border-red-500 ring-2 ring-red-500/20" : "hover:border-gray-600"}`
        : `bg-white border-gray-200 text-gray-900 placeholder-gray-400 ${focused ? "border-red-500 ring-2 ring-red-500/15 shadow-sm" : "hover:border-gray-300"}`
    }`;
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${isDark ? "bg-gray-950" : "bg-white"}`}
    >
      <main className="pt-32 pb-24 px-4">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={container}
          className="container mx-auto"
        >
          {/* Header */}
          <div className="max-w-3xl mx-auto text-center mb-16">
            <motion.span
              variants={item}
              className="inline-block text-red-600 font-semibold text-xs uppercase tracking-widest mb-4 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20"
            >
              Contact Us
            </motion.span>
            <motion.h1
              variants={item}
              className={`text-4xl md:text-5xl font-bold mb-5 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              Get in Touch
            </motion.h1>
            <motion.p
              variants={item}
              className={`text-lg leading-relaxed ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Have questions, feedback, or want to partner with us? We'd love to
              hear from you.
            </motion.p>
          </div>

          <div className="grid lg:grid-cols-3 gap-10 max-w-6xl mx-auto">
            {/* LEFT: Contact Info */}
            <motion.div variants={container} className="space-y-4">
              <motion.h2
                variants={item}
                className={`text-xl font-bold mb-2 ${isDark ? "text-white" : "text-gray-900"}`}
              >
                Contact Information
              </motion.h2>

              {contactInfo.map((info) => (
                <motion.a
                  key={info.title}
                  href={info.link}
                  variants={item}
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-start gap-4 p-4 rounded-2xl border transition-all duration-200 block group ${
                    isDark
                      ? "bg-gray-900/60 border-gray-800 hover:border-red-600/60 hover:bg-gray-900"
                      : "bg-gray-50 border-gray-200 hover:border-red-500/50 hover:bg-white shadow-sm hover:shadow-md"
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
                      isDark
                        ? "bg-red-600/15 group-hover:bg-red-600/25"
                        : "bg-red-500/10 group-hover:bg-red-500/15"
                    }`}
                  >
                    <info.icon className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <h3
                      className={`text-sm font-semibold mb-0.5 ${isDark ? "text-white" : "text-gray-900"}`}
                    >
                      {info.title}
                    </h3>
                    <p
                      className={`text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
                    >
                      {info.value}
                    </p>
                  </div>
                </motion.a>
              ))}

              {/* Social */}
              <motion.div variants={item} className="pt-4">
                <h3
                  className={`text-sm font-semibold mb-3 ${isDark ? "text-white" : "text-gray-900"}`}
                >
                  Follow Us
                </h3>
                <div className="flex gap-2.5">
                  {socialLinks.map((social) => (
                    <motion.a
                      key={social.name}
                      href={social.link}
                      whileHover={{ scale: 1.15, y: -3 }}
                      whileTap={{ scale: 0.92 }}
                      aria-label={social.name}
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                        isDark
                          ? "bg-gray-800 text-gray-400 hover:text-red-500 hover:bg-gray-700"
                          : "bg-gray-100 text-gray-500 hover:text-red-600 hover:bg-red-50"
                      }`}
                    >
                      <social.icon
                        className="w-4.5 h-4.5"
                        style={{ width: "18px", height: "18px" }}
                      />
                    </motion.a>
                  ))}
                </div>
              </motion.div>

              {/* Response time badge */}
              <motion.div
                variants={item}
                className={`mt-2 flex items-center gap-2.5 p-3.5 rounded-xl border ${
                  isDark
                    ? "bg-green-500/5 border-green-500/20"
                    : "bg-green-50 border-green-200/60"
                }`}
              >
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse flex-shrink-0" />
                <p
                  className={`text-xs font-medium ${isDark ? "text-green-400" : "text-green-700"}`}
                >
                  We typically respond within 24 hours
                </p>
              </motion.div>
            </motion.div>

            {/* RIGHT: Form */}
            <motion.div variants={container} className="lg:col-span-2">
              <div
                className={`p-6 sm:p-8 rounded-2xl border ${
                  isDark
                    ? "bg-gray-900/60 border-gray-800"
                    : "bg-gray-50/80 border-gray-200"
                }`}
              >
                <motion.h2
                  variants={item}
                  className={`text-xl font-bold mb-6 ${isDark ? "text-white" : "text-gray-900"}`}
                >
                  Send us a Message
                </motion.h2>

                {/* Error */}
                <AnimatePresence mode="wait">
                  {errorMsg && (
                    <motion.div
                      key="err"
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-sm mb-5"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {errorMsg}
                    </motion.div>
                  )}
                  {isSubmitted && (
                    <motion.div
                      key="ok"
                      initial={{ opacity: 0, y: -8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-500 text-sm mb-5"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Message sent successfully! We'll get back to you soon.
                    </motion.div>
                  )}
                </AnimatePresence>

                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <motion.div
                    variants={item}
                    className="grid sm:grid-cols-2 gap-5"
                  >
                    {/* Name */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="name"
                        className={`block text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                      >
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("name")}
                        onBlur={() => setFocusedField(null)}
                        placeholder="Your name"
                        className={inputBase("name")}
                      />
                    </div>
                    {/* Email */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="email"
                        className={`block text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                      >
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("email")}
                        onBlur={() => setFocusedField(null)}
                        placeholder="name@example.com"
                        className={inputBase("email")}
                      />
                    </div>
                  </motion.div>

                  <motion.div
                    variants={item}
                    className="grid sm:grid-cols-2 gap-5"
                  >
                    {/* Phone */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="phone"
                        className={`block text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                      >
                        Phone Number{" "}
                        <span
                          className={`text-xs font-normal ${isDark ? "text-gray-500" : "text-gray-400"}`}
                        >
                          (optional)
                        </span>
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("phone")}
                        onBlur={() => setFocusedField(null)}
                        placeholder="+977 98XXXXXXXX"
                        className={inputBase("phone")}
                      />
                    </div>
                    {/* Subject */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="subject"
                        className={`block text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                      >
                        Subject <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="subject"
                        name="subject"
                        type="text"
                        value={formData.subject}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("subject")}
                        onBlur={() => setFocusedField(null)}
                        placeholder="How can we help?"
                        className={inputBase("subject")}
                      />
                    </div>
                  </motion.div>

                  {/* Message */}
                  <motion.div variants={item} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="message"
                        className={`block text-sm font-medium ${isDark ? "text-gray-300" : "text-gray-700"}`}
                      >
                        Message <span className="text-red-500">*</span>
                      </label>
                      <span
                        className={`text-xs ${isDark ? "text-gray-600" : "text-gray-400"}`}
                      >
                        {formData.message.length} chars
                      </span>
                    </div>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("message")}
                      onBlur={() => setFocusedField(null)}
                      placeholder="Your message..."
                      rows={5}
                      className={inputBase("message")}
                    />
                  </motion.div>

                  {/* Submit */}
                  <motion.div variants={item}>
                    <motion.button
                      type="submit"
                      disabled={isSubmitting || isSubmitted}
                      whileHover={{
                        scale: isSubmitting || isSubmitted ? 1 : 1.018,
                      }}
                      whileTap={{
                        scale: isSubmitting || isSubmitted ? 1 : 0.975,
                      }}
                      className={`flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 w-full sm:w-auto shadow-lg ${
                        isSubmitted
                          ? "bg-green-600 text-white shadow-green-900/30 cursor-default"
                          : isSubmitting
                            ? "bg-red-600/70 text-white cursor-not-allowed"
                            : "bg-red-600 hover:bg-red-700 text-white shadow-red-900/30 cursor-pointer"
                      }`}
                    >
                      {isSubmitting ? (
                        <>
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{
                              duration: 0.8,
                              repeat: Infinity,
                              ease: "linear",
                            }}
                            className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                          />
                          Sending...
                        </>
                      ) : isSubmitted ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          Message Sent!
                        </>
                      ) : (
                        <>
                          Send Message
                          <motion.span
                            className="inline-flex"
                            animate={{ x: [0, 3, 0] }}
                            transition={{
                              duration: 1.6,
                              repeat: Infinity,
                              ease: "easeInOut",
                              repeatDelay: 1,
                            }}
                          >
                            <Send className="w-4 h-4" />
                          </motion.span>
                        </>
                      )}
                    </motion.button>
                  </motion.div>
                </form>
              </div>
            </motion.div>
          </div>

          {/* Map */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, margin: "-60px" }}
            className="mt-20 max-w-6xl mx-auto"
          >
            <div
              className={`rounded-2xl overflow-hidden border shadow-xl ${isDark ? "border-gray-800" : "border-gray-200"}`}
            >
              <iframe
                title="Biratnagar, Nepal Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d14130.599051922557!2d87.270042!3d26.4524747!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ef744a3e5e8d6b%3A0x3c4a5d8e7d6f8e9a!2sBiratnagar%2C%20Nepal!5e0!3m2!1sen!2snp!4v1700000000000"
                width="100%"
                height="420"
                style={{ border: 0, display: "block" }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
