import Image from "next/image";
import Link from "next/link";
import { site } from "@/content/site";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Itinerary } from "@/components/Itinerary";
import { LeadForm } from "@/components/LeadForm";
import { RegistrationForm } from "@/components/RegistrationForm";
import { Included } from "@/components/Included";
import { itinerary, tripInfo } from "@/content/trip";
import heroPlane from "../../public/images/hero-plane.png";

const seatsLeftText = (left: number) =>
  left <= 0 ? "המסע מלא" : left === 1 ? "נותר מקום פנוי אחד" : `נותרו ${left} מקומות פנויים`;

export default function Home() {
  return (
    <main className="flex-1">
      <SmoothScroll />

      <section className="relative flex min-h-svh items-start overflow-clip bg-ink text-white md:items-end">
        <div className="absolute inset-x-0 top-0 h-[50svh] after:absolute after:inset-x-0 after:bottom-0 after:h-1/2 after:bg-gradient-to-b after:from-transparent after:to-ink md:-top-[10svh] md:bottom-0 md:h-auto md:after:hidden">
          <Image
            src={heroPlane}
            alt=""
            fill
            preload
            placeholder="blur"
            sizes="100vw"
            className="object-cover object-[38%_center] md:object-[40%_center]"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-ink/45"
        />

        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-8 px-5 pt-[46svh] pb-16 md:grid-cols-2 md:gap-12 md:px-8 md:pt-28 md:pb-24">
          <div className="flex flex-col items-center gap-6 text-center md:items-start md:text-start">
            <h1 className="text-5xl font-bold leading-tight motion-safe:animate-rise md:text-7xl">
              {site.tripName}
            </h1>

            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-lg md:justify-start text-white/85 motion-safe:animate-rise motion-safe:[animation-delay:120ms] md:text-xl">
              <span>
                <bdi dir="ltr">{tripInfo.dates.days}</bdi> {tripInfo.dates.month}
              </span>
              <span aria-hidden="true" className="text-white/40">
                ·
              </span>
              <span>{tripInfo.time}</span>
            </p>

            <p className="text-lg text-white/70 md:text-xl motion-safe:animate-rise motion-safe:[animation-delay:180ms]">
              🚌 יציאה מ-{tripInfo.departureLocation} בשעה {tripInfo.time.split(" - ")[0]}
            </p>

            {/* Seats info - hidden from public, shown only to admins via dashboard */}
            {/* Admin can see this in the admin dashboard at /admin */}

            <div className="flex flex-wrap justify-center gap-3 md:justify-start motion-safe:animate-rise motion-safe:[animation-delay:360ms]">
              <a
                href="#register"
                className="rounded-full bg-brand-cyan px-7 py-3 font-bold text-ink transition-colors hover:bg-white"
              >
                רישום ישיר
              </a>
              <a
                href="#lead"
                className="rounded-full border border-white/40 px-7 py-3 font-bold transition-colors hover:border-white hover:bg-white/10"
              >
                שאלות?
              </a>
            </div>
          </div>

          <div
            data-logo-dock
            aria-hidden="true"
            className="order-first mx-auto aspect-[500/142] w-[min(13rem,26svh)] max-md:motion-safe:animate-rise md:order-none md:mb-1 md:w-full md:max-w-[500px] md:self-end md:motion-reduce:hidden"
          >
            <Image
              src={site.logo.src}
              alt=""
              width={site.logo.width}
              height={site.logo.height}
              unoptimized
              preload
              className="h-auto w-full md:hidden"
            />
          </div>
        </div>
      </section>

      <Itinerary />

      <Included />

      <section
        id="register"
        className="flex min-h-[calc(100svh-5rem)] scroll-mt-20 items-center bg-gradient-to-b from-ink to-[#0a3a5a] text-white"
      >
        <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-5 py-8 md:grid-cols-2 md:gap-16 md:px-8 md:py-12">
          <div className="flex flex-col gap-3 md:gap-5">
            <h2 className="text-3xl font-bold md:text-6xl">הרשמה ישירה</h2>
            <p className="max-w-md leading-relaxed text-white/75 md:text-lg">
              מלאו את הטופס וניצור קשר דרך WhatsApp כדי לאשר את ההרשמה. קל ומהיר!
            </p>
            <p className="text-white/60">
              או שלחו הודעה ישירה:{" "}
              <a href={`https://wa.me/${site.contact.whatsapp}`} className="font-bold text-brand-cyan hover:text-white">
                💬 WhatsApp
              </a>
            </p>
          </div>

          <RegistrationForm />
        </div>
      </section>

      <section
        id="lead"
        className="flex min-h-[calc(100svh-5rem)] scroll-mt-20 items-center bg-ink text-white"
      >
        <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-5 py-8 md:grid-cols-2 md:gap-16 md:px-8 md:py-12">
          <div className="flex flex-col gap-3 md:gap-5">
            <h2 className="text-3xl font-bold md:text-6xl">רוצים לשמוע עוד?</h2>
            <p className="max-w-md leading-relaxed text-white/75 md:text-lg">
              השאירו פרטים ונחזור אליכם עם כל המידע על המסע: המסלול המלא, המחיר ומה כלול.
            </p>
            <p className="text-white/60">
              מעדיפים לדבר?{" "}
              <a href={`tel:${site.contact.phone}`} dir="ltr" className="font-bold text-white hover:text-brand-cyan">
                {site.contact.phone}
              </a>
            </p>
          </div>

          <LeadForm />
        </div>
      </section>
    </main>
  );
}
