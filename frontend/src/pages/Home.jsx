/* eslint-disable no-unused-vars */
import { useTheme } from "../context/ThemeProvider";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Shield,
  Clock,
  Users,
  MapPin,
  FileText,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  MessageSquare,
  TrendingUp,
  Zap,
  Activity,
  Sparkles,
} from "lucide-react";
import { motion } from "framer-motion";

/* ====================== SHINY BUTTON STYLES ====================== */
const shinyButtonStyles = `
  @import url("https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,500&display=swap");

  @property --gradient-angle {
    syntax: "<angle>";
    initial-value: 0deg;
    inherits: false;
  }
  @property --gradient-angle-offset {
    syntax: "<angle>";
    initial-value: 0deg;
    inherits: false;
  }
  @property --gradient-percent {
    syntax: "<percentage>";
    initial-value: 5%;
    inherits: false;
  }
  @property --gradient-shine {
    syntax: "<color>";
    initial-value: white;
    inherits: false;
  }

  .shiny-cta {
    --shiny-cta-bg: #1e3a8a;
    --shiny-cta-bg-subtle: #1e40af;
    --shiny-cta-fg: #ffffff;
    --shiny-cta-highlight: #60a5fa;
    --shiny-cta-highlight-subtle: #93c5fd;
    --animation: gradient-angle linear infinite;
    --duration: 3s;
    --shadow-size: 2px;
    --transition: 800ms cubic-bezier(0.25, 1, 0.5, 1);

    isolation: isolate;
    position: relative;
    overflow: hidden;
    cursor: pointer;
    outline-offset: 4px;
    padding: 1rem 2rem;
    font-family: "Inter", sans-serif;
    font-size: 1rem;
    line-height: 1.2;
    font-weight: 600;
    border: 1px solid transparent;
    border-radius: 16px;
    color: var(--shiny-cta-fg);
    background: linear-gradient(var(--shiny-cta-bg), var(--shiny-cta-bg)) padding-box,
      conic-gradient(
        from calc(var(--gradient-angle) - var(--gradient-angle-offset)),
        transparent,
        var(--shiny-cta-highlight) var(--gradient-percent),
        var(--gradient-shine) calc(var(--gradient-percent) * 2),
        var(--shiny-cta-highlight) calc(var(--gradient-percent) * 3),
        transparent calc(var(--gradient-percent) * 4)
      ) border-box;
    box-shadow: inset 0 0 0 1px var(--shiny-cta-bg-subtle);
    transition: var(--transition);
    transition-property: --gradient-angle-offset, --gradient-percent, --gradient-shine, transform, box-shadow;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .shiny-cta::before,
  .shiny-cta::after,
  .shiny-cta .shiny-span::before {
    content: "";
    pointer-events: none;
    position: absolute;
    inset-inline-start: 50%;
    inset-block-start: 50%;
    translate: -50% -50%;
    z-index: -1;
  }

  .shiny-cta:active {
    translate: 0 1px;
  }

  .shiny-cta::before {
    --size: calc(100% - var(--shadow-size) * 3);
    --position: 2px;
    --space: calc(var(--position) * 2);
    width: var(--size);
    height: var(--size);
    background: radial-gradient(
      circle at var(--position) var(--position),
      white calc(var(--position) / 4),
      transparent 0
    ) padding-box;
    background-size: var(--space) var(--space);
    background-repeat: space;
    mask-image: conic-gradient(
      from calc(var(--gradient-angle) + 45deg),
      black,
      transparent 10% 90%,
      black
    );
    border-radius: inherit;
    opacity: 0.4;
    z-index: -1;
  }

  .shiny-cta::after {
    --animation: shimmer linear infinite;
    width: 100%;
    aspect-ratio: 1;
    background: linear-gradient(
      -50deg,
      transparent,
      var(--shiny-cta-highlight),
      transparent
    );
    mask-image: radial-gradient(circle at bottom, transparent 40%, black);
    opacity: 0.6;
  }

  .shiny-span {
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .shiny-span::before {
    --size: calc(100% + 1rem);
    width: var(--size);
    height: var(--size);
    box-shadow: inset 0 -1ex 2rem 4px var(--shiny-cta-highlight);
    opacity: 0;
    transition: opacity var(--transition);
    animation: calc(var(--duration) * 1.5) breathe linear infinite;
  }

  .shiny-cta,
  .shiny-cta::before,
  .shiny-cta::after {
    animation: var(--animation) var(--duration),
      var(--animation) calc(var(--duration) / 0.4) reverse paused;
    animation-composition: add;
  }

  .shiny-cta:is(:hover, :focus-visible) {
    --gradient-percent: 20%;
    --gradient-angle-offset: 95deg;
    --gradient-shine: var(--shiny-cta-highlight-subtle);
    transform: scale(1.04);
    box-shadow: 0 8px 30px -8px rgba(59, 130, 246, 0.5), inset 0 0 0 1px var(--shiny-cta-bg-subtle);
  }

  .shiny-cta:is(:hover, :focus-visible),
  .shiny-cta:is(:hover, :focus-visible)::before,
  .shiny-cta:is(:hover, :focus-visible)::after {
    animation-play-state: running;
  }

  .shiny-cta:is(:hover, :focus-visible) .shiny-span::before {
    opacity: 1;
  }

  /* Red variant for secondary shiny */
  .shiny-cta-red {
    --shiny-cta-bg: #7f1d1d;
    --shiny-cta-bg-subtle: #991b1b;
    --shiny-cta-highlight: #f87171;
    --shiny-cta-highlight-subtle: #fca5a5;
  }

  .shiny-cta-red:is(:hover, :focus-visible) {
    box-shadow: 0 8px 30px -8px rgba(239, 68, 68, 0.5), inset 0 0 0 1px var(--shiny-cta-bg-subtle);
  }

  @keyframes gradient-angle {
    to { --gradient-angle: 360deg; }
  }
  @keyframes shimmer {
    to { rotate: 360deg; }
  }
  @keyframes breathe {
    from, to { scale: 1; }
    50% { scale: 1.2; }
  }

  @keyframes pulse-slow {
    0%,100% { opacity:.5; transform:scale(1); }
    50% { opacity:.8; transform:scale(1.05); }
  }
  @keyframes pulse-delayed {
    0%,100% { opacity:.4; transform:scale(1); }
    50% { opacity:.7; transform:scale(1.08); }
  }
  .animate-pulse-slow { animation: pulse-slow 9s ease-in-out infinite; }
  .animate-pulse-delayed { animation: pulse-delayed 12s ease-in-out infinite 2s; }
`;

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const item = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function Home() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <div
      className={`min-h-screen transition-colors duration-500 ${isDark ? "bg-gray-950" : "bg-white"}`}
    >
      <style>{shinyButtonStyles}</style>

      {/* ====================== HERO SECTION ====================== */}
      <section className="relative min-h-[90vh] flex items-center justify-center px-4 overflow-hidden">
        <div className="absolute inset-0">
          <div
            className={`absolute inset-0 ${isDark ? "bg-gradient-to-br from-gray-900 via-gray-950 to-black" : "bg-gradient-to-br from-slate-50 via-white to-gray-50"}`}
          />

          {/* Subtle Orbs */}
          <div
            className={`absolute top-0 left-0 w-[500px] h-[500px] rounded-full blur-3xl opacity-60 animate-pulse-slow ${isDark ? "bg-gray-800/60" : "bg-blue-100/50"}`}
          />
          <div
            className={`absolute bottom-0 right-0 w-[600px] h-[600px] rounded-full blur-3xl opacity-50 animate-pulse-delayed ${isDark ? "bg-gray-800/40" : "bg-slate-100/60"}`}
          />

          {/* Grid Pattern */}
          <div
            className={`absolute inset-0 ${isDark ? "opacity-[0.025]" : "opacity-[0.035]"}`}
            style={{
              backgroundImage: `linear-gradient(${isDark ? "#fff" : "#000"} 1px,transparent 1px), linear-gradient(90deg,${isDark ? "#fff" : "#000"} 1px,transparent 1px)`,
              backgroundSize: "72px 72px",
            }}
          />

          {/* Animated Depth Orb */}
          <motion.div
            className="absolute -top-1/3 -right-1/3 w-[800px] h-[800px] bg-gradient-to-br from-red-500/10 to-transparent rounded-full blur-3xl"
            animate={{ x: [0, 60, 0], y: [0, -30, 0], scale: [1, 1.04, 1] }}
            transition={{
              duration: 18,
              repeat: Infinity,
              repeatType: "reverse",
              ease: "easeInOut",
            }}
          />
        </div>

        {/* Floating Background Icons */}
        {[
          { Icon: Shield, delay: 0, left: "7%", top: "22%", size: 68 },
          { Icon: MapPin, delay: 0.2, left: "86%", top: "18%", size: 72 },
          {
            Icon: AlertTriangle,
            delay: 0.45,
            left: "76%",
            top: "65%",
            size: 64,
          },
          { Icon: Users, delay: 0.75, left: "14%", top: "68%", size: 66 },
          { Icon: FileText, delay: 1.0, left: "88%", top: "35%", size: 58 },
          { Icon: BarChart3, delay: 1.25, left: "19%", top: "32%", size: 55 },
          { Icon: Clock, delay: 1.5, left: "80%", top: "52%", size: 60 },
        ].map((floatItem, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.6, y: 40 }}
            animate={{
              opacity: isDark ? 0.085 : 0.125,
              scale: 1,
              y: [0, -28, 0],
              rotate: [0, i % 2 === 0 ? 13 : -13, 0],
            }}
            transition={{
              opacity: { delay: floatItem.delay, duration: 1.2 },
              y: {
                delay: floatItem.delay + 0.7,
                duration: 8.5,
                repeat: Infinity,
                ease: "easeInOut",
              },
              rotate: {
                delay: floatItem.delay + 1.1,
                duration: 15,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }}
            className="absolute hidden md:block pointer-events-none"
            style={{ left: floatItem.left, top: floatItem.top }}
          >
            <floatItem.Icon
              className="text-red-500/70 drop-shadow-md"
              style={{ width: floatItem.size, height: floatItem.size }}
            />
          </motion.div>
        ))}

        <motion.div
          className="container mx-auto text-center relative z-10 max-w-5xl"
          initial="hidden"
          animate="visible"
          variants={container}
        >
          {/* Live Badge */}
          <motion.div variants={item}>
            <div
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border backdrop-blur-sm mb-8 shadow-sm ${isDark ? "bg-gray-900/80 border-gray-700 text-gray-200" : "bg-white/80 border-gray-200 text-gray-700"}`}
            >
              <div className="relative w-2 h-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-ping absolute" />
                <div className="w-2 h-2 bg-green-500 rounded-full" />
              </div>
              <span className="text-sm font-medium">
                Covering all 77 districts of Nepal • Live
              </span>
              <Sparkles
                className={`w-4 h-4 ${isDark ? "text-yellow-400" : "text-yellow-500"}`}
              />
            </div>
          </motion.div>

          {/* Hero Heading */}
          <motion.h1
            variants={item}
            className="text-4xl md:text-5xl lg:text-7xl font-extrabold tracking-[-0.03em] leading-[1.05] mb-6"
          >
            <span className={isDark ? "text-white" : "text-gray-900"}>
              Voice Your Concerns,
            </span>
            <br />
            <span className="inline-block bg-gradient-to-r from-red-600 via-orange-600 to-red-700 bg-clip-text text-transparent px-3 md:px-6 py-2 rounded-2xl">
              Drive Real Change
            </span>
          </motion.h1>

          <motion.p
            variants={item}
            className={`text-xl md:text-2xl mb-4 font-light ${isDark ? "text-gray-300" : "text-gray-700"}`}
          >
            Empowering Citizens for a Better Nepal
          </motion.p>

          <motion.p
            variants={item}
            className={`text-lg mb-12 max-w-3xl mx-auto leading-relaxed ${isDark ? "text-gray-400" : "text-gray-500"}`}
          >
            Real-time complaint tracking from community reports and official
            sources
          </motion.p>

          {/* ====================== CTA BUTTONS — SHINY ====================== */}
          <motion.div
            variants={item}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
          >
            {/* Primary — File a Complaint */}
            <Link to="/complaints">
              <button className="shiny-cta">
                <span className="shiny-span">
                  <FileText style={{ width: 20, height: 20 }} />
                  File a Complaint
                  <ArrowRight style={{ width: 20, height: 20 }} />
                </span>
              </button>
            </Link>

            {/* Secondary — Report an Incident (red variant) */}
            <Link to="/complaints">
              <button className="shiny-cta shiny-cta-red">
                <span className="shiny-span">
                  <AlertTriangle style={{ width: 20, height: 20 }} />
                  Report an Incident
                </span>
              </button>
            </Link>
          </motion.div>

          {/* Feature Pills */}
          <motion.div
            variants={item}
            className="flex flex-wrap gap-3 justify-center"
          >
            <FeaturePill
              icon={Activity}
              text="Real-time Updates"
              color={isDark ? "green" : "green-light"}
            />
            <FeaturePill
              icon={Zap}
              text="AI-Powered Insights"
              color={isDark ? "blue" : "blue-light"}
            />
            <FeaturePill
              icon={Users}
              text="Community Powered"
              color={isDark ? "orange" : "orange-light"}
            />
          </motion.div>
        </motion.div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[var(--background)] to-transparent pointer-events-none" />
      </section>

      {/* ====================== STATS SECTION ====================== */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={container}
        className={`py-20 px-4 ${isDark ? "bg-gray-900/40" : "bg-gray-50"}`}
      >
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { number: "5,247+", label: "Total Complaints" },
              { number: "3,891", label: "Resolved" },
              { number: "77", label: "Districts" },
              { number: "89%", label: "Success Rate" },
            ].map((s, i) => (
              <motion.div key={i} variants={fadeUp}>
                <StatCard number={s.number} label={s.label} isDark={isDark} />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ====================== FEATURES SECTION ====================== */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={container}
        className={`py-20 px-4 ${isDark ? "bg-gray-950" : "bg-white"}`}
      >
        <div className="container mx-auto max-w-6xl">
          <motion.div variants={item} className="text-center mb-16">
            <h2
              className={`text-4xl md:text-5xl font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              Why Choose ComplaintHub?
            </h2>
            <p
              className={`text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Transparent and effective complaint management system
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Shield,
                title: "Secure & Anonymous",
                desc: "Your privacy is our priority. File complaints securely and anonymously without fear.",
              },
              {
                icon: Clock,
                title: "Real-Time Tracking",
                desc: "Track your complaint status from submission to resolution with live updates.",
              },
              {
                icon: Users,
                title: "Community Driven",
                desc: "Join thousands of citizens working together to make Nepal better.",
              },
            ].map((f, i) => (
              <motion.div key={i} variants={fadeUp} className="h-full">
                <FeatureCard
                  icon={f.icon}
                  title={f.title}
                  description={f.desc}
                  isDark={isDark}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ====================== HOW IT WORKS ====================== */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={container}
        className={`py-20 px-4 ${isDark ? "bg-gray-900/40" : "bg-gray-50"}`}
      >
        <div className="container mx-auto max-w-6xl">
          <motion.div variants={item} className="text-center mb-16">
            <h2
              className={`text-4xl md:text-5xl font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              How It Works
            </h2>
            <p
              className={`text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Report your issues in three simple steps
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                icon: FileText,
                title: "File Your Complaint",
                desc: "Submit your complaint with details, location, and photos.",
              },
              {
                step: "2",
                icon: BarChart3,
                title: "Track Progress",
                desc: "Get real-time updates as authorities work on your complaint.",
              },
              {
                step: "3",
                icon: CheckCircle,
                title: "Get Resolution",
                desc: "Provide feedback after resolution to improve accountability.",
              },
            ].map((s, i) => (
              <motion.div key={i} variants={fadeUp} className="h-full">
                <StepCard
                  step={s.step}
                  icon={s.icon}
                  title={s.title}
                  description={s.desc}
                  isDark={isDark}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ====================== CATEGORIES ====================== */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={container}
        className={`py-20 px-4 ${isDark ? "bg-gray-950" : "bg-white"}`}
      >
        <div className="container mx-auto max-w-6xl">
          <motion.div variants={item} className="text-center mb-16">
            <h2
              className={`text-4xl md:text-5xl font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              Complaint Categories
            </h2>
            <p
              className={`text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Report issues across various sectors
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[
              { title: "Infrastructure", icon: "🏗️", count: "1,234" },
              { title: "Public Services", icon: "🏛️", count: "892" },
              { title: "Environment", icon: "🌳", count: "567" },
              { title: "Healthcare", icon: "🏥", count: "445" },
              { title: "Roads & Transport", icon: "🚗", count: "678" },
              { title: "Water Supply", icon: "💧", count: "389" },
              { title: "Electricity", icon: "⚡", count: "234" },
              { title: "Others", icon: "📋", count: "808" },
            ].map((c, i) => (
              <motion.div key={i} variants={fadeUp} className="h-full">
                <CategoryCard
                  title={c.title}
                  icon={c.icon}
                  count={c.count}
                  isDark={isDark}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ====================== RECENT COMPLAINTS ====================== */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={container}
        className={`py-20 px-4 ${isDark ? "bg-gray-900/40" : "bg-gray-50"}`}
      >
        <div className="container mx-auto max-w-6xl">
          <motion.div
            variants={item}
            className="flex justify-between items-center mb-12"
          >
            <div>
              <h2
                className={`text-4xl font-bold mb-2 ${isDark ? "text-white" : "text-gray-900"}`}
              >
                Recent Complaints
              </h2>
              <p
                className={`text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
              >
                Latest issues from the community
              </p>
            </div>
            <Link to="/complaints">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300 ${isDark ? "bg-gray-800 hover:bg-gray-700 text-white" : "bg-white hover:bg-gray-100 text-gray-900 border border-gray-200"}`}
              >
                View All <ArrowRight className="w-4 h-4" />
              </motion.button>
            </Link>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                title: "Potholes on Ring Road causing accidents",
                location: "Kathmandu, Bagmati",
                category: "Infrastructure",
                status: "In Progress",
                time: "2 hours ago",
              },
              {
                title: "Garbage management crisis in tourist areas",
                location: "Pokhara, Gandaki",
                category: "Environment",
                status: "Acknowledged",
                time: "5 hours ago",
              },
              {
                title: "Water shortage affecting thousands",
                location: "Biratnagar, Koshi",
                category: "Water Supply",
                status: "Resolved",
                time: "1 day ago",
              },
              {
                title: "Frequent power cuts disrupting businesses",
                location: "Bhaktapur, Bagmati",
                category: "Electricity",
                status: "Under Review",
                time: "3 hours ago",
              },
            ].map((c, i) => (
              <motion.div key={i} variants={fadeUp} className="h-full">
                <ComplaintCard {...c} isDark={isDark} />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ====================== IMPACT SECTION ====================== */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={container}
        className={`py-20 px-4 ${isDark ? "bg-gray-950" : "bg-white"}`}
      >
        <div className="container mx-auto max-w-6xl">
          <motion.div variants={item} className="text-center mb-16">
            <h2
              className={`text-4xl md:text-5xl font-bold mb-4 ${isDark ? "text-white" : "text-gray-900"}`}
            >
              Our Impact
            </h2>
            <p
              className={`text-lg ${isDark ? "text-gray-400" : "text-gray-600"}`}
            >
              Making a difference in communities across Nepal
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: TrendingUp,
                number: "74%",
                title: "Response Rate",
                desc: "Complaints receive official response within 48 hours",
              },
              {
                icon: Users,
                number: "12,450+",
                title: "Active Users",
                desc: "Citizens actively using the platform",
              },
              {
                icon: CheckCircle,
                number: "15 days",
                title: "Avg. Resolution",
                desc: "Average time to resolve complaints",
              },
            ].map((c, i) => (
              <motion.div key={i} variants={fadeUp} className="h-full">
                <ImpactCard
                  icon={c.icon}
                  number={c.number}
                  title={c.title}
                  description={c.desc}
                  isDark={isDark}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ====================== FINAL CTA ====================== */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={container}
        className={`py-20 px-4 ${isDark ? "bg-gray-900/40" : "bg-gray-50"}`}
      >
        <motion.div
          variants={item}
          className={`container mx-auto max-w-4xl rounded-3xl p-12 text-center border shadow-xl relative overflow-hidden ${isDark ? "bg-gradient-to-br from-red-950/40 via-gray-900 to-gray-950 border-red-900/30" : "bg-gradient-to-br from-red-50 via-white to-orange-50/50 border-red-100"}`}
        >
          <div
            className={`absolute -top-20 -right-20 w-64 h-64 rounded-full blur-3xl pointer-events-none ${isDark ? "bg-red-600/10" : "bg-red-300/20"}`}
          />
          <div
            className={`absolute -bottom-20 -left-20 w-64 h-64 rounded-full blur-3xl pointer-events-none ${isDark ? "bg-orange-600/8" : "bg-orange-200/20"}`}
          />

          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="relative z-10 inline-block mb-6"
          >
            <AlertTriangle
              className={`w-16 h-16 mx-auto ${isDark ? "text-red-400" : "text-red-500"}`}
            />
          </motion.div>

          <h2
            className={`text-4xl font-bold mb-4 relative z-10 ${isDark ? "text-white" : "text-gray-900"}`}
          >
            See a Problem? Report It Now
          </h2>
          <p
            className={`text-xl mb-8 relative z-10 ${isDark ? "text-gray-300" : "text-gray-600"}`}
          >
            Your voice can make a difference. Join us today in building a better
            Nepal.
          </p>

          <Link to="/complaints" className="relative z-10 inline-block">
            <button className="shiny-cta shiny-cta-red">
              <span className="shiny-span">
                File Your Complaint Now
                <ArrowRight style={{ width: 20, height: 20 }} />
              </span>
            </button>
          </Link>
        </motion.div>
      </motion.section>
    </div>
  );
}

/* ====================== SUB COMPONENTS ====================== */

function FeaturePill({ icon: Icon, text, color }) {
  const map = {
    green: "bg-green-500/10 text-green-400 border-green-500/20",
    "green-light": "bg-green-500/15 text-green-600 border-green-500/25",
    blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    "blue-light": "bg-blue-500/15 text-blue-600 border-blue-500/25",
    orange: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    "orange-light": "bg-orange-500/15 text-orange-600 border-orange-500/25",
  };
  return (
    <motion.div
      whileHover={{ scale: 1.06 }}
      className={`flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-sm cursor-default ${map[color]}`}
    >
      <Icon className="w-4 h-4" />
      <span className="text-sm font-medium">{text}</span>
    </motion.div>
  );
}

function StatCard({ number, label, isDark }) {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.03 }}
      className={`p-8 rounded-2xl border h-full flex flex-col justify-center items-center text-center transition-all duration-300 hover:shadow-lg ${isDark ? "bg-gray-800/80 border-gray-700" : "bg-white border-gray-200 shadow-sm"}`}
    >
      <div
        className={`text-4xl font-bold bg-clip-text text-transparent mb-3 ${isDark ? "bg-gradient-to-r from-red-500 to-orange-600" : "bg-gradient-to-r from-red-600 to-orange-500"}`}
      >
        {number}
      </div>
      <div
        className={`text-sm font-medium ${isDark ? "text-gray-400" : "text-gray-600"}`}
      >
        {label}
      </div>
    </motion.div>
  );
}

function FeatureCard({ icon: Icon, title, description, isDark }) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      className={`group p-8 rounded-2xl border h-full flex flex-col transition-all duration-300 hover:shadow-xl ${isDark ? "bg-gray-800/80 border-gray-700 hover:border-gray-600" : "bg-white border-gray-200 shadow-sm hover:border-gray-300"}`}
    >
      <div
        className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 ${isDark ? "bg-gradient-to-br from-red-600 to-red-700" : "bg-gradient-to-br from-red-500 to-red-600"}`}
      >
        <Icon className="w-7 h-7 text-white" />
      </div>
      <h3
        className={`text-xl font-semibold mb-3 ${isDark ? "text-white" : "text-gray-900"}`}
      >
        {title}
      </h3>
      <p className={`flex-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
        {description}
      </p>
    </motion.div>
  );
}

function StepCard({ step, icon: Icon, title, description, isDark }) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      className={`relative text-center p-8 rounded-2xl border h-full flex flex-col transition-all duration-300 hover:shadow-xl ${isDark ? "bg-gray-800/80 border-gray-700" : "bg-white border-gray-200 shadow-sm"}`}
    >
      <div
        className={`absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg ${isDark ? "bg-gradient-to-br from-red-600 to-red-700" : "bg-gradient-to-br from-red-500 to-red-600"}`}
      >
        {step}
      </div>
      <div
        className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 mx-auto ${isDark ? "bg-red-600/10" : "bg-red-50"}`}
      >
        <Icon
          className={`w-7 h-7 ${isDark ? "text-red-500" : "text-red-600"}`}
        />
      </div>
      <h3
        className={`text-xl font-semibold mb-3 ${isDark ? "text-white" : "text-gray-900"}`}
      >
        {title}
      </h3>
      <p className={`flex-1 ${isDark ? "text-gray-400" : "text-gray-600"}`}>
        {description}
      </p>
    </motion.div>
  );
}

