import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import TextField from "../../components/ui/TextField";
import AuthLayout from "./AuthLayout";
import { register } from "./authApi";
import { saveOtpEmail } from "./session";
import { useSubmit } from "./useSubmit";

const MIN_PASSWORD_LENGTH = 8; // The API enforces this in utils/validate.js

const FIELDS = [
  { name: "username", label: "Username", type: "text", autoComplete: "username" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
    minLength: MIN_PASSWORD_LENGTH,
    hint: `At least ${MIN_PASSWORD_LENGTH} characters`,
  },
  {
    name: "confirmPassword",
    label: "Confirm password",
    type: "password",
    autoComplete: "new-password",
  },
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const { submit, error, loading } = useSubmit(async () => {
    const { username, email, password, confirmPassword } = form;
    if (password !== confirmPassword) throw new Error("Passwords do not match");

    const { requiresOtp } = await register({ username, email, password });
    if (requiresOtp) {
      saveOtpEmail(email);
      navigate("/verify");
    } else {
      navigate("/login");
    }
  }, "Couldn't create your account. Check your connection and try again.");

  return (
    <AuthLayout
      title="Create account"
      error={error}
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-accent underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        {FIELDS.map(({ name, ...field }) => (
          <TextField
            key={name}
            name={name}
            required
            value={form[name]}
            onChange={(e) => setForm({ ...form, [name]: e.target.value })}
            {...field}
          />
        ))}
        <Button type="submit" isBusy={loading} busyLabel="Creating account" className="w-full font-mono">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
