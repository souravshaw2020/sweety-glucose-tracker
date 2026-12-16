import { LoaderCircle } from "lucide-react";

const Button = ({
  children,
  loading = false,
  loadingText = "Please wait...",
  disabled = false,
  type = "button",
  variant = "primary",
  className = "",
  ...props
}) => {
  const styles = variant === "secondary" ? "btn-secondary" : "btn-primary";

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`${styles} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <LoaderCircle size={18} className="animate-spin" />

          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
