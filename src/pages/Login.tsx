import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Icons } from "@/components/icons";

const GOOGLE_SCRIPT_ID = "google-identity-services";
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

const loadGoogleIdentityServices = () =>
  new Promise<void>((resolve, reject) => {
    if (window.google?.accounts.id) {
      resolve();
      return;
    }

    const existing = document.getElementById(GOOGLE_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Google sign-in failed to load")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.id = GOOGLE_SCRIPT_ID;
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Google sign-in failed to load"));
    document.head.appendChild(script);
  });

export default function Login() {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const { loginWithGoogle, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from ? `${location.state.from.pathname}${location.state.from.search || ""}` : "/";

  const handleCredential = useCallback(
    async (response: { credential?: string }) => {
      if (!response.credential) return;
      setIsSubmitting(true);
      const success = await loginWithGoogle(response.credential);
      setIsSubmitting(false);
      if (success) navigate(from, { replace: true });
    },
    [from, loginWithGoogle, navigate],
  );

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      setLoadError("Google sign-in needs a client ID before it can be used.");
      return;
    }

    let cancelled = false;
    loadGoogleIdentityServices()
      .then(() => {
        if (cancelled || !buttonRef.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: handleCredential,
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        buttonRef.current.replaceChildren();
        window.google.accounts.id.renderButton(buttonRef.current, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          logo_alignment: "left",
          width: Math.min(320, Math.max(220, Math.floor(buttonRef.current.clientWidth))),
        });
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError("Google sign-in could not load. Check your connection and try again.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [handleCredential]);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 px-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_45%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.14),_transparent_45%)]" />
      <Card className="relative z-10 w-full max-w-md border-slate-200 shadow-xl">
        <CardHeader className="space-y-3 text-center">
          <Link to="/" className="mx-auto text-xl font-bold text-slate-900">
            Reliance<span className="text-sky-600">HQ</span>
          </Link>
          <CardTitle className="text-2xl">Save your family’s progress</CardTitle>
          <CardDescription>
            Continue with Google to securely sync your preparedness plan across devices.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex min-h-11 items-center justify-center">
            {isSubmitting ? (
              <div className="flex items-center text-sm text-slate-600">
                <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                Verifying your Google account…
              </div>
            ) : (
              <div ref={buttonRef} className="flex w-full justify-center" aria-label="Continue with Google" />
            )}
          </div>

          {loadError && (
            <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
              {loadError}
            </p>
          )}

          <div className="flex items-start gap-3 rounded-lg bg-sky-50 p-4 text-sm text-sky-950">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-sky-700" />
            <p>
              RelianceHQ never receives your Google password. We use your name and email only
              to identify your private household account.
            </p>
          </div>

          <p className="text-center text-xs text-slate-500">
            By continuing, you agree to our{" "}
            <Link to="/terms" className="underline hover:text-slate-800">
              Terms
            </Link>{" "}
            and acknowledge our{" "}
            <Link to="/privacy" className="underline hover:text-slate-800">
              Privacy Policy
            </Link>
            .
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
