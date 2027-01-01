import {
  Component,
  lazy,
  Suspense,
  useLayoutEffect,
  useState,
  useSyncExternalStore,
  type ReactNode
} from "react";
import studio from "./assets/images/studio-wall.webp";
import portrait from "./assets/images/portrait.webp";

const Studio = lazy(() => import("./Studio"));
const sections = [
  "home",
  "work",
  "document",
  "production",
  "lab",
  "about",
  "contact"
];
const projects = [
  {
    label: "01 / WAKULI",
    stack: "Node.js · Azure Service Bus · Mollie",
    title: <>Coffee. On repeat.</>,
    description: "Subscriptions, payments, and the systems connecting them.",
    closing: "Three years of building what happens behind the checkout."
  },
  {
    label: "02 / DOCUMENT AI",
    stack: "Python · Docling · Microsoft Foundry",
    title: (
      <>
        There’s a lot buried
        <br />
        in a PDF.
      </>
    ),
    description:
      "Making technical reports searchable—and generating 1,000+ synthetic reports to help evaluate retrieval."
  },
  {
    label: "03 / PRODUCTION ENGINEERING",
    stack: "PostgreSQL · Azure · Logical replication",
    title: (
      <>
        Move the database.
        <br />
        Keep every record.
      </>
    ),
    description: "PostgreSQL 13 → 17.",
    closing: "Zero data loss. Minimal downtime."
  }
];
const lab = [
  [
    "Gift Genie",
    "A little help for the hard-to-buy-for.",
    "ai-learning-lab/tree/main/projects/gift-genie"
  ],
  ["PDF Merger", "Merge the files. Skip the upload.", "pdf-merger"],
  [
    "Context experiments",
    "What should an AI remember—and what can it let go?",
    "ai-learning-lab/tree/main/scrims/06-context-engineering"
  ]
];
// A fixed address, so search results survive résumé updates.
const resume = import.meta.env.BASE_URL + "resume.pdf";
const github = "https://github.com/theresa-de-ocampo/";

const subscribe = () => () => {};
// False in the prerendered HTML and while hydrating it, true afterwards.
function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}

class SceneBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function setProgress(element: HTMLElement, name: string, progress: number) {
  const value = String(Math.max(0, Math.min(1, progress)));
  if (element.style.getPropertyValue(name) !== value)
    element.style.setProperty(name, value);
}

// How far down the viewport the notebook sits when it replaces the coffee.
const handoff = 0.53;

