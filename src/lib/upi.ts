/** UPI deep links (NPCI "upi://pay" spec). Amount + note are prefilled; the payer confirms in their app. */

export interface UpiPayment {
  vpa: string;
  payee: string;
  amount: number;
  note: string; // e.g. invoice number — shows in the payer's & payee's history
}

function params({ vpa, payee, amount, note }: UpiPayment) {
  const p = new URLSearchParams({ pa: vpa, pn: payee, am: amount.toFixed(2), cu: 'INR', tn: note.slice(0, 50) });
  return p.toString().replace(/\+/g, '%20');
}

export function upiLinks(p: UpiPayment) {
  const q = params(p);
  return {
    generic: `upi://pay?${q}`, // QR + "any UPI app" (BHIM, bank apps…)
    gpay: `tez://upi/pay?${q}`,
    phonepe: `phonepe://pay?${q}`,
    paytm: `paytmmp://pay?${q}`,
  };
}
