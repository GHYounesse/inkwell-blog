import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "../api/auth";
import AuthLayout from "../components/auth/AuthLayout";
import FormError from "../components/auth/FormError";
import FormField from "../components/ui/FormField";
import StatusMessage from "../components/ui/StatusMessage";
import { auth as common, forgotPassword as copy } from "../content/pages";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { authSwitch, btnPrimary, textLink } from "../lib/ui";
import { routes } from "../routes";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);

  const { submit, submitting, errors } = useFormSubmit(
    () => requestPasswordReset(email),
    common.genericError,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (await submit()) setSentTo(email);
  };

  const backToLogin = (
    <p className={authSwitch}>
      <Link to={routes.login} className={textLink}>
        {copy.back}
      </Link>
    </p>
  );

  if (sentTo) {
    return (
      <AuthLayout title={copy.sentTitle} aside={copy.sentAside}>
        <StatusMessage>{copy.sent(sentTo)}</StatusMessage>
        {backToLogin}
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={copy.title} aside={copy.aside}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label={copy.email}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.fields.email}
          autoComplete="email"
          required
        />

        <FormError>{errors.general}</FormError>

        <button type="submit" disabled={submitting} className={`${btnPrimary} disabled:opacity-60`}>
          {submitting ? copy.submitting : copy.submit}
        </button>
      </form>
      {backToLogin}
    </AuthLayout>
  );
}
