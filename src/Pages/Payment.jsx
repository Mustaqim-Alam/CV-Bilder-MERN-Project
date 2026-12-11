import { ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import Spinner from "../Components/ui/Spinner";
import api, { getErrorMessage } from "../lib/api";
import { selectUser } from "../store/userSlice";

const RAZORPAY_SRC = "https://checkout.razorpay.com/v1/checkout.js";

/** Loads Razorpay's checkout script only when someone actually pays (not on every page). */
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${RAZORPAY_SRC}"]`);
    const script = existing ?? Object.assign(document.createElement("script"), { src: RAZORPAY_SRC, async: true });
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener("error", () => reject(new Error("Couldn't load the payment provider.")), { once: true });
    if (!existing) document.body.appendChild(script);
  });
}

// Pro checkout. Not linked from the UI yet: PDF export is free, and the Pro tier
// (premium templates / AI features) will be wired up together with the backend.
export default function Payment() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const cvId = params.get("cvId");

  useEffect(() => {
    if (!cvId) {
      navigate("/dashboard", { replace: true });
      return;
    }
    let cancelled = false;
    const back = () => navigate(`/editor/${cvId}`, { replace: true });

    (async () => {
      try {
        await loadRazorpay();
        const { data } = await api.post("/payment/create-order", { cvId });
        if (cancelled) return;

        const checkout = new window.Razorpay({
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: data.order.amount,
          currency: data.order.currency || "INR",
          order_id: data.order.id,
          name: "CareerMaker",
          description: "CareerMaker Pro",
          prefill: {
            name: user?.username || user?.name || "",
            email: user?.email || "",
            contact: user?.contact || "",
          },
          notes: { cvId },
          theme: { color: "#583af3" }, // --color-brand-600 in src/index.css
          handler: async (response) => {
            try {
              await api.post("/payment/verify", { ...response, cvId });
              toast.success("Payment successful — thank you!");
            } catch (error) {
              toast.error(getErrorMessage(error, "We couldn't verify the payment. If you were charged, contact support."));
            }
            back();
          },
          modal: { ondismiss: back },
        });
        checkout.on("payment.failed", (response) => {
          toast.error(`Payment failed: ${response.error?.description || "please try again."}`);
        });
        checkout.open();
      } catch (error) {
        if (cancelled) return;
        toast.error(getErrorMessage(error, "Couldn't start the payment. Please try again."));
        back();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [cvId, navigate, user]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center">
      <Spinner className="h-10 w-10 text-brand-600" label="Opening secure checkout" />
      <h1 className="text-xl font-semibold text-slate-900">Opening secure checkout…</h1>
      <p className="flex items-center gap-1.5 text-sm text-slate-500">
        <ShieldCheck className="h-4 w-4 text-emerald-600" /> Payments are processed by Razorpay. We never see your card details.
      </p>
    </div>
  );
}
