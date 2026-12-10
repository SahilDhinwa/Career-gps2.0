export const AYURVEDA_HISTORY_PATH = "/atreya/history-of-ayurveda";
export const AYURVEDA_HISTORY_TITLE = "History of Ayurveda";
export const AYURVEDA_HISTORY_DESCRIPTION = "A beginner-friendly history of Ayurveda, from Punarvasu Atreya and the classical Sanskrit texts to palm-leaf manuscripts, printed books and modern study.";

export const MANUSCRIPT = {
  src: "/ayurveda-history-manuscript.webp",
  alt: "Seven narrow Nepalese palm leaves covered with Sanskrit writing, with a painted panel on one leaf",
  width: 1280,
  height: 947,
  catalogUrl: "https://collections.lacma.org/object/59718",
};

export const HISTORY_CHAPTERS = [
  {
    id: "origins",
    nav: "Origins",
    period: "Early South Asia",
    title: "Before the compendia",
    description: "The name Ayurveda joins the Sanskrit words āyus (life) and veda (knowledge). Early South Asian writings preserve ideas about health and healing. The later Sanskrit compendia gather such concerns into sustained discussions of illness, diet and care.",
    source: { title: "WHO benchmarks for the practice of Ayurveda · historical overview", href: "https://iris.who.int/bitstream/handle/10665/351480/9789240042711-eng.pdf#page=16" },
  },
  {
    id: "atreya",
    nav: "Atreya",
    period: "A traditional teaching account",
    title: "Punarvasu Atreya and his students",
    description: "The opening chapter of the Charaka Samhita presents Atreya teaching a group of students. Agnivesha is credited with putting that teaching into a treatise. This is how the text tells its own story. The surviving Charaka Samhita also bears the work of later editors, including Charaka and Dridhabala.",
    source: { title: "Charaka Samhita · Sanskrit text at the University of Göttingen", href: "https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_agniveza-carakasaMhitA-parts-comm.htm" },
  },
  {
    id: "classical-texts",
    nav: "Classical texts",
    period: "The classical compendia",
    title: "Three works to know",
    description: "Samhita means collection or compendium. The familiar titles refer to works that were copied, studied and sometimes revised over centuries. A text’s composition and the date of a surviving copy are separate milestones.",
    source: { title: "Cristina Pecchia · research on the transmission of the Charaka Samhita", href: "https://insa.ndl.gov.in/items/3072c5cc-7322-402b-97b1-1bd113dacb62/full" },
    texts: [
      { title: "Charaka Samhita", focus: "General medicine", description: "A compendium that discusses how a physician examines a patient and considers diet, illness and care.", href: "https://gretil.sub.uni-goettingen.de/gretil/corpustei/transformations/html/sa_agniveza-carakasaMhitA-parts-comm.htm" },
      { title: "Sushruta Samhita", focus: "Surgery and anatomy", description: "A compendium especially known for its descriptions of surgical training, instruments and anatomy.", href: "https://sushrutaproject1.github.io/" },
      { title: "Ashtanga Hridaya", focus: "Eight branches", description: "A work attributed to Vagbhata that brings together the eight classical branches in a largely verse-based text.", href: "https://wellcomecollection.org/works/xpqb6gwb" },
    ],
  },
  {
    id: "manuscripts",
    nav: "Manuscripts",
    period: "878 CE · A surviving copy",
    title: "What survives on palm leaf",
    description: "A Nepalese copy of the Sushruta Samhita is dated to 878 CE. Its wording differs in places from later versions, which gives researchers a way to trace how the text changed. The illustrated museum manuscript above is a separate Nepalese object.",
    source: { title: "The Compendium of Suśruta in Time and Space · University of Alberta research project", href: "https://sushrutaproject2.github.io/" },
  },
  {
    id: "later-writing",
    nav: "Later writing",
    period: "Medieval South Asia",
    title: "Readers became authors",
    description: "Later authors wrote commentaries explaining the older texts and books devoted to particular subjects. The Madhava Nidana organized descriptions of diseases, while the Sharangadhara Samhita described the preparation and use of medicines. These books show how writers continued to reorganize and extend the tradition.",
    source: { title: "National Mission for Manuscripts · Traditional Medicine System in India", href: "https://www.namami.gov.in/sites/default/files/book_pdf/Traditional-Medicine-System-in-India.pdf#page=135" },
  },
  {
    id: "today",
    nav: "Print to today",
    period: "The nineteenth century to today",
    title: "From print to digital collections",
    description: "Printed editions brought Sanskrit medical works to new readers. Editors and publishers had to decide which readings to print and how to explain them. Digitized copies now let readers compare old manuscripts and editions directly. These records document the tradition. Questions about the effects of a treatment need their own clinical evidence.",
    source: { title: "Cristina Pecchia · research on the first printed edition of the Charaka Samhita", href: "https://ucrisportal.univie.ac.at/en/publications/ayurveda-philology-and-print-on-the-first-printed-edition-of-the-/" },
  },
] as const;
