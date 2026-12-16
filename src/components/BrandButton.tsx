import { FileSearch, type LucideIcon } from "lucide-react";
export function BrandButton({
  href,
  children = "Get my free claim audit",
  icon: Icon = FileSearch,
  small = false,
  disabled = false,
}: {
  href?: string;
  children?: string;
  icon?: LucideIcon;
  small?: boolean;
  disabled?: boolean;
}) {
  const content = (
    <>
      <span>
        <Icon aria-hidden />
      </span>
      {children}
    </>
  );
  return href ? (
    <a className={"action " + (small ? "back" : "")} href={href}>
      {content}
    </a>
  ) : (
    <button className="action" type="submit" disabled={disabled}>
      {content}
    </button>
  );
}
