import { useState } from 'react';
import { X, CheckCircle2, Banknote, QrCode } from 'lucide-react';
import type { OrderType, PaymentMethod } from '../types/pos';
import { formatRupiah } from '../utils/formatCurrency';

const QUICK_AMOUNTS = [20000, 50000, 100000] as const;

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  onPaymentMethodChange: (method: PaymentMethod) => void;
  orderType: OrderType;
  orderNumber: number;
  onConfirmPayment: () => void;
}

export default function PaymentModal({
  isOpen,
  onClose,
  totalAmount,
  paymentMethod,
  onPaymentMethodChange,
  orderType,
  orderNumber,
  onConfirmPayment,
}: PaymentModalProps) {
  const [cashReceived, setCashReceived] = useState<string>(String(totalAmount));
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  if (!isOpen) return null;

  const numericCash = Number(cashReceived) || 0;
  const change = numericCash - totalAmount;
  const canConfirmCash = paymentMethod === 'tunai' ? numericCash >= totalAmount : true;

  const handleConfirm = () => {
    if (!canConfirmCash) return;
    setIsCompleted(true);
  };

  const handleFinish = () => {
    setIsCompleted(false);
    onConfirmPayment();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-[#EAECEF]">
        {isCompleted ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#EDF7EA] text-[#4DB82C] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Pembayaran Berhasil</h3>
              <p className="text-xs text-gray-500 mt-1">
                Pelanggan #{orderNumber} ({orderType === 'dine-in' ? 'Makan ditempat' : 'Bungkus'})
              </p>
            </div>

            <div className="bg-[#F6F7F8] rounded-xl p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Metode</span>
                <span className="font-semibold text-gray-800 uppercase">{paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Tagihan</span>
                <span className="font-bold text-gray-900">{formatRupiah(totalAmount)}</span>
              </div>
              {paymentMethod === 'tunai' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Uang Diterima</span>
                    <span className="font-semibold text-gray-800">
                      {formatRupiah(numericCash)}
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
              onClick={handleFinish}
              className="w-full py-2.5 rounded-full bg-[#4DB82C] hover:bg-[#42A324] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Transaksi Baru
            </button>
          </div>
        ) : (
          <>
            <div className="px-5 py-4 border-b border-[#EAECEF] flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-sm">Pembayaran</h3>
              <button
                type="button"
                onClick={onClose}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Smart Payment Selector */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onPaymentMethodChange('tunai')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    paymentMethod === 'tunai'
                      ? 'bg-[#EDF7EA] border-[#4DB82C] text-[#35941D]'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <Banknote className="w-4 h-4" />
                  Tunai
                </button>
                <button
                  type="button"
                  onClick={() => onPaymentMethodChange('qris')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    paymentMethod === 'qris'
                      ? 'bg-[#EDF7EA] border-[#4DB82C] text-[#35941D]'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  QRIS
                </button>
              </div>

              <div className="bg-[#EDF7EA] border border-[#4DB82C]/30 rounded-xl p-4 text-center">
                <p className="text-xs font-medium text-[#35941D]">Total Tagihan</p>
                <p className="text-2xl font-bold text-gray-900 mt-0.5">
                  {formatRupiah(totalAmount)}
                </p>
              </div>

              {paymentMethod === 'tunai' ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Uang Diterima (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-base font-bold text-gray-900 bg-[#F6F7F8] border border-gray-200 rounded-xl focus:outline-none focus:border-[#4DB82C]"
                    />
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => setCashReceived(String(totalAmount))}
                      className="py-2 px-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer"
                    >
                      Uang Pas
                    </button>
                    {QUICK_AMOUNTS.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setCashReceived(String(amt))}
                        className="py-2 px-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer"
                      >
                        {amt / 1000}rb
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#F6F7F8] border border-gray-200">
                    <span className="text-xs font-semibold text-gray-600">Kembalian</span>
                    <span
                      className={`text-base font-bold ${
                        change >= 0 ? 'text-[#35941D]' : 'text-red-600'
                      }`}
                    >
                      {change >= 0 ? formatRupiah(change) : 'Uang kurang'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-3 py-2">
                  <div className="w-44 h-44 mx-auto rounded-2xl border-2 border-dashed border-gray-300 bg-[#F6F7F8] flex flex-col items-center justify-center gap-2">
                    <QrCode className="w-20 h-20 text-gray-700" />
                    <span className="text-[11px] font-semibold text-gray-500">
                      Scan QRIS Warung Nasi Padang X
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    Pastikan nominal pada bukti transfer pelanggan sesuai dengan total tagihan.
                  </p>
                </div>
              )}
            </div>

            <div className="px-5 py-4 bg-[#F6F7F8] border-t border-[#EAECEF] flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-full border border-gray-200 bg-white text-gray-700 font-semibold text-xs hover:bg-gray-100 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!canConfirmCash}
                onClick={handleConfirm}
                className="flex-2 py-2.5 px-4 rounded-full bg-[#4DB82C] hover:bg-[#42A324] disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold text-xs transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                Selesaikan Pembayaran
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
