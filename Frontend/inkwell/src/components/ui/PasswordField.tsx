import { useState } from "react";
import type { ComponentProps } from "react";
import { auth } from "../../content/pages";
import FormField from "./FormField";

type Props = Omit<ComponentProps<typeof FormField>, "type" | "trailing">;

/** A password input with a Show / Hide button. */
export default function PasswordField(props: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <FormField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-pressed={visible}
          className="min-h-11 rounded px-3 font-sans text-sm font-medium text-ink-2 hover:text-ink"
        >
          {visible ? auth.hidePassword : auth.showPassword}
        </button>
      }
    />
  );
}
