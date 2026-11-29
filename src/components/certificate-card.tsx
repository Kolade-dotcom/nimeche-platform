"use client";

import Image from "next/image";
import { ChevronDown, Layers2 } from "lucide-react";
import { type ReactNode, useId, useState } from "react";

export function CertificateCard({ title, code, recipient, details, actions }: {
  title: string;
  code: string;
  recipient?: string;
  details: ReactNode;
  actions?: ReactNode;
}) {
  const detailsId = useId();
  const [expanded, setExpanded] = useState(false);

  return (
    <section
      aria-label={title}
      data-expanded={expanded}
      className="certificate-stack"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setExpanded(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setExpanded(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setExpanded(false);
      }}
    >
      <figure className="certificate-face relative isolate overflow-hidden rounded-xl border border-[#d3dbcf] border-t-4 border-t-[#215440] bg-[#fffefa] p-5 text-[#183b30] shadow-e2 sm:p-7">
        <Image alt="" src="/nimeche-logo.svg" width={194} height={169}
          className="pointer-events-none absolute top-1/3 -right-10 -z-10 w-36 opacity-[0.065] grayscale" />
        <figcaption className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2.5">
            <Image src="/nimeche-logo.svg" width={40} height={35} alt="" />
            <span className="font-heading text-sm font-bold">NiMechE Student Forum</span>
          </span>
        </figcaption>
        <div className="mt-7 border-l-2 border-[#d38537] pl-4">
          <p className="text-xs font-semibold tracking-wide">Certificate of completion</p>
          <h2 className="mt-2 break-words font-serif text-[clamp(1.8rem,3.1vw,2.75rem)] leading-tight">{title}</h2>
          {recipient && <p className="mt-2 text-sm">Awarded to {recipient}</p>}
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#d3dbcf] pt-3">
          <div>
            <p className="text-xs font-medium text-[#476455]">Verification code</p>
            <code className="font-mono text-sm font-semibold tracking-wider">{code}</code>
          </div>
          {actions}
        </div>
      </figure>

      <div className="certificate-record rounded-xl bg-[#184b3b] px-4 text-white sm:px-5">
        <button type="button" aria-expanded={expanded} aria-controls={detailsId}
          onClick={() => setExpanded(!expanded)}
          className="flex min-h-12 w-full items-center gap-2 rounded-md text-left text-sm font-semibold focus-visible:outline-white">
          <Layers2 size={16} aria-hidden /> Certificate details
          <ChevronDown size={17} aria-hidden className="certificate-chevron ml-auto" />
        </button>
        <div id={detailsId} inert={!expanded} aria-hidden={!expanded} className="certificate-fold">
          <div className="min-h-0 overflow-hidden">
            <dl className="grid gap-3 border-t border-white/25 pt-3 pb-5 text-sm">
              <div><dt className="text-xs text-[#c1ddcd]">Issued by</dt><dd>NiMechE-SF · AATU Chapter, Ibadan</dd></div>
              {details}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
