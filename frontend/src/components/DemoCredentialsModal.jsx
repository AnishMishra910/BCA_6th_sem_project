import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    X,
    Copy,
    Check,
    Users,
    FileText,
    Settings,
    Shield,
} from "lucide-react";
import { useTheme } from "../context/ThemeProvider";

const demoCredentials = {
    USER: [
        { email: "jamil_kreiger@yahoo.com", password: "password", verified: true },
        { email: "robyn_purdy95@yahoo.com", password: "password", verified: true },
        { email: "marshall.bailey@gmail.com", password: "password", verified: true },
        { email: "christian57@gmail.com", password: "password", verified: true },
        { email: "leta_christiansen@gmail.com", password: "password", verified: true },
    ],
    STAFF: [
        { email: "rylee34@gmail.com", password: "password", verified: true },
        { email: "eric_stiedemann72@hotmail.com", password: "password", verified: true },
        { email: "dora40@hotmail.com", password: "password", verified: true },
        { email: "eric.schinner@gmail.com", password: "password", verified: true },
        { email: "jerald_terry@yahoo.com", password: "password", verified: true },
    ],
    ADMIN: [
        { email: "margot39@yahoo.com", password: "password", verified: true },
        { email: "nick.spencer76@yahoo.com", password: "password", verified: true },
        { email: "caden_kessler@hotmail.com", password: "password", verified: true },
    ],
};

const tabs = [
    { id: "USER", label: "Citizen", icon: Users, color: "blue" },
    { id: "STAFF", label: "Staff", icon: FileText, color: "orange" },
    { id: "ADMIN", label: "Admin", icon: Settings, color: "red" },
];

