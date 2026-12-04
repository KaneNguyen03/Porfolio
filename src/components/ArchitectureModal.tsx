"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "../i18n/useTranslation";
import type { Project } from "../types/portfolio";

interface ArchitectureModalProps {
  project: Project | null;
  onClose: () => void;
}

interface DiagramShape {
  label: string;
  nodes: string[];
  connections: [number, number][];
}

// Diagrams are small and local to this component, so bilingual content lives
// as a nested {en, vi} shape per entry rather than a full parallel-file split.
const systemDiagrams: Record<"en" | "vi", Record<string, DiagramShape>> = {
  en: {
    "B-eInvoice": {
      label: "B-eInvoice Architecture",
      nodes: ["React/Angular UI", "Fastify API", "Moqui Legacy", "PostgreSQL", "AWS S3", "Redis Cache", "Auth Service", "Audit Log"],
      connections: [[0,1],[1,2],[1,3],[1,4],[1,5],[1,6],[6,7]],
    },
    "IPA Expense Ops": {
      label: "IPA Expense Ops Flow",
      nodes: ["Next.js Dashboard", "REST API Gateway", "Expense Service", "Approval Engine", "Ledger DB", "Vendor API", "Notification"],
      connections: [[0,1],[1,2],[2,3],[2,4],[2,5],[3,6]],
    },
    "EveryTalk": {
      label: "EveryTalk Architecture",
      nodes: ["Mobile/Web Client", "Sendbird API", "Message Service", "PostgreSQL", "Webhook Handler", "K6/Load Test", "Grafana"],
      connections: [[0,1],[0,2],[2,3],[1,4],[4,2],[0,5],[5,6]],
    },
    "Uobong": {
      label: "Uobong Event-Driven",
      nodes: ["Client App", "API Gateway", "IAP Service", "AWS SQS", "AWS Lambda", "User Service", "Gamification Engine"],
      connections: [[0,1],[1,2],[2,3],[3,4],[4,5],[4,6]],
    },
    "Building Maintenance and Crack Monitoring System": {
      label: "BMCMS Architecture",
      nodes: ["React Frontend", "NestJS API", "Auth gRPC", "PostgreSQL", "Redis", "RabbitMQ", "Ultralytics AI", "AWS EC2", "Docker"],
      connections: [[0,1],[1,2],[1,3],[1,4],[1,5],[1,6],[6,4],[0,7],[7,8]],
    },
  },
  vi: {
    "B-eInvoice": {
      label: "Kiến trúc B-eInvoice",
      nodes: ["Giao diện React/Angular", "API Fastify", "Hệ thống Moqui cũ", "PostgreSQL", "AWS S3", "Bộ nhớ đệm Redis", "Dịch vụ xác thực", "Nhật ký kiểm toán"],
      connections: [[0,1],[1,2],[1,3],[1,4],[1,5],[1,6],[6,7]],
    },
    "IPA Expense Ops": {
      label: "Luồng IPA Expense Ops",
      nodes: ["Dashboard Next.js", "Cổng API REST", "Dịch vụ chi phí", "Bộ máy phê duyệt", "CSDL sổ cái", "API nhà cung cấp", "Thông báo"],
      connections: [[0,1],[1,2],[2,3],[2,4],[2,5],[3,6]],
    },
    "EveryTalk": {
      label: "Kiến trúc EveryTalk",
      nodes: ["Ứng dụng Mobile/Web", "Sendbird API", "Dịch vụ tin nhắn", "PostgreSQL", "Bộ xử lý Webhook", "K6/Kiểm thử tải", "Grafana"],
      connections: [[0,1],[0,2],[2,3],[1,4],[4,2],[0,5],[5,6]],
    },
    "Uobong": {
      label: "Uobong theo hướng sự kiện",
      nodes: ["Ứng dụng khách", "Cổng API", "Dịch vụ IAP", "AWS SQS", "AWS Lambda", "Dịch vụ người dùng", "Bộ máy gamification"],
      connections: [[0,1],[1,2],[2,3],[3,4],[4,5],[4,6]],
    },
    "Building Maintenance and Crack Monitoring System": {
      label: "Kiến trúc BMCMS",
      nodes: ["Giao diện React", "API NestJS", "Xác thực gRPC", "PostgreSQL", "Redis", "RabbitMQ", "AI Ultralytics", "AWS EC2", "Docker"],
      connections: [[0,1],[1,2],[1,3],[1,4],[1,5],[1,6],[6,4],[0,7],[7,8]],
    },
  },
};

