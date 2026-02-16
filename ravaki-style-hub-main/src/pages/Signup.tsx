import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

const signupSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type SignupFormData = z.infer<typeof signupSchema>;

const Signup = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true);

    try {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            name: data.name,
          },
        },
      });

      if (error) throw error;

      toast.success("Account created! Please check your email to verify.");
      navigate("/login");
    } catch (error: any) {
      toast.error(error.message || "Failed to create account");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border px-6 py-5 md:px-10">
        <div className="mx-auto flex max-w-md items-center justify-between">
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-widest-2xl text-foreground"
          >
            RAVAKAI
          </Link>
          <span className="font-display text-xs tracking-widest-xl text-muted-foreground">
            SIGN UP
          </span>
        </div>
      </header>

      {/* Signup Form */}
      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="mb-10 inline-flex items-center gap-2 font-sans text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Back to shop
          </Link>

          <div className="mb-8">
            <h1 className="mb-2 font-display text-2xl font-bold tracking-widest-2xl text-foreground">
              CREATE ACCOUNT
            </h1>
            <p className="font-sans text-sm text-muted-foreground">
              Join us for exclusive access and updates
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="mb-1.5 block font-sans text-[11px] uppercase tracking-wider text-muted-foreground">
                Full Name
              </label>
              <input
                type="text"
                {...register("name")}
                className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                placeholder="Your Name"
              />
              {errors.name && (
                <p className="mt-1 font-sans text-xs text-red-500">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block font-sans text-[11px] uppercase tracking-wider text-muted-foreground">
                Email
              </label>
              <input
                type="email"
                {...register("email")}
                className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                placeholder="your@email.com"
              />
              {errors.email && (
                <p className="mt-1 font-sans text-xs text-red-500">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block font-sans text-[11px] uppercase tracking-wider text-muted-foreground">
                Password
              </label>
              <input
                type="password"
                {...register("password")}
                className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="mt-1 font-sans text-xs text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block font-sans text-[11px] uppercase tracking-wider text-muted-foreground">
                Confirm Password
              </label>
              <input
                type="password"
                {...register("confirmPassword")}
                className="w-full border border-border bg-background px-4 py-3 font-sans text-sm text-foreground outline-none transition-colors focus:border-foreground"
                placeholder="••••••••"
              />
              {errors.confirmPassword && (
                <p className="mt-1 font-sans text-xs text-red-500">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-foreground py-4 font-display text-xs font-semibold tracking-widest-xl text-primary-foreground transition-opacity hover:opacity-80 disabled:opacity-50"
            >
              {isLoading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
            </button>
          </form>

          <div className="mt-6 border-t border-border pt-6">
            <p className="text-center font-sans text-xs text-muted-foreground">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-medium text-foreground underline underline-offset-2"
              >
                Sign in
              </Link>
            </p>
          </div>

          <p className="mt-6 text-center font-sans text-[10px] leading-relaxed text-muted-foreground">
            By creating an account, you agree to our{" "}
            <Link to="/terms" className="underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="underline">
              Privacy Policy
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export default Signup;
