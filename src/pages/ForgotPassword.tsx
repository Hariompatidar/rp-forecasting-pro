import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import { useForgotPasswordMutation } from "../service/operations/authAPI";

interface ForgotPasswordFormData {
	email: string;
}

const RESEND_COOLDOWN = 50; // seconds
const RESEND_TIMESTAMP_KEY = "resendAllowedAt";

const ForgotPassword: React.FC = () => {
	const {
		register,
		handleSubmit,
		formState: { errors },
		reset,
	} = useForm<ForgotPasswordFormData>({
		defaultValues: {
			email: "",
		},
	});
	const [isSubmitted, setIsSubmitted] = useState(() => {
		const savedTimestamp = localStorage.getItem(RESEND_TIMESTAMP_KEY);
		if (savedTimestamp) {
			const now = Date.now();
			const resendAt = parseInt(savedTimestamp, 10);
			return resendAt > now;
		}
		return false;
	});
	const [submittedEmail, setSubmittedEmail] = useState("");
	const [timer, setTimer] = useState(() => {
		const savedTimestamp = localStorage.getItem(RESEND_TIMESTAMP_KEY);
		if (savedTimestamp) {
			const now = Date.now();
			const resendAt = parseInt(savedTimestamp, 10);
			const diff = Math.ceil((resendAt - now) / 1000);
			return diff > 0 ? diff : 0;
		}
		return 0;
	});
	const { mutate: forgotPassword, isPending } = useForgotPasswordMutation();

	useEffect(() => {
		let interval: NodeJS.Timeout | undefined;
		if (isSubmitted && timer > 0) {
			interval = setInterval(() => {
				setTimer((prev) => {
					const savedTimestamp = localStorage.getItem(RESEND_TIMESTAMP_KEY);
					if (!savedTimestamp) return 0;
					const resendAt = parseInt(savedTimestamp, 10);
					const now = Date.now();
					const diff = Math.ceil((resendAt - now) / 1000);
					if (diff <= 0) {
						localStorage.removeItem(RESEND_TIMESTAMP_KEY);
						return 0;
					}
					return diff;
				});
			}, 1000);
		} else if (timer === 0) {
			localStorage.removeItem(RESEND_TIMESTAMP_KEY);
		}
		return () => {
			if (interval) clearInterval(interval);
		};
	}, [isSubmitted, timer]);

	const onSubmit = (data: ForgotPasswordFormData) => {
		forgotPassword(data, {
			onSuccess: () => {
				setIsSubmitted(true);
				setSubmittedEmail(data.email);
				const resendAt = Date.now() + RESEND_COOLDOWN * 1000;
				localStorage.setItem(RESEND_TIMESTAMP_KEY, resendAt.toString());
				setTimer(RESEND_COOLDOWN);
				reset();
			},
			onError: () => {
				// Do not set timer on error
			},
		});
	};

	const handleResend = () => {
		forgotPassword(
			{ email: submittedEmail },
			{
				onSuccess: () => {
					const resendAt = Date.now() + RESEND_COOLDOWN * 1000;
					localStorage.setItem(RESEND_TIMESTAMP_KEY, resendAt.toString());
					setTimer(RESEND_COOLDOWN);
				},
			},
		);
	};

	return (
		<>
			<h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100 mb-8">
				Forgot Password
			</h1>
			{!isSubmitted ? (
				<form
					onSubmit={handleSubmit(onSubmit)}
					className="w-full flex flex-col gap-5">
					<Input
						label="Email"
						star
						placeholder="email@address.com"
						type="text"
						errors={errors.email}
						{...register("email", {
							required: "Email is required",
							pattern: {
								value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i,
								message: "Invalid email address",
							},
						})}
					/>
					<Button
						type="submit"
						loading={isPending}
						className="w-full"
						variant="primary">
						Send Reset Email
					</Button>
					<p className="text-sm text-neutral-600 dark:text-neutral-400 mt-3">
						Back to{" "}
						<Link
							to="/auth/login"
							className="text-primary-500 dark:text-primary-400 hover:underline">
							Login
						</Link>
						.
					</p>
				</form>
			) : (
				<div className="w-full flex flex-col gap-5">
					<p className="text-neutral-900 dark:text-neutral-100 text-center">
						We have sent you an email to reset your password.
					</p>
					<p className="text-neutral-600 dark:text-neutral-400 text-center">
						You can resend the email in {timer} seconds.
					</p>
					{timer === 0 && (
						<Button
							onClick={handleResend}
							loading={isPending}
							className="w-full"
							variant="primary">
							Resend Email
						</Button>
					)}
					<p className="text-sm text-neutral-600 dark:text-neutral-400 mt-3 text-center">
						Back to{" "}
						<Link
							to="/auth/login"
							className="text-primary-500 dark:text-primary-400 hover:underline">
							Login
						</Link>
						.
					</p>
				</div>
			)}
		</>
	);
};

export default ForgotPassword;
