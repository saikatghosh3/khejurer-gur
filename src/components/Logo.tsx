type LogoProps = {
  variant?: "dark" | "light";
  href?: string;
  className?: string;
};

export default function Logo({ variant = "dark", href = "#", className = "" }: LogoProps) {
  const isLight = variant === "light";
  return (
    <a
      href={href}
      aria-label="নবান্ন গুড়"
      className={`group flex items-center gap-2.5 ${className}`}
    >
      <span
        className={`grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full border-2 border-[#d9b66e] outline outline-1 outline-offset-2 transition-transform duration-300 group-hover:-rotate-6 max-md:h-[36px] max-md:w-[36px] ${
          isLight
            ? "bg-[#f0d28d] text-green outline-[#f0d28d]"
            : "bg-green text-[#f5d88c] outline-green"
        }`}
      >
        <svg
          viewBox="0 0 48 48"
          className="h-[24px] w-[24px] max-md:h-[20px] max-md:w-[20px]"
          aria-hidden="true"
        >
          <path d="M11 36C11 22 22 11 38 11c0 16-11 27-27 25z" fill="currentColor" />
          <path
            d="M17 30Q27 26 34 17"
            fill="none"
            stroke={isLight ? "#f0d28d" : "#174c27"}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="leading-none">
        <span
          className={`block text-[21px] font-bold max-md:text-[18px] ${
            isLight ? "text-white" : "text-green"
          }`}
        >
          নবান্ন গুড় <span className="font-display text-[0.72em] font-semibold text-[#b18448]"></span>
        </span>
        <small
          className={`mt-1.5 block font-display text-[8px] font-semibold tracking-[2.7px] ${
            isLight ? "text-[#dfc38b]" : "text-[#9b6c36]"
          }`}
        >
          NOBANNO GUR
        </small>
      </span>
    </a>
  );
}
