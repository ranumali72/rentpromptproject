
"use client";
import { motion } from "framer-motion";

const CoinBackground = () => {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-80">
      {/* Coin 1 */}
      <div
        className="absolute -left-40 -top-10 flex -rotate-45"
        style={{ perspective: "1000px" }}
      >
        <motion.div
          animate={{ y: [0, -20, 0]}} // Slightly increased vertical movement
          transition={{
            duration: 9, // Increased duration for slower animation
            ease: "easeInOut",
            repeat: Infinity,
            repeatType: "mirror",
            delay: 0, // No initial delay for the first coin
            
          }}
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateY(20deg) translateZ(-50px)",
          }}
        >
          <img
            src="https://assets.rentprompts.com/coin-png.webp"
            alt="Coin"
            className="h-[200px]"
            style={{ transform: "rotateY(20deg) ", transformStyle: "preserve-3d" }}
          />
        </motion.div>
      </div>

      {/* Coin 2 */}
      <div
        className="absolute left-[-30px] top-[300px] flex -rotate-45"
        style={{ perspective: "1000px" }}
      >
        <motion.div
          animate={{ y: [0, 25, 0] }} // Slightly increased vertical movement
          transition={{
            duration: 9, // Increased duration for slower animation
            ease: "easeInOut",
            repeat: Infinity,
            repeatType: "mirror",
            delay: 2, // Increased delay to stagger the animation more
          }}
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateY(20deg) translateZ(-50px)",
          }}
        >
          <img
            src="https://assets.rentprompts.com/coin-png.webp"
            alt="Coin"
            className="w-[250px] h-[250px]"
            style={{ transform: "rotateY(20deg)", transformStyle: "preserve-3d" }}
          />
        </motion.div>
      </div>

      {/* Coin 3 */}
      <div
        className="absolute right-[-60px] top-1/3 flex"
        style={{ transform: "rotate(230deg)", perspective: "1000px" }}
      >
        <motion.div
          animate={{ y: [0, -25, 0] }} // Slightly increased vertical movement
          transition={{
            duration: 10, // Increased duration for the slowest animation
            ease: "easeInOut",
            repeat: Infinity,
            repeatType: "mirror",
            delay: 4, // Increased delay for the largest stagger
          }}
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateY(20deg) translateZ(-50px)",
          }}
        >
          <img
            src="https://assets.rentprompts.com/coin-png.webp"
            alt="Coin"
            className="w-[250px] h-[250px]"
            style={{ transform: "rotateY(20deg)", transformStyle: "preserve-3d" }}
          />
        </motion.div>
      </div>
    </div>
  );
};

export default CoinBackground;

