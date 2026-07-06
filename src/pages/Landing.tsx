import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useInView, AnimatePresence } from "framer-motion";
import { 
  ArrowRight, Award, BadgeCheck, Check, ChevronDown, 
  Crown, Download, Eye, FileText, Layers, Mail,
  QrCode, Shield, Upload, Users, Zap, 
  Layout, Palette, Share2, Image, 
  BarChart3, CalendarDays, Minus, Plus, Sparkles,
  Github, Twitter, Linkedin
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";
import Navbar from "@/components/Navbar";

// ─── Motion Variants ──────────────────────────────────────────────────────

const ease = [0.16, 1, 0.3, 1] as const;

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08, ease },
  }),
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

// ─── Section Wrapper ──────────────────────────────────────────────────────

function Section({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`py-32 lg:py-40 ${className}`}>
      <div className="max-w-[1400px] mx-auto px-6 lg:px-24">
        {children}
      </div>
    </section>
  );
}

// ─── Counter ───────────────────────────────────────────────────────────────

function AnimatedCounter({ end, suffix = "", duration = 2 }: { end: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let startTime: number;
    const animate = (time: number) => {
      if (!startTime) startTime = time;
      const elapsed = (time - startTime) / 1000;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [isInView, end, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {count}{suffix}
    </span>
  );
}

// ─── FAQ Item ──────────────────────────────────────────────────────────────

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between py-6 text-left group"
      >
        <span className="text-base lg:text-lg font-medium text-foreground/90 pr-4">{question}</span>
        <Minus className={`w-4 h-4 text-foreground/40 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-0" : "rotate-90 opacity-0 hidden"}`} />
        <Plus className={`w-4 h-4 text-foreground/40 shrink-0 transition-transform duration-300 ${isOpen ? "hidden" : "block"}`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease }}
            className="overflow-hidden"
          >
            <p className="pb-6 text-foreground/50 text-sm leading-relaxed max-w-2xl">{answer}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Pricing Card ──────────────────────────────────────────────────────────

function PricingCard({
  name,
  price,
  description,
  features,
  highlighted = false,
  cta,
}: {
  name: string;
  price: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  cta: string;
}) {
  const navigate = useNavigate();
  return (
    <motion.div
      variants={fadeInUp}
      className={`relative rounded-2xl p-8 lg:p-10 border ${
        highlighted
          ? "border-primary bg-primary/5"
          : "border-border bg-card"
      }`}
    >
      {highlighted && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-primary-foreground bg-primary px-4 py-1.5 rounded-full">
            Most Popular
          </span>
        </div>
      )}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground mb-1">{name}</h3>
        <p className="text-sm text-foreground/40">{description}</p>
      </div>
      <div className="mb-8">
        <span className="text-4xl lg:text-5xl font-bold text-foreground">{price}</span>
        {price !== "Custom" && <span className="text-foreground/40 text-sm ml-1">/month</span>}
      </div>
      <Button
        onClick={() => navigate("/auth")}
        className={`w-full rounded-xl h-11 text-sm font-medium mb-8 ${
          highlighted
            ? "bg-primary hover:bg-primary/90 text-primary-foreground"
            : "border-border text-foreground/80 hover:text-foreground hover:bg-muted"
        }`}
        variant={highlighted ? "default" : "outline"}
      >
        {cta}
      </Button>
      <ul className="space-y-3.5">
        {features.map((feature, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-foreground/60">
            <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            {feature}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

// ─── Feature Card ──────────────────────────────────────────────────────────

function FeatureCard({
  icon: Icon,
  title,
  description,
  index = 0,
}: {
  icon: any;
  title: string;
  description: string;
  index?: number;
}) {
  return (
    <motion.div
      variants={fadeInUp}
      custom={index}
      className="group relative p-8 lg:p-10 rounded-2xl border border-border bg-card hover:bg-muted transition-all duration-300"
    >
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors duration-300">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <h3 className="text-base lg:text-lg font-semibold text-foreground mb-3">{title}</h3>
      <p className="text-sm text-foreground/50 leading-relaxed">{description}</p>
    </motion.div>
  );
}

// ─── Step Card ─────────────────────────────────────────────────────────────

function StepCard({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <motion.div variants={fadeInUp} className="relative pl-16 lg:pl-20">
      <div className="absolute left-0 top-0">
        <span className="text-2xl lg:text-3xl font-bold text-primary">{number}</span>
        <div className="w-px h-full bg-border mt-4" />
      </div>
      <h3 className="text-lg lg:text-xl font-semibold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-foreground/50 leading-relaxed max-w-sm">{description}</p>
    </motion.div>
  );
}

// ─── Section Heading ───────────────────────────────────────────────────────

function SectionHeading({ label, title, description }: { label: string; title: string; description: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease }}
      className="max-w-xl mb-16 lg:mb-20"
    >
      <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary mb-4 block">
        {label}
      </span>
      <h2 className="text-3xl lg:text-4xl font-bold text-foreground tracking-tight mb-4">
        {title}
      </h2>
      <p className="text-sm lg:text-base text-foreground/50 leading-relaxed">
        {description}
      </p>
    </motion.div>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-24 py-16 lg:py-20">
        <div className="grid grid-cols-12 gap-8 lg:gap-12">
          <div className="col-span-12 lg:col-span-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xs">C</span>
              </div>
              <span className="text-lg font-semibold text-foreground">
                Cert<span className="text-primary">Hub</span>
              </span>
            </div>
            <p className="text-sm text-foreground/40 leading-relaxed max-w-xs">
              The professional platform for creating, managing, and verifying digital certificates at scale.
            </p>
            <div className="flex items-center gap-4 mt-8">
              {[Twitter, Github, Linkedin].map((Icon, i) => (
                <button key={i} className="w-8 h-8 rounded-lg border border-border flex items-center justify-center text-foreground/30 hover:text-foreground hover:border-border transition-all duration-200">
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
          {[
            { title: "Product", links: ["Features", "Pricing", "Templates", "Integrations"] },
            { title: "Resources", links: ["Documentation", "API", "Blog", "Support"] },
            { title: "Company", links: ["About", "Careers", "Privacy", "Terms"] },
          ].map((col) => (
            <div key={col.title} className="col-span-6 lg:col-span-2 lg:col-start-6">
              <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-foreground/60 mb-6">
                {col.title}
              </h4>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-foreground/40 hover:text-foreground transition-colors duration-200">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 pt-8 border-t border-border flex flex-col lg:flex-row items-center justify-between gap-4">
          <p className="text-xs text-foreground/30">
            © 2026 CertHub. All rights reserved.
          </p>
          <p className="text-xs text-foreground/20">
            Built for modern certificate management.
          </p>
        </div>
      </div>
    </footer>
  );
}

// ─── Mockup Components ────────────────────────────────────────────────────

function DashboardMockup() {
  return (
    <div className="relative w-full rounded-2xl border border-border bg-background overflow-hidden shadow-2xl shadow-black/20">
      {/* Top bar */}
      <div className="flex items-center gap-2 px-4 h-10 border-b border-border">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
          <div className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
          <div className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
        </div>
        <div className="flex-1 flex justify-center">
          <div className="w-32 h-5 rounded-md bg-muted" />
        </div>
      </div>
      {/* Dashboard content */}
      <div className="p-5 lg:p-6 space-y-4">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Certificates", value: "2,847" },
            { label: "Templates", value: "24" },
            { label: "Verified", value: "99.8%" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl border border-border bg-card p-4">
              <div className="text-[10px] text-foreground/40 mb-1.5">{stat.label}</div>
              <div className="text-lg font-semibold text-foreground">{stat.value}</div>
            </div>
          ))}
        </div>
        {/* Chart area */}
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="text-xs text-foreground/60 font-medium">Issued This Month</div>
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              <span className="text-[10px] text-foreground/40">+12.5%</span>
            </div>
          </div>
          {/* Mini chart bars */}
          <div className="flex items-end gap-1.5 h-20">
            {[35, 45, 30, 55, 40, 65, 50, 70, 60, 80, 75, 90].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-sm bg-gradient-to-t from-primary/60 to-primary/20"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
        {/* Recent activity */}
        <div className="space-y-2">
          {[
            { name: "Workshop Cert", status: "Issued", time: "2m ago" },
            { name: "Training Cert", status: "Pending", time: "15m ago" },
            { name: "Seminar Cert", status: "Verified", time: "1h ago" },
          ].map((item) => (
            <div key={item.name} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted">
              <div className="flex items-center gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-foreground/20" />
                <span className="text-xs text-foreground/70">{item.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                  item.status === "Issued" ? "bg-green-500/10 text-green-400" :
                  item.status === "Verified" ? "bg-blue-500/10 text-blue-400" :
                  "bg-yellow-500/10 text-yellow-400"
                }`}>
                  {item.status}
                </span>
                <span className="text-[10px] text-foreground/30">{item.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CertificateCard() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.5, ease }}
      className="absolute -bottom-8 -right-4 lg:-bottom-12 lg:-right-8 w-44 lg:w-56 rounded-xl border border-border bg-card p-4 shadow-xl shadow-black/20"
    >
      <div className="flex items-center gap-2 mb-3">
        <Award className="w-3.5 h-3.5 text-primary" />
        <span className="text-[10px] font-medium text-foreground/70">Certificate</span>
      </div>
      <div className="w-full aspect-[1.4/1] rounded-lg bg-muted mb-3 flex items-center justify-center border border-border/50">
        <Award className="w-6 h-6 text-foreground/20" />
      </div>
      <div className="space-y-1.5">
        <div className="h-2 rounded bg-muted w-3/4" />
        <div className="h-2 rounded bg-muted/50 w-1/2" />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <QrCode className="w-5 h-5 text-foreground/20" />
        <span className="text-[8px] text-foreground/30">CID-8A3F • Valid</span>
      </div>
    </motion.div>
  );
}

// ─── Templates Mockup ──────────────────────────────────────────────────────

function TemplatesShowcase() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
      {[
        { label: "Professional", color: "from-zinc-800 to-zinc-900", icon: FileText },
        { label: "Academic", color: "from-primary/20 to-primary/5", icon: Award },
        { label: "Modern", color: "from-zinc-800 to-zinc-900", icon: Layout },
        { label: "Event", color: "from-primary/20 to-primary/5", icon: Sparkles },
      ].map((t, i) => {
        const Icon = t.icon;
        return (
          <motion.div
            key={t.label}
            variants={fadeInUp}
            custom={i}
            className="group relative aspect-[1.3/1] rounded-xl border border-border bg-gradient-to-br overflow-hidden cursor-pointer"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${t.color} opacity-60`} />
            <div className="relative z-10 p-4 flex flex-col h-full">
              <Icon className="w-5 h-5 text-foreground/30 group-hover:text-foreground/60 transition-colors" />
              <div className="mt-auto">
                <span className="text-xs font-medium text-foreground/70">{t.label}</span>
                <div className="flex items-center gap-1 mt-1">
                  <div className="w-1 h-1 rounded-full bg-primary" />
                  <span className="text-[9px] text-foreground/30">Certificate</span>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Hero ──────────────────────────────────────────────────────────────────

function Hero() {
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const y = useTransform(scrollYProgress, [0, 1], [0, 100]);

  return (
    <motion.section
      ref={ref}
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{ opacity }}
    >
      {/* Background grid - subtle pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />

      {/* Ambient glow */}
      <div className="absolute top-1/4 -right-32 w-[400px] h-[400px] rounded-full bg-primary/5 blur-[120px]" />
      <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] rounded-full bg-primary/3 blur-[120px]" />

      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-6 lg:px-24 pt-24 lg:pt-32 pb-20">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease }}
            className="lg:col-span-6"
            style={{ y }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-border bg-card mb-8">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs text-foreground/50">AI-Powered Certificate Platform</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground tracking-tight leading-[1.05] mb-6">
              Create & Verify
              <br />
              <span className="text-primary">Digital Certificates</span>
              <br />
              at Scale
            </h1>

            <p className="text-base lg:text-lg text-foreground/50 leading-relaxed max-w-lg mb-10">
              The all-in-one platform for issuing, managing, and verifying digital certificates. 
              Generate hundreds of personalized certificates in minutes, not hours.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Button
                onClick={() => navigate("/auth")}
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-7 lg:px-8 h-12 lg:h-14 text-sm lg:text-base font-medium transition-all duration-200 shadow-lg shadow-primary/20"
              >
                Start Free Trial
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button
                onClick={() => navigate("/auth")}
                variant="outline"
                className="border-border text-foreground/70 hover:text-foreground hover:bg-muted rounded-xl px-7 lg:px-8 h-12 lg:h-14 text-sm lg:text-base font-medium"
              >
                View Demo
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 mt-14 lg:mt-16">
              {[
                { label: "Certificates Issued", end: 50000, suffix: "+" },
                { label: "Active Organizations", end: 1200, suffix: "+" },
                { label: "Templates Available", end: 200, suffix: "+" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl lg:text-3xl font-bold text-foreground">
                    <AnimatedCounter end={stat.end} suffix={stat.suffix} />
                  </div>
                  <div className="text-xs lg:text-sm text-foreground/40 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease }}
            className="lg:col-span-6 relative"
            style={{ y }}
          >
            <div className="relative">
              <div className="absolute -top-20 -right-20 w-[300px] h-[300px] opacity-[0.04]">
                <svg viewBox="0 0 200 200" className="w-full h-full">
                  <path d="M0,100 C40,60 60,140 100,100 C140,60 160,140 200,100" stroke="#7A0C12" strokeWidth="2" fill="none" />
                  <path d="M0,120 C40,80 60,160 100,120 C140,80 160,160 200,120" stroke="#7A0C12" strokeWidth="1" fill="none" opacity="0.5" />
                </svg>
              </div>

              <DashboardMockup />
              <CertificateCard />
            </div>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
}

// ─── Trust Bar ─────────────────────────────────────────────────────────────

function TrustBar() {
  return (
    <div className="border-y border-border py-12 lg:py-14">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-24">
        <p className="text-xs text-foreground/30 text-center uppercase tracking-[0.15em] mb-8">
          Trusted by leading organizations
        </p>
        <div className="flex flex-wrap items-center justify-center gap-8 lg:gap-16">
          {["University", "Institute", "Academy", "Organization", "College", "School"].map((name, i) => (
            <div key={name} className="flex items-center gap-2 text-foreground/20 hover:text-foreground/40 transition-colors">
              <Award className="w-5 h-5" />
              <span className="text-sm font-medium">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Features Section ─────────────────────────────────────────────────────

function Features() {
  const features = [
    { icon: Layout, title: "Template Editor", description: "Design beautiful certificates with our intuitive drag-and-drop editor. No design skills required." },
    { icon: Users, title: "Bulk Generation", description: "Create hundreds of personalized certificates at once from a CSV or Excel import." },
    { icon: QrCode, title: "QR Verification", description: "Each certificate gets a unique QR code for instant verification." },
    { icon: Mail, title: "Auto Delivery", description: "Send certificates automatically via email with customizable templates." },
    { icon: Shield, title: "Secure Storage", description: "All certificates are stored securely with blockchain-grade verification." },
    { icon: BarChart3, title: "Advanced Analytics", description: "Track issuance, verification rates, and engagement with detailed analytics." },
    { icon: Palette, title: "Custom Branding", description: "Add your logo, colors, and signature to create branded certificates." },
    { icon: Download, title: "Multi-Format Export", description: "Export certificates as PDF, PNG, or batch download as ZIP." },
    { icon: Upload, title: "Template Library", description: "Choose from 200+ professionally designed templates or upload your own." },
  ];

  return (
    <Section id="features">
      <SectionHeading
        label="Features"
        title="Everything you need for certificate management"
        description="From design to delivery, CertHub provides a complete toolkit for managing digital certificates at any scale."
      />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5"
      >
        {features.map((feature, i) => (
          <FeatureCard key={feature.title} {...feature} index={i} />
        ))}
      </motion.div>
    </Section>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────

function HowItWorks() {
  return (
    <Section id="how-it-works">
      <SectionHeading
        label="How It Works"
        title="Create certificates in 4 simple steps"
        description="No design experience needed. Our intuitive platform guides you through every step."
      />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12"
      >
        <StepCard
          number="01"
          title="Choose a Template"
          description="Select from our library of professionally designed templates or upload your own design."
        />
        <StepCard
          number="02"
          title="Add Participants"
          description="Import participant data from Excel, CSV, or add manually. Certificates auto-populate."
        />
        <StepCard
          number="03"
          title="Generate & Customize"
          description="Preview and generate all certificates with a click. Customize with AI-powered suggestions."
        />
        <StepCard
          number="04"
          title="Deliver & Verify"
          description="Send via email, download as PDF/PNG, and let recipients verify with QR codes."
        />
      </motion.div>
    </Section>
  );
}

// ─── Dashboard Preview Section ─────────────────────────────────────────────

function DashboardPreview() {
  return (
    <Section className="bg-card/50">
      <SectionHeading
        label="Dashboard"
        title="Full control at your fingertips"
        description="Monitor certificate issuance, track verification, and manage your organization from one central dashboard."
      />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease }}
        className="max-w-4xl"
      >
        <DashboardMockup />
      </motion.div>
    </Section>
  );
}

// ─── Certificate Editor Preview ────────────────────────────────────────────

function EditorPreview() {
  return (
    <Section className="bg-card/50">
      <SectionHeading
        label="Certificate Editor"
        title="Design certificates with powerful editing tools"
        description="Drag-and-drop editor with real-time preview. Add text, images, QR codes, and signatures with pixel-perfect control."
      />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease }}
        className="max-w-5xl"
      >
        <div className="rounded-2xl border border-border bg-background overflow-hidden shadow-2xl shadow-black/20">
          {/* Editor Top Bar */}
          <div className="flex items-center gap-2 px-4 h-10 border-b border-border">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
              <div className="w-2.5 h-2.5 rounded-full bg-foreground/10" />
            </div>
            <div className="flex items-center gap-1 ml-4">
              {["Design", "Elements", "Text", "Upload"].map((tab) => (
                <span key={tab} className={`text-[10px] px-3 py-1 rounded-md ${tab === "Design" ? "bg-muted text-foreground/80" : "text-foreground/30 hover:text-foreground/60"}`}>
                  {tab}
                </span>
              ))}
            </div>
          </div>
          {/* Editor Body - 3 column layout */}
          <div className="grid grid-cols-12 min-h-[400px] lg:min-h-[500px]">
            {/* Left Sidebar - Tools */}
            <div className="col-span-3 border-r border-border p-4 space-y-3">
              <div className="text-[10px] font-medium text-foreground/40 uppercase tracking-[0.1em]">Elements</div>
              {[
                { label: "Text", icon: FileText },
                { label: "Image", icon: Image },
                { label: "QR Code", icon: QrCode },
                { label: "Shape", icon: Layout },
              ].map((el) => {
                const Icon = el.icon;
                return (
                  <div key={el.label} className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-muted text-foreground/40 hover:text-foreground/70 transition-all cursor-pointer">
                    <Icon className="w-3.5 h-3.5" />
                    <span className="text-xs">{el.label}</span>
                  </div>
                );
              })}
            </div>
            {/* Center Canvas */}
            <div className="col-span-6 bg-muted flex items-center justify-center p-6">
              <div className="w-full max-w-[300px] aspect-[1.4/1] rounded-lg border-2 border-dashed border-border bg-card flex flex-col items-center justify-center">
                <Award className="w-8 h-8 text-foreground/10 mb-2" />
                <div className="w-24 h-1.5 rounded bg-muted mb-1.5" />
                <div className="w-16 h-1 rounded bg-muted/50" />
              </div>
            </div>
            {/* Right Property Panel */}
            <div className="col-span-3 border-l border-border p-4 space-y-4">
              <div className="text-[10px] font-medium text-foreground/40 uppercase tracking-[0.1em]">Properties</div>
              {[
                { label: "Font Size", width: "w-3/4" },
                { label: "Color", width: "w-1/2" },
                { label: "Opacity", width: "w-2/3" },
              ].map((prop) => (
                <div key={prop.label} className="space-y-1.5">
                  <div className="text-[10px] text-foreground/30">{prop.label}</div>
                  <div className={`h-1.5 rounded bg-muted ${prop.width}`} />
                </div>
              ))}
              <div className="pt-2">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded bg-primary/20 flex items-center justify-center">
                    <span className="text-[8px] text-primary font-bold">B</span>
                  </div>
                  <div className="w-5 h-5 rounded bg-muted flex items-center justify-center">
                    <span className="text-[8px] text-foreground/40 italic">I</span>
                  </div>
                  <div className="w-5 h-5 rounded bg-muted flex items-center justify-center">
                    <span className="text-[8px] text-foreground/40 underline">U</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </Section>
  );
}

// ─── Templates Preview ─────────────────────────────────────────────────────

function TemplatesPreview() {
  return (
    <Section id="templates">
      <SectionHeading
        label="Templates"
        title="200+ professional templates"
        description="Choose from a wide variety of templates designed for every occasion—academic, corporate, events, and more."
      />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <TemplatesShowcase />
      </motion.div>
    </Section>
  );
}

// ─── Verification Preview ──────────────────────────────────────────────────

function VerificationPreview() {
  return (
    <Section className="bg-card/50">
      <SectionHeading
        label="Verification"
        title="Instant certificate verification"
        description="Each certificate includes a unique QR code and verification URL. Recipients and employers can verify authenticity instantly."
      />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease }}
        className="max-w-lg"
      >
        <div className="rounded-2xl border border-border bg-card p-8 lg:p-10 text-center">
          <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
            <BadgeCheck className="w-8 h-8 text-green-400" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <span className="text-xs font-medium text-green-400">VALID CERTIFICATE</span>
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">Alex Johnson</h3>
          <p className="text-sm text-foreground/50 mb-4">Completed Advanced Web Development</p>
          <div className="space-y-2 text-sm text-foreground/40">
            <div className="flex justify-between py-2 border-b border-border/50">
              <span>Event</span>
              <span className="text-foreground/70">Tech Summit 2026</span>
            </div>
            <div className="flex justify-between py-2 border-b border-border/50">
              <span>Date</span>
              <span className="text-foreground/70">June 15, 2026</span>
            </div>
            <div className="flex justify-between py-2">
              <span>Certificate ID</span>
              <span className="text-foreground/70 font-mono text-xs">CID-A8F3-4B2C</span>
            </div>
          </div>
          <div className="mt-6 p-4 rounded-xl bg-card border border-border">
            <QrCode className="w-12 h-12 text-foreground/30 mx-auto" />
          </div>
        </div>
      </motion.div>
    </Section>
  );
}

// ─── Pricing ───────────────────────────────────────────────────────────────

function Pricing() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      description: "Perfect for getting started",
      features: [
        "Up to 50 certificates/month",
        "5 templates",
        "Basic verification",
        "Email support",
        "Single user",
      ],
      cta: "Get Started",
    },
    {
      name: "Pro",
      price: "$29",
      description: "Best for growing organizations",
      highlighted: true,
      features: [
        "Up to 1,000 certificates/month",
        "Unlimited templates",
        "AI-powered design suggestions",
        "Bulk generation & email delivery",
        "CSV/Excel import",
        "Advanced analytics",
        "Priority support",
        "Up to 5 team members",
      ],
      cta: "Start Free Trial",
    },
    {
      name: "Enterprise",
      price: "Custom",
      description: "For large-scale deployments",
      features: [
        "Unlimited certificates",
        "Custom integrations",
        "Dedicated account manager",
        "SSO & SAML",
        "API access",
        "Custom branding",
        "SLA guarantee",
        "Unlimited team members",
      ],
      cta: "Contact Sales",
    },
  ];

  return (
    <Section id="pricing">
      <SectionHeading
        label="Pricing"
        title="Simple, transparent pricing"
        description="Choose the plan that fits your needs. No hidden fees, no surprises."
      />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid md:grid-cols-3 gap-5 lg:gap-6"
      >
        {plans.map((plan) => (
          <PricingCard key={plan.name} {...plan} />
        ))}
      </motion.div>
    </Section>
  );
}

// ─── FAQ ────────────────────────────────────────────────────────────────────

function FAQ() {
  const faqs = [
    { question: "What file formats do you support for certificate templates?", answer: "We support PNG, JPG, and PDF uploads for certificate backgrounds. You can also use our built-in template editor to create designs from scratch." },
    { question: "How does certificate verification work?", answer: "Each certificate is assigned a unique ID and QR code. Anyone can scan the QR code or visit the verification URL to instantly confirm the certificate's authenticity." },
    { question: "Can I send certificates via email automatically?", answer: "Yes! Pro and Enterprise plans include automated email delivery with customizable templates. You can schedule bulk sends and track delivery status." },
    { question: "How many team members can collaborate?", answer: "Free plan supports single user. Pro plan includes up to 5 team members with role-based access. Enterprise plan has unlimited team members." },
    { question: "Is my data secure?", answer: "Absolutely. We use enterprise-grade encryption for all data. Certificates include cryptographic verification to prevent forgery." },
    { question: "Can I cancel my subscription anytime?", answer: "Yes, you can cancel anytime with no penalties. Your data remains accessible, and issued certificates remain valid forever." },
  ];

  return (
    <Section id="faq">
      <SectionHeading
        label="FAQ"
        title="Frequently asked questions"
        description="Everything you need to know about CertHub."
      />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease }}
        className="max-w-2xl"
      >
        {faqs.map((faq) => (
          <FAQItem key={faq.question} {...faq} />
        ))}
      </motion.div>
    </Section>
  );
}

// ─── CTA Section ───────────────────────────────────────────────────────────

function CTA() {
  const navigate = useNavigate();
  return (
    <section className="py-24 lg:py-32">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease }}
          className="relative rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/5 to-transparent p-10 lg:p-16 xl:p-20 overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-[300px] h-[300px] rounded-full bg-primary/5 blur-[100px]" />
          <div className="relative z-10 text-center max-w-2xl mx-auto">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground tracking-tight mb-4">
              Ready to simplify certificate management?
            </h2>
            <p className="text-sm lg:text-base text-foreground/50 leading-relaxed mb-8 max-w-lg mx-auto">
              Join thousands of organizations that trust CertHub for their digital certificate needs. Start free, no credit card required.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Button
                onClick={() => navigate("/auth")}
                className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-8 h-12 lg:h-14 text-sm lg:text-base font-medium shadow-lg shadow-primary/20"
              >
                Get Started Free
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button
                onClick={() => navigate("/auth")}
                variant="outline"
                className="border-border text-foreground/70 hover:text-foreground hover:bg-muted rounded-xl px-8 h-12 lg:h-14 text-sm lg:text-base font-medium"
              >
                Talk to Sales
              </Button>
            </div>
            <p className="text-xs text-foreground/30 mt-6">No credit card required • Free plan included • Cancel anytime</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Main Landing Page ─────────────────────────────────────────────────────

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Hero />
      <TrustBar />
      <Features />
      <HowItWorks />
      <DashboardPreview />
      <EditorPreview />
      <TemplatesPreview />
      <VerificationPreview />
      <Pricing />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
}
