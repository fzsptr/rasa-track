import { CheckCircle2 } from 'lucide-react';
import type { OrderType, PaymentMethod } from '../types/pos';
import { formatRupiah } from '../utils/formatCurrency';

export interface PaymentReceipt {
  orderNumber: number;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  cashReceived: number;
}

interface PaymentModalProps {
  receipt: PaymentReceipt | null;
  onClose: () => void;
}

export default function PaymentModal({ receipt, onClose }: PaymentModalProps) {
  if (!receipt) return null;

  const change = receipt.cashReceived - receipt.totalAmount;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-[#EAECEF]"
      >
        <div className="p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#EDF7EA] text-[#4DB82C] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Pembayaran Berhasil</h3>
            <p className="text-xs text-gray-500 mt-1">
              Pelanggan #{receipt.orderNumber} (
              {receipt.orderType === 'dine-in' ? 'Makan di Tempat' : 'Bungkus'})
            </p>
          </div>

          <div className="bg-[#F6F7F8] rounded-xl p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Metode</span>
              <span className="font-semibold text-gray-800 uppercase">
                {receipt.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total Tagihan</span>
              <span className="font-bold text-gray-900">
                {formatRupiah(receipt.totalAmount)}
              </span>
            </div>
            {receipt.paymentMethod === 'tunai' && (
              <>
                <div className="flex justify-between">
                  <span className="text-gray-500">Uang Diterima</span>
                  <span className="font-semibold text-gray-800">
                    {formatRupiah(receipt.cashReceived)}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-600 font-semibold">Kembalian</span>
                  <span className="font-bold text-[#35941D]">{formatRupiah(change)}</span>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-full bg-[#4DB82C] hover:bg-[#42A324] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Transaksi Baru
          </button>
        </div>
      </div>
    </div>
  );
}
