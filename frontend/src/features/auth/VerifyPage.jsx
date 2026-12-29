import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import TextField from "../../components/ui/TextField";
import AuthLayout from "./AuthLayout";
import { verifyOtp } from "./authApi";
import { clearOtpEmail, readOtpEmail } from "./session";
import { useSubmit } from "./useSubmit";

/** Only reached while OTP_ENABLED=true on the API. */
export default function VerifyPage() {
  const navigate = useNavigate();
  const [email] = useState(readOtpEmail);
  const [otp, setOtp] = useState("");

  const { submit, error, loading } = useSubmit(async () => {
    await verifyOtp({ email, otp });
    clearOtpEmail();
    navigate("/login");
  }, "Couldn't verify the code. Check your connection and try again.");

  if (!email) return <Navigate to="/register" replace />;

  return (
    <AuthLayout
      title="Verify email"
      error={error}
      description={
        <>
          Enter the 6-digit code sent to{" "}
          <span className="break-all font-medium text-fg">{email}</span>.
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <TextField
          label="Code"
          hint="Codes expire after 10 minutes."
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          title="6 digits"
          maxLength={6}
          required
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          className="text-center font-mono tracking-[0.4em]"
        />
        <Button type="submit" disabled={loading} className="w-full font-mono">
          {loading ? "Verifying…" : "Verify"}
        </Button>
      </form>
    </AuthLayout>
  );
}
