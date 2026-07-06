import { useState } from "react";
import { motion } from "framer-motion";
import {
  BadgeCheck, Shield, Award, QrCode, Search,
  ExternalLink, Clock, CalendarDays, User, Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useParams } from "react-router";

export default function VerifyCertificate() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [certId, setCertId] = useState(id || "");
  const [verified, setVerified] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleVerify = () => {
    if (certId.trim()) {
      setSearched(true);
      // Simulate verification
      setTimeout(() => setVerified(true), 800);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col">
      {/* Minimal header */}
      <header className="border-b border-white/[0.06]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 h-16 flex items-center">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5"
          >
            <div className="w-7 h-7 rounded-lg bg-[#7A0C12] flex items-center justify-center">
              <span className="text-white font-bold text-[10px]">C</span>
            </div>
            <span className="text-base font-semibold tracking-tight text-white">
              Cert<span className="text-[#7A0C12]">Hub</span>
            </span>
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-lg"
        >
          <div className="text-center mb-10">
            <div className="w-14 h-14 rounded-2xl bg-[#7A0C12]/10 flex items-center justify-center mx-auto mb-6">
              <BadgeCheck className="w-7 h-7 text-[#7A0C12]" />
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-white tracking-tight mb-2">
              Certificate Verification
            </h1>
            <p className="text-sm text-white/50">
              Enter the certificate ID to verify its authenticity
            </p>
          </div>

          {/* Search */}
          <div className="flex items-center gap-3 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                type="text"
                placeholder="Enter Certificate ID (e.g., CID-A8F3-4B2C)"
                value={certId}
                onChange={e => setCertId(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleVerify()}
                className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white/[0.04] border border-white/[0.06] text-sm text-white/70 placeholder:text-white/30 outline-none focus:border-[#7A0C12]/50 transition-colors"
              />
            </div>
            <Button
              onClick={handleVerify}
              disabled={!certId.trim()}
              className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-2xl h-12 px-6 font-medium"
            >
              Verify
            </Button>
          </div>

          {/* Result */}
          <AnimateResult verified={verified} searched={searched} />
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-6">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12 flex items-center justify-between">
          <p className="text-xs text-white/30">Powered by CertHub</p>
          <p className="text-xs text-white/20">Secure certificate verification</p>
        </div>
      </footer>
    </div>
  );
}

function AnimateResult({ verified, searched }: { verified: boolean; searched: boolean }) {
  if (!searched) return null;

  if (verified) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.02] p-8"
      >
        <div className="text-center mb-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
            className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4"
          >
            <BadgeCheck className="w-8 h-8 text-emerald-400" />
          </motion.div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-xs font-medium text-emerald-400">VALID CERTIFICATE</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-xl font-semibold text-white mb-1">Alex Johnson</h3>
            <p className="text-sm text-white/50">Completed Advanced Web Development</p>
          </div>

          <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] divide-y divide-white/[0.04]">
            {[
              { label: "Event", value: "Tech Summit 2026" },
              { label: "Date Issued", value: "June 15, 2026" },
              { label: "Organization", value: "Tech Academy" },
              { label: "Certificate ID", value: "CID-A8F3-4B2C", mono: true },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between px-4 py-3">
                <span className="text-sm text-white/40">{item.label}</span>
                <span className={`text-sm text-white/80 ${item.mono ? "font-mono text-xs" : ""}`}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>

          <div className="flex justify-center pt-2">
            <div className="w-20 h-20 rounded-xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
              <QrCode className="w-10 h-10 text-white/20" />
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl border border-red-500/20 bg-red-500/[0.02] p-8 text-center"
    >
      <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
        <Shield className="w-8 h-8 text-red-400" />
      </div>
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
        <span className="text-xs font-medium text-red-400">INVALID CERTIFICATE</span>
      </div>
      <p className="text-sm text-white/50 max-w-sm mx-auto">
        No valid certificate was found with this ID. Please double-check the certificate ID and try again.
      </p>
    </motion.div>
  );
}
