import { ServicesStage } from "@/components/services/stage/ServicesStage";
import { Button } from "@/components/ui/Button";

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-title" className="overflow-x-clip">
      <ServicesStage />
      <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-text-muted">مش عارف تبدأ منين؟ احكيلنا عن شغلك، ونقولك إيه اللي هيفرق معاك.</p>
          <Button href="/contact" variant="glass">
            كلّمنا
          </Button>
        </div>
      </div>
    </section>
  );
}
