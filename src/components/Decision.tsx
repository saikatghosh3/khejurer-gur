import Reveal from "./Reveal";

export default function Decision() {
  return (
    <section className="relative overflow-hidden bg-green px-6 py-[100px] text-center text-white max-md:px-5 max-md:py-[75px]">
      <div className="absolute inset-0 opacity-[.08] bg-[radial-gradient(#f7e2a7_1px,transparent_1px)] bg-[length:18px_18px]" />
      <Reveal>
        <div className="relative mx-auto max-w-[650px]">
          <span className="kicker kicker-light">সিদ্ধান্ত আপনার</span>
          <h2 className="my-[18px] text-[clamp(42px,5vw,64px)] leading-[1.15] text-white max-md:text-[43px]">
            স্বাদের সাথে
            <br />
            <em className="font-display font-medium tracking-[-1px] text-[#edc982]">বিশ্বাসের সম্পর্ক</em>
          </h2>
          <p className="mx-auto mb-[30px] max-w-[590px] leading-[1.9] text-[#d6dfd1]">
            আমাদের গুড় উৎপাদন বা প্রক্রিয়াকরণের ধারা স্বচ্ছ ও উন্মুক্ত। সস্তায় ভেজাল নয়, ন্যায্য দামে
            আসল খেজুরের গুড় বেছে নিন।
          </p>
          <a className="btn btn-light" href="#order">
            আপনার অর্ডার দিন ↗
          </a>
        </div>
      </Reveal>
    </section>
  );
}
