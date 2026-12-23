"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import QRCode from "qrcode";

type RegistrationQrProps = {
  registrationUrl: string;
  eventTitle: string;
};

type QrState = {
  url: string;
  dataUrl: string | null;
  error: boolean;
};

export function RegistrationQr({
  registrationUrl,
  eventTitle,
}: RegistrationQrProps) {
  const [qrState, setQrState] = useState<QrState>({
    url: registrationUrl,
    dataUrl: null,
    error: false,
  });

  useEffect(() => {
    let cancelled = false;

    const absoluteRegistrationUrl = new URL(
      registrationUrl,
      window.location.origin,
    ).toString();

    QRCode.toDataURL(absoluteRegistrationUrl, {
      width: 480,
      margin: 2,
      errorCorrectionLevel: "M",
    })
      .then((dataUrl) => {
        if (cancelled) {
          return;
        }

        setQrState({
          url: registrationUrl,
          dataUrl,
          error: false,
        });
      })
      .catch((generationError) => {
        console.error("[REGISTRATION QR]", generationError);

        if (cancelled) {
          return;
        }

        setQrState({
          url: registrationUrl,
          dataUrl: null,
          error: true,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [registrationUrl]);

  const qrDataUrl =
    qrState.url === registrationUrl ? qrState.dataUrl : null;

  const hasError = qrState.url === registrationUrl && qrState.error;

  function downloadQr() {
    if (!qrDataUrl) {
      return;
    }

    const filename =
      eventTitle
        .trim()
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-+|-+$/g, "")
        .toLowerCase() || "chitkaar-event";

    const link = document.createElement("a");

    link.href = qrDataUrl;
    link.download = `${filename}-registration-qr.png`;

    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  if (hasError) {
    return (
      <div className="rounded-xl border border-border bg-surface-muted p-6 text-center">
        <p className="text-sm font-medium text-foreground">
          Registration QR could not be generated.
        </p>

        <p className="mt-2 text-xs leading-5 text-foreground-muted">
          Please use the registration link instead.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex aspect-square items-center justify-center rounded-xl border border-border bg-white p-5">
        {qrDataUrl ? (
          <Image
            src={qrDataUrl}
            alt={`Registration QR code for ${eventTitle}`}
            width={480}
            height={480}
            unoptimized
            className="h-full w-full object-contain"
          />
        ) : (
          <div
            className="h-16 w-16 animate-pulse rounded-lg bg-surface-muted"
            aria-label="Generating registration QR code"
          />
        )}
      </div>

      <button
        type="button"
        onClick={downloadQr}
        disabled={!qrDataUrl}
        className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border-strong px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
      >
        Download QR Code
      </button>
    </div>
  );
}
