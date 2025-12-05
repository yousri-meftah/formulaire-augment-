import { ThankYouPage as ThankYouPageType } from "@/types/nexus";
import { AxolotlLogo } from "./AxolotlLogo";
import { Button } from "@/components/ui/button";
import { RefreshCw, Download, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

interface ThankYouPageProps {
  data: ThankYouPageType;
  onReset: () => void;
}

export const ThankYouPage = ({ data, onReset }: ThankYouPageProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="text-center py-12"
    >
      <div className="relative inline-block mb-8">
        <div className="absolute inset-0 bg-gradient-to-r from-axolotl/30 to-nexus-purple/30 rounded-full blur-3xl" />
        <AxolotlLogo size="lg" className="relative" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <h2 className="text-4xl font-display font-bold text-gradient-axolotl mb-4">
          {data.title}
        </h2>
        <p className="text-xl text-foreground/90 mb-6 max-w-lg mx-auto">
          {data.message}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
        className="bg-card/50 backdrop-blur-sm border border-primary/20 rounded-xl p-6 max-w-md mx-auto mb-8"
      >
        <div className="flex items-center justify-center gap-2 text-cyber mb-4">
          <Sparkles className="w-5 h-5" />
          <span className="font-display text-sm tracking-wider">NEXUS CYCLE {data.year}</span>
        </div>
        <p className="text-muted-foreground text-sm italic">
          "{data.mission}"
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="flex flex-col sm:flex-row gap-4 justify-center"
      >
        <Button variant="outline" size="lg" onClick={onReset}>
          <RefreshCw className="w-4 h-4 mr-2" />
          New Request
        </Button>
        <Button variant="cyber" size="lg">
          <Download className="w-4 h-4 mr-2" />
          Download PDF
        </Button>
      </motion.div>
    </motion.div>
  );
};
