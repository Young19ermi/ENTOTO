import { useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Logo } from "../components/Logo";
import { useToast } from "../lib/toast";
import { loginCustomer, registerCustomer } from "../lib/auth";
import "./Auth.css";

type AuthPageProps = {
  mode: "login" | "register";
};

export default function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === "register";
  const { toast } = useToast();

  const next = new URLSearchParams(
    window.location.hash.split("?")[1] ?? "",
  ).get("next");

const destination =
  next === "checkout" ? "/checkout" :
  next === "orders" ? "/orders" : "/";
const nextQuery =
  next === "checkout" || next === "orders" ? `?next=${next}` : "";
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending) return;
    setError("");

    const normalizedPhone = phone.trim();

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);

    try {
      if (isRegister) {
        const result = await registerCustomer({
          displayName: `${firstName.trim()} ${lastName.trim()}`.trim(),
          phone: normalizedPhone,
          password,
        });

        if (!result.accessToken || !result.user) {
          toast({
            description: "Account created. Please log in to continue.",
            center: true,
          });
      
          window.location.hash = `/sign-in${nextQuery}`;
          return;
        }
      } else {
        await loginCustomer(normalizedPhone, password);
      }

      toast({
        description: isRegister
          ? "Your account has been created successfully."
          : "You are now logged in.",
        center: true,
      });

      window.location.hash = destination;
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-container">
        <div className="auth-brand mb-6">{/* <Logo height={22} /> */}</div>

        <h1 className="auth-title">
          {isRegister ? "Create account" : "Log in"}
        </h1>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <div className="auth-name-row">
              <div className="auth-field">
                <label htmlFor="firstName">First Name</label>
                <input
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  autoComplete="given-name"
                  required
                  disabled={pending}
                />
              </div>

              <div className="auth-field">
                <label htmlFor="lastName">Last Name</label>
                <input
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  autoComplete="family-name"
                  required
                  disabled={pending}
                />
              </div>
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="phone">Phone number</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+251911023456"
              autoComplete="tel"
              required
              disabled={pending}
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <div className="auth-password-wrap">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? "At least 8 characters" : ""}
                minLength={isRegister ? 8 : undefined}
                autoComplete={isRegister ? "new-password" : "current-password"}
                required
                disabled={pending}
              />
              <button
                type="button"
                className="auth-eye-button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          {isRegister && (
            <div className="auth-field">
              <label htmlFor="confirmPassword">Confirm password</label>
              <div className="auth-password-wrap">
                <input
                  id="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                  disabled={pending}
                />
                <button
                  type="button"
                  className="auth-eye-button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
          )}

          {!isRegister && (
            <div className="auth-forgot">
              <a href="#/forgot-password">Forgot password?</a>
            </div>
          )}

          {isRegister && (
            <p className="auth-terms">
              By clicking "Create account" you agree with{" "}
              <a href="#/terms">Terms of Use</a> and{" "}
              <a href="#/privacy">Privacy Policy</a> of ENTOTO.
            </p>
          )}

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-primary-button"
            disabled={pending}
          >
            {pending
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Log in"}
          </button>
        </form>

        <div className="auth-divider" />

        <h2 className="auth-switch-title">
          {isRegister ? "Already have an account?" : "Don't have an account?"}
        </h2>

        <a
          href={`#/${isRegister ? "sign-in" : "create-account"}${nextQuery}`}
          className="auth-secondary-button"
        >
          {isRegister ? "Log in" : "Create account"}
        </a>
      </section>
    </div>
  );
}
