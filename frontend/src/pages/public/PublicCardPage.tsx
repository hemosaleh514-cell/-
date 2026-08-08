import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { publicApi } from "../../api/public.api";
import { PageSpinner } from "../../components/ui/Spinner";
import { CardRenderer } from "../../components/card-renderer/CardRenderer";
import { CardType } from "../../types";
import { useAuth } from "../../contexts/AuthContext";
import "../../components/card-renderer/card-renderer.css";

function UnavailablePage({ message }: { message: string }) {
  return (
    <div className="pub-page" dir="rtl">
      <div style={{ padding: "80px 20px", textAlign: "center" }}>
        <p style={{ color: "#999", fontSize: 15 }}>{message}</p>
      </div>
    </div>
  );
}

function NotAuthenticatedPage() {
  return (
    <div className="pub-page" dir="rtl">
      <div
        style={{
          padding: "60px 24px",
          textAlign: "center",
          maxWidth: 360,
          margin: "0 auto",
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "#eaf3fb",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 20px",
          }}
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#2a81ae"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <p
          style={{
            color: "#2a81ae",
            fontSize: 17,
            fontWeight: 700,
            marginBottom: 8,
            fontFamily: "Tajawal, sans-serif",
          }}
        >
          غير مصرح بالرجوع
        </p>
        <p
          style={{
            color: "#888",
            fontSize: 14,
            fontFamily: "Tajawal, sans-serif",
            lineHeight: 1.7,
          }}
        >
          هذه الصفحة متاحة للعرض فقط عبر رمز QR.
          <br />
          يجب تسجيل الدخول للوصول إلى لوحة التحكم.
        </p>
      </div>
    </div>
  );
}

export function PublicCardPage() {
  const { publicId } = useParams<{ publicId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [showAuthError, setShowAuthError] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["public-card", publicId],
    queryFn: () => publicApi.getCard(publicId!),
    enabled: !!publicId,
    retry: false,
  });

  if (isLoading || authLoading) {
    return (
      <div className="pub-page" dir="rtl">
        <div style={{ padding: 80 }}>
          <PageSpinner />
        </div>
      </div>
    );
  }

  if (error) {
    const status = (error as any)?.response?.status;
    if (status === 403) return <UnavailablePage message="البطاقة غير متاحة حالياً" />;
    return <UnavailablePage message="البطاقة غير موجودة" />;
  }

  const card = data?.data.data;
  if (!card) return <UnavailablePage message="البطاقة غير موجودة" />;

  if (showAuthError) {
    return <NotAuthenticatedPage />;
  }

  const pageTitle =
    card.type === CardType.DRIVER
      ? "تفاصيل بطاقة السائق"
      : "تفاصيل بطاقة التشغيل";

  return (
    <div className="pub-page" dir="rtl">
      {/* Blue centered title */}
      <p className="pub-page-title">{pageTitle}</p>

      {/* White card */}
      <CardRenderer card={card} />

      {/* Back button */}
      <div className="pub-back-area">
        <button
          className="pub-back-btn"
          onClick={() => {
            if (isAuthenticated) {
              if (window.history.state && window.history.state.idx > 0) {
                navigate(-1);
              } else {
                navigate("/cards");
              }
            } else {
              setShowAuthError(true);
            }
          }}
        >
          رجوع
        </button>
      </div>
    </div>
  );
}