export default function ArchitectureModal({ project, onClose }: ArchitectureModalProps) {
  const { t, language } = useTranslation();
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  // Move focus into the dialog on open and restore it to the trigger on close.
  useEffect(() => {
    if (!project) return;
    triggerRef.current = document.activeElement as HTMLElement | null;
    const id = window.setTimeout(() => panelRef.current?.focus(), 50);
    return () => {
      window.clearTimeout(id);
      triggerRef.current?.focus();
    };
  }, [project]);
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [project, onClose]);

  if (!project) return null;

  // systemDiagrams is keyed by short labels; project.name often carries a longer subtitle
  // (e.g. "B-eInvoice – AP Automation for Enterprises"), so match by containment.
  const localizedDiagrams = systemDiagrams[language];
  const diagramKey = Object.keys(localizedDiagrams).find((key) => project.name.includes(key));
  const diagram = diagramKey ? localizedDiagrams[diagramKey] : undefined;
  const hasLiveDemo = project.liveDemo && project.liveDemo.length > 0;

  const centerX = 220;
  const centerY = 120;
  const radius = 90;

  return createPortal(
    <AnimatePresence>
      {project && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-[#0b0d10]/50 backdrop-blur-sm"
            onClick={onClose}
          />
          <div className="fixed inset-0 z-[201] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="arch-modal-title"
              tabIndex={-1}
              ref={panelRef}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-line bg-paper text-ink shadow-2xl outline-none"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 border-b border-line p-6">
                <div>
                  <h2 id="arch-modal-title" className="display text-2xl leading-tight">{project.name}</h2>
                  <p className="mt-2 text-sm text-muted">{project.role}</p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.common.close}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink hover:bg-ink/[0.06]"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {diagram && (
                  <div className="rounded-xl border border-line bg-paper-2 p-4">
                    <p className="eyebrow mb-3">
                      {diagram.label}
                    </p>
                    <svg viewBox="0 0 440 240" className="w-full h-auto">
                      {diagram.connections.map(([from, to], i) => {
                        const angleFrom = (from / diagram.nodes.length) * Math.PI * 2 - Math.PI / 2;
                        const angleTo = (to / diagram.nodes.length) * Math.PI * 2 - Math.PI / 2;
                        const x1 = centerX + radius * Math.cos(angleFrom);
                        const y1 = centerY + radius * Math.sin(angleFrom);
                        const x2 = centerX + radius * Math.cos(angleTo);
                        const y2 = centerY + radius * Math.sin(angleTo);
                        return (
                          <line
                            key={i}
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke="var(--accent-fill)"
                            strokeWidth="1.5"
                            strokeOpacity="0.6"
                            strokeDasharray="4 3"
                          />
                        );
                      })}
                      {diagram.nodes.map((node, i) => {
                        const angle = (i / diagram.nodes.length) * Math.PI * 2 - Math.PI / 2;
                        const x = centerX + radius * Math.cos(angle);
                        const y = centerY + radius * Math.sin(angle);
                        return (
                          <g key={i}>
                            <circle cx={x} cy={y} r="6" fill="var(--ink)" />
                            <text
                              x={x}
                              y={y + 20}
                              textAnchor="middle"
                              fill="var(--muted)"
                              fontSize="8"
                              fontFamily="var(--font-mono)"
                            >
                              {node}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                )}

                <div>
                  <p className="eyebrow mb-3">
                    {t.architectureModal.technologies}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="chip"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="eyebrow mb-3">
                    {t.architectureModal.keyContributions}
                  </p>
                  <ul className="space-y-2">
                    {project.responsibilities.slice(0, 4).map((r, i) => (
                      <li key={i} className="flex items-start gap-3 text-sm leading-relaxed text-ink/85">
                        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-fill" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex gap-3">
                  {hasLiveDemo && (
                    <a
                      href={project.liveDemo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-medium text-paper hover:bg-accent-fill hover:text-[#121417]"
                    >
                      {t.architectureModal.liveDemo}
                    </a>
                  )}
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-sm font-medium text-ink hover:border-ink"
                    >
                      {t.architectureModal.sourceCode}
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
}
