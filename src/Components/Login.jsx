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

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async ({ identifier, password }) => {
    try {
      const { data } = await api.post("/auth/login", { identifier: identifier.trim(), password });
      dispatch(signIn({ token: data.token, user: data.user }));
      navigate(location.state?.from || afterSignInPath(), { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, "Sign-in failed. Check your details and try again."));
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to continue building your resume."
      footer={
        <>
          New to CareerMaker?{" "}
          <Link to="/signup" state={location.state} className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <label htmlFor="identifier" className="mb-1.5 block text-sm font-medium text-slate-700">
            Email or username
          </label>
          <input
            id="identifier"
            autoComplete="username"
            className={inputClass}
            aria-invalid={errors.identifier ? true : undefined}
            {...register("identifier", { required: "Enter your email or username" })}
          />
          {errors.identifier && <p className="mt-1 text-xs text-accent-600">{errors.identifier.message}</p>}
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
            Password
          </label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            invalid={Boolean(errors.password)}
            {...register("password", { required: "Enter your password" })}
          />
          {errors.password && <p className="mt-1 text-xs text-accent-600">{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={isSubmitting} className={buttonClass({ className: "w-full py-2.5" })}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <GoogleButton />
    </AuthLayout>
  );
}
