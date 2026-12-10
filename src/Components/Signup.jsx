import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import api, { getErrorMessage } from "../lib/api";
import { afterSignInPath } from "../lib/guestDraft";
import { signIn } from "../store/userSlice";
import AuthLayout from "./auth/AuthLayout";
import GoogleButton from "./auth/GoogleButton";
import PasswordInput from "./auth/PasswordInput";
import { buttonClass, inputClass } from "./ui/styles";

export default function Signup() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (form) => {
    const payload = { username: form.username.trim(), email: form.email.trim(), password: form.password };
    if (form.contact?.trim()) payload.contact = form.contact.trim();
    try {
      const { data } = await api.post("/auth/register", payload);
      const user = data.user ?? { id: data.userId, username: payload.username, email: payload.email };
      dispatch(signIn({ token: data.token, user }));
      toast.success("Account created — let's build your resume.");
      navigate(location.state?.from || afterSignInPath(), { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "Couldn't create your account."));
    }
  };

  const fieldError = (name) => errors[name] && <p className="mt-1 text-xs text-accent-600">{errors[name].message}</p>;

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Free forever for basic resumes. No credit card needed."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" state={location.state} className="font-semibold text-brand-600 hover:text-brand-700">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-slate-700">
            Username
          </label>
          <input
            id="username"
            autoComplete="username"
            className={inputClass}
            aria-invalid={errors.username ? true : undefined}
            {...register("username", {
              required: "Choose a username",
              minLength: { value: 3, message: "At least 3 characters" },
            })}
          />
          {fieldError("username")}
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={inputClass}
            aria-invalid={errors.email ? true : undefined}
            {...register("email", {
              required: "Enter your email",
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" },
            })}
          />
          {fieldError("email")}
        </div>

        <div>
          <label htmlFor="contact" className="mb-1.5 block text-sm font-medium text-slate-700">
            Phone <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input
            id="contact"
            type="tel"
            autoComplete="tel"
            className={inputClass}
            aria-invalid={errors.contact ? true : undefined}
            {...register("contact", { pattern: { value: /^[0-9+\s()-]*$/, message: "Enter a valid phone number" } })}
          />
          {fieldError("contact")}
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
            Password
          </label>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            invalid={Boolean(errors.password)}
            {...register("password", {
              required: "Choose a password",
              minLength: { value: 8, message: "Use at least 8 characters" },
            })}
          />
          {fieldError("password") || <p className="mt-1 text-xs text-slate-500">At least 8 characters.</p>}
        </div>

        <button type="submit" disabled={isSubmitting} className={buttonClass({ className: "w-full py-2.5" })}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>
      </form>

      <GoogleButton>Sign up with Google</GoogleButton>
    </AuthLayout>
  );
}
