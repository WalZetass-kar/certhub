import { motion } from "framer-motion";
import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Award } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center p-6">
      {/* Background */}
      <div className="fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)] pointer-events-none" />
      <div className="fixed top-1/3 left-1/2 -translate-x-1/2 w-[300px] h-[300px] rounded-full bg-[#7A0C12]/5 blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 text-center max-w-sm"
      >
        <div className="w-16 h-16 rounded-2xl bg-[#7A0C12]/10 flex items-center justify-center mx-auto mb-8">
          <Award className="w-7 h-7 text-[#7A0C12]" />
        </div>
        <h1 className="text-6xl lg:text-7xl font-bold text-white tracking-tight mb-4">404</h1>
        <p className="text-base text-white/50 mb-8">
          This certificate page doesn't exist. It may have been moved or deleted.
        </p>
        <Button
          onClick={() => navigate("/")}
          className="bg-[#7A0C12] hover:bg-[#7A0C12]/90 text-white rounded-xl h-11 px-6 font-medium"
        >
          <ArrowLeft className="mr-2 w-4 h-4" />
          Back to Home
        </Button>
      </motion.div>
    </div>
  );
}
