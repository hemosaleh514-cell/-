import * as fs from "fs";
import * as path from "path";

const LOGO_PATHS = [
  path.join(__dirname, "logo.png"),
  path.join(__dirname, "..", "..", "src", "pdf", "logo.png"),
];

function loadLogoDataUrl(): string {
  for (const logoPath of LOGO_PATHS) {
    try {
      return `data:image/png;base64,${fs.readFileSync(logoPath).toString("base64")}`;
    } catch {
      // try next candidate
    }
  }
  return "";
}

const logoDataUrl = loadLogoDataUrl();

const FONT_DIRS = [
  path.join(__dirname, "fonts"),
  path.join(__dirname, "..", "..", "src", "pdf", "fonts"),
];

function loadFontDataUrl(fileName: string): string {
  for (const dir of FONT_DIRS) {
    try {
      return `data:font/ttf;base64,${fs.readFileSync(path.join(dir, fileName)).toString("base64")}`;
    } catch {
      // try next candidate
    }
  }
  return "";
}

const cairo = loadFontDataUrl("Cairo-Variable.ttf");

function formatDate(date: Date | string, isHijri = false): string {
  if (!date) return "";
  const str = String(date);
  if (str.includes("T")) return str.split("T")[0];
  return str;
}

function esc(str: string | number | undefined | null): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const LATIN_RANGE = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";

