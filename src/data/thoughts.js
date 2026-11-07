// Filosofia e código: em ordem cronológica, cada pensador com a ideia que
// eu reconheço no dia a dia de programação. O código é o mesmo nas duas línguas.
export const thoughts = [
  {
    who: 'Sócrates',
    whoEn: 'Socrates',
    when: { pt: '399 a.C.', en: '399 BC' },
    quote: {
      pt: 'Só sei que nada sei.',
      en: 'I know that I know nothing.'
    },
    idea: { pt: 'Testes', en: 'Testing' },
    bridge: {
      pt: 'Sócrates perguntava até a certeza ruir. Um teste faz o mesmo com o código: não confia, pergunta.',
      en: 'Socrates asked questions until certainty collapsed. A test does the same to code: it does not trust, it asks.'
    },
    code: `@Test
void iKnowThatIKnowNothing() {
    var me = new Student();
    assertThrows(Certainty.class, me::knowEverything);
}`
  },
  {
    who: 'Platão',
    whoEn: 'Plato',
    when: { pt: 'c. 375 a.C.', en: 'c. 375 BC' },
    quote: {
      pt: 'As coisas que vemos são cópias imperfeitas das Formas.',
      en: 'The things we see are imperfect copies of the Forms.'
    },
    idea: { pt: 'Classes e instâncias', en: 'Classes and instances' },
    bridge: {
      pt: 'A classe é a Forma: o molde ideal que ninguém toca. Cada objeto é uma cópia no mundo sensível, com seus próprios valores.',
      en: 'The class is the Form: the ideal mould no one touches. Each object is a copy in the sensible world, with its own values.'
    },
    code: `class Chair {              // the Form
    final int legs = 4;
}

var mine = new Chair();    // a shadow on the cave wall
var yours = new Chair();`
  },
  {
    who: 'Aristóteles',
    whoEn: 'Aristotle',
    when: { pt: 'c. 350 a.C.', en: 'c. 350 BC' },
    quote: {
      pt: 'É impossível que o mesmo atributo pertença e não pertença ao mesmo tempo ao mesmo sujeito.',
      en: 'The same attribute cannot at the same time belong and not belong to the same subject.'
    },
    idea: { pt: 'Invariantes', en: 'Invariants' },
    bridge: {
      pt: 'O princípio da não contradição é a regra de ouro de um objeto: ele nunca pode ficar num estado que contradiz a si mesmo.',
      en: 'The principle of non-contradiction is an object’s golden rule: it can never be left in a state that contradicts itself.'
    },
    code: `void pay() {
    if (status == Status.PAID)
        throw new IllegalStateException(
            "cannot be and not be paid");
    status = Status.PAID;
}`
  },
  {
    who: 'Porfírio',
    whoEn: 'Porphyry',
    when: { pt: 'c. 270', en: 'c. 270 AD' },
    quote: {
      pt: 'Gênero é o que se predica, no “o que é”, de várias coisas que diferem pela espécie.',
      en: 'Genus is what is predicated, as to “what it is”, of several things that differ in species.'
    },
    idea: { pt: 'Herança', en: 'Inheritance' },
    bridge: {
      pt: 'A árvore de Porfírio desce do gênero à espécie por diferenças. É a primeira hierarquia de classes da história.',
      en: 'Porphyry’s tree descends from genus to species through differences. It is history’s first class hierarchy.'
    },
    code: `abstract class Substance {}
abstract class Body extends Substance {}
abstract class Animal extends Body {}

class Human extends Animal {   // difference: rational
    String think() { return "..."; }
}`
  },
  {
    who: 'Santo Agostinho',
    whoEn: 'Saint Augustine',
    when: { pt: 'c. 400', en: 'c. 400 AD' },
    quote: {
      pt: 'O que é, pois, o tempo? Se ninguém me pergunta, eu sei; se quero explicá-lo a quem me pergunta, não sei.',
      en: 'What then is time? If no one asks me, I know; if I wish to explain it to one who asks, I do not know.'
    },
    idea: { pt: 'Datas e fusos', en: 'Dates and time zones' },
    bridge: {
      pt: 'Todo programador conhece essa angústia. Guardo o instante em UTC e só traduzo para o fuso de alguém na borda do sistema.',
      en: 'Every programmer knows this anguish. I store the instant in UTC and only translate it into someone’s time zone at the edge of the system.'
    },
    code: `// if no one asks me, I know
var now = Instant.now();

// if I wish to explain it, I do not know
var saoPaulo = now.atZone(ZoneId.of("America/Sao_Paulo"));
var hippo = now.atZone(ZoneId.of("Africa/Algiers"));`
  },
  {
    who: 'São Tomás de Aquino',
    whoEn: 'Thomas Aquinas',
    when: { pt: 'c. 1270', en: 'c. 1270' },
    quote: {
      pt: 'É necessário chegar a um primeiro motor, que não é movido por nenhum outro.',
      en: 'It is necessary to arrive at a first mover, moved by no other.'
    },
    idea: { pt: 'Ponto de entrada', en: 'Entry point' },
    bridge: {
      pt: 'Uma cadeia de chamadas não regride ao infinito: alguém precisa começar. Numa aplicação Spring, é o main que põe tudo em movimento.',
      en: 'A chain of calls cannot regress forever: something has to start it. In a Spring application, main sets everything in motion.'
    },
    code: `@SpringBootApplication
public class App {            // the first mover
    public static void main(String[] args) {
        SpringApplication.run(App.class, args);
    }
}`
  }
]
