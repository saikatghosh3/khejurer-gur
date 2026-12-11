import { Facebook, Instagram, Phone, MessageCircle } from "lucide-react";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="bg-green-700 pb-5 pt-[65px] text-[#e9eee4] max-md:pb-[18px] max-md:pt-[50px]">
      <div className="shell">
        <div className="grid grid-cols-[1.4fr_1fr_.7fr] gap-[70px] pb-[55px] max-lg:gap-[35px] max-md:grid-cols-2 max-md:gap-x-5 max-md:gap-y-[35px]">
          <div className="max-md:col-span-2">
            <Logo variant="light" />
            <p className="mt-[25px] max-w-[300px] text-sm leading-[1.8] text-[#c0cbbd]">
              আপনার কষ্টে অর্জিত টাকায় সেরাটা কিনুন — ফ্রেশ ফুড থেকে!
            </p>
            <div className="mt-5 flex gap-[10px]">
              <a
                href="#"
                aria-label="Facebook"
                className="grid h-9 w-9 place-items-center rounded-full border border-[#54735b]"
              >
                <Facebook className="w-4" />
              </a>
              <a
                href="#"
                aria-label="Instagram"
                className="grid h-9 w-9 place-items-center rounded-full border border-[#54735b]"
              >
                <Instagram className="w-4" />
              </a>
            </div>
          </div>
          <div className="flex flex-col gap-[15px]">
            <span className="kicker kicker-light">যোগাযোগ</span>
            <a href="tel:09638775533" className="flex items-center gap-[10px] text-[15px]">
              <Phone className="w-[17px] text-[#e5c57e]" /> 09638775533
            </a>
            <a href="https://wa.me/8801997297969" className="flex items-center gap-[10px] text-[15px]">
              <MessageCircle className="w-[17px] text-[#e5c57e]" /> হোয়াটসঅ্যাপে লিখুন
            </a>
            <p className="text-[11px] text-[#aab9a9]">ক্যাশ অন ডেলিভারি · পণ্য হাতে পেয়ে মূল্য পরিশোধ</p>
          </div>
          <div className="flex flex-col gap-[15px]">
            <span className="kicker kicker-light">প্রয়োজনীয় লিংক</span>
            <a href="#" className="text-[13px] text-[#c5d0c2]">
              প্রাইভেসি পলিসি
            </a>
            <a href="#" className="text-[13px] text-[#c5d0c2]">
              রিটার্ন পলিসি
            </a>
            <a href="#" className="text-[13px] text-[#c5d0c2]">
              শর্তাবলি
            </a>
          </div>
        </div>
        <div className="flex justify-between border-t border-[#3b5c43] pt-5 text-[10px] tracking-[1px] text-[#9eae9e] max-md:flex-col max-md:gap-3">
          <span>© ২০২৬ ফ্রেশ ফুড। সর্বস্বত্ব সংরক্ষিত।</span>
          <span>MADE WITH CARE · FRESH FOOD</span>
        </div>
      </div>
    </footer>
  );
}
