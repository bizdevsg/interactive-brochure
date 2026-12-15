import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Image } from "@/components/ui/Image";
import { cn } from "@/lib/cn";
import { enter, useReplayOnView } from "../components/enter";
import { costContent as c } from "../data/content";

export function CostSlide() {
  const [openId, setOpenId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const shown = useReplayOnView(rootRef);

  return (
    <motion.div
      ref={rootRef}
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      className="relative pb-4 pt-5"
    >
      <h1 className="px-1 text-[clamp(1.7rem,8.7vw,2.125rem)] font-bold leading-[1.08] tracking-[-0.6px] text-black text-shadow-none tab:text-5xl">
        <motion.span {...enter({ x: -80 }, 0.15)} className="block">
          {c.titleLead}
        </motion.span>
        <motion.span {...enter({ x: 80 }, 0.25)} className="block">
          {c.titleHighlight}
        </motion.span>
      </h1>
      {/* Kalkulator menumpang di pojok kanan atas daftar; tidak menghalangi ketukan */}
      <motion.div
        {...enter({ x: 60, scale: 0.8 }, 0.4)}
        className="pointer-events-none absolute right-2 top-[1.9rem] z-10 w-[clamp(4.5rem,24vw,5.8rem)]"
      >
        <Image
          src={c.calculator}
          alt=""
          width={360}
          height={381}
          className="h-auto w-full"
          priority
        />
      </motion.div>

      <ul className="mx-1 mt-5 space-y-[15px] text-rfb-navy text-shadow-none">
        {c.items.map((item, i) => {
          const open = openId === item.id;
          const panelId = `cost-panel-${item.id}`;
          return (
            <motion.li
              key={item.id}
              {...enter({ y: 30 }, 0.5 + i * 0.12)}
              className={cn(
                "overflow-hidden rounded-[20px] border bg-[linear-gradient(133deg,#f7fcff_13.5%,#ddedf8_37%)] transition-[border-color,box-shadow]",
                open
                  ? "border-rfb-action shadow-[0_0_12px_rgb(0_111_255/0.25)]"
                  : "border-[#8bcdfd]/80",
              )}
            >
              <h2>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => setOpenId(open ? null : item.id)}
                  className="flex w-full items-center gap-2.5 px-3.5 py-3 text-left"
                >
                  <span className="grid size-[49px] shrink-0 place-items-center rounded-full border border-rfb-navy tab:size-16">
                    <Image
                      src={item.icon}
                      alt=""
                      className="size-[34px] object-contain tab:size-10"
                    />
                  </span>
                  <span className="min-w-0 flex-1 leading-[1.25]">
                    <span className="block text-[13px] font-bold tab:text-xl">
                      {item.title}
                    </span>
                    <span className="block text-[13px] text-[#b40000] tab:text-lg">
                      {item.tagline}
                    </span>
                  </span>
                  <Image
                    src="/images/rfb/caret-navy.svg"
                    alt=""
                    aria-hidden
                    width={24}
                    height={24}
                    className={cn(
                      "size-6 shrink-0 transition-transform duration-300 motion-reduce:transition-none",
                      open && "rotate-180",
                    )}
                  />
                </button>
              </h2>
              {/* pl-[4.3rem]: sejajar dengan judul (padding + lingkaran ikon + jarak) */}
              {/* Panel selalu ada di DOM agar tingginya bisa dianimasikan; inert saat tertutup */}
              <motion.div
                id={panelId}
                inert={!open}
                initial={false}
                animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.3,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="overflow-hidden"
              >
                <p className="whitespace-pre-line pb-4 pl-[4.4rem] pr-4 text-[13px] leading-snug tab:text-lg">
                  {item.body}
                </p>
              </motion.div>
            </motion.li>
          );
        })}
      </ul>
    </motion.div>
  );
}