function useSection() {
  const [active, setActive] = useState(0);
  useLayoutEffect(() => {
    const elements = sections.map((id) => document.getElementById(id)!);
    const initial = elements.find(
      (element) => "#" + element.id === location.hash
    );
    initial?.scrollIntoView({ behavior: "instant" });
    const [, work, notebook, , , about] = elements;
    const header = document.querySelector("header")!;
    const root = document.documentElement;
    const nativeScroll =
      CSS.supports("animation-timeline: view()") &&
      CSS.supports("animation-range: entry-crossing 47% entry-crossing 100%");
    // Older browsers keep the copy in normal flow and reveal it later.
    const reveal = nativeScroll ? handoff : 0.14;
    const fadeDistance = nativeScroll ? 0.23 : 0.14;
    const compact = window.matchMedia(
      "(max-aspect-ratio: 6/5), (max-width: 760px)"
    );
    function update() {
      const height = window.innerHeight;
      const headerHeight = compact.matches ? header.offsetHeight : 0;
      // Clear the coffee copy before the notebook fills the frame.
      const notebookTop = notebook.getBoundingClientRect().top / height;
      const index = elements.findLastIndex((element) => {
        if (element === notebook) return notebookTop <= handoff;
        // Start the coffee close-up once Home has cleared the header.
        const threshold =
          compact.matches && element === work
            ? headerHeight + 1
            : height * 0.45;
        return element.getBoundingClientRect().top <= threshold;
      });
      const distance = about.getBoundingClientRect().top - headerHeight;
      setActive(Math.max(0, index));
      // Styles are written after every measurement to avoid forced reflows.
      setProgress(work, "--coffee-opacity", (notebookTop - handoff) / 0.29);
      setProgress(
        notebook,
        "--pdf-opacity",
        (reveal - notebookTop) / fadeDistance
      );
      if (!compact.matches) return;
      setProgress(root, "--home-exit", window.scrollY / (height * 0.3));
      setProgress(about, "--lab-blend", distance / (height * 0.22));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return active;
}

function Header({ active }: { active: number }) {
  const current = active >= 1 && active <= 3 ? "work" : sections[active];
  return (
    <header>
      <a href="#home" className="brand" aria-label="Theresa, home">
        theresa.
      </a>
      <nav aria-label="Main">
        {["Work", "Lab", "About", "Contact"].map((label) => (
          <a
            key={label}
            href={"#" + label.toLowerCase()}
            aria-current={
              current === label.toLowerCase() ? "location" : undefined
            }
          >
            {label}
          </a>
        ))}
        <a
          className="resume"
          href={resume}
          download="Theresa De Ocampo - Resume.pdf"
        >
          Résumé
        </a>
      </nav>
    </header>
  );
}

function Home() {
  return (
    <section id="home" tabIndex={-1}>
      <div className="copy">
        <p className="label">Full-stack &amp; AI engineering</p>
        <h1>
          I build things
          <br />
          that work
          <br />
          in the real world.
        </h1>
        <p className="name">Theresa De Ocampo</p>
        <p>Web products, cloud systems, and AI applications.</p>
        <div className="actions">
          <a className="primary" href="#work">
            Explore my work
          </a>
          <a className="underlined" href="#about">
            About me
          </a>
        </div>
      </div>
      <div className="edge">
        <span>Based in the Philippines</span>
        <a href="#work">
          Scroll to see my work <span aria-hidden="true">↓</span>
        </a>
      </div>
    </section>
  );
}

function Lab({ preview }: { preview: (index: number) => void }) {
  return (
    <section id="lab" tabIndex={-1}>
      <div className="copy">
        <p className="label">The Lab</p>
        <h2>
          Made out of
          <br />
          curiosity.
        </h2>
        <p>Side projects, useful little tools, and learning experiments.</p>
        <div
          className="rows"
          onMouseLeave={() => preview(-1)}
          onBlur={() => preview(-1)}
        >
          {lab.map(([title, description, path], i) => (
            <a
              key={path}
              href={github + path}
              onMouseEnter={() => preview(i)}
              onFocus={() => preview(i)}
            >
              <span>0{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" tabIndex={-1}>
      <div className="copy">
        <div className="introduction">
          <p className="label">About</p>
          <h2>Hi, I’m Theresa.</h2>
          <p className="nickname">
            You can call me <span>Teriz</span>, too.
          </p>
          <p className="lead">
            I like understanding how things work—and figuring out how to make
            them useful.
          </p>
        </div>
        <p>
          I graduated as batch valedictorian from the Polytechnic University of
          the Philippines in 2022. Since then, I’ve been building web products,
          working through production challenges, and exploring what AI can make
          possible.
        </p>
        <p>
          I enjoy connecting the pieces: the interface people use, the systems
          behind it, and the conversations that turn an idea into something
          buildable.
        </p>
        <p className="personal">
          <span>Outside the editor</span>
          Badminton, jogging, and hanging out with my dog.
        </p>
      </div>
      <div className="portrait">
        <img src={studio} alt="" width="1672" height="941" loading="lazy" />
        <div className="original">
          <img
            src={portrait}
            alt="Portrait of Theresa De Ocampo"
            width="960"
            height="1580"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const hydrated = useHydrated();
  return (
    <section id="contact" tabIndex={-1}>
      <div className="copy">
        <p className="label">Contact</p>
        <h2>Have something in mind?</h2>
        <p className="name">Let’s talk.</p>
        <a className="underlined" href="mailto:ma_theresa7@yahoo.com">
          ma_theresa7@yahoo.com
        </a>
        <div className="actions">
          <a href="https://www.linkedin.com/in/ma-theresa7/">LinkedIn ↗</a>
          <a href={github}>GitHub ↗</a>
          <a href={resume} download="Theresa De Ocampo - Resume.pdf">
            Résumé ↓
          </a>
        </div>
      </div>
      <footer className="edge">
        Theresa De Ocampo · {hydrated && new Date().getFullYear()}
      </footer>
    </section>
  );
}

function App() {
  const active = useSection();
  const hydrated = useHydrated();
  const [preview, setPreview] = useState(-1);
  return (
    <>
      <div
        className="background"
        data-view={sections[active]}
        aria-hidden="true"
      >
        <div className="fallback">
          <i />
          <b />
          <span />
          <em />
        </div>
        <SceneBoundary>
          <Suspense fallback={null}>
            {hydrated && <Studio view={active} preview={preview} />}
          </Suspense>
        </SceneBoundary>
      </div>
      <Header active={active} />
      <main>
        <Home />
        {projects.map(({ label, title, description, closing, stack }, i) => (
          <section id={sections[i + 1]} key={label} tabIndex={-1}>
            <div className="copy">
              <p className="label">{label}</p>
              <h2>{title}</h2>
              <div className="details">
                <p>{description}</p>
                {closing && <p className="closing">{closing}</p>}
                <p className="stack">{stack}</p>
              </div>
            </div>
          </section>
        ))}
        <Lab preview={setPreview} />
        <About />
        <Contact />
      </main>
    </>
  );
}
export default App;
