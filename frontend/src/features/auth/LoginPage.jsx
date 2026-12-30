import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import TextField from "../../components/ui/TextField";
import { saveSession } from "../../services/tokenStore";
import AuthLayout from "./AuthLayout";
import { login } from "./authApi";
import { useLoginTransition } from "./loginTransition";
import { useSubmit } from "./useSubmit";

export default function LoginPage() {
  const navigate = useNavigate();
  const playTransition = useLoginTransition();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { submit, error, loading } = useSubmit(async () => {
    const { token, user } = await login({ email, password });
    saveSession({ token, user: { ...user, email: email.trim() } });
    playTransition();
    navigate("/dashboard");
  }, "Couldn't log in. Check your connection and try again.");

  return (
    <AuthLayout
      title="Log in"
      error={error}
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="font-medium text-accent underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" isBusy={loading} busyLabel="Logging in" className="w-full font-mono">
          Log in
        </Button>
      </form>
    </AuthLayout>
  );
}
