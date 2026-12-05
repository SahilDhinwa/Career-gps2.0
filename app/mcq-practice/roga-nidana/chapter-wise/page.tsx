import { SecondProfessionalChapterDirectory } from "../../../../components/quiz/SecondProfessionalPractice";
import { getSecondProfessionalSubject } from "../../../../data/mcq/secondProfessionalBanks";

export default function RogaNidanaChapterDirectory() {
  return <SecondProfessionalChapterDirectory subject={getSecondProfessionalSubject("roga-nidana")} />;
}
