import { APP_CONFIG } from '@core/config';
import { ROUTE_BASE_PATHS } from '@shared/constants';
import { transformDateFormat } from '@shared/utility';
import {
  EMPLOYEE_ID_CARD_IMAGE,
  EMPLOYEE_ID_CARD_TEXT,
} from '../constants/employee-id-card.constants';
import { IEmployeeIdCardGetResponseDto } from '../types/employee.dto';
import {
  IEmployeeIdCardDetail,
  IEmployeeIdCardImageSources,
} from '../types/employee-id-card.interface';

const {
  WIDTH,
  BASE_HEIGHT,
  DETAIL_ROW_HEIGHT,
  HEADER_HEIGHT,
  FOOTER_HEIGHT,
  PHOTO_RADIUS,
  QR_SIZE,
  COLORS,
} = EMPLOYEE_ID_CARD_IMAGE;
const CENTER_X = WIDTH / 2;
const DETAILS_TOP = 604;

/** Page the QR code opens: no login needed. */
export const getEmployeeVerifyUrl = (employeeId: string): string =>
  `${window.location.origin}/${ROUTE_BASE_PATHS.PUBLIC}/${ROUTE_BASE_PATHS.EMPLOYEE}/${employeeId}`;

export const getEmployeeIdCardFileName = (
  card: IEmployeeIdCardGetResponseDto
): string => `${card.employeeCode ?? card.name}-id-card.png`;

export const getEmployeeInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('');

/** Resolves to null when the image cannot be loaded, so the card is still drawn without it. */
export const loadImage = (src: string): Promise<HTMLImageElement | null> =>
  new Promise(resolve => {
    const image = new Image();
    image.onload = (): void => resolve(image);
    image.onerror = (): void => resolve(null);
    image.src = src;
  });

export const createEmployeeIdCardImage = (
  sources: IEmployeeIdCardImageSources
): Promise<Blob | null> => {
  const { card, qrCanvas, photo, logo } = sources;
  const details = getCardDetails(card);
  const detailsHeight = details.length * DETAIL_ROW_HEIGHT;
  const height = BASE_HEIGHT + detailsHeight;

  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return Promise.resolve(null);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.WHITE;
  ctx.fillRect(0, 0, WIDTH, height);

  drawHeader(ctx, logo);
  drawPhoto(ctx, photo, card.name);

  drawText(ctx, card.name, 510, 46, 800, COLORS.INK);
  if (card.designation) {
    drawText(ctx, card.designation, 560, 28, 600, COLORS.BRAND);
  }
  drawDetails(ctx, details);

  const qrTop = DETAILS_TOP + detailsHeight + 24;
  ctx.drawImage(qrCanvas, CENTER_X - QR_SIZE / 2, qrTop, QR_SIZE, QR_SIZE);
  const hintY = qrTop + QR_SIZE + 26;
  drawText(ctx, EMPLOYEE_ID_CARD_TEXT.SCAN_HINT, hintY, 22, 500, COLORS.MUTED);

  ctx.fillStyle = COLORS.BRAND;
  ctx.fillRect(0, height - FOOTER_HEIGHT, WIDTH, FOOTER_HEIGHT);
  const footerTop = height - FOOTER_HEIGHT;
  drawText(ctx, APP_CONFIG.name, footerTop + 36, 26, 700, COLORS.WHITE);
  EMPLOYEE_ID_CARD_TEXT.ADDRESS_LINES.forEach((line, index) => {
    const lineY = footerTop + 74 + index * 32;
    drawText(ctx, line, lineY, 22, 500, COLORS.BRAND_SOFT);
  });

  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
};

