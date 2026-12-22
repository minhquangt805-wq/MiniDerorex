import { PAYMENT_BANK } from "@/lib/paymentConfig";

const orderCodePattern = /^DX-[0-9]{7}-[A-F0-9]{4}$/;

function tlv(tag: string, value: string) {
  if (value.length > 99) throw new Error("VietQR field is too long");
  return `${tag}${String(value.length).padStart(2, "0")}${value}`;
}

function crc16(value: string) {
  let crc = 0xffff;
  for (const byte of Buffer.from(value, "ascii")) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function paymentMemo(orderCode: string) {
  const normalizedCode = orderCode.toUpperCase();
  if (!orderCodePattern.test(normalizedCode)) throw new Error("Invalid order code");
  return `DECOREX ${normalizedCode}`;
}

function merchantAccount() {
  const beneficiary = tlv("00", PAYMENT_BANK.bin) + tlv("01", PAYMENT_BANK.accountNumber);
  return tlv("00", "A000000727") + tlv("01", beneficiary) + tlv("02", "QRIBFTTA");
}

function withChecksum(payload: string) {
  const withCrcTag = `${payload}6304`;
  return `${withCrcTag}${crc16(withCrcTag)}`;
}

export function buildReceiverQr() {
  return withChecksum(
    tlv("00", "01") +
    tlv("01", "11") +
    tlv("38", merchantAccount()) +
    tlv("53", "704") +
    tlv("58", "VN")
  );
}

export function buildPaymentQr(amount: number, orderCode: string) {
  if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 2_147_483_647) {
    throw new Error("Invalid payment amount");
  }

  const payload =
    tlv("00", "01") +
    tlv("01", "12") +
    tlv("38", merchantAccount()) +
    tlv("53", "704") +
    tlv("54", String(amount)) +
    tlv("58", "VN") +
    tlv("62", tlv("08", paymentMemo(orderCode)));
  return withChecksum(payload);
}
