import { useContext, useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import Container from "../components/ui/Container";
import FormField from "../components/ui/FormField";
import StatusMessage from "../components/ui/StatusMessage";
import { login as copy } from "../content/pages";
import { AuthContext } from "../contexts/AuthContext";
import { btnPrimary, headingXl } from "../lib/ui";
import { routes } from "../routes";

export default function Login() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [failed, setFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (auth?.isAuthenticated) return <Navigate to={routes.home} replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFailed(false);
    setSubmitting(true);
    try {
      await auth?.login(username, password);
      navigate(routes.home);
    } catch {
      setFailed(true);
      setSubmitting(false);
    }
  };

  return (
    <Container width="narrow" className="grid gap-12 py-16 md:grid-cols-2 md:items-center">
      <aside className="hidden md:block">
        <h2 className="max-w-[14ch] text-5xl leading-tight font-bold text-ink">
          {copy.aside.headline}
        </h2>
        <p className="mt-5 max-w-[34ch] font-serif text-lg leading-relaxed text-ink-2">
          {copy.aside.text}
        </p>
      </aside>

      <div>
        <div className="mb-6 md:hidden">
          <Logo variant="full" height={96} />
        </div>
        <h1 className={`${headingXl} !text-3xl sm:!text-4xl`}>{copy.title}</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <FormField
            label={copy.username}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />
          <FormField
            label={copy.password}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          {failed && <StatusMessage kind="error">{copy.invalid}</StatusMessage>}

          <button type="submit" disabled={submitting} className={`${btnPrimary} disabled:opacity-60`}>
            {submitting ? copy.submitting : copy.submit}
          </button>
        </form>
      </div>
    </Container>
  );
}
