import { SecondProfessionalChapterDirectory } from "../../../../components/quiz/SecondProfessionalPractice";
import { getSecondProfessionalSubject } from "../../../../data/mcq/secondProfessionalBanks";

export default function RasaShastraChapterDirectory() {
  return <SecondProfessionalChapterDirectory subject={getSecondProfessionalSubject("rasa-shastra")} />;
}
