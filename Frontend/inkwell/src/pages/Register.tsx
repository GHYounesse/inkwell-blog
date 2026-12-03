import { useContext, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { registerUser } from "../api/auth";
import AuthLayout from "../components/auth/AuthLayout";
import FormError from "../components/auth/FormError";
import FormField from "../components/ui/FormField";
import PasswordField from "../components/ui/PasswordField";
import { auth as common, register as copy } from "../content/pages";
import { AuthContext } from "../contexts/AuthContext";
import { useFormSubmit } from "../hooks/useFormSubmit";
import { authSwitch, btnPrimary, textLink } from "../lib/ui";
import { routes } from "../routes";

export default function Register() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Create the account, then log in so the new member lands straight in the app.
  const { submit, submitting, errors } = useFormSubmit(async () => {
    await registerUser({ username, email, password });
    await auth!.login(username, password);
  }, common.genericError);

  if (auth?.isAuthenticated) return <Navigate to={routes.home} replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (await submit()) navigate(routes.home);
  };

  return (
    <AuthLayout title={copy.title} aside={copy.aside}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <FormField
          label={copy.username}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          error={errors.fields.username}
          autoComplete="username"
          required
        />
        <FormField
          label={copy.email}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.fields.email}
          autoComplete="email"
          required
        />
        <PasswordField
          label={copy.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.fields.password}
          hint={copy.passwordHint}
          autoComplete="new-password"
          required
        />

        <FormError>{errors.general}</FormError>

        <button type="submit" disabled={submitting} className={`${btnPrimary} disabled:opacity-60`}>
          {submitting ? copy.submitting : copy.submit}
        </button>
      </form>

      <p className={authSwitch}>
        {copy.hasAccount}{" "}
        <Link to={routes.login} className={textLink}>
          {copy.logIn}
        </Link>
      </p>
    </AuthLayout>
  );
}
