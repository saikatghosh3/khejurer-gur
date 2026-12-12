import Image from "next/image";
import newstickerImage from "@/picture/new-newsticker.png";

export default function NewsTicker({ flip = false }: { flip?: boolean }) {
  return (
    <div className={`news-ticker${flip ? " news-ticker--flip" : ""}`} aria-hidden="true">
      <div className="news-ticker__track">
        {[0, 1].map((copy) => (
          <Image
            key={copy}
            src={newstickerImage}
            alt=""
            width={1899}
            height={38}
            priority={copy === 0}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
}
