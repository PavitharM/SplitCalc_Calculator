import { cn } from "../../utils/cn";

export function Card({ className, children, ...props }) {
  return (
    <div
      className={cn(
        "bg-white rounded-2xl shadow-sm border border-gray-100 p-6 transition-all hover:shadow-md",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
