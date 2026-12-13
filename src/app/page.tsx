import HomeContent from "@/components/HomeContent";
import { getStoreProducts } from "@/lib/products";
import { getStoreReviews } from "@/lib/reviews";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [products, reviews] = await Promise.all([
    getStoreProducts(),
    getStoreReviews(),
  ]);
  return <HomeContent products={products} reviews={reviews} />;
}
