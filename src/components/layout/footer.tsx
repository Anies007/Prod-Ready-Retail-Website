import { cn } from "@/lib/utils";

export default function Footer() {
  return (
    <footer className={cn("bg-card border-t")}>
      <div className="container mx-auto py-6 px-4">
        <p className="text-center text-sm text-muted-foreground">
          © {new Date().getFullYear()} Retail Reactor. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
