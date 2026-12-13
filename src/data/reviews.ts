export type SeedReview = {
  name: string;
  location: string;
  rating: number;
  text: string;
  verified: boolean;
  daysAgo: number;
};

export const seedReviews: SeedReview[] = [
  {
    name: "রুমানা আক্তার",
    location: "ঢাকা",
    rating: 5,
    text: "খেজুরের গুড়টা একদম খাঁটি! গন্ধেই বোঝা যায় আসল ঝোলা গুড়। পরিবারের সবাই খুব পছন্দ করেছে।",
    verified: true,
    daysAgo: 2,
  },
  {
    name: "সাব্বির হোসেন",
    location: "চট্টগ্রাম",
    rating: 5,
    text: "অর্ডারের পরদিনই হাতে পেয়েছি। প্যাকেজিং খুব সুন্দর, আর গুড়ের স্বাদ সত্যিই অসাধারণ।",
    verified: true,
    daysAgo: 4,
  },
  {
    name: "নুসরাত জাহান",
    location: "সিলেট",
    rating: 4,
    text: "পাটালি গুড়ের মুচমুচে ভাবটা দারুণ। পিঠা বানাতে ব্যবহার করেছি, স্বাদ ভালো লেগেছে।",
    verified: true,
    daysAgo: 7,
  },
  {
    name: "ইমরান কবির",
    location: "রাজশাহী",
    rating: 5,
    text: "বাজারের ভেজাল গুড় ছেড়ে এবার থেকে এখান থেকেই নিব। দাম একটু বেশি হলেও মানের সাথে আপস নেই।",
    verified: true,
    daysAgo: 7,
  },
  {
    name: "ফারজানা রহমান",
    location: "খুলনা",
    rating: 5,
    text: "চকলেট গুড়টা বাচ্চারা খুব পছন্দ করেছে। ক্যাশ অন ডেলিভারি ছিল বলে ভরসা পেয়েছি।",
    verified: true,
    daysAgo: 14,
  },
  {
    name: "তানভীর আহমেদ",
    location: "বগুড়া",
    rating: 4,
    text: "৪ কেজি কম্বোটা পরিবারের জন্য পারফেক্ট। সবগুলো গুড়ই টাটকা আর খাঁটি ছিল।",
    verified: true,
    daysAgo: 21,
  },
];
