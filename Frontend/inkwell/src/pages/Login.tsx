import { useContext, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import FormError from "../components/auth/FormError";
import FormField from "../components/ui/FormField";
import PasswordField from "../components/ui/PasswordField";
import { auth as common, login as copy } from "../content/pages";
import { AuthContext } from "../contexts/AuthContext";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { authSwitch, btnPrimary, textLink } from "../lib/ui";
import { routes } from "../routes";

export default function Login() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  // RequireAuth sends visitors here with the page they wanted, so they can return to it.
  const from = (useLocation().state as { from?: string } | null)?.from ?? routes.home;
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const { submit, submitting, errors } = useFormSubmit(
    () => auth!.login(username, password),
    common.genericError,
  );

  if (auth?.isAuthenticated) return <Navigate to={from} replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (await submit()) navigate(from);
  };

  // The API answers 401 for a wrong username or password.
  const message = errors.status === 401 ? copy.invalid : errors.general;

  return (
    <AuthLayout title={copy.title} aside={copy.aside}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormField
          label={copy.username}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
        />
        <div>
          <PasswordField
            label={copy.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
          <p className="mt-3 text-sm">
            <Link to={routes.forgotPassword} className={textLink}>
              {copy.forgot}
            </Link>
          </p>
        </div>

        <FormError>{message}</FormError>

        <button type="submit" disabled={submitting} className={`${btnPrimary} disabled:opacity-60`}>
          {submitting ? copy.submitting : copy.submit}
        </button>
      </form>

      <p className={authSwitch}>
        {copy.noAccount}{" "}
        <Link to={routes.register} className={textLink}>
          {copy.createAccount}
        </Link>
      </p>
    </AuthLayout>
  );
}
