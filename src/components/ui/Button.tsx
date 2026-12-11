import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline";

type BaseProps = {
  variant?: Variant;
  className?: string;
  children: ReactNode;
};
type AsButton = BaseProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & { href?: undefined };
type AsLink = BaseProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children"> & { href: string };

const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 text-t15 font-bold transition-transform duration-150 active:scale-[0.97] tab:text-lg disabled:cursor-not-allowed disabled:opacity-55";
const variants: Record<Variant, string> = {
  primary: "bg-bpf-action text-white",
  outline: "border border-[#98b6d9] bg-[#fffdf8] text-black",
};

/** Tombol dasar untuk PrimaryButton dan OutlineButton (satu implementasi, PRD §9.5). */
export function ButtonBase(props: AsButton | AsLink) {
  const { variant = "primary", className, children } = props;
  const cls = cn(base, variants[variant], className);
  if (props.href !== undefined) {
    const { variant: _v, className: _c, children: _ch, href, ...rest } = props;
    void _v; void _c; void _ch;
    const external = /^https?:\/\//.test(href);
    return (
      <a
        href={href}
        className={cls}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  const { variant: _v, className: _c, children: _ch, ...rest } = props;
  void _v; void _c; void _ch;
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
}

/** Props tombol tanpa `variant` (union di-omit secara distributif). */
export type ButtonProps =
  | Omit<AsButton, "variant">
  | Omit<AsLink, "variant">;

export function PrimaryButton(props: ButtonProps) {
  return <ButtonBase {...(props as AsButton)} variant="primary" />;
}
