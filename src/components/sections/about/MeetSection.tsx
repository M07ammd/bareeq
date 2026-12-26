import { Button } from "@/components/ui/Button";
import { Magnetic } from "@/components/animations/Magnetic";

/** The end of the page about us: the visitor knows us now, so it is their turn. */
export function MeetSection() {
  return (
    <section aria-labelledby="cta-title" className="meet">
      <h2 id="cta-title">
        <span className="chrome-text">عرفتنا؟</span> <span className="chrome-text">عرّفنا عليك.</span>
      </h2>
      <p className="lead">احكيلنا عن شغلك، وهنقولك بصراحة نقدر نساعدك إزاي.</p>
      <Magnetic>
        <Button href="/contact" size="lg" variant="chrome">
          كلّمنا
        </Button>
      </Magnetic>
    </section>
  );
}
