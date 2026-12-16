import { forwardRef, useState } from "react";

import { Eye, EyeOff } from "lucide-react";

const Input = forwardRef(
  ({ label, type = "text", error, icon: Icon, name, id, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);

    const isPassword = type === "password";

    const inputId = id || name;

    const inputType = isPassword && showPassword ? "text" : type;

    return (
      <div>
        <label htmlFor={inputId} className="form-label">
          {label}
        </label>

        <div className="relative">
          {Icon && (
            <Icon
              size={19}
              aria-hidden="true"
              className="pointer-events-none absolute
              left-3.5 top-1/2 -translate-y-1/2
              text-slate-400"
            />
          )}

          <input
            ref={ref}
            id={inputId}
            name={name}
            type={inputType}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${inputId}-error` : undefined}
            className={`input-field ${Icon ? "pl-11" : ""} ${
              isPassword ? "pr-12" : ""
            } ${error ? "input-error" : ""}`}
            {...props}
          />

          {isPassword && (
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5
              top-1/2 -translate-y-1/2
              text-slate-400
              hover:text-primary-700"
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          )}
        </div>

        {error && (
          <p id={`${inputId}-error`} role="alert" className="error-message">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
