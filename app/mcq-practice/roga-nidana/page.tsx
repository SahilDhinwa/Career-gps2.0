import { SecondProfessionalSubjectHub } from "../../../components/quiz/SecondProfessionalPractice";
import { getSecondProfessionalSubject } from "../../../data/mcq/secondProfessionalBanks";

export default function RogaNidanaPracticeHub() {
  return <SecondProfessionalSubjectHub subject={getSecondProfessionalSubject("roga-nidana")} />;
}