export default function DemoCredentialsModal({
    isOpen,
    onClose,
    onSelectCredential,
}) {
    const [activeTab, setActiveTab] = useState("USER");
    const [copiedIndex, setCopiedIndex] = useState(null);
    const { theme } = useTheme();
    const isDark = theme === "dark";

    const handleCopyEmail = (email, index) => {
        navigator.clipboard.writeText(email);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    const handleSelectCredential = (cred) => {
        onSelectCredential(cred);
        onClose();
    };

    const getTabColor = (color) => {
        const colors = {
            blue: {
                active: isDark ? "bg-blue-500/20 border-blue-500" : "bg-blue-50 border-blue-600",
                text: isDark ? "text-blue-400" : "text-blue-600",
                badge: isDark ? "bg-blue-500/30" : "bg-blue-100",
                button: isDark ? "hover:bg-blue-500/10" : "hover:bg-blue-50",
                select: isDark ? "bg-blue-600 hover:bg-blue-700" : "bg-blue-600 hover:bg-blue-700",
            },
            orange: {
                active: isDark ? "bg-orange-500/20 border-orange-500" : "bg-orange-50 border-orange-600",
                text: isDark ? "text-orange-400" : "text-orange-600",
                badge: isDark ? "bg-orange-500/30" : "bg-orange-100",
                button: isDark ? "hover:bg-orange-500/10" : "hover:bg-orange-50",
                select: isDark ? "bg-orange-600 hover:bg-orange-700" : "bg-orange-600 hover:bg-orange-700",
            },
            red: {
                active: isDark ? "bg-red-500/20 border-red-500" : "bg-red-50 border-red-600",
                text: isDark ? "text-red-400" : "text-red-600",
                badge: isDark ? "bg-red-500/30" : "bg-red-100",
                button: isDark ? "hover:bg-red-500/10" : "hover:bg-red-50",
                select: isDark ? "bg-red-600 hover:bg-red-700" : "bg-red-600 hover:bg-red-700",
            },
        };
        return colors[color] || colors.blue;
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6`}
                    >
                        <div
                            className={`w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden ${isDark ? "bg-gray-900 border border-gray-800" : "bg-white border border-gray-100"
                                }`}
                        >
                            {/* Header */}
                            <div
                                className={`px-6 sm:px-8 py-6 sm:py-7 border-b ${isDark ? "border-gray-800 bg-gray-800/50" : "border-gray-100 bg-gray-50"
                                    }`}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <Shield className={`w-6 h-6 ${isDark ? "text-blue-400" : "text-blue-600"}`} />
                                        <div>
                                            <h2 className={`text-xl sm:text-2xl font-bold ${isDark ? "text-white" : "text-gray-900"}`}>
                                                Demo Credentials
                                            </h2>
                                            <p className={`text-xs sm:text-sm mt-0.5 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                                                Test the system with pre-configured accounts
                                            </p>
                                        </div>
                                    </div>
                                    <motion.button
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={onClose}
                                        className={`p-2 rounded-lg transition-colors ${isDark ? "hover:bg-gray-700" : "hover:bg-gray-100"
                                            }`}
                                    >
                                        <X className="w-6 h-6" />
                                    </motion.button>
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className={`px-6 sm:px-8 pt-6 sm:pt-8 flex gap-2 overflow-x-auto pb-2 border-b ${isDark ? "border-gray-800" : "border-gray-100"}`}>
                                {tabs.map((tab) => {
                                    const Icon = tab.icon;
                                    const colors = getTabColor(tab.color);
                                    const isActive = activeTab === tab.id;

                                    return (
                                        <motion.button
                                            key={tab.id}
                                            whileHover={{ y: -2 }}
                                            whileTap={{ y: 0 }}
                                            onClick={() => setActiveTab(tab.id)}
                                            className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium text-sm whitespace-nowrap border-2 transition-all ${isActive
                                                ? `${colors.active}`
                                                : isDark
                                                    ? "border-gray-700 text-gray-400 hover:border-gray-600"
                                                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                                                }`}
                                        >
                                            <Icon className="w-4 h-4" />
                                            {tab.label}
                                        </motion.button>
                                    );
                                })}
                            </div>

                            {/* Content */}
                            <div className="px-6 sm:px-8 py-6 sm:py-8 max-h-[60vh] overflow-y-auto">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={activeTab}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -10 }}
                                        transition={{ duration: 0.2 }}
                                        className="space-y-3"
                                    >
                                        {demoCredentials[activeTab].map((cred, idx) => {
                                            const tabData = tabs.find((t) => t.id === activeTab);
                                            const colors = getTabColor(tabData.color);
                                            const isCopied = copiedIndex === idx;

                                            return (
                                                <motion.div
                                                    key={idx}
                                                    initial={{ opacity: 0, x: -10 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: idx * 0.05 }}
                                                    className={`group p-4 sm:p-5 rounded-xl border-2 transition-all ${isDark
                                                        ? `border-gray-700 bg-gray-800/50 hover:bg-gray-800 hover:border-gray-600`
                                                        : `border-gray-200 bg-gray-50/50 hover:bg-gray-50 hover:border-gray-300`
                                                        }`}
                                                >
                                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                                                        {/* Credential Info */}
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <span
                                                                    className={`text-xs px-2.5 py-1 rounded-full font-semibold ${colors.badge} ${colors.text}`}
                                                                >
                                                                    {cred.verified ? "Verified" : "Unverified"}
                                                                </span>
                                                            </div>
                                                            <p
                                                                className={`text-sm font-mono break-all ${isDark ? "text-gray-300" : "text-gray-700"
                                                                    }`}
                                                            >
                                                                {cred.email}
                                                            </p>
                                                            <p
                                                                className={`text-sm font-mono mt-1 ${isDark ? "text-gray-400" : "text-gray-600"
                                                                    }`}
                                                            >
                                                                pwd: <span className="select-all">{cred.password}</span>
                                                            </p>
                                                        </div>

                                                        {/* Actions */}
                                                        <div className="flex gap-2 sm:gap-3">
                                                            <motion.button
                                                                whileHover={{ scale: 1.05 }}
                                                                whileTap={{ scale: 0.95 }}
                                                                onClick={() =>
                                                                    handleCopyEmail(cred.email, idx)
                                                                }
                                                                className={`p-2 rounded-lg transition-all ${isDark
                                                                    ? "bg-gray-700 hover:bg-gray-600 text-gray-300"
                                                                    : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                                                                    }`}
                                                                title="Copy email"
                                                            >
                                                                <AnimatePresence mode="wait">
                                                                    {isCopied ? (
                                                                        <motion.div
                                                                            key="check"
                                                                            initial={{ scale: 0 }}
                                                                            animate={{ scale: 1 }}
                                                                            exit={{ scale: 0 }}
                                                                        >
                                                                            <Check className="w-5 h-5 text-green-500" />
                                                                        </motion.div>
                                                                    ) : (
                                                                        <motion.div
                                                                            key="copy"
                                                                            initial={{ scale: 0 }}
                                                                            animate={{ scale: 1 }}
                                                                            exit={{ scale: 0 }}
                                                                        >
                                                                            <Copy className="w-5 h-5" />
                                                                        </motion.div>
                                                                    )}
                                                                </AnimatePresence>
                                                            </motion.button>

                                                            <motion.button
                                                                whileHover={{ scale: 1.05 }}
                                                                whileTap={{ scale: 0.95 }}
                                                                onClick={() => handleSelectCredential(cred)}
                                                                className={`px-4 py-2 rounded-lg font-semibold text-white text-sm transition-all ${colors.select
                                                                    }`}
                                                            >
                                                                Use This
                                                            </motion.button>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </motion.div>
                                </AnimatePresence>
                            </div>

                            {/* Footer */}
                            <div
                                className={`px-6 sm:px-8 py-4 sm:py-5 border-t text-center ${isDark ? "border-gray-800 bg-gray-800/30" : "border-gray-100 bg-gray-50"
                                    }`}
                            >
                                <p
                                    className={`text-xs sm:text-sm ${isDark ? "text-gray-400" : "text-gray-600"
                                        }`}
                                >
                                    💡 Select a credential above or copy the email to get started
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
