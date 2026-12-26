import Image from "next/image";

type BrandLogoProps = {
  size?: number;
  className?: string;
  priority?: boolean;
};

export function BrandLogo({ size = 40, className = "", priority = false }: BrandLogoProps) {
  return <Image
    src="/energiflow-mark.svg"
    alt=""
    width={size}
    height={size}
    priority={priority}
    className={`shrink-0 ${className}`}
  />;
}
