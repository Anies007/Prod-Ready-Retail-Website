import Link from "next/link";
import { Logo } from "@/components/icons";
import { Button } from "@/components/ui/button";
import UserNav from "@/components/auth/user-nav";
import { CartSheet } from "@/components/cart/cart-sheet";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Home", href: "/" },
  { name: "Orders", href: "/orders" },
];

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Logo className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block font-headline">
              Retail Reactor
            </span>
          </Link>
          <nav className="flex items-center space-x-6 text-sm font-medium">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "transition-colors hover:text-foreground/80 text-foreground/60"
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
        
        {/* Mobile Nav Trigger (optional, for future use) */}
        <Button className="mr-2 md:hidden" variant="ghost" size="icon">
             <Logo className="h-6 w-6 text-primary" />
             <span className="sr-only">Toggle Menu</span>
        </Button>


        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            {/* Search Input (optional, for future use) */}
          </div>
          <nav className="flex items-center gap-2">
            <CartSheet />
            <UserNav />
          </nav>
        </div>
      </div>
    </header>
  );
}
