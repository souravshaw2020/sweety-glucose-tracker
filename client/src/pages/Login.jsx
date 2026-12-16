import { Link } from "react-router-dom";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { Mail, LockKeyhole, ArrowRight, CircleAlert } from "lucide-react";

import toast from "react-hot-toast";

import AuthLayout from "../layouts/AuthLayout";

import Input from "../components/common/Input";

import Button from "../components/common/Button";

import useAuth from "../hooks/useAuth";

import { loginSchema } from "../validators/authValidator";

import getErrorMessage from "../utils/getErrorMessage";

const Login = () => {
  const { login, sessionError } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      clearErrors("root");

      await login(data);

      toast.success("Welcome back!");
    } catch (error) {
      const message = getErrorMessage(error);

      setError("root", {
        type: "server",
        message,
      });
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your glucose tracker."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {(errors.root || sessionError) && (
          <div
            role="alert"
            className="flex items-start gap-3
            rounded-xl border border-red-200
            bg-red-50 p-4 text-sm text-red-700"
          >
            <CircleAlert size={19} className="shrink-0" />

            <span>{errors.root?.message || sessionError}</span>
          </div>
        )}

        <Input
          label="Email address"
          type="email"
          placeholder="Enter your email"
          icon={Mail}
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />

        <Input
          label="Password"
          type="password"
          placeholder="Enter your password"
          icon={LockKeyhole}
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <Button
          type="submit"
          loading={isSubmitting}
          loadingText="Signing in..."
        >
          Sign in
          <ArrowRight size={18} />
        </Button>
      </form>

      <p
        className="mt-7 text-center
        text-sm text-slate-500"
      >
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-semibold
          text-primary-700
          hover:underline"
        >
          Create account
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
