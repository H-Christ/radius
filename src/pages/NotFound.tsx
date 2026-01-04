import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { MobileLayout } from "@/components/MobileLayout";
import { MobileButton } from "@/components/ui/MobileButton";
import { Home, AlertCircle } from "lucide-react";

export default function NotFound() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <MobileLayout showNav={false}>
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <div className="w-20 h-20 rounded-2xl bg-destructive/15 flex items-center justify-center mb-6">
          <AlertCircle className="w-10 h-10 text-destructive" />
        </div>
        <h1 className="text-4xl font-bold font-display mb-2">404</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Oops! This page doesn't exist
        </p>
        <MobileButton
          variant="primary"
          onClick={() => navigate("/")}
        >
          <Home className="w-5 h-5" />
          Return Home
        </MobileButton>
      </div>
    </MobileLayout>
  );
}
