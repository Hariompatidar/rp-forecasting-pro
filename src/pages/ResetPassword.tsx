import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, Link } from "react-router-dom";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import Spinner from "../components/common/Spinner";
import { useVerifyResetPasswordMutation, useResetPasswordMutation } from "../service/operations/authAPI";
import Password from "../components/common/Password";

interface ResetPasswordFormData {
  password: string;
  confirmPassword: string;
}

const ResetPassword: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [isVerified, setIsVerified] = useState(false);
  const [verifyError, setVerifyError] = useState("");
  const [resetSuccess, setResetSuccess] = useState(false);

  // Use the verify mutation, but do not send token in body, send as query param
  const { mutate: verifyReset, isPending: isVerifying } = useVerifyResetPasswordMutation();
  const { mutate: resetPassword, isPending: isResetting } = useResetPasswordMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<ResetPasswordFormData>({
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (token) {
      // For verify, pass token as query param
      verifyReset(token, {
        onSuccess: () => {
          setIsVerified(true);
        },
        onError: (error: any) => {
          setVerifyError(error.message || "Invalid or expired reset link.");
        },
      });
    } else {
      setVerifyError("Invalid reset link.");
    }
    // eslint-disable-next-line
  }, [token]);

  const onSubmit = (data: ResetPasswordFormData) => {
    if (!token) return;
    if (data.password !== data.confirmPassword) {
      return;
    }
    resetPassword(
      { token, password: data.password },
      {
        onSuccess: () => {
          setResetSuccess(true);
          reset();
        },
      }
    );
  };

  return (
    <div className="w-full h-full flex flex-col justify-center items-center px-4">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100 mb-8">Reset Password</h1>
        {isVerifying ? (
          <div className="flex flex-col items-center justify-center min-h-[120px]">
            <Spinner size={2.5} className="mb-2" />
            <span className="text-neutral-700 dark:text-neutral-200 mt-2">Verifying magic link...</span>
          </div>
        ) : verifyError ? (
          <div className="flex flex-col items-center justify-center min-h-[120px]">
            <span className="text-error-500 dark:text-error-400 text-center">{verifyError}</span>
            <Link to="/auth/login" className="text-primary-500 dark:text-primary-400 hover:underline mt-4">Back to Login</Link>
          </div>
        ) : resetSuccess ? (
          <div className="flex flex-col items-center justify-center min-h-[120px]">
            <span className="text-green-600 dark:text-green-400 mb-4 text-center">Your password has been reset successfully!</span>
            <Link to="/auth/login" className="text-primary-500 dark:text-primary-400 hover:underline">Back to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="w-full flex flex-col gap-5">
            <Password
              label="New Password"
              star
              placeholder="Enter new password"
              errors={errors.password}
              {...register("password", {
                required: "Password is required",
                minLength: { value: 6, message: "Password must be at least 6 characters" },
              })}
            />
            <Password
              label="Confirm Password"
              star
              placeholder="Confirm new password"
              errors={errors.confirmPassword}
              {...register("confirmPassword", {
                required: "Please confirm your password",
                validate: (value) => value === watch("password") || "Passwords do not match",
              })}
            />
            <Button type="submit" loading={isResetting} className="w-full" variant="primary">
              Reset Password
            </Button>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-3 text-center">
              Back to {" "}
              <Link to="/auth/login" className="text-primary-500 dark:text-primary-400 hover:underline">
                Login
              </Link>
              .
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword; 