function drawHeader(
  ctx: CanvasRenderingContext2D,
  logo: HTMLImageElement | null
): void {
  const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEADER_HEIGHT);
  gradient.addColorStop(0, COLORS.BRAND);
  gradient.addColorStop(1, COLORS.BRAND_DARK);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(WIDTH, 0);
  ctx.lineTo(WIDTH, HEADER_HEIGHT - 50);
  ctx.quadraticCurveTo(CENTER_X, HEADER_HEIGHT + 50, 0, HEADER_HEIGHT - 50);
  ctx.closePath();
  ctx.fill();

  if (logo) {
    ctx.fillStyle = COLORS.WHITE;
    fillCircle(ctx, CENTER_X, 60, 44);
    ctx.drawImage(logo, CENTER_X - 30, 30, 60, 60);
  }
  const companyName = APP_CONFIG.name.toUpperCase();
  drawText(ctx, companyName, 132, 34, 800, COLORS.WHITE);
  drawText(ctx, EMPLOYEE_ID_CARD_TEXT.TITLE, 170, 20, 600, COLORS.BRAND_SOFT);
}

function drawPhoto(
  ctx: CanvasRenderingContext2D,
  photo: HTMLImageElement | null,
  name: string
): void {
  const centerY = 336;
  ctx.fillStyle = COLORS.WHITE;
  fillCircle(ctx, CENTER_X, centerY, PHOTO_RADIUS + 10);

  if (!photo) {
    ctx.fillStyle = COLORS.BRAND_SOFT;
    fillCircle(ctx, CENTER_X, centerY, PHOTO_RADIUS);
    drawText(ctx, getEmployeeInitials(name), centerY, 92, 800, COLORS.BRAND);
    return;
  }

  // Fill the circle by cropping the longer side; portraits are cropped less at the top, near the face.
  const side = Math.min(photo.naturalWidth, photo.naturalHeight);
  const sourceX = (photo.naturalWidth - side) / 2;
  const sourceY = (photo.naturalHeight - side) / 4;
  ctx.save();
  ctx.beginPath();
  ctx.arc(CENTER_X, centerY, PHOTO_RADIUS, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(
    photo,
    sourceX,
    sourceY,
    side,
    side,
    CENTER_X - PHOTO_RADIUS,
    centerY - PHOTO_RADIUS,
    PHOTO_RADIUS * 2,
    PHOTO_RADIUS * 2
  );
  ctx.restore();
}

/** What is printed on the card; anything the employee does not have is left out. */
function getCardDetails(
  card: IEmployeeIdCardGetResponseDto
): IEmployeeIdCardDetail[] {
  const formatDate = (date: string | null): string =>
    date ? transformDateFormat(date, APP_CONFIG.DATE_FORMATS.DEFAULT) : '';

  return [
    { label: 'Employee code', value: card.employeeCode ?? '' },
    { label: 'Joined on', value: formatDate(card.dateOfJoining) },
    { label: 'Date of birth', value: formatDate(card.dateOfBirth) },
    { label: 'Blood group', value: card.bloodGroup ?? '' },
  ].filter(detail => detail.value);
}

/** One per line: label on the left, value on the right. */
function drawDetails(
  ctx: CanvasRenderingContext2D,
  details: IEmployeeIdCardDetail[]
): void {
  const left = 80;
  const right = WIDTH - left;

  details.forEach(({ label, value }, index) => {
    const y = DETAILS_TOP + (index + 0.5) * DETAIL_ROW_HEIGHT;
    ctx.textAlign = 'left';
    drawText(ctx, label, y, 26, 500, COLORS.MUTED, left, 240);
    ctx.textAlign = 'right';
    drawText(ctx, value, y, 28, 700, COLORS.INK, right, 300);
  });
  ctx.textAlign = 'center';
}

function fillCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
): void {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

/** One line; long text gets a smaller font until it fits. */
function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  fontSize: number,
  fontWeight: number,
  color: string,
  x: number = CENTER_X,
  maxWidth: number = WIDTH - 80
): void {
  const setFont = (size: number): void => {
    ctx.font = `${fontWeight} ${size}px ${EMPLOYEE_ID_CARD_IMAGE.FONT_FAMILY}`;
  };
  setFont(fontSize);
  const { width } = ctx.measureText(text);
  if (width > maxWidth) {
    setFont(Math.floor((fontSize * maxWidth) / width));
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
