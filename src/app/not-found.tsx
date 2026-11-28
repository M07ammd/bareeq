import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="section grid min-h-[80svh] place-items-center px-5 !pt-40 text-center">
      <div className="win max-w-xl">
        <div className="win-bar" aria-hidden>
          <span className="label">ERROR 404</span>
          <span className="win-dots">
            <i />
            <i />
            <i />
          </span>
        </div>
        <div className="p-8 md:p-12">
          <h1 className="font-display text-4xl font-extrabold leading-[1.3] md:text-5xl">
            <span className="chrome-text">الصفحة دي مش موجودة.</span>
          </h1>
          <p className="mt-4 text-lg text-text-muted">الرابط ممكن يكون اتغيّر أو مكتوب غلط.</p>
          <Button href="/" size="lg" className="mt-8">
            ارجع للرئيسية
          </Button>
        </div>
      </div>
    </section>
  );
}
