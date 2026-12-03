import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { confirmPasswordReset } from "../api/auth";
import AuthLayout from "../components/auth/AuthLayout";
import FormError from "../components/auth/FormError";
import PasswordField from "../components/ui/PasswordField";
import StatusMessage from "../components/ui/StatusMessage";
import { auth as common, resetPassword as copy } from "../content/pages";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { btnPrimary, textLink } from "../lib/ui";
import { routes } from "../routes";

export default function ResetPassword() {
  const { uid = "", token = "" } = useParams();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const [done, setDone] = useState(false);

  const { submit, submitting, errors } = useFormSubmit(
    () => confirmPasswordReset(uid, token, password),
    common.genericError,
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMismatch(password !== confirm);
    if (password !== confirm) return;
    if (await submit()) setDone(true);
  };

  if (done) {
    return (
      <AuthLayout title={copy.doneTitle} aside={copy.aside}>
        <StatusMessage>{copy.done}</StatusMessage>
        <p className="mt-6">
          <Link to={routes.login} className={btnPrimary}>
            {copy.logIn}
          </Link>
        </p>
      </AuthLayout>
    );
  }

  // A problem that is not about the password means the link itself is no good.
  const linkIsBad = errors.general && !errors.fields.new_password && errors.status === 400;

  return (
    <AuthLayout title={copy.title} aside={copy.aside}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <PasswordField
          label={copy.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.fields.new_password}
          autoComplete="new-password"
          required
        />
        <PasswordField
          label={copy.confirm}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={mismatch ? copy.mismatch : undefined}
          autoComplete="new-password"
          required
        />

        {linkIsBad ? (
          <StatusMessage kind="error" className="!text-error">
            {copy.expired}{" "}
            <Link to={routes.forgotPassword} className={textLink}>
              {copy.requestNew}
            </Link>
          </StatusMessage>
        ) : (
          <FormError>{errors.general}</FormError>
        )}

        <button type="submit" disabled={submitting} className={`${btnPrimary} disabled:opacity-60`}>
          {submitting ? copy.submitting : copy.submit}
        </button>
      </form>
    </AuthLayout>
  );
}
