import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import type { FallbackProps } from 'react-error-boundary';

export default function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  const errorMessage = error instanceof Error ? error.message : String(error);

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 overflow-hidden relative">
      {/* Animated background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-1/2 left-1/2 w-[600px] h-[600px] rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(171,85,247,0.12) 0%, rgba(147,51,234,0.05) 40%, transparent 70%)',
            transform: 'translate(-50%, -50%)',
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        {/* Subtle grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(171,85,247,0.3) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(171,85,247,0.3) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <motion.div
        className="relative z-10 max-w-lg w-full text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        {/* Glitch Icon */}
        <motion.div
          className="mx-auto mb-8 relative"
          animate={{ rotate: [0, -5, 5, -3, 0] }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-br from-red-500/20 to-purple-500/20 border border-red-500/30 flex items-center justify-center backdrop-blur-sm">
            <AlertTriangle className="w-12 h-12 text-red-400" strokeWidth={1.5} />
          </div>
          {/* Decorative glitch lines */}
          <motion.div
            className="absolute top-1/2 left-0 right-0 h-[2px] bg-red-500/40"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: [0, 1, 0] }}
            transition={{ duration: 1.5, delay: 0.5, repeat: Infinity, repeatDelay: 4 }}
          />
        </motion.div>

        {/* Error Title */}
        <motion.h1
          className="text-3xl md:text-4xl font-bold text-white mb-3 font-sora tracking-tight"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          حدث خطأ غير متوقع
        </motion.h1>

        <motion.p
          className="text-gray-400 text-lg mb-4 leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          لا تقلق! يمكنك إعادة المحاولة أو العودة للصفحة الرئيسية.
        </motion.p>

        {/* Error Details (collapsible) */}
        {errorMessage && (
          <motion.div
            className="mb-8 mx-auto max-w-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <details className="group">
              <summary className="text-sm text-gray-500 cursor-pointer hover:text-purple-400 transition-colors select-none">
                تفاصيل الخطأ (للمطورين)
              </summary>
              <div className="mt-3 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06] text-left overflow-auto max-h-40">
                <code className="text-xs text-red-400/80 font-mono break-all leading-relaxed">
                  {errorMessage}
                </code>
              </div>
            </details>
          </motion.div>
        )}

        {/* Action Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          {/* Retry Button */}
          <button
            onClick={resetErrorBoundary}
            className="group relative px-8 py-3.5 rounded-xl font-semibold text-white overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95 w-full sm:w-auto"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-purple-500 transition-opacity" />
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative flex items-center justify-center gap-2">
              <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
              إعادة المحاولة
            </span>
          </button>

          {/* Home Button */}
          <a
            href="/"
            className="group px-8 py-3.5 rounded-xl font-semibold text-gray-300 border border-white/10 hover:border-purple-500/50 hover:text-white hover:bg-white/[0.03] transition-all duration-300 hover:scale-105 active:scale-95 flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            <Home className="w-5 h-5 group-hover:text-purple-400 transition-colors" />
            الصفحة الرئيسية
          </a>
        </motion.div>

        {/* Brand watermark */}
        <motion.p
          className="mt-12 text-xs text-gray-600 tracking-[0.3em] uppercase font-mono"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          SEMO
        </motion.p>
      </motion.div>
    </div>
  );
}
