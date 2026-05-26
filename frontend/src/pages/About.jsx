import { useTheme } from "../context/ThemeProvider";
import { Link } from "react-router-dom";
import {
  Target,
  Eye,
  Award,
  Users,
  Shield,
  TrendingUp,
  Heart,
  Lightbulb,
  CheckCircle,
  Globe,
  MapPin,
  ArrowRight,
  FileText,
} from "lucide-react";
// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

export default function About() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.15 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const cardHover = {
    rest: {
      scale: 1,
      y: 0,
      boxShadow: isDark
        ? "0 4px 6px -1px rgba(0,0,0,0.4)"
        : "0 4px 6px -1px rgba(0,0,0,0.08)",
      transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
    },
    hover: {
      scale: 1.04,
      y: -10,
      boxShadow: isDark
        ? "0 25px 35px -10px rgba(0,0,0,0.6), 0 12px 16px -8px rgba(0,0,0,0.4)"
        : "0 25px 35px -10px rgba(0,0,0,0.2), 0 12px 16px -8px rgba(0,0,0,0.12)",
      transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const heroItem = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 1.0, ease: [0.16, 1, 0.3, 1] },
    },
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${isDark ? "bg-gray-950" : "bg-white"}`}
    >
      {/* ── Hero ── */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={container}
        className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden"
      >
        <div className="absolute inset-0 opacity-[0.04]">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ef4444' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />
        </div>

        <div className="container mx-auto max-w-4xl text-center relative z-10">
          <motion.h1
            variants={heroItem}
            className={`text-5xl sm:text-6xl font-bold mb-6 tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}
          >
            About <span className="text-red-600">ComplaintHub</span>
          </motion.h1>

          <motion.p
            variants={heroItem}
            className={`text-xl sm:text-2xl mb-8 max-w-3xl mx-auto ${isDark ? "text-gray-300" : "text-gray-600"}`}
          >
            Empowering citizens to make their voices heard and drive
            accountability in governance across Nepal
          </motion.p>

          <motion.div
            variants={heroItem}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border ${
              isDark
                ? "bg-red-950/30 border-red-800/40"
                : "bg-red-50 border-red-200"
            }`}
          >
            <MapPin className="w-4 h-4 text-red-600" />
            <span
              className={`text-sm font-medium ${isDark ? "text-red-400" : "text-red-700"}`}
            >
              Serving all 77 districts of Nepal
            </span>
          </motion.div>
        </div>
      </motion.section>

      {/* ── Mission / Vision / Values ── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={container}
        className={`py-20 px-4 sm:px-6 lg:px-8 ${isDark ? "bg-gray-900/50" : "bg-gray-50"}`}
      >
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {[
              {
                Icon: Target,
                title: "Our Mission",
                desc: "To create a transparent platform that bridges citizens and authorities for prompt action.",
              },
              {
                Icon: Eye,
                title: "Our Vision",
                desc: "A Nepal where every citizen can contribute to real change through accessible systems.",
              },
              {
                Icon: Award,
                title: "Our Values",
                desc: "Transparency, accountability, and community empowerment guide everything we do.",
              },
            ].map((card, i) => (
              <motion.div key={i} variants={item}>
                <motion.div
                  initial="rest"
                  whileHover="hover"
                  variants={cardHover}
                >
                  <MVVCard
                    icon={card.Icon}
                    title={card.title}
                    description={card.desc}
                    isDark={isDark}
                  />
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── Our Story ── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={container}
        className="py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <motion.h2
              variants={item}
              className={`text-4xl sm:text-5xl font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              Our Story
            </motion.h2>
            <motion.p
              variants={item}
              className={`text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Born from a vision to transform civic engagement in Nepal
            </motion.p>
          </div>

          <motion.div
            variants={item}
            className={`p-8 md:p-12 rounded-2xl border ${isDark ? "bg-gray-900 border-gray-800" : "bg-gray-50 border-gray-200"}`}
          >
            {[
              "ComplaintHub was founded in 2024 with a clear goal: enable every citizen in Nepal to easily report public issues and track resolutions in real-time.",
              "Many issues remain unreported or get lost in bureaucracy. We wanted to change that — giving people real power and making authorities more accountable.",
              "Today we serve all 77 districts of Nepal and continue growing as the country's first digital citizen complaint platform.",
            ].map((para, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{
                  delay: i * 0.1,
                  duration: 0.75,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`text-lg leading-relaxed ${i < 2 ? "mb-6" : ""} ${isDark ? "text-gray-300" : "text-gray-700"}`}
              >
                {para}
              </motion.p>
            ))}
          </motion.div>
        </div>
      </motion.section>

      {/* ── What Makes Us Different ── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={container}
        className={`py-20 px-4 sm:px-6 lg:px-8 ${isDark ? "bg-gray-900/50" : "bg-gray-50"}`}
      >
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <motion.h2
              variants={item}
              className={`text-4xl sm:text-5xl font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              What Makes Us Different
            </motion.h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[
              {
                Icon: Shield,
                title: "Complete Anonymity",
                desc: "Report without fear — your identity stays protected.",
              },
              {
                Icon: TrendingUp,
                title: "Real-Time Tracking",
                desc: "Follow every step of your complaint with live updates.",
              },
              {
                Icon: Users,
                title: "Community Power",
                desc: "See community issues and join others to create change.",
              },
              {
                Icon: Globe,
                title: "Nationwide Reach",
                desc: "Active across all 77 districts of Nepal.",
              },
              {
                Icon: CheckCircle,
                title: "Verified Results",
                desc: "Authorities must show proof of resolution.",
              },
              {
                Icon: Lightbulb,
                title: "Smart Insights",
                desc: "Discover patterns to support better policies.",
              },
            ].map((feature, i) => (
              <motion.div key={i} variants={item}>
                <motion.div
                  initial="rest"
                  whileHover="hover"
                  variants={cardHover}
                >
                  <FeatureItem
                    icon={feature.Icon}
                    title={feature.title}
                    description={feature.desc}
                    isDark={isDark}
                  />
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── Our Impact ── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={container}
        className="py-20 px-4 sm:px-6 lg:px-8"
      >
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <motion.h2
              variants={item}
              className={`text-4xl sm:text-5xl font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              Our Impact
            </motion.h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { number: "5,247+", label: "Complaints Filed" },
              { number: "3,891", label: "Resolved Cases" },
              { number: "12,450+", label: "Active Users" },
              { number: "77", label: "Districts Covered" },
            ].map((stat, i) => (
              <motion.div key={i} variants={item}>
                <motion.div
                  initial="rest"
                  whileHover="hover"
                  variants={cardHover}
                >
                  <ImpactStat
                    number={stat.number}
                    label={stat.label}
                    isDark={isDark}
                  />
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── Core Principles ── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={container}
        className={`py-20 px-4 sm:px-6 lg:px-8 ${isDark ? "bg-gray-900/50" : "bg-gray-50"}`}
      >
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <motion.h2
              variants={item}
              className={`text-4xl sm:text-5xl font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              Our Core Principles
            </motion.h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[
              {
                title: "Transparency First",
                desc: "Everything visible — actions and resolutions",
              },
              { title: "Citizen First", desc: "Built for people, by people" },
              {
                title: "Real Accountability",
                desc: "Verified resolutions + public feedback",
              },
              {
                title: "Privacy Protected",
                desc: "Your data stays safe — always",
              },
              { title: "Community Driven", desc: "Stronger together" },
              {
                title: "Constant Innovation",
                desc: "Evolving to serve Nepal better",
              },
            ].map((principle, i) => (
              <motion.div key={i} variants={item}>
                <motion.div
                  initial="rest"
                  whileHover="hover"
                  variants={cardHover}
                >
                  <PrincipleCard
                    title={principle.title}
                    description={principle.desc}
                    isDark={isDark}
                  />
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ── Final CTA ── */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={container}
        className="py-20 px-4 sm:px-6 lg:px-8"
      >
        <div
          className={`container mx-auto max-w-4xl rounded-3xl p-10 sm:p-12 text-center shadow-2xl border ${
            isDark
              ? "bg-gradient-to-br from-red-950/40 to-red-900/30 border-red-800/40"
              : "bg-gradient-to-br from-red-50 to-red-100 border-red-200"
          }`}
        >
          <motion.div
            variants={item}
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Heart
              className={`w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-6 ${isDark ? "text-red-400" : "text-red-600"}`}
              fill="currentColor"
            />
          </motion.div>

          <motion.h2
            variants={item}
            className={`text-3xl sm:text-4xl md:text-5xl font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
          >
            Join Us in Building a Better Nepal
          </motion.h2>

          <motion.p
            variants={item}
            className={`text-lg sm:text-xl mb-10 max-w-2xl mx-auto ${isDark ? "text-gray-300" : "text-gray-700"}`}
          >
            Every complaint matters. Every resolution counts.
          </motion.p>

          <motion.div
            variants={item}
            className="flex flex-col sm:flex-row gap-5 justify-center"
          >
            <Link to="/complaints">
              <motion.button
                whileHover={{
                  scale: 1.05,
                  boxShadow: "0 15px 30px -10px rgba(239,68,68,0.5)",
                }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="group flex items-center justify-center gap-2 px-8 sm:px-10 py-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl shadow-xl transition-colors duration-300 min-w-[220px]"
              >
                File a Complaint
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{
                    duration: 1.6,
                    repeat: Infinity,
                    ease: "easeInOut",
                    repeatDelay: 1,
                  }}
                >
                  <ArrowRight className="w-5 h-5" />
                </motion.span>
              </motion.button>
            </Link>

            <Link to="/contact">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className={`px-8 sm:px-10 py-4 font-semibold rounded-xl border-2 transition-colors duration-300 min-w-[220px] ${
                  isDark
                    ? "border-gray-700 text-white hover:bg-gray-800/60 hover:border-gray-500"
                    : "border-gray-300 text-gray-900 hover:bg-gray-100 hover:border-gray-400"
                }`}
              >
                Get in Touch
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </motion.section>
    </div>
  );
}

/* ── Card Components ── */

// eslint-disable-next-line no-unused-vars
function MVVCard({ icon: Icon, title, description, isDark }) {
  return (
    <div
      className={`p-7 sm:p-8 rounded-2xl border transition-colors duration-300 ${
        isDark
          ? "bg-gray-800/80 border-gray-700"
          : "bg-white border-gray-200 shadow-md"
      }`}
    >
      <motion.div
        whileHover={{ rotate: [0, -8, 8, 0], scale: 1.1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-14 h-14 bg-red-600 rounded-xl flex items-center justify-center mb-6"
      >
        <Icon className="w-7 h-7 text-white" />
      </motion.div>
      <h3
        className={`text-2xl font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
      >
        {title}
      </h3>
      <p
        className={`leading-relaxed ${isDark ? "text-gray-400" : "text-gray-600"}`}
      >
        {description}
      </p>
    </div>
  );
}

// eslint-disable-next-line no-unused-vars
function FeatureItem({ icon: Icon, title, description, isDark }) {
  return (
    <div
      className={`p-6 sm:p-7 rounded-2xl border transition-colors duration-300 ${
        isDark
          ? "bg-gray-800/60 border-gray-700"
          : "bg-white border-gray-200 shadow-sm"
      }`}
    >
      <motion.div
        whileHover={{ scale: 1.15, rotate: 6 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="w-12 h-12 bg-red-600/10 rounded-xl flex items-center justify-center mb-5"
      >
        <Icon className="w-6 h-6 text-red-600" />
      </motion.div>
      <h4
        className={`text-xl font-semibold mb-3 ${isDark ? "text-white" : "text-gray-900"}`}
      >
        {title}
      </h4>
      <p
        className={`text-base leading-relaxed ${isDark ? "text-gray-400" : "text-gray-600"}`}
      >
        {description}
      </p>
    </div>
  );
}

function ImpactStat({ number, label, isDark }) {
  return (
    <div
      className={`p-6 sm:p-7 rounded-2xl text-center border transition-colors duration-300 ${
        isDark
          ? "bg-gray-800/70 border-gray-700"
          : "bg-white border-gray-200 shadow-md"
      }`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="text-4xl sm:text-5xl font-extrabold text-red-600 mb-3"
      >
        {number}
      </motion.div>
      <div
        className={`text-base sm:text-lg font-medium ${isDark ? "text-gray-300" : "text-gray-600"}`}
      >
        {label}
      </div>
    </div>
  );
}

function PrincipleCard({ title, description, isDark }) {
  return (
    <div
      className={`p-6 sm:p-7 rounded-2xl border transition-colors duration-300 ${
        isDark
          ? "bg-gray-800/70 border-gray-700"
          : "bg-white border-gray-200 shadow-sm"
      }`}
    >
      <motion.div
        whileHover={{ scaleY: 1.35 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="w-2 h-12 bg-red-600 rounded-full mb-5 origin-bottom"
      />
      <h4
        className={`text-lg sm:text-xl font-bold mb-3 ${isDark ? "text-white" : "text-gray-900"}`}
      >
        {title}
      </h4>
      <p
        className={`text-sm sm:text-base leading-relaxed ${isDark ? "text-gray-400" : "text-gray-600"}`}
      >
        {description}
      </p>
    </div>
  );
}
