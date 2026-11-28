import Image from "next/image";

import president from "./certificate-assets/president.png";
import secretary from "./certificate-assets/general-secretary.png";

const officers = [
  { name: "Akolade Salako O.", role: "President", signature: president },
  { name: "Adeleke Faaizah A.", role: "General Secretary", signature: secretary },
];

export function HeroCertificate() {
  return (
    <div className="bg-primary-subtle rounded-2xl p-3 sm:p-5">
      <figure className="shadow-e2 relative isolate m-0 overflow-hidden rounded-lg border border-[#d3dbcf] border-t-4 border-t-[#215440] bg-[#fffefa] px-4 py-5 text-[#183b30] sm:px-7 sm:py-7">
        <Image
          aria-hidden
          alt=""
          src="/nimeche-logo.svg"
          width={194}
          height={169}
          className="pointer-events-none absolute top-1/4 -right-12 -z-10 w-40 opacity-[0.065] grayscale sm:w-48"
        />
        <figcaption className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Image src="/nimeche-logo.svg" width={40} height={35} alt="" />
            <div>
              <p className="font-heading text-sm font-bold">NiMechE Student Forum</p>
              <p className="text-xs text-[#52665c]">AATU Chapter · Ibadan</p>
            </div>
          </div>
          <span className="rounded-full border border-[#ced9cf] px-2 py-1 text-[11px] font-medium text-[#476455]">
            Sample
          </span>
        </figcaption>
        <div className="my-7 border-l-2 border-[#d38537] pl-3.5 sm:my-9">
          <p className="text-xs font-semibold tracking-wide">Certificate of completion</p>
          <p className="mt-2 font-serif text-[clamp(1.8rem,3.1vw,2.75rem)] leading-[1.05] tracking-tight">
            Computer-aided design
          </p>
          <p className="mt-3 max-w-[32ch] text-sm leading-relaxed text-[#52665c]">
            Awarded for completing the chapter’s CAD workshop.
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-4">
          {officers.map(({ name, role, signature }) => (
            <div key={role}>
              <dt className="text-xs text-[#52665c]">
                <Image src={signature} unoptimized alt="" className="mb-1 h-10 w-full object-contain object-left" />
                <span className="block border-t border-[#aabaa9] pt-2">{role}</span>
              </dt>
              <dd className="mt-0.5 text-sm font-semibold">{name}</dd>
            </div>
          ))}
        </dl>
      </figure>
    </div>
  );
}
