import Image from "next/image";
import mark from "@/app/icon.svg";

/** The letter ف of فاتورة, made of a receipt that unrolls. Its dot is the stamp. */
export function Logo() {
  return (
    <div className="flex items-center gap-[11px]">
      <Image src={mark} alt="" width={38} height={38} priority />
      <div>
        <div className="font-display text-[18px] leading-tight font-bold tracking-tight">Fatoora</div>
        <div className="text-[11px] text-faint">
          <span lang="ar">فاتورة</span> · ANAE
        </div>
      </div>
    </div>
  );
}