function CategoryCard({ title, icon, count, isDark }) {
  return (
    <motion.button
      whileHover={{ y: -4, scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      className={`group p-6 rounded-2xl border h-full flex flex-col items-start transition-all duration-300 hover:shadow-lg w-full ${isDark ? "bg-gray-800/80 border-gray-700 hover:border-gray-600" : "bg-white border-gray-200 hover:border-gray-300 shadow-sm"}`}
    >
      <div className="text-4xl mb-4">{icon}</div>
      <h4
        className={`font-semibold mb-1 text-base ${isDark ? "text-white" : "text-gray-900"}`}
      >
        {title}
      </h4>
      <p
        className={`text-sm mt-auto ${isDark ? "text-gray-500" : "text-gray-500"}`}
      >
        {count} complaints
      </p>
    </motion.button>
  );
}

function ComplaintCard({ title, location, category, status, time, isDark }) {
  const statusStyle = {
    Resolved: "text-green-600 bg-green-600/10 border border-green-500/20",
    "In Progress": "text-blue-600 bg-blue-600/10 border border-blue-500/20",
    "Under Review":
      "text-yellow-600 bg-yellow-600/10 border border-yellow-500/20",
    Acknowledged: "text-gray-600 bg-gray-600/10 border border-gray-500/20",
  };

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.015 }}
      className={`p-6 rounded-2xl border h-full flex flex-col transition-all duration-300 hover:shadow-xl ${isDark ? "bg-gray-800/80 border-gray-700 hover:border-gray-600" : "bg-white border-gray-200 hover:border-gray-300 shadow-sm"}`}
    >
      <div className="flex items-start justify-between mb-4 gap-3">
        <h4
          className={`font-semibold text-base leading-snug ${isDark ? "text-white" : "text-gray-900"}`}
        >
          {title}
        </h4>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${statusStyle[status] || statusStyle["Acknowledged"]}`}
        >
          {status}
        </span>
      </div>

      <div className="flex items-center gap-4 mb-4 flex-wrap">
        <span
          className={`flex items-center gap-1.5 text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}
        >
          <MapPin className="w-3.5 h-3.5" /> {location}
        </span>
        <span
          className={`flex items-center gap-1.5 text-sm ${isDark ? "text-gray-400" : "text-gray-500"}`}
        >
          <MessageSquare className="w-3.5 h-3.5" /> {category}
        </span>
      </div>

      <p
        className={`text-xs mt-auto ${isDark ? "text-gray-600" : "text-gray-400"}`}
      >
        {time}
      </p>
    </motion.div>
  );
}

function ImpactCard({ icon: Icon, number, title, description, isDark }) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      className={`group p-8 rounded-2xl border h-full flex flex-col text-center transition-all duration-300 hover:shadow-xl ${isDark ? "bg-gray-800/80 border-gray-700" : "bg-white border-gray-200 shadow-sm"}`}
    >
      <div
        className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 mx-auto ${isDark ? "bg-red-600/10" : "bg-red-50"}`}
      >
        <Icon
          className={`w-7 h-7 ${isDark ? "text-red-500" : "text-red-600"}`}
        />
      </div>
      <div
        className={`text-4xl font-bold bg-clip-text text-transparent mb-3 ${isDark ? "bg-gradient-to-r from-red-500 to-orange-600" : "bg-gradient-to-r from-red-600 to-orange-500"}`}
      >
        {number}
      </div>
      <h3
        className={`text-xl font-semibold mb-2 ${isDark ? "text-white" : "text-gray-900"}`}
      >
        {title}
      </h3>
      <p
        className={`flex-1 text-sm ${isDark ? "text-gray-400" : "text-gray-600"}`}
      >
        {description}
      </p>
    </motion.div>
  );
}
