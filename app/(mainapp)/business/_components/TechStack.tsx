import type { IconType } from "react-icons";
import {
  SiNvidia,
  SiDocker,
  SiKubernetes,
  SiOllama,
  SiPytorch,
  SiTensorflow,
  SiHuggingface,
  SiOpenai,
  SiAnthropic,
  SiClaude,
  SiMeta,
  SiPython,
  SiPostgresql,
  SiRedis,
  SiNextdotjs,
  SiReact,
  SiNodedotjs,
  SiFastapi,
  SiWhatsapp,
  SiTelegram,
  SiInstagram,
  SiTerraform,
  SiLinux,
  SiStripe,
  SiHubspot,
  SiSalesforce,
  SiSlack,
  SiLangchain,
  SiGithub,
  SiJupyter,
  SiScikitlearn,
  SiNumpy,
  SiMlflow,
  SiElevenlabs,
  SiGooglegemini,
  SiGooglecloud,
  SiAmazon,
  SiZapier,
  SiN8N,
  SiGrafana,
  SiAlibabacloud,
  SiYoutube,
  SiTiktok,
  SiAdobe,
  SiCanva,
  SiFigma,
  SiVimeo,
} from "react-icons/si";
import { Eyebrow } from "./ui";
import { Reveal } from "./motion";

/* ----------------------------------------------------------------------------
 * TechStack — "Built on" editorial logo wall.
 *
 * Real brand marks (via simple-icons / react-icons) for the technologies each
 * product or service is built on. Default state is a muted parchment tint that
 * lights up to each brand's true colour on hover — same grayscale→colour idiom
 * as the proof marquee on the About page, kept on the same dark editorial grid.
 * -------------------------------------------------------------------------- */

type TechMeta = { Icon: IconType; label: string; color: string };

// Brand registry. `color` is the brand's signature hue used on hover.
const TECH: Record<string, TechMeta> = {
  nvidia: { Icon: SiNvidia, label: "NVIDIA", color: "#76B900" },
  docker: { Icon: SiDocker, label: "Docker", color: "#2496ED" },
  kubernetes: { Icon: SiKubernetes, label: "Kubernetes", color: "#326CE5" },
  ollama: { Icon: SiOllama, label: "Ollama", color: "#ffffff" },
  pytorch: { Icon: SiPytorch, label: "PyTorch", color: "#EE4C2C" },
  tensorflow: { Icon: SiTensorflow, label: "TensorFlow", color: "#FF6F00" },
  huggingface: { Icon: SiHuggingface, label: "Hugging Face", color: "#FFD21E" },
  openai: { Icon: SiOpenai, label: "OpenAI", color: "#ffffff" },
  anthropic: { Icon: SiAnthropic, label: "Anthropic", color: "#D97757" },
  claude: { Icon: SiClaude, label: "Claude", color: "#D97757" },
  meta: { Icon: SiMeta, label: "Llama · Meta", color: "#0866FF" },
  qwen: { Icon: SiAlibabacloud, label: "Qwen", color: "#FF6A00" },
  python: { Icon: SiPython, label: "Python", color: "#3776AB" },
  fastapi: { Icon: SiFastapi, label: "FastAPI", color: "#009688" },
  postgresql: { Icon: SiPostgresql, label: "PostgreSQL", color: "#4169E1" },
  redis: { Icon: SiRedis, label: "Redis", color: "#FF4438" },
  nextjs: { Icon: SiNextdotjs, label: "Next.js", color: "#ffffff" },
  react: { Icon: SiReact, label: "React", color: "#61DAFB" },
  node: { Icon: SiNodedotjs, label: "Node.js", color: "#5FA04E" },
  whatsapp: { Icon: SiWhatsapp, label: "WhatsApp", color: "#25D366" },
  telegram: { Icon: SiTelegram, label: "Telegram", color: "#26A5E4" },
  instagram: { Icon: SiInstagram, label: "Instagram", color: "#E4405F" },
  aws: { Icon: SiAmazon, label: "AWS", color: "#FF9900" },
  gcp: { Icon: SiGooglecloud, label: "Google Cloud", color: "#4285F4" },
  terraform: { Icon: SiTerraform, label: "Terraform", color: "#844FBA" },
  linux: { Icon: SiLinux, label: "Linux", color: "#FCC624" },
  stripe: { Icon: SiStripe, label: "Stripe", color: "#635BFF" },
  hubspot: { Icon: SiHubspot, label: "HubSpot", color: "#FF7A59" },
  salesforce: { Icon: SiSalesforce, label: "Salesforce", color: "#00A1E0" },
  slack: { Icon: SiSlack, label: "Slack", color: "#36C5F0" },
  langchain: { Icon: SiLangchain, label: "LangChain", color: "#ffffff" },
  github: { Icon: SiGithub, label: "GitHub", color: "#ffffff" },
  jupyter: { Icon: SiJupyter, label: "Jupyter", color: "#F37626" },
  sklearn: { Icon: SiScikitlearn, label: "scikit-learn", color: "#F7931E" },
  numpy: { Icon: SiNumpy, label: "NumPy", color: "#4DABCF" },
  mlflow: { Icon: SiMlflow, label: "MLflow", color: "#0194E2" },
  elevenlabs: { Icon: SiElevenlabs, label: "ElevenLabs", color: "#ffffff" },
  gemini: { Icon: SiGooglegemini, label: "Gemini", color: "#4796E3" },
  zapier: { Icon: SiZapier, label: "Zapier", color: "#FF4F00" },
  n8n: { Icon: SiN8N, label: "n8n", color: "#EA4B71" },
  grafana: { Icon: SiGrafana, label: "Grafana", color: "#F46800" },
  // Content & media brands
  youtube: { Icon: SiYoutube, label: "YouTube", color: "#FF0000" },
  tiktok: { Icon: SiTiktok, label: "TikTok", color: "#ffffff" },
  adobe: { Icon: SiAdobe, label: "Adobe", color: "#FF0000" },
  canva: { Icon: SiCanva, label: "Canva", color: "#00C4CC" },
  figma: { Icon: SiFigma, label: "Figma", color: "#F24E1E" },
  vimeo: { Icon: SiVimeo, label: "Vimeo", color: "#1AB7EA" },
};