function buildFooterPatternSvg(): string {
  const circles: string[] = [];
  const w = 794;
  const h = 383;
  const diameters = [29,29,29, 20, 18,18, 17, 16, 15, 14, 13, 12, 11, 10,9,8,7,6,5,4,3,2];
  const colSpacing = 40;
  const rowSpacing = 36;
  const gap = 24;
  const rows: number[] = [];
  for (let k = 0; k < 8; k++) {
    rows.push(30 + k * rowSpacing + (k >= 4 ? gap : 0));
  }
  for (const cy of rows) {
    for (let i = 0; i < diameters.length; i++) {
      const r = diameters[i] / 2;
      const cx = colSpacing / 2 + i * colSpacing;
      circles.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="#FAFAFA"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${circles.join("")}</svg>`;
}
const footerPatternSvg = Buffer.from(buildFooterPatternSvg(), "utf8").toString("base64");

const cardStyles = `
@font-face {
  font-family: 'Helvetica';
  src: local('Helvetica'), local('Helvetica Neue'), local('Arial'), local('Liberation Sans');
  unicode-range: ${LATIN_RANGE};
}
@font-face {
  font-family: 'Cairo';
  src: url('${cairo}') format('truetype');
  font-weight: 100 1000;
}
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { height: 100%; }
body {
  font-family: 'Cairo', Arial, sans-serif;
  background: #fff;
}
.card-base {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 100%;
  background: #ffffff;
  font-family: 'Cairo', Arial, sans-serif;
  direction: ltr;
  overflow: hidden;
  padding-bottom: 30px;
}
.card-header-bg {
  position: absolute;
  top: 0;
  right: 0;
  width: 100%;
  height: 150px;
  background-color: #8a3b44;
  clip-path: polygon(28% 0, 100% 0, 100% 100%);
  z-index: 1;
}
.card-bottom-pattern {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 130px;
  background-image: url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAB4AAAAeCAIAAAC0Ujn1AAAAOUlEQVR42mP4TzPAMGr0qNGjRg8xoz+gAqoZ/QEboILRH3CDUaOHjtE0TCG0TdejZcio0aNG08FoAB0PdeqZf3tiAAAAAElFTkSuQmCC');
  background-size: 30px 30px;
  background-repeat: repeat;
  z-index: 0;
  pointer-events: none;
}
.card-base.op-card .card-bottom-pattern {
  top: 740px;
  left: 0px;
  width: 794px;
  height: 383px;
  right: auto;
  bottom: auto;
  background-image: url('data:image/svg+xml;base64,${footerPatternSvg}');
  background-size: 100% 100%;
  background-repeat: no-repeat;
}
.card-inner { position: relative; z-index: 2; display: flex; flex-direction: column; height: 100%; }
.card-hdr { display: flex; justify-content: space-between; align-items: flex-start; padding: 18px 35px 0px 35px; }
.card-hdr-qr-img { width: 95px; height: 95px; display: block; margin-top: 25px; }
.card-hdr-title { flex: 1; text-align: center; padding-top: 62px; margin: 0 -30px 0 30px; }
.card-hdr-title h1 { color: #963a3a; font-size: 20px; margin: 0 0 8px 0; font-weight: 400; line-height: 1.25; }
.card-hdr-title p { color: #263b4a; font-size: 15px; margin: 0; font-weight: 400; line-height: 1.15; }
.card-hdr-title .card-num { margin-top: 6px; color: #6b7a85; font-size: 14px; }
.card-hdr-title.op-hdr h1 { color: #963a3a; font-size: 20px; font-weight: 400; line-height: 1.25; margin: 0; }
.card-hdr-title.op-hdr h1 .ar { font-weight: 400; }
.card-hdr-title.op-hdr p { color: #263b4a; font-size: 15px; font-weight: 400; line-height: 1.15; margin: 0; }
.card-hdr-title.op-hdr .p-ar { font-size: 16px; line-height: 1.25; margin-top: 34px; }
.card-hdr-title.op-hdr .p-en { margin-top: 2px; }
.card-base.op-card .card-hdr { padding: 18px 105px 0 105px; justify-content: flex-start; }
.card-base.op-card .card-hdr-qr-img { margin-top: 54px; }
.card-base.op-card .card-hdr-title.op-hdr { flex: 0 1 auto; max-width: 360px; margin: 0 auto 0 35px; padding-top: 62px; }
.card-base.op-card .sec-hdr { padding: 0 105px; }
.card-base.op-card .info-box { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; row-gap: 12px; column-gap: 0; align-items: center; padding: 12px 105px 20px 105px; }
.card-base.op-card .info-lbl { grid-column: 1; color: #818285; font-size: 13px; font-weight: 400; line-height: 1.4; white-space: nowrap; }
.card-base.op-card .info-val { grid-column: 2; color: #1f2937; font-size: 13px; font-weight: 400; line-height: 1.4; white-space: normal; overflow-wrap: break-word; min-width: 0; font-family: 'Cairo', Arial, sans-serif; }
.card-base.op-card .info-ar { display: contents; }
.card-base.op-card .info-ar .info-val { grid-column: 3; text-align: right; direction: ltr; }
.card-base.op-card .info-ar .info-lbl { grid-column: 4; text-align: right; direction: rtl; }
.card-base.op-card .crd-ftr { padding: 0 105px; }
.card-base.op-card .sec-hdr h2 { color: #963a3a; font-size: 19px; font-weight: 400; }
.card-base.op-card .sec-hdr h2:last-child { font-weight: 600; }
.card-base.op-card .card-hdr-logos { margin-right: -40px; }
.card-hdr-logos { display: flex; align-items: center; gap: 5px; padding-top: 20px; }
.tga-logo { height: 42px; width: auto; flex-shrink: 0; }
.sec { padding: 0; }

.card-hdr + .sec { margin-top: 40px; }
.sec-hdr { display: flex; justify-content: space-between; margin-bottom: 4px; padding: 0; }
.sec-hdr h2 { color: #963a3a; font-size: 19px; margin: 0; font-weight: 400; }
.sec-hdr h2:last-child { font-weight: 600; }
.info-box { background-color: #f3f5f8; padding: 12px 0; display: flex; justify-content: space-between; gap: 28px; }
.info-col { flex: 1; display: grid; grid-template-columns: 150px 1fr; gap: 12px 10px; align-items: center; }
.info-col.ar { direction: rtl; text-align: right; grid-template-columns: 150px 1fr; }
.info-lbl { color: #818285; font-size: 13px; font-weight: 400; }
.info-val { color: #1f2937; font-size: 13px; font-weight: 400; font-family: 'Cairo', Arial, sans-serif; overflow-wrap: break-word; min-width: 0; }
.crd-ftr { display: flex; justify-content: space-between; margin-top: auto; padding: 0 60px; color: #4a4a4a; font-size: 9px; font-weight: 600; }
`;



function opSectionHtml(titleEn: string, titleAr: string, rows: string[], extraStyle?: string): string {
  return `
    <div class="sec"${extraStyle ? ` style="${extraStyle}"` : ""}>
      <div class="sec-hdr">
        <h2>${esc(titleEn)}</h2>
        <h2>${esc(titleAr)}</h2>
      </div>
      <div class="info-box">
        ${rows.join("")}
      </div>
    </div>`;
}

function opRowHtml(labelEn: string, valueEn: string, labelAr: string, valueAr: string): string {
  return `<div class="info-lbl">${esc(labelEn)}</div><div class="info-val">${esc(valueEn)}</div><div class="info-ar"><span class="info-val">${esc(valueAr)}</span><span class="info-lbl">${esc(labelAr)}</span></div>`;
}

function driverCardHtml(card: any, qrDataUrl: string): string {
  const catEn = card.driverCardDuration === "سنة واحدة" ? "Yearly" : card.driverCardDuration;
  const catAr = card.driverCardDuration === "سنة واحدة" ? "سنوية" : card.driverCardDuration;

  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>Driver Card - بطاقة سائق</title><style>${cardStyles}</style></head>
<body>
<div class="card-base op-card">
  <div class="card-header-bg"></div>
  <div class="card-bottom-pattern"></div>
  <div class="card-inner">
    <div class="card-hdr">
      <div><img src="${esc(qrDataUrl)}" alt="QR" class="card-hdr-qr-img" /></div>
      <div class="card-hdr-title op-hdr">
        <h1 dir="ltr">Driver Card – <span class="ar">بطاقة سائق</span></h1>
        <p class="p-ar" dir="rtl" style="color:#818285; font-size:13px; font-weight:400; margin-top:10px; ">بطاقة رقم ${esc(card.driverCardNumber)}</p>
      </div>
      <div class="card-hdr-logos">
        <img src="${logoDataUrl}" alt="TGA" class="tga-logo" />
      </div>
    </div>

    ${opSectionHtml("Driver Card Info", "بيانات بطاقة السائق", [
      opRowHtml("Driver Card:", card.driverCardNumber, "رقم بطاقة السائق:", card.driverCardNumber),
      opRowHtml("Driver Name:", card.driverName, "اسم السائق:", card.driverName),
      opRowHtml("Driver Id:", card.driverIdentifier, "رقم هوية السائق:", card.driverIdentifier),
      opRowHtml("Issue Date:", formatDate(card.driverCardIssueDate, card.calendarType === 'HIJRI'), "تاريخ الأصدار:", formatDate(card.driverCardIssueDate, card.calendarType === 'HIJRI')),
      opRowHtml("Expiration Date:", formatDate(card.driverCardExpiryDate, card.calendarType === 'HIJRI'), "تاريخ الانتهاء:", formatDate(card.driverCardExpiryDate, card.calendarType === 'HIJRI')),
      opRowHtml("Category:", catEn, "تصنيف البطاقة:", catAr),
    ])}

    ${opSectionHtml("License and Company Info", "بيانات المنشأة و الترخيص", [
      opRowHtml("MOI Number:", card.ownerIdentifier, "رقم هوية المنشأة:", card.ownerIdentifier),
      opRowHtml("Name:", card.ownerNameEn || card.ownerName, "اسم المنشأة:", card.ownerName),
    ], "margin-top: 50px;")}

    <div class="crd-ftr">
      <div>* Kindly show this card to the authorized inspector if needed.</div>
      <div dir="rtl">* يجب إبراز هذه البطاقة للمخولين بصلاحية التفتيش عند طلبها.</div>
    </div>
  </div>
</div>
</body></html>`;
}

function operationCardHtml(card: any, qrDataUrl: string): string {
  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><title>Operation Card - كرت تشغيل</title><style>${cardStyles}</style></head>
<body>
<div class="card-base op-card">
  <div class="card-header-bg"></div>
  <div class="card-bottom-pattern"></div>
  <div class="card-inner">
    <div class="card-hdr">
      <div><img src="${esc(qrDataUrl)}" alt="QR" class="card-hdr-qr-img" /></div>
      <div class="card-hdr-title op-hdr">
        <h1 dir="ltr">Operation Card – <span class="ar">كرت تشغيل</span></h1>
        <p class="p-ar" dir="rtl">نقل البضائع على الطرق البرية - أفراد</p>
        <p class="p-en" dir="ltr">Road Freight Transport - Individual</p>
      </div>
      <div class="card-hdr-logos">
        <img src="${logoDataUrl}" alt="TGA" class="tga-logo" />
      </div>
    </div>

    ${opSectionHtml("Owner / Co-Owner Info", "بيانات المالك/المستخدم الفعلي", [
      opRowHtml("ID Number:", card.organizationId, "رقم الهوية:", card.organizationId),
      opRowHtml("Name:", card.organizationNameEn || card.organizationName, "الاسم:", card.organizationName),
    ])}

    ${opSectionHtml("Operation Card Info", "بيانات كرت التشغيل", [
      opRowHtml("Card Number:", card.cardNumber, "رقم البطاقة:", card.cardNumber),
      opRowHtml("Card Issue Date:", formatDate(card.cardIssueDate, card.calendarType === 'HIJRI'), "تاريخ إصدار البطاقة:", formatDate(card.cardIssueDate, card.calendarType === 'HIJRI')),
      opRowHtml("Card Expiry Date:", formatDate(card.cardExpiryDate, card.calendarType === 'HIJRI'), "تاريخ انتهاء البطاقة:", formatDate(card.cardExpiryDate, card.calendarType === 'HIJRI')),
      opRowHtml("Card Renew Date:", card.cardRenewDate ? formatDate(card.cardRenewDate, card.calendarType === 'HIJRI') : "", "تاريخ تجديد البطاقة:", card.cardRenewDate ? formatDate(card.cardRenewDate, card.calendarType === 'HIJRI') : ""),
    ])}

    ${opSectionHtml("Vehicle Info", "بيانات المركبة", [
      opRowHtml("Maker:", card.vehicleMakerEn || card.vehicleMaker, "الماركة:", card.vehicleMaker),
      opRowHtml("Model:", card.vehicleModelEn || card.vehicleModel, "الطراز:", card.vehicleModelEn || card.vehicleModel),
      opRowHtml("Plate Number:", card.plateNumber, "رقم اللوحة:", card.plateNumber),
      opRowHtml("Color:", card.vehicleColorEn || card.vehicleColor, "لون المركبة:", card.vehicleColor),
      opRowHtml("Model Year:", String(card.vehicleModelYear), "سنة الصنع:", String(card.vehicleModelYear)),
    ])}

    <div class="crd-ftr">
      <div>* Kindly show this card to the authorized inspector if needed.</div>
      <div dir="rtl">* يجب إبراز هذه البطاقة للمخولين بصلاحية التفتيش عند طلبها.</div>
    </div>
  </div>
</div>
</body></html>`;
}

export function getCardHtml(card: any, qrDataUrl: string): string {
  switch (card.type) {
    case "DRIVER":
      return driverCardHtml(card, qrDataUrl);
    default:
      return operationCardHtml(card, qrDataUrl);
  }
}
