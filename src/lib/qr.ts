import QRCode from "qrcode";

export async function generateQrDataUrl(targetUrl: string, width = 512): Promise<string> {
  return QRCode.toDataURL(targetUrl, {
    width,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#064e3b",
      light: "#ffffff",
    },
  });
}

export async function generateQrSvg(targetUrl: string, width = 512): Promise<string> {
  return QRCode.toString(targetUrl, {
    type: "svg",
    width,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#064e3b",
      light: "#ffffff",
    },
  });
}

export async function generateQrPngBuffer(targetUrl: string, width = 1024): Promise<Buffer> {
  return QRCode.toBuffer(targetUrl, {
    type: "png",
    width,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#064e3b",
      light: "#ffffff",
    },
  });
}