export default function TechStack({
  note,
  stack,
  eyebrow = "Built on",
  heading = "Production-grade",
  headingEm = "open stack.",
  footer = "Self-hosted, swappable, no vendor lock-in",
}: {
  note: string;
  stack: string[];
  /** Optional overrides — e.g. a talent service shows competencies, not infra. */
  eyebrow?: string;
  heading?: string;
  headingEm?: string;
  footer?: string;
}) {
  const resolved = stack.map((k) => TECH[k]).filter(Boolean);
  if (resolved.length === 0) return null;
  // The logo wall is grid-cols-2 / lg:grid-cols-4. Render only a count that
  // fills those rows cleanly (a multiple of 4) so the grid never shows an empty
  // cell — regardless of how many entries a stack happens to list.
  const items = resolved.length >= 4 ? resolved.slice(0, resolved.length - (resolved.length % 4)) : resolved;

  return (
    <section className="border-t border-white/10 py-24 max-[720px]:py-16">
      <div className="mx-auto max-w-[1280px] px-8 max-[720px]:px-5">
        <div className="grid grid-cols-1 gap-x-16 gap-y-10 lg:grid-cols-[0.82fr_1.55fr]">
          {/* left — sticky heading, mirrors the body spread */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Reveal>
              <Eyebrow>{eyebrow}</Eyebrow>
              <h2 className="font-display text-[clamp(28px,3.4vw,42px)] font-normal leading-[1.05] tracking-[-0.025em] text-[#f5f1ea]">
                {heading}{" "}
                <em className="not-italic italic text-[#a78bfa]">{headingEm}</em>
              </h2>
              <p className="mt-5 max-w-[420px] text-[16px] leading-[1.55] text-[#9892b0]">
                {note}
              </p>
            </Reveal>
          </div>

          {/* right — logo wall */}
          <Reveal>
            <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
              {items.map(({ Icon, label, color }) => (
                <li
                  key={label}
                  className="group flex flex-col items-center justify-center gap-3 bg-[#0c0518] px-4 py-8 text-center transition-colors duration-300 hover:bg-[#120822]"
                  style={{ ["--brand" as string]: color }}
                >
                  <Icon
                    aria-hidden
                    className="h-7 w-7 text-[#cdc8e0]/55 transition-[color,transform] duration-300 group-hover:scale-110 group-hover:text-[var(--brand)]"
                  />
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#9892b0] transition-colors group-hover:text-[#cdc8e0]">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9892b0]">
              <span className="h-px w-6 bg-[#f59e0b]" />
              {footer}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
