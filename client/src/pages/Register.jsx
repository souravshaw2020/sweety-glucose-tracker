import { Link } from "react-router-dom";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  UserRound,
  Mail,
  LockKeyhole,
  ArrowRight,
  CircleAlert,
} from "lucide-react";

import toast from "react-hot-toast";

import AuthLayout from "../layouts/AuthLayout";

import Input from "../components/common/Input";

import Button from "../components/common/Button";

import useAuth from "../hooks/useAuth";

import { registerSchema } from "../validators/authValidator";

import getErrorMessage from "../utils/getErrorMessage";

const Register = () => {
  const { register: createAccount } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      clearErrors("root");

      const userData = {
        name: data.name,
        email: data.email,
        password: data.password,
      };

      await createAccount(userData);

      toast.success("Account created successfully!");
    } catch (error) {
      const message = getErrorMessage(error);

      if (error.response?.status === 409) {
        setError("email", {
          type: "server",
          message,
        });

        return;
      }

      setError("root", {
        type: "server",
        message,
      });
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start recording your daily glucose readings."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        {errors.root && (
          <div
            role="alert"
            className="flex items-start gap-3
            rounded-xl border border-red-200
            bg-red-50 p-4 text-sm text-red-700"
          >
            <CircleAlert size={19} className="shrink-0" />

            {errors.root.message}
          </div>
        )}

        <Input
          label="Full name"
          type="text"
          placeholder="Enter your full name"
          icon={UserRound}
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />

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
          placeholder="Minimum 8 characters"
          icon={LockKeyhole}
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />

        <Input
          label="Confirm password"
          type="password"
          placeholder="Re-enter your password"
          icon={LockKeyhole}
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        <Button
          type="submit"
          loading={isSubmitting}
          loadingText="Creating account..."
        >
          Create account
          <ArrowRight size={18} />
        </Button>
      </form>

      <p
        className="mt-7 text-center
        text-sm text-slate-500"
      >
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold
          text-primary-700
          hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Register;
