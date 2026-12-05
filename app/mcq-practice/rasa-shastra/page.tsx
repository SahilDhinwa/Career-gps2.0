import { SecondProfessionalSubjectHub } from "../../../components/quiz/SecondProfessionalPractice";
import { getSecondProfessionalSubject } from "../../../data/mcq/secondProfessionalBanks";

export default function RasaShastraPracticeHub() {
  return <SecondProfessionalSubjectHub subject={getSecondProfessionalSubject("rasa-shastra")} />;
}
