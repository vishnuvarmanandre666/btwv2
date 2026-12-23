import { site } from "@/lib/site";
import { whatsappUrl } from "@/lib/whatsapp";

const icons = {
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5.2" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.3" cy="6.7" r="1.3" fill="currentColor" stroke="none" />
    </g>
  ),
  LinkedIn: (
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5c0-1.19-.02-2.72-1.66-2.72-1.66 0-1.91 1.3-1.91 2.63V21h-4V9.75Z" />
  ),
  WhatsApp: (
    <>
      <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" d="M12 3a9 9 0 0 0-7.7 13.65L3 21l4.5-1.25A9 9 0 1 0 12 3Z" />
      <path d="M9.1 7.6c.3 0 .55.01.75.45l.85 2.05c.08.2.05.37-.07.55l-.6.75c-.13.16-.1.32 0 .5.8 1.35 1.9 2.35 3.35 3 .22.1.37.08.5-.08l.75-.93c.16-.2.33-.22.54-.13l1.95.92c.22.11.37.18.4.3.05.13.05.75-.22 1.4-.27.65-1.45 1.25-2.03 1.3-.55.05-1.25.23-3.9-.84-3.2-1.3-5.2-4.6-5.35-4.82-.15-.2-1.25-1.68-1.25-3.2s.8-2.27 1.08-2.57c.28-.3.62-.37.82-.37h.43Z" />
    </>
  ),
  X: <path d="M18.24 2.5h3.31l-7.23 8.26L22.8 21.5h-6.66l-5.21-6.82-5.97 6.82H1.64l7.73-8.84L1.22 2.5h6.83l4.71 6.23 5.48-6.23Zm-1.16 17.08h1.83L7.08 4.31H5.12l11.96 15.27Z" />,
};

/** Icon-only social links, all in one colour. An icon without a profile address is shown but not linked. */
export function Socials({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex gap-3 ${className}`}>
      {(Object.keys(icons) as (keyof typeof icons)[]).map((name) => {
        const href = name === "WhatsApp" ? whatsappUrl() : site.socials[name];
        const icon = (
          <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden="true">
            {icons[name]}
          </svg>
        );
        const box = "grid size-11 place-items-center rounded-full border border-white/25 bg-black text-white transition-colors";
        return (
          <li key={name}>
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={name} className={`${box} hover:bg-white hover:text-black`}>
                {icon}
              </a>
            ) : (
              <span role="img" aria-label={name} className={box}>
                {icon}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
