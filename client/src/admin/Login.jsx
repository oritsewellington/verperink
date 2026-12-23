import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Navigate, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, errorMessage, setAdminToken } from "../lib/api.js";
import { useAuth } from "../hooks/useAuth.js";
import Button from "../components/ui/Button.jsx";
import { Input } from "../components/ui/Field.jsx";
import Seo from "../components/ui/Seo.jsx";
import { Logo } from "../components/layout/Navbar.jsx";

const schema = z.object({
  email: z.string().trim().email("Enter your email"),
  password: z.string().min(1, "Enter your password"),
});

export default function Login() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useAuth();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema) });

  if (!isLoading && user) return <Navigate to="/admin" replace />;

  const onSubmit = async (values) => {
    try {
      const { data } = await api.post("/auth/login", values);
      setAdminToken(data.token);
      queryClient.setQueryData(["auth", "me"], data.user);
      navigate("/admin", { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-ink px-5">
      <Seo title="Artist login" noindex />
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Logo className="text-4xl" />
          <p className="mt-3 text-sm text-ash">Artist dashboard</p>
        </div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="card space-y-5 p-7"
        >
          <Input
            label="Email"
            type="email"
            autoComplete="username"
            error={errors.email}
            {...register("email")}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            error={errors.password}
            {...register("password")}
          />
          <Button
            type="submit"
            size="lg"
            loading={isSubmitting}
            className="w-full"
          >
            Sign in
          </Button>
        </form>
      </div>
    </div>
  );
}
