import * as React from "react";
import { LoaderCircleIcon } from "lucide-react";

import { cn } from "@/lib/utils";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <LoaderCircleIcon
      role="status"
      aria-label="Carregando"
      className={cn("size-4 animate-[spin_650ms_linear_infinite] motion-reduce:animate-none", className)}
      {...props}
    />
  );
}

export { Spinner };
