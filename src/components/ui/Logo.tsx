import { cn } from "@/lib/cn";
import { Link } from "react-router-dom";
import logo from "@/assets/brand/hobby-barber-shop-logo.svg";

interface LogoProps {
  className?: string;
}

const Logo = ({ className }: LogoProps) => {
  return (
    <Link to="/" className={cn("inline-flex shrink-0 items-center", className)}>
      <img
        src={logo}
        alt=""
        width={168}
        height={168}
        decoding="async"
        className="size-12 rounded-full sm:size-14"
      />
      <span className="sr-only">Hobby Barbershop, home</span>
    </Link>
  );
};

export default Logo;
