import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photo } from "@/config/photos";
import { BookLink } from "@/components/booking/book-link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="main" className="relative grid min-h-svh items-end overflow-hidden ribs bg-panel px-gutter pt-28 pb-[calc(90px+env(safe-area-inset-bottom))] min-[900px]:items-center min-[900px]:pb-16">
      <Image
        src={photo("cutouts/cutout-scissors")}
        alt=""
        width={1333}
        height={2000}
        quality={70}
        preload
        sizes="(min-width: 900px) 50vw, 80vw"
        className="pointer-events-none absolute top-[-4%] right-[-16%] h-[62%] w-auto rotate-24 drop-shadow-[0_30px_50px_rgb(0_0_0/0.5)] min-[900px]:top-[4%] min-[900px]:right-[4%] min-[900px]:h-[92%]"
      />
      <div className="relative">
        <h1 className="max-w-[9ch] text-[clamp(52px,12vw,150px)] leading-[0.95]">We cut this page.</h1>
        <p className="mt-6 max-w-[34ch] text-[19px]">It was here, or it never was. The salon is still at Bhatia Chowk.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn">
            Go to the home page
          </Link>
          <BookLink className="btn btn-line">Book a chair</BookLink>
        </div>
      </div>
    </main>
  );
}
