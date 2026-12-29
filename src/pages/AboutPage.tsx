import { ButtonLink } from "@/components/ui/Button";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";
import { Photo } from "@/components/ui/Photo";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useBarbers } from "@/features/booking/queries";
import { useShopInfo } from "@/features/shop/querys";
import Reveal from "@/components/ui/Reveal";

const PRINCIPLES = [
  {
    title: "Unhurried",
    text: "Every cut gets the time it needs. Nobody is watching the clock over your shoulder.",
  },
  {
    title: "Honest",
    text: "We tell you what will work with your hair and what will not. No upselling.",
  },
  {
    title: "Clean",
    text: "Fresh towels, sterilised tools and a tidy chair for every customer.",
  },
] as const;

export const AboutPage = () => {
  const shop = useShopInfo();
  const barbers = useBarbers();

  return (
    <>
      <section className="border-b border-line bg-beige py-20 md:py-28">
        <div className="container-page">
          <SectionLabel>The shop</SectionLabel>
          <h1 className="display-lg mt-6 max-w-3xl">Sharp look. Sharp cut.</h1>
          <p className="mt-6 max-w-xl text-muted">
            {shop.name} is an independent neighborhood barbershop
            {shop.city ? ` in ${shop.city}` : ""}. A careful cut, a hot towel
            and an honest chat.
          </p>
        </div>
      </section>

      <section aria-labelledby="story-title" className="py-20 md:py-28">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Photo
            src={shop.aboutImageUrl}
            alt={`Inside ${shop.name}`}
            label="Shop interior photo"
            className="aspect-[4/5] w-full"
          />
          <div>
            <Reveal>
              <h2 id="story-title" className="display-md">
                Come as you are.
              </h2>
              <div className="mt-6 max-w-lg space-y-5 text-espresso/80">
                <p>
                  We keep it simple. You sit down, tell us what you are after,
                  and we take it from there. Some people arrive with a photo,
                  some with a rough idea, some with only “the usual”. All of
                  that is fine.
                </p>
                <p>
                  Leave looking like yourself on a very good day, and come back
                  when it grows out. That is the whole plan.
                </p>
              </div>
              <p className="editorial mt-10 max-w-md border-l-2 border-burgundy pl-6 text-2xl text-burgundy">
                A good haircut is a small thing that makes the whole week
                better.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="principles-title"
        className="border-y border-line bg-beige py-20 md:py-24"
      >
        <div className="container-page">
          <h2 id="principles-title" className="display-md">
            How we work
          </h2>
          <ul className="mt-10 grid gap-10 md:grid-cols-3">
            {PRINCIPLES.map((item) => (
              <li key={item.title} className="border-t-2 border-burgundy pt-5">
                <h3 className="font-display text-2xl tracking-wide text-burgundy uppercase">
                  {item.title}
                </h3>
                <p className="mt-3 text-espresso/80">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="barbers-title" className="py-20 md:py-28">
        <div className="container-page">
          <SectionLabel>The barbers</SectionLabel>
          <h2 id="barbers-title" className="display-lg mt-5 max-w-2xl">
            Behind the chairs.
          </h2>
          <div className="mt-12">
            {barbers.isPending ? <LoadingRows rows={2} /> : null}
            {barbers.isError ? (
              <ErrorNotice
                what="barbers"
                onRetry={() => void barbers.refetch()}
              />
            ) : null}
            {barbers.data && barbers.data.length === 0 ? (
              <EmptyNotice>
                Our barbers will be introduced here soon.
              </EmptyNotice>
            ) : null}
            <ul className="grid gap-x-12 gap-y-10 md:grid-cols-2">
              {(barbers.data ?? []).map((barber) => (
                <li
                  key={barber.id}
                  className="grid grid-cols-[7rem_1fr] gap-6 border-t border-line pt-6"
                >
                  <Photo
                    src={barber.photoUrl}
                    alt={`Photo of ${barber.name}`}
                    label="No photo yet"
                    className="aspect-[4/5] w-full"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="display-md min-w-0 break-words">
                        {barber.name}
                      </span>

                      {barber.isOwner && (
                        <span className="inline-flex shrink-0 items-center rounded-full bg-burgundy/50 px-2.5 py-0.5 text-xs font-semibold tracking-wide text-espresso">
                          Owner
                        </span>
                      )}
                    </div>

                    {barber.bio ? (
                      <p className="mt-3 max-w-md text-muted">{barber.bio}</p>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section
        data-surface="burgundy"
        className="bg-burgundy py-20 text-cream md:py-24"
      >
        <div className="container-page flex flex-wrap items-center justify-between gap-8">
          <h2 className="display-md max-w-xl">Ready when you are.</h2>
          <div className="flex flex-wrap gap-4">
            <ButtonLink to="/book" variant="light">
              Book a chair
            </ButtonLink>
            <ButtonLink to="/visit" variant="outlineLight">
              Find the shop
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
};
