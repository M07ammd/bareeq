import { Reveal } from "@/components/animations/Reveal";

const deal = [
  { title: "هتسمع الحقيقة", body: "هنقولك إيه اللي يفيدك، وإيه اللي مش محتاجه دلوقتي." },
  { title: "هتكلّم اللي عمل الشغل", body: "سؤالك بيروح للي عمله بنفسه، مش لحد هينقله." },
  { title: "هتلاقينا بعد التسليم", body: "احتجت حاجة بعدها؟ إحنا على بعد رسالة." },
];

/** What a client can hold us to: three promises, each on its own line of light. */
export function DealSection() {
  return (
    <section aria-labelledby="deal-title" className="deal">
      <h2 id="deal-title">كلمتنا ليك:</h2>
      <ul>
        {deal.map(({ title, body }, i) => (
          <Reveal as="li" key={title} delay={i * 0.08}>
            <h3 className="bright-text">{title}</h3>
            <p>{body}</p>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
