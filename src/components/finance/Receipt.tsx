import React from 'react';
import { Card } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Printer, X } from 'lucide-react';
import { School } from '../../types';

interface ReceiptProps {
  school: School;
  receiptNo: string;
  date: string;
  studentName: string;
  admissionNo: string;
  className: string;
  paymentType: 'School Fees' | 'Feeding Fees';
  amountPaid: number;
  paymentMethod: string;
  referenceNo?: string;
  previousBalance: number;
  currentBalance: number;
  receivedBy: string;
  onClose?: () => void;
}

export const Receipt: React.FC<ReceiptProps> = ({
  school,
  receiptNo,
  date,
  studentName,
  admissionNo,
  className,
  paymentType,
  amountPaid,
  paymentMethod,
  referenceNo,
  previousBalance,
  currentBalance,
  receivedBy,
  onClose
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* UI Version (Modal) */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 no-print">
        <Card className="max-w-md w-full bg-white shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
          <div className="p-8">
            <div className="text-center border-b pb-6 mb-6">
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">{school.name}</h2>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Official Receipt</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-[11px] mb-8">
              <div className="space-y-1">
                <p className="text-slate-400 font-black uppercase tracking-tighter">Receipt No</p>
                <p className="font-mono font-bold text-slate-900">{receiptNo}</p>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-slate-400 font-black uppercase tracking-tighter">Date</p>
                <p className="font-bold text-slate-900">{date}</p>
              </div>
            </div>

            <div className="space-y-3 mb-8">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Student Name:</span>
                <span className="font-black text-slate-900 uppercase">{studentName}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Admission No:</span>
                <span className="font-bold text-slate-900">{admissionNo}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Class:</span>
                <span className="font-bold text-slate-900">{className}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Payment Type:</span>
                <span className="font-bold text-blue-600">{paymentType}</span>
              </div>
            </div>

            <div className="bg-slate-50 rounded-2xl p-5 space-y-3 mb-8 border border-slate-100">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 text-xs font-bold uppercase tracking-tighter">Amount Paid</span>
                <span className="text-xl font-black text-slate-900">GHS {amountPaid.toLocaleString()}</span>
              </div>
              <div className="h-px bg-slate-200" />
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-medium">Previous Balance:</span>
                <span className="font-bold text-slate-700">GHS {previousBalance.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-bold">Current Balance:</span>
                <span className="font-black text-rose-600">GHS {currentBalance.toLocaleString()}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-[11px] mb-8 text-slate-500">
              <div>
                <p className="font-bold uppercase tracking-tighter">Method</p>
                <p className="text-slate-900 font-medium">{paymentMethod}</p>
              </div>
              <div className="text-right">
                <p className="font-bold uppercase tracking-tighter">Reference</p>
                <p className="text-slate-900 font-medium">{referenceNo || 'N/A'}</p>
              </div>
            </div>

            <div className="flex gap-3">
              {onClose && (
                <Button variant="outline" className="flex-1 font-bold" onClick={onClose}>
                  <X className="w-4 h-4 mr-2" /> Close
                </Button>
              )}
              <Button className="flex-1 bg-slate-900 font-bold" onClick={handlePrint}>
                <Printer className="w-4 h-4 mr-2" /> Print Receipt
              </Button>
            </div>

            <p className="text-center text-[10px] text-slate-400 mt-6 font-medium italic">
              Thank you for your payment
            </p>
          </div>
        </Card>
      </div>

      {/* Print Version (A5 Style) */}
      <div className="hidden print:block fixed inset-0 bg-white p-12">
        <div className="max-w-2xl mx-auto border-4 border-slate-900 p-8">
          <div className="text-center border-b-4 border-slate-900 pb-6 mb-8">
            <h1 className="text-4xl font-black text-slate-900 uppercase">{school.name}</h1>
            <p className="text-xl font-black text-slate-600 uppercase tracking-[0.3em] mt-2">Official Receipt</p>
          </div>
          
          <div className="grid grid-cols-2 gap-12 mb-10 text-lg">
            <div className="space-y-4">
              <p><span className="font-black">Receipt No:</span> {receiptNo}</p>
              <p><span className="font-black">Date:</span> {date}</p>
              <p><span className="font-black">Student:</span> {studentName}</p>
              <p><span className="font-black">Adm No:</span> {admissionNo}</p>
              <p><span className="font-black">Class:</span> {className}</p>
            </div>
            <div className="space-y-4 text-right">
              <p><span className="font-black">Payment Type:</span> {paymentType}</p>
              <p><span className="font-black">Method:</span> {paymentMethod}</p>
              <p><span className="font-black">Ref No:</span> {referenceNo || 'N/A'}</p>
              <p><span className="font-black">Received By:</span> {receivedBy}</p>
            </div>
          </div>

          <div className="border-4 border-slate-900 p-6 mb-12 bg-slate-50">
            <div className="flex justify-between items-center text-3xl font-black mb-6">
              <span className="text-slate-600">AMOUNT PAID:</span>
              <span>GHS {amountPaid.toLocaleString()}</span>
            </div>
            <div className="h-1 bg-slate-900 mb-6" />
            <div className="flex justify-between items-center text-xl font-bold mb-3">
              <span className="text-slate-500">Previous Balance:</span>
              <span>GHS {previousBalance.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-2xl font-black">
              <span className="text-slate-900">CURRENT BALANCE:</span>
              <span className="text-rose-600">GHS {currentBalance.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex justify-between items-end mt-24">
            <div className="text-center">
              <div className="w-64 border-b-2 border-slate-900 mb-2"></div>
              <p className="text-sm font-bold uppercase">Parent Signature</p>
            </div>
            <div className="text-center">
              <div className="w-64 border-b-2 border-slate-900 mb-2"></div>
              <p className="text-sm font-bold uppercase">Administrator Signature</p>
            </div>
          </div>

          <div className="text-center mt-20">
            <p className="text-sm font-black italic">Thank you for choosing {school.name}</p>
            <p className="text-xs text-slate-400 mt-2">This is an automated receipt generated by the school management system.</p>
          </div>
        </div>
      </div>
    </>
  );
};