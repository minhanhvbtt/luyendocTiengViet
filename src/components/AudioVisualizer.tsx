/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from "motion/react";

interface AudioVisualizerProps {
  isRecording: boolean;
}

export const AudioVisualizer = ({ isRecording }: AudioVisualizerProps) => {
  if (!isRecording) return (
    <div className="flex gap-1 items-center opacity-20">
      {[4, 6, 8, 5, 3].map((h, i) => (
        <div key={i} className={`w-1 rounded-full bg-indigo-500`} style={{ height: `${h * 4}px` }} />
      ))}
    </div>
  );

  return (
    <div className="flex items-center gap-1.5">
      {[12, 18, 28, 22, 14, 24, 32, 20, 16, 10].map((h, i) => (
        <motion.div
          key={i}
          className="w-1 bg-indigo-500 rounded-full shadow-[0_0_8px_#6366f1]"
          animate={{
            height: [h / 2, h, h / 1.5, h * 1.2, h / 2],
            opacity: [0.4, 1, 0.6, 1, 0.4]
          }}
          transition={{
            duration: 0.6 + Math.random() * 0.4,
            repeat: Infinity,
            delay: i * 0.05,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};